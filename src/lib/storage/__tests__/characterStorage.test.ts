import { beforeEach, describe, expect, it, vi } from 'vitest';
import { seedChars } from '$fixtures/characters.js';
import type { CharacterWithSystemData } from '../../../schema/index.js';
import { create5e2014Character } from '../../../schema/system.5e2014.js';
import { create5e2024Character } from '../../../schema/system-5e2024';
import { createShadowdarkCharacter } from '../../../schema/system-shadowdark';
import {
	applyCharacterImport,
	createCharacterExportEnvelope,
	safeParseCharacterExportEnvelope
} from '../../../schema/importExport';
import { installMemoryLocalStorage } from '../../../test-utils/browser.js';
import { loadStoredCharacters, saveStoredCharacters } from '../characterStorage';

vi.mock('$app/env', () => ({
	browser: true
}));

const CHARS_STORAGE_KEY = 'ez-chars.characters.v1';

const cloneCharacters = (characters: CharacterWithSystemData[]) =>
	JSON.parse(JSON.stringify(characters)) as CharacterWithSystemData[];

describe('character storage adapter', () => {
	beforeEach(() => {
		installMemoryLocalStorage();
	});

	it('keeps the ordinary collection separate from the Pages download proof', () => {
		const proofKey = 'ez-chars.dl-proof.characters.v1';
		localStorage.setItem(proofKey, 'invalid proof data');
		expect(loadStoredCharacters([])).toEqual({ characters: [], issue: null });
		expect(saveStoredCharacters([])).toBe(true);
		expect(localStorage.getItem(CHARS_STORAGE_KEY)).toBeTruthy();
		expect(localStorage.getItem(proofKey)).toBe('invalid proof data');
	});

	it('round-trips inactive overrides, independent notes and absent inputs through mixed storage and JSON', () => {
		const deps = (id: string) => ({ createId: () => id, nowIso: () => '2026-12-20T00:00:00.000Z' });
		const old = create5e2014Character({}, deps('2014'));
		const next = create5e2024Character({}, deps('2024'));
		const other = createShadowdarkCharacter({}, deps('other'));
		const note = { id: 'save-note', kind: 'note', origin: 'user', text: 'Shield' } as const;
		old.systemData.abilities.int = { score: 18, mod: 0, modifierSource: 'calculated' };
		old.systemData.skills.Arcana = { bonus: 0, modifierSource: 'manual', proficient: true };
		old.systemData.saves.int = { additionalModifier: -2 };
		old.systemData.annotations = {
			saves: { int: { additionalModifier: { _annotations: { [note.id]: note } } } }
		};
		next.systemData.abilities = { int: { score: 18, modifier: 0, modifierSource: 'calculated' } };
		next.systemData.skills = { arcana: { bonus: 0, modifierSource: 'manual', proficient: true } };
		next.systemData.saves = { int: { additionalModifier: -2 } };
		next.systemData.fieldNotes = { '/systemData/saves/int/additionalModifier': [note] };
		other.systemData.abilities = {
			Strength: { score: 16, modifier: 2, modifierSource: 'calculated' },
			Dexterity: { modifier: 0, modifierSource: 'manual' },
			Wisdom: { score: 14, modifier: 2 }
		};
		other.systemData.fieldNotes = {
			'Strength.score': [{ ...note, id: 'rolled', text: 'Rolled at creation' }],
			'Strength.modifier': [{ ...note, id: 'ring', text: 'Ring effect' }]
		};
		const collection = [old, next, other];
		const expected = structuredClone(collection);
		expect(saveStoredCharacters(collection)).toBe(true);
		const loaded = loadStoredCharacters([]);
		expect(loaded.issue).toBeNull();
		expect(loaded.characters).toEqual(expected);
		const backup = createCharacterExportEnvelope(loaded.characters);
		const parsed = safeParseCharacterExportEnvelope(JSON.parse(JSON.stringify(backup)));
		if (!parsed.success) throw Error('Mixed backup did not parse');
		const restored = applyCharacterImport([], parsed.data, 'replace').characters;
		expect(restored).toEqual(expected);
		expect(saveStoredCharacters(restored)).toBe(true);
		const bytes = localStorage.getItem(CHARS_STORAGE_KEY)!;
		expect(JSON.parse(bytes).characters).toEqual(expected);
		expect(loadStoredCharacters([]).characters).toEqual(expected);
		expect(collection).toEqual(expected);
	});

	it('protects healthy bytes and rejected originals when a character carries inconsistent modifier data', () => {
		const healthy = [create5e2014Character(), create5e2024Character()];
		const backup = createCharacterExportEnvelope(healthy);
		const first = create5e2014Character();
		first.systemData.abilities.str = { modifierSource: 'manual' };
		const second = create5e2024Character();
		second.systemData.skills = { arcana: { additionalModifier: 0.5 } };
		const missing = createShadowdarkCharacter();
		missing.systemData.abilities = { Strength: { modifierSource: 'manual' } };
		const unknown = createShadowdarkCharacter();
		Object.assign(unknown.systemData, {
			abilities: { Wisdom: { modifier: 0, modifierSource: 'unknown' } }
		});
		for (const invalid of [first, second, missing, unknown]) {
			expect(saveStoredCharacters(healthy)).toBe(true);
			const original = localStorage.getItem(CHARS_STORAGE_KEY);
			expect(saveStoredCharacters([invalid])).toBe(false);
			expect(
				safeParseCharacterExportEnvelope({ ...backup, characters: [...healthy, invalid] }).success
			).toBe(false);
			expect(localStorage.getItem(CHARS_STORAGE_KEY)).toBe(original);
			const bytes = JSON.stringify({ version: 1, characters: [...healthy, invalid] });
			localStorage.setItem(CHARS_STORAGE_KEY, bytes);
			expect(loadStoredCharacters([]).issue?.originalData).toBe(bytes);
			expect(localStorage.getItem(CHARS_STORAGE_KEY)).toBe(bytes);
		}
	});

	it('returns fallback characters without an issue when storage is empty', () => {
		const fallback = cloneCharacters(seedChars);

		expect(loadStoredCharacters(fallback)).toEqual({
			characters: fallback,
			issue: null
		});
	});
	it.each(['same edition', 'mixed editions'])(
		'rejects duplicate IDs without overwriting storage: %s',
		(variant) => {
			const first = create5e2014Character({ meta: { id: 'collision' } });
			const second = variant === 'same edition' ? structuredClone(first) : create5e2024Character();
			second.meta.id = first.meta.id;
			const original = JSON.stringify({ version: 1, characters: [first] });
			localStorage.setItem(CHARS_STORAGE_KEY, original);
			expect(saveStoredCharacters([first, second])).toBe(false);
			expect(localStorage.getItem(CHARS_STORAGE_KEY)).toBe(original);
			const duplicateBytes = JSON.stringify({ version: 1, characters: [first, second] });
			localStorage.setItem(CHARS_STORAGE_KEY, duplicateBytes);
			const result = loadStoredCharacters([]);
			expect(result.issue?.originalData).toBe(duplicateBytes);
			expect(result.characters).toEqual([]);
			expect(localStorage.getItem(CHARS_STORAGE_KEY)).toBe(duplicateBytes);
		}
	);

	it('protects the exact mixed collection when a Shadowdark record is invalid', () => {
		const invalid = { ...seedChars.at(-1), systemData: { gear: { entries: [] } } };
		const bytes = JSON.stringify({ version: 1, characters: [...seedChars, invalid] });
		localStorage.setItem(CHARS_STORAGE_KEY, bytes);
		expect(loadStoredCharacters([])).toEqual({
			characters: [],
			issue: { kind: 'invalid_or_outdated', originalData: bytes }
		});
		expect(localStorage.getItem(CHARS_STORAGE_KEY)).toBe(bytes);
	});
	it('saves and loads a versioned character storage envelope', () => {
		const characters = cloneCharacters(seedChars);

		saveStoredCharacters(characters);
		const raw = localStorage.getItem(CHARS_STORAGE_KEY);

		expect(raw).toEqual(expect.any(String));
		expect(JSON.parse(raw ?? '{}')).toMatchObject({
			version: 1,
			characters
		});
		expect(JSON.parse(raw ?? '{}').characters[0]).toMatchObject({
			meta: { schemaVersion: 'dnd5e-2014.schema.v0' },

			systemData: {
				features: [],
				inventory: [],
				notes: [],
				runtimeActions: [],
				currency: {},
				roleplay: {},
				proficiencies: { languages: [], tools: [] }
			}
		});
		expect(loadStoredCharacters([])).toEqual({
			characters,
			issue: null
		});
	});

	it('loads legacy raw character arrays as current storage data', () => {
		const characters = cloneCharacters(seedChars);
		localStorage.setItem(CHARS_STORAGE_KEY, JSON.stringify(characters));

		expect(loadStoredCharacters([])).toEqual({
			characters,
			issue: null
		});
	});

	it('persists and reloads item-linked runtime actions', () => {
		const linkedCharacter = create5e2014Character({
			inventory: [{ category: 'weapons', id: 'item-1', name: 'Longsword', equipped: true }],
			systemData: {
				runtimeActions: [
					{
						id: 'action-1',
						name: 'Longsword',
						source: { kind: 'item', id: 'item-1' }
					}
				]
			}
		});

		saveStoredCharacters([linkedCharacter]);

		expect(loadStoredCharacters([])).toEqual({
			characters: [linkedCharacter],
			issue: null
		});
	});

	it('persists and reloads proficiency identities and priority membership', () => {
		const prioritizedCharacter = create5e2014Character({
			meta: { id: 'prioritized-character' },

			systemData: {
				features: [{ id: 'feature-alert', name: 'Alert' }],
				inventory: [{ category: 'other', id: 'item-rope', name: 'Rope' }],
				race: {
					name: 'Elf',
					traits: [{ featureId: 'trait-darkvision', name: 'Darkvision' }]
				},
				proficiencies: {
					languages: [{ id: 'language-common', name: 'Common' }],
					tools: [{ id: 'tool-navigator', name: "Navigator's tools" }]
				},
				spellcasting: {
					ability: 'int',
					spells: [{ spellId: 'spell-shield', name: 'Shield', level: 1 }]
				},
				collectionPins: {
					inventory: ['item-rope'],
					spells: ['spell-shield'],
					features: ['feature-alert'],
					traits: ['trait-darkvision'],
					languages: ['language-common'],
					tools: ['tool-navigator']
				}
			}
		});

		saveStoredCharacters([prioritizedCharacter]);

		expect(loadStoredCharacters([])).toEqual({
			characters: [prioritizedCharacter],
			issue: null
		});
	});

	it('preserves rejected current-v0 proficiency data that lacks required identities', () => {
		const fallback = cloneCharacters(seedChars);
		const current = create5e2014Character({ meta: { id: 'old-v0-character' } });
		const invalidCurrent = {
			...current,
			systemData: {
				...current.systemData,
				proficiencies: { languages: [{ name: 'Common' }], tools: [] }
			}
		};
		const stored = JSON.stringify({ version: 1, characters: [invalidCurrent] });
		localStorage.setItem(CHARS_STORAGE_KEY, stored);

		expect(loadStoredCharacters(fallback)).toEqual({
			characters: fallback,
			issue: { kind: 'invalid_or_outdated', originalData: stored }
		});
		expect(localStorage.getItem(CHARS_STORAGE_KEY)).toBe(stored);
	});

	it('preserves outdated source data while falling back with a recovery issue', () => {
		const fallback = cloneCharacters(seedChars);
		const firstCharacter = fallback[0];
		const outdatedCharacter = {
			...firstCharacter,
			meta: { ...firstCharacter.meta, schemaVersion: 'dnd5e-2014.v3' }
		};
		const stored = JSON.stringify([outdatedCharacter]);
		localStorage.setItem(CHARS_STORAGE_KEY, stored);

		expect(loadStoredCharacters(fallback)).toEqual({
			characters: fallback,
			issue: { kind: 'invalid_or_outdated', originalData: stored }
		});
		expect(localStorage.getItem(CHARS_STORAGE_KEY)).toBe(stored);
	});

	it('falls back with an issue for invalid JSON', () => {
		const fallback = cloneCharacters(seedChars);
		localStorage.setItem(CHARS_STORAGE_KEY, '{not json');

		expect(loadStoredCharacters(fallback)).toEqual({
			characters: fallback,
			issue: { kind: 'invalid_or_outdated', originalData: '{not json' }
		});
	});

	it('falls back with an issue for unsupported storage envelope versions', () => {
		const fallback = cloneCharacters(seedChars);
		localStorage.setItem(
			CHARS_STORAGE_KEY,
			JSON.stringify({
				version: 2,
				characters: cloneCharacters(seedChars)
			})
		);

		expect(loadStoredCharacters(fallback)).toEqual({
			characters: fallback,
			issue: { kind: 'invalid_or_outdated', originalData: localStorage.getItem(CHARS_STORAGE_KEY) }
		});
	});

	it('falls back with an issue when stored characters fail schema validation', () => {
		const fallback = cloneCharacters(seedChars);
		localStorage.setItem(
			CHARS_STORAGE_KEY,
			JSON.stringify({
				version: 1,
				characters: [
					{
						...cloneCharacters(seedChars)[0],
						systemData: {
							level: 1
						}
					}
				]
			})
		);

		expect(loadStoredCharacters(fallback)).toEqual({
			characters: fallback,
			issue: { kind: 'invalid_or_outdated', originalData: localStorage.getItem(CHARS_STORAGE_KEY) }
		});
	});

	it('treats an empty stored string as rejected data rather than empty storage', () => {
		localStorage.setItem(CHARS_STORAGE_KEY, '');
		expect(loadStoredCharacters([]).issue).toEqual({
			kind: 'invalid_or_outdated',
			originalData: ''
		});
	});

	it('reports failed writes without deleting the original', () => {
		localStorage.setItem(CHARS_STORAGE_KEY, 'original');
		const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
			throw new Error('quota');
		});
		expect(saveStoredCharacters(cloneCharacters(seedChars))).toBe(false);
		expect(localStorage.getItem(CHARS_STORAGE_KEY)).toBe('original');
		setItem.mockRestore();
	});

	it('keeps storage read failures in recovery without inventing original bytes', () => {
		const getItem = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
			throw new Error('unavailable');
		});
		expect(loadStoredCharacters([]).issue).toEqual({
			kind: 'invalid_or_outdated',
			originalData: null
		});
		getItem.mockRestore();
	});
});
