import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
import { installMemoryLocalStorage } from '../../test-utils/browser';
import {
	is5e2014Character,
	safeParseStoredCharacterDocuments as readCollection
} from '../storedCharacters';
import { proofBackup } from './compatibility-proof';
import { rehearsalTime } from '../../fixtures/__tests__/rehearsal';

vi.mock('$app/env', () => ({ browser: true }));
const key = 'ez-chars.characters.v1';
const bytes = (characters: unknown[]) => ' ' + JSON.stringify({ version: 1, characters }) + '\n';
const backup = proofBackup();

beforeEach(() => {
	installMemoryLocalStorage();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date(rehearsalTime));
	vi.resetModules();
});
afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();

	vi.resetModules();
});

it('keeps the original v0 bytes through inspection and a refused first write, then retries once', async () => {
	const { loadStoredCharacters, saveStoredCharacters } =
		await import('../../lib/storage/characterStorage');
	const { createCharacterExportEnvelope, safeParseCharacterExportEnvelope } =
		await import('../importExport');
	const original = bytes(backup.characters);
	localStorage.setItem(key, original);
	const write = vi.spyOn(localStorage, 'setItem');
	const opened = loadStoredCharacters([]);
	expect(opened.issue).toBeNull();
	expect(opened.characters).toHaveLength(10);
	const exported = createCharacterExportEnvelope(opened.characters);
	expect(exported.characters.every((c) => c.meta.schemaVersion.endsWith('.v1'))).toBe(true);
	expect(safeParseCharacterExportEnvelope(exported)).toStrictEqual({
		success: true,
		data: exported
	});
	expect(localStorage.getItem(key)).toBe(original);
	expect(write).not.toHaveBeenCalled();
	const draft = structuredClone(opened.characters);
	const wizard = draft[0];
	if (!is5e2014Character(wizard)) throw new Error('Expected Tamsin');
	wizard.systemData.combat.hitPoints.current = 19;
	write.mockImplementationOnce(() => {
		throw new DOMException('Quota', 'QuotaExceededError');
	});
	expect(saveStoredCharacters(draft)).toBe(false);
	expect(localStorage.getItem(key)).toBe(original);
	expect(loadStoredCharacters([])).toStrictEqual(opened);
	expect(write).toHaveBeenCalledTimes(1);
	write.mockClear();
	expect(saveStoredCharacters(draft)).toBe(true);
	const saved = localStorage.getItem(key);
	expect(saved).toBe(JSON.stringify({ version: 1, characters: draft }));

	expect(loadStoredCharacters([])).toStrictEqual({ characters: draft, issue: null });
	expect(localStorage.getItem(key)).toBe(saved);
	expect(write).toHaveBeenCalledTimes(1);
});

it('validates all mixed imports before applying mode-specific duplicate handling', async () => {
	const { safeParseCharacterExportEnvelope, applyCharacterImport, createCharacterExportEnvelope } =
		await import('../importExport');
	const { loadStoredCharacters, saveStoredCharacters } =
		await import('../../lib/storage/characterStorage');
	const { wizard5e2014 } = await import('../../fixtures/characters-5e2014');
	const loaded = readCollection(backup.characters);
	if (!loaded.success) throw new Error('Invalid proof collection');
	const mixed = backup.characters.map((c, i) => (i % 2 ? loaded.data[i] : c));
	localStorage.setItem(key, bytes(mixed));
	expect(loadStoredCharacters([])).toStrictEqual({ characters: loaded.data, issue: null });
	expect(localStorage.getItem(key)).toBe(bytes(mixed));
	localStorage.setItem(key, bytes([wizard5e2014]));
	const home = loadStoredCharacters([]).characters;
	const reviewed = safeParseCharacterExportEnvelope({ ...backup, characters: mixed });
	if (!reviewed.success) throw new Error('Mixed backup failed review');
	const merged = applyCharacterImport(home, reviewed.data, 'merge-new');
	expect(merged).toStrictEqual({
		characters: [...home, ...loaded.data.slice(1)],
		addedCount: 9,
		skippedDuplicateCount: 1
	});
	const replaced = applyCharacterImport(home, reviewed.data, 'replace');
	expect(replaced).toStrictEqual({
		characters: loaded.data,
		addedCount: 10,
		skippedDuplicateCount: 0
	});
	expect(merged.characters[0]).not.toEqual(replaced.characters[0]);
	const repeated = safeParseCharacterExportEnvelope({
		...backup,
		characters: [...mixed, loaded.data[0]]
	});
	if (!repeated.success) throw new Error('Review should preserve duplicates');
	expect(applyCharacterImport([], repeated.data, 'merge-new')).toStrictEqual({
		...replaced,
		skippedDuplicateCount: 1
	});
	expect(() => applyCharacterImport([], repeated.data, 'replace')).toThrow(/Duplicate/);
	expect(() => createCharacterExportEnvelope(repeated.data.characters)).toThrow(/Duplicate/);
	expect(localStorage.getItem(key)).toBe(bytes([wizard5e2014]));
	for (const result of [merged, replaced]) {
		expect(saveStoredCharacters(result.characters)).toBe(true);
		expect(loadStoredCharacters([]).characters).toStrictEqual(result.characters);
	}
});

