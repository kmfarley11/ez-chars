import { beforeEach, describe, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
import { installMemoryLocalStorage } from '../../../test-utils/browser';
import {
	applyCharacterImport,
	createCharacterExportEnvelope,
	safeParseCharacterExportEnvelope
} from '../../../schema/importExport';
import { is5e2014Character } from '../../../schema/storedCharacters';
import {
	historicalBryltin,
	historicalTheren,
	historicalZindra
} from '../../../fixtures/historical-examples';
import { npcBryltin5e2014, npcZindra5e2014 } from '../../../fixtures/characters-5e2014';
import { seedChars } from '../../../fixtures/characters';

vi.mock('$app/env', () => ({ browser: true }));

const storageKey = 'ez-chars.characters.v1';
const original = ' {"version":1,"characters":[{"reviewFixture":"unsupported-original"}]}\n';

describe('roster updates across fresh, empty, and previous-roster profiles', () => {
	it('loads the fourteen curated defaults on a fresh profile and keeps an intentionally empty list empty', async () => {
		vi.resetModules();
		installMemoryLocalStorage();
		const fresh = await import('../store');
		expect(get(fresh.charsArray)).toEqual(seedChars);
		expect(get(fresh.charsArray)).toHaveLength(14);

		vi.resetModules();
		installMemoryLocalStorage();
		localStorage.setItem(storageKey, JSON.stringify({ version: 1, characters: [] }));
		const emptyProfile = await import('../store');
		expect(get(emptyProfile.charsStorageIssue)).toBeNull();
		expect(get(emptyProfile.charsArray)).toEqual([]);
	});

	it('preserves saved level 8 Bryltin and Zindra, local edits, retired examples, and personal records across upgrade and failed reset, then resets cleanly once', async () => {
		vi.resetModules();
		installMemoryLocalStorage();

		const editedBryltin = structuredClone(historicalBryltin);
		editedBryltin.systemData.notes.push({
			id: 'bryltin-local-edit',
			title: 'Player edit',
			body: 'Carry extra lamp oil.',
			kind: 'quick'
		});
		const savedZindra = structuredClone(historicalZindra);
		const retiredTheren = structuredClone(historicalTheren);
		const personal = structuredClone(historicalTheren);
		personal.meta.id = 'char-personal-custom';
		personal.systemData.identity.name = 'Custom Local Hero';

		const previousRoster = [editedBryltin, savedZindra, retiredTheren, personal];
		const initialSerialized = JSON.stringify({ version: 1, characters: previousRoster });
		localStorage.setItem(storageKey, initialSerialized);

		// Upgrade load preserves all four records verbatim and does not auto-insert new examples.
		const store = await import('../store');
		expect(get(store.charsStorageIssue)).toBeNull();
		expect(get(store.charsArray)).toEqual(previousRoster);
		expect(get(store.charsArray)).toHaveLength(4);

		// Failed reset preserves the previous roster and localStorage bytes.
		const failedWrite = vi.spyOn(localStorage, 'setItem').mockImplementationOnce(() => {
			throw new Error('quota');
		});
		expect(store.resetExampleCharacters()).toBe(false);
		expect(get(store.charsArray)).toEqual(previousRoster);
		expect(localStorage.getItem(storageKey)).toBe(initialSerialized);
		failedWrite.mockRestore();

		// Confirmed reset replaces matching examples once, adds missing current examples, and keeps retired/personal records.
		expect(store.resetExampleCharacters()).toBe(true);
		const afterReset = get(store.charsArray);
		const ids = afterReset.map((character) => character.meta.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(afterReset).toHaveLength(seedChars.length + 2);

		const restoredBryltin = afterReset.find((c) => c.meta.id === 'char-bryltin');
		const restoredZindra = afterReset.find((c) => c.meta.id === 'char-zindra');
		expect(restoredBryltin && is5e2014Character(restoredBryltin)).toBe(true);
		expect(restoredZindra && is5e2014Character(restoredZindra)).toBe(true);
		expect(restoredBryltin).toEqual(npcBryltin5e2014);
		expect(restoredZindra).toEqual(npcZindra5e2014);
		expect(afterReset.find((c) => c.meta.id === 'char-001')).toEqual(retiredTheren);
		expect(afterReset.find((c) => c.meta.id === 'char-personal-custom')).toEqual(personal);

		// Reload and JSON export/restore preserve identical IDs and authored values.
		vi.resetModules();
		const reloaded = await import('../store');
		expect(get(reloaded.charsArray)).toEqual(afterReset);

		const exported = createCharacterExportEnvelope(afterReset);
		const parsed = safeParseCharacterExportEnvelope(JSON.parse(JSON.stringify(exported)));
		expect(parsed.success).toBe(true);
		if (!parsed.success) return;
		const restored = applyCharacterImport([], parsed.data, 'replace');
		expect(restored.characters).toEqual(afterReset);
	});
});

describe('checked collection changes', () => {
	beforeEach(() => {
		vi.resetModules();
		installMemoryLocalStorage();
	});
	it('does not write on first use or inspection of an intentional empty list', async () => {
		const write = vi.spyOn(localStorage, 'setItem');
		const fresh = await import('../store');
		expect(get(fresh.charsArray)).toHaveLength(14);
		expect(write).not.toHaveBeenCalled();
		localStorage.setItem(storageKey, ' [] ');
		vi.resetModules();
		const empty = await import('../store');
		expect(get(empty.charsArray)).toEqual([]);
		expect(write).toHaveBeenCalledTimes(1);
	});
	it('isolates unreadable data on startup', async () => {
		const write = vi.spyOn(localStorage, 'setItem');
		vi.spyOn(localStorage, 'getItem').mockImplementationOnce(() => {
			throw new Error('access denied');
		});
		const store = await import('../store');
		expect(get(store.charsStorageIssue)).toEqual({
			kind: 'invalid_or_outdated',
			originalData: null
		});
		expect(store.createNewCharacter('shadowdark')).toBeNull();
		expect(write).not.toHaveBeenCalled();
	});
	for (const operation of ['edit', 'create', 'delete', 'replace', 'merge-new'] as const) {
		it(
			'keeps the committed list through refused ' + operation + ' and writes once on retry',
			async () => {
				const original =
					' ' +
					JSON.stringify({
						version: 1,
						characters: [
							{
								...seedChars[0],
								meta: { ...seedChars[0].meta, schemaVersion: 'dnd5e-2014.schema.v0' }
							}
						]
					}) +
					'\n';
				localStorage.setItem(storageKey, original);
				const write = vi.spyOn(localStorage, 'setItem');
				const store = await import('../store');
				const before = get(store.charsArray);
				expect(get(store.charsStorageIssue)).toBeNull();
				expect(before[0].meta.schemaVersion).toBe('dnd5e-2014.schema.v1');
				expect(write).not.toHaveBeenCalled();
				const draft = structuredClone(before[0]);
				draft.systemData.identity.name = 'Retained';
				const attempt = () => {
					switch (operation) {
						case 'create':
							return store.createNewCharacter('shadowdark');
						case 'delete':
							return store.deleteCharacterById(draft.meta.id);
						case 'edit':
							return store.saveCharacter(draft);
						default:
							return store.importCharacters(
								createCharacterExportEnvelope([seedChars[1]]),
								operation
							);
					}
				};
				write.mockImplementationOnce(() => {
					throw new Error('quota');
				});
				expect(attempt()).toBeFalsy();
				expect(get(store.charsArray)).toBe(before);
				expect(get(store.charsStorageIssue)).toBeNull();
				expect(localStorage.getItem(storageKey)).toBe(original);
				expect(write).toHaveBeenCalledTimes(1);
				write.mockClear();
				expect(attempt()).toBeTruthy();
				const saved = get(store.charsArray);
				expect(saved).not.toEqual(before);
				vi.resetModules();
				expect(get((await import('../store')).charsArray)).toEqual(saved);
				expect(write).toHaveBeenCalledTimes(1);
			}
		);
	}
});

describe('resetting examples in a valid collection', () => {
	it('restores edited and missing examples once, preserves personal records and keeps the old list on write failure', async () => {
		vi.resetModules();
		installMemoryLocalStorage();
		const store = await import('../store');
		const baseline = get(store.charsArray);
		const personal = store.createNewCharacter('shadowdark');
		const example = structuredClone(baseline[0]);
		example.systemData.identity.name = 'Edited example';
		if (!personal) throw new Error('Expected a saved personal character');
		store.importCharacters(createCharacterExportEnvelope([personal, example]), 'replace');
		const before = localStorage.getItem(storageKey);
		const write = vi.spyOn(localStorage, 'setItem').mockImplementationOnce(() => {
			throw new Error('quota');
		});
		expect(store.resetExampleCharacters()).toBe(false);
		expect(localStorage.getItem(storageKey)).toBe(before);
		expect(get(store.charsArray)).toEqual([personal, example]);
		write.mockClear();
		expect(store.resetExampleCharacters()).toBe(true);
		expect(write).toHaveBeenCalledTimes(1);
		expect(get(store.charsArray)).toEqual([personal, ...baseline]);
		expect(store.resetExampleCharacters()).toBe(true);
		expect(JSON.parse(localStorage.getItem(storageKey)!).characters).toEqual(
			JSON.parse(JSON.stringify([personal, ...baseline]))
		);
		write.mockRestore();
	});
});

describe('character store recovery owner', () => {
	beforeEach(() => {
		vi.resetModules();
		installMemoryLocalStorage();
		localStorage.setItem(storageKey, original);
	});

	it('protects the original across repeated fallback edits, creation, deletion, and reload', async () => {
		const store = await import('../store');
		const baseline = get(store.charsArray);
		const temporary = structuredClone(baseline[0]);
		temporary.systemData.identity.name = 'Only in memory';
		expect(store.saveCharacter(temporary)).toBe(true);
		expect(get(store.charsArray)[0]).toEqual(temporary);
		expect(store.createNewCharacter('dnd5e-2024')).toBeNull();
		expect(store.deleteCharacterById(baseline[0].meta.id)).toBe(false);
		expect(store.resetExampleCharacters()).toBe(false);
		expect(localStorage.getItem(storageKey)).toBe(original);
		expect(get(store.charsStorageIssue)?.originalData).toBe(original);
		vi.resetModules();
		const reopened = await import('../store');
		expect(get(reopened.charsStorageIssue)?.originalData).toBe(original);
		expect(get(reopened.charsArray)).toHaveLength(baseline.length);
	});

	it('blocks both import modes without mutating temporary or original data', async () => {
		const store = await import('../store');
		const before = get(store.charsArray);
		const envelope = createCharacterExportEnvelope([]);
		for (const mode of ['replace', 'merge-new'] as const) {
			expect(store.importCharacters(envelope, mode)).toBeNull();
			expect(get(store.charsArray)).toBe(before);
			expect(localStorage.getItem(storageKey)).toBe(original);
		}
	});

	it('leaves recovery and original bytes intact when the confirmed reset fails', async () => {
		const store = await import('../store');
		const before = get(store.charsArray);
		const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
			throw new Error('quota');
		});
		expect(store.resetRejectedStoredCharacters()).toBe(false);
		expect(get(store.charsArray)).toBe(before);
		expect(get(store.charsStorageIssue)?.originalData).toBe(original);
		expect(localStorage.getItem(storageKey)).toBe(original);
		write.mockRestore();
	});

	it('writes a fresh baseline once before lifting recovery and then resumes persistence', async () => {
		const store = await import('../store');
		const baselineIds = get(store.charsArray).map((c) => c.meta.id);
		store.deleteCharacterById(baselineIds[0]);
		const write = vi.spyOn(localStorage, 'setItem');
		expect(store.resetRejectedStoredCharacters()).toBe(true);
		expect(write).toHaveBeenCalledTimes(1);
		expect(get(store.charsStorageIssue)).toBeNull();
		expect(get(store.charsArray).map((c) => c.meta.id)).toEqual(baselineIds);
		store.deleteCharacterById(baselineIds[0]);
		expect(write).toHaveBeenCalledTimes(2);
		expect(JSON.parse(localStorage.getItem(storageKey)!).characters).toHaveLength(
			baselineIds.length - 1
		);
		expect(store.resetRejectedStoredCharacters()).toBe(false);
		write.mockRestore();
	});
});
