import { describe, expect, it } from 'vitest';
import { seedChars } from '../../fixtures/characters';
import {
	applyCharacterImport,
	CHARACTER_EXPORT_KIND,
	CHARACTER_EXPORT_VERSION,
	createCharacterExportEnvelope,
	safeParseCharacterExportEnvelope
} from '../importExport';
import {
	CHARACTER_DATA_VERSION_5E2014,
	create5e2014Character,
	parse5e2014CharacterDocument
} from '../system.5e2014';

describe('character import/export envelope', () => {
	it('preserves absent, cleared and ordered 2014 conditions through JSON restore', () => {
		const characters = [undefined, [], ['Prone', 'Hidden, briefly', 'Prone', '']].map(
			(names, index) => {
				const character = create5e2014Character({ meta: { id: `conditions-${index}` } });
				if (names !== undefined) character.systemData.combat.conditions = names;
				return character;
			}
		);
		expect(characters[0].systemData.combat).not.toHaveProperty('conditions');
		const envelope = JSON.parse(JSON.stringify(createCharacterExportEnvelope(characters)));
		const parsed = safeParseCharacterExportEnvelope(envelope);
		expect(parsed.success).toBe(true);
		if (parsed.success) {
			expect(applyCharacterImport([], parsed.data, 'replace').characters).toStrictEqual(characters);
		}
	});

	it('creates a parseable versioned backup envelope for character documents', () => {
		const envelope = createCharacterExportEnvelope(seedChars);
		const parsed = safeParseCharacterExportEnvelope(envelope);

		expect(envelope.kind).toBe(CHARACTER_EXPORT_KIND);
		expect(envelope.version).toBe(CHARACTER_EXPORT_VERSION);
		expect(envelope.app?.name).toBe('ez-chars');
		expect(envelope.exportedAt).toEqual(expect.any(String));
		expect(parsed.success).toBe(true);
		if (parsed.success) {
			expect(parsed.data.characters).toHaveLength(seedChars.length);
			expect(parsed.data.characters).toEqual(envelope.characters);
		}
	});

	it('rejects raw character arrays because imports require the public backup envelope', () => {
		expect(safeParseCharacterExportEnvelope(seedChars).success).toBe(false);
	});

	it('rejects unsupported envelope versions', () => {
		const envelope = {
			...createCharacterExportEnvelope(seedChars),
			version: CHARACTER_EXPORT_VERSION + 1
		};

		expect(safeParseCharacterExportEnvelope(envelope).success).toBe(false);
	});

	it('rejects envelopes containing invalid character documents', () => {
		const [firstCharacter] = seedChars;
		const envelope = {
			...createCharacterExportEnvelope([firstCharacter]),
			characters: [
				{
					...firstCharacter,
					systemData: {
						level: 1
					}
				}
			]
		};

		expect(safeParseCharacterExportEnvelope(envelope).success).toBe(false);
	});

	it('rejects envelopes containing retired experimental character data', () => {
		const current = create5e2014Character();
		const retired = {
			...current,
			meta: { ...current.meta, schemaVersion: 'dnd5e-2014.v3' }
		};
		const imported = safeParseCharacterExportEnvelope({
			kind: CHARACTER_EXPORT_KIND,
			version: CHARACTER_EXPORT_VERSION,
			exportedAt: '2026-07-18T12:00:00Z',
			characters: [retired]
		});

		expect(imported.success).toBe(false);
	});

	it('round-trips current item-linked runtime actions', () => {
		const linkedCharacter = create5e2014Character({
			meta: { id: 'linked-character' },

			systemData: {
				inventory: [{ category: 'weapons', id: 'item-1', name: 'Longsword', equipped: true }],
				runtimeActions: [
					{
						id: 'action-1',
						name: 'Longsword',
						notes: '1d8 slashing',
						source: { kind: 'item', id: 'item-1' }
					}
				]
			}
		});

		const envelope = createCharacterExportEnvelope([linkedCharacter]);
		const imported = safeParseCharacterExportEnvelope(envelope);

		expect(linkedCharacter.meta.schemaVersion).toBe(CHARACTER_DATA_VERSION_5E2014);
		expect(parse5e2014CharacterDocument(linkedCharacter)).toEqual(linkedCharacter);
		expect(imported).toMatchObject({
			success: true,
			data: {
				characters: [
					{
						systemData: {
							runtimeActions: [{ id: 'action-1', source: { kind: 'item', id: 'item-1' } }]
						}
					}
				]
			}
		});
	});

	it('round-trips stable proficiency identities and collection priority state', () => {
		const prioritized = create5e2014Character({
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

		const envelope = createCharacterExportEnvelope([prioritized]);
		const imported = safeParseCharacterExportEnvelope(envelope);

		expect(imported).toMatchObject({
			success: true,
			data: {
				characters: [
					{
						systemData: {
							proficiencies: {
								languages: [{ id: 'language-common', name: 'Common' }],
								tools: [{ id: 'tool-navigator', name: "Navigator's tools" }]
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
					}
				]
			}
		});
	});

	it('replaces all current characters with imported characters', () => {
		const currentCharacter = create5e2014Character({
			name: 'Current Character',
			meta: {
				id: 'current-character'
			}
		});
		const importedCharacter = create5e2014Character({
			name: 'Imported Character',
			meta: {
				id: 'imported-character'
			}
		});
		const envelope = createCharacterExportEnvelope([importedCharacter]);

		const result = applyCharacterImport([currentCharacter], envelope, 'replace');

		expect(result).toEqual({
			characters: [importedCharacter],
			addedCount: 1,
			skippedDuplicateCount: 0
		});
	});

	it('merges only new imported characters and skips duplicate ids', () => {
		const currentCharacter = create5e2014Character({
			name: 'Current Character',
			meta: {
				id: 'current-character'
			}
		});
		const duplicateExistingCharacter = create5e2014Character({
			name: 'Duplicate Existing Character',
			meta: {
				id: 'current-character'
			}
		});
		const newImportedCharacter = create5e2014Character({
			name: 'New Imported Character',
			meta: {
				id: 'new-imported-character'
			}
		});
		const duplicateInsideImport = create5e2014Character({
			name: 'Duplicate Inside Import',
			meta: {
				id: 'new-imported-character'
			}
		});
		const envelope = {
			...createCharacterExportEnvelope([]),
			characters: [duplicateExistingCharacter, newImportedCharacter, duplicateInsideImport]
		};
		expect(safeParseCharacterExportEnvelope(envelope).success).toBe(true);
		expect(() => applyCharacterImport([currentCharacter], envelope, 'replace')).toThrow(
			'Duplicate character IDs'
		);

		const result = applyCharacterImport([currentCharacter], envelope, 'merge-new');

		expect(result.characters.map((character) => character.meta.id)).toEqual([
			'current-character',
			'new-imported-character'
		]);
		expect(result.addedCount).toBe(1);
		expect(result.skippedDuplicateCount).toBe(2);
	});
});