const wizard = backup.characters[0];
if (!('runtimeActions' in wizard.systemData)) throw new Error('Expected Tamsin');
const data = wizard.systemData;
const badRecords = [
	['same-tag incompatible data', { ...wizard, systemData: { ...data, obsolete: true } }],
	[
		'future version',
		{ ...wizard, meta: { ...wizard.meta, schemaVersion: 'dnd5e-2014.schema.v2' } }
	],
	['wrong system', { ...wizard, system: backup.characters[3].system }],
	['wrong rules', { ...wizard, system: { ...wizard.system, version: 'unknown' } }],
	[
		'dangling source',
		{
			...wizard,
			systemData: {
				...data,
				runtimeActions: [
					{ ...data.runtimeActions[0], source: { kind: 'spell', id: 'missing' } },
					...data.runtimeActions.slice(1)
				]
			}
		}
	],
	[
		'unresolved pin',
		{ ...wizard, systemData: { ...data, collectionPins: { inventory: ['missing'] } } }
	]
] as const;
it.each([...badRecords, ['repeated ID', wizard] as const])(
	'recovers the whole original and blocks writes for %s',
	async (label, record) => {
		// Isolate each cause of rejection. Only the duplicate case repeats a valid ID.
		const rows =
			label === 'repeated ID'
				? [...backup.characters, record]
				: [...backup.characters.slice(1), record];
		const original = bytes(rows);
		localStorage.setItem(key, original);
		const write = vi.spyOn(localStorage, 'setItem');
		const store = await import('../../lib/storage/store');
		expect(get(store.charsStorageIssue)?.originalData).toBe(original);
		expect(store.resetExampleCharacters()).toBe(false);
		expect(store.importCharacters({ ...backup, characters: [] }, 'replace')).toBeNull();
		store.deleteCharacterById(wizard.meta.id);
		expect(write).not.toHaveBeenCalled();
		expect(localStorage.getItem(key)).toBe(original);
		const { loadStoredCharacters } = await import('../../lib/storage/characterStorage');
		expect(loadStoredCharacters([])).toStrictEqual({
			characters: [],
			issue: { kind: 'invalid_or_outdated', originalData: original }
		});
		if (label === 'repeated ID') return;
		// The invalid row shares a reviewed ID. Merge must validate it even though it would be skipped.
		const { safeParseCharacterExportEnvelope } = await import('../importExport');
		localStorage.setItem(key, bytes(backup.characters));
		expect(
			safeParseCharacterExportEnvelope({ ...backup, characters: [...backup.characters, record] })
				.success
		).toBe(false);
		expect(localStorage.getItem(key)).toBe(bytes(backup.characters));
		expect(loadStoredCharacters([]).issue).toBeNull();
	}
);
