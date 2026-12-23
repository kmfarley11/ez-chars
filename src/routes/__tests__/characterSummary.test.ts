import { describe, expect, it } from 'vitest';
import {
	filterCharacterSummaries,
	formatCharacterName,
	formatClassSummary,
	formatSystemLabel,
	formatTimestamp,
	homeSystemFilterOptions,
	toCharacterSummary
} from '../characterSummary.js';
import {
	create5e2014Character,
	create5e2024Character,
	createShadowdarkCharacter
} from '../../schema/index.js';
import { SYSTEM_ID_5E2014 } from '../../schema/versions.5e2014.js';
import { SYSTEM_ID_5E2024 } from '../../schema/versions-5e2024';
import { SHADOWDARK_ID } from '../../schema/system-shadowdark';

describe('characterSummary view-model projection', () => {
	describe('formatCharacterName', () => {
		it('returns trimmed name when present', () => {
			expect(formatCharacterName('  Valeros  ', 'char-123')).toBe('Valeros');
		});

		it('falls back to identifier when name is undefined', () => {
			expect(formatCharacterName(undefined, 'char-123')).toBe('char-123');
		});

		it('falls back to identifier when name is empty or whitespace only', () => {
			expect(formatCharacterName('', 'char-123')).toBe('char-123');
			expect(formatCharacterName('   ', 'char-123')).toBe('char-123');
		});
	});

	describe('formatSystemLabel', () => {
		it('returns human-readable label for 5e 2014', () => {
			expect(formatSystemLabel(SYSTEM_ID_5E2014)).toBe('D&D 5e (2014)');
		});

		it('returns system id for unknown system', () => {
			expect(formatSystemLabel('pathfinder-2e')).toBe('pathfinder-2e');
		});

		it('returns fallback for empty or missing system id', () => {
			expect(formatSystemLabel('')).toBe('Unknown System');
			expect(formatSystemLabel(undefined)).toBe('Unknown System');
		});
	});

	describe('formatClassSummary', () => {
		it('shows authored 2024 classes without inventing an unknown level', () => {
			const character = create5e2024Character({
				systemData: {
					classes: [
						{ id: 'a', name: 'Wizard', level: 4 },
						{ id: 'b', name: 'Fighter' }
					]
				}
			});
			expect(formatClassSummary(character)).toBe('Wizard 4, Fighter');
		});
		it('formats single class with level', () => {
			const char = create5e2014Character({
				systemData: {
					classes: [{ name: 'Fighter', level: 3 }]
				}
			});
			expect(formatClassSummary(char)).toBe('Fighter 3');
		});

		it('formats multi-class with levels', () => {
			const char = create5e2014Character({
				systemData: {
					classes: [
						{ name: 'Paladin', level: 5 },
						{ name: 'Sorcerer', level: 2 }
					]
				}
			});
			expect(formatClassSummary(char)).toBe('Paladin 5, Sorcerer 2');
		});

		it('returns em-dash when classes array is empty or absent', () => {
			const emptyChar = create5e2014Character({
				systemData: { classes: [] }
			});
			expect(formatClassSummary(emptyChar)).toBe('—');

			expect(formatClassSummary(create5e2024Character())).toBe('—');
		});
	});

	describe('formatTimestamp', () => {
		it('formats ISO timestamp into human-readable date string in UTC', () => {
			expect(formatTimestamp('2026-03-30T12:00:00.000Z')).toBe('Mar 30, 2026');
		});

		it('returns em-dash for undefined or empty timestamp', () => {
			expect(formatTimestamp(undefined)).toBe('—');
			expect(formatTimestamp('')).toBe('—');
		});

		it('returns raw string if not a valid ISO date', () => {
			expect(formatTimestamp('invalid-date')).toBe('invalid-date');
		});
	});

	describe('toCharacterSummary', () => {
		it('derives a complete summary from character document', () => {
			const character = create5e2014Character({
				meta: {
					id: 'char-abc-123',
					createdAt: '2026-01-15T08:00:00.000Z',
					updatedAt: '2026-03-30T14:30:00.000Z'
				},

				system: {
					id: SYSTEM_ID_5E2014
				},
				systemData: {
					identity: {
						name: 'Gimli'
					},
					classes: [{ name: 'Fighter', level: 5 }]
				}
			});

			const summary = toCharacterSummary(character);
			expect(summary).toEqual({
				id: 'char-abc-123',
				name: 'Gimli',
				systemId: SYSTEM_ID_5E2014,
				systemLabel: 'D&D 5e (2014)',
				classSummary: 'Fighter 5',
				updatedAt: 'Mar 30, 2026',
				updatedAtRaw: '2026-03-30T14:30:00.000Z',
				createdAt: 'Jan 15, 2026',
				createdAtRaw: '2026-01-15T08:00:00.000Z',
				raw: character
			});
		});

		it('handles missing identity name by falling back to character id', () => {
			const character = create5e2024Character({
				meta: {
					id: 'char-unnamed-456',
					schemaVersion: 'dnd5e-2024.schema.v0',
					createdAt: '2026-02-01T00:00:00.000Z',
					updatedAt: '2026-02-01T00:00:00.000Z'
				},
				systemData: { identity: {}, inventory: [], runtimeActions: [], notes: [] }
			});

			const summary = toCharacterSummary(character);
			expect(summary.name).toBe('char-unnamed-456');
			expect(summary.systemLabel).toBe('D&D 5e (2024)');
			expect(summary.classSummary).toBe('—');
		});
	});

	describe('homeSystemFilterOptions and summary filtering', () => {
		const dnd2014Multiclass = toCharacterSummary(
			create5e2014Character({
				meta: {
					id: 'hidden-id-alpha',
					createdAt: '2026-01-10T00:00:00.000Z',
					updatedAt: '2026-03-15T00:00:00.000Z'
				},
				systemData: {
					identity: { name: 'Theren Vael' },
					classes: [
						{ name: 'Wizard', level: 2 },
						{ name: 'Fighter', level: 1 }
					],
					notes: [{ id: 'n-1', title: 'Secret', body: 'Vault phrase obsidian', kind: 'quick' }]
				}
			})
		);

		const dnd2024Fighter = toCharacterSummary(
			create5e2024Character({
				meta: {
					id: 'hidden-id-beta',
					createdAt: '2026-02-01T00:00:00.000Z',
					updatedAt: '2026-04-01T00:00:00.000Z'
				},
				systemData: {
					identity: { name: 'Mira Voss' },
					classes: [{ id: 'c-1', name: 'Fighter', level: 4 }],
					notes: [{ id: 'n-2', title: 'Lore', body: 'Chronicle note' }]
				}
			})
		);

		const shadowdarkFighter = toCharacterSummary(
			createShadowdarkCharacter(
				{
					identity: { name: 'Vale Flint', className: 'Fighter', level: 2 },
					notes: [{ id: 'n-3', text: 'Cistern ledge' }]
				},
				{
					createId: () => 'hidden-id-gamma',
					nowIso: () => '2026-05-20T00:00:00.000Z'
				}
			)
		);

		const shadowdarkSparse = toCharacterSummary(
			createShadowdarkCharacter(
				{
					identity: { name: 'Nell Reed' },
					notes: [{ id: 'n-4', text: 'Lower bridge signal' }]
				},
				{
					createId: () => 'hidden-id-delta',
					nowIso: () => '2026-06-05T00:00:00.000Z'
				}
			)
		);

		const unnamedFallback = toCharacterSummary(
			create5e2024Character({
				meta: {
					id: 'fallback-scout-99',
					createdAt: '2026-07-01T00:00:00.000Z',
					updatedAt: '2026-07-01T00:00:00.000Z'
				},
				systemData: { identity: {}, classes: [], inventory: [], runtimeActions: [], notes: [] }
			})
		);

		const allSummaries = [
			dnd2014Multiclass,
			dnd2024Fighter,
			shadowdarkFighter,
			shadowdarkSparse,
			unnamedFallback
		];

		it('exposes the three supported systems with their existing display labels', () => {
			expect(homeSystemFilterOptions).toEqual([
				{ key: SYSTEM_ID_5E2014, label: 'D&D 5e (2014)' },
				{ key: SYSTEM_ID_5E2024, label: 'D&D 5e (2024)' },
				{ key: SHADOWDARK_ID, label: 'Shadowdark' }
			]);
		});

		it('returns all summaries in original order when filters are empty or whitespace-only', () => {
			expect(filterCharacterSummaries(allSummaries)).toEqual(allSummaries);
			expect(filterCharacterSummaries(allSummaries, { systems: [], query: '   \t\n ' })).toEqual(
				allSummaries
			);
		});

		it('filters by one or multiple systems while preserving list order', () => {
			expect(
				filterCharacterSummaries(allSummaries, { systems: [SYSTEM_ID_5E2024] }).map((s) => s.id)
			).toEqual(['hidden-id-beta', 'fallback-scout-99']);

			expect(
				filterCharacterSummaries(allSummaries, {
					systems: [SYSTEM_ID_5E2014, SHADOWDARK_ID]
				}).map((s) => s.id)
			).toEqual(['hidden-id-alpha', 'hidden-id-gamma', 'hidden-id-delta']);
		});

		it('combines multi-system choices with trimmed case-insensitive substrings including multiclass text', () => {
			const matches = filterCharacterSummaries(allSummaries, {
				systems: [SYSTEM_ID_5E2014, SHADOWDARK_ID],
				query: '  FiGh  '
			});

			expect(matches.map((s) => s.id)).toEqual(['hidden-id-alpha', 'hidden-id-gamma']);
		});

		it('matches sparse character names and displayed fallback identifiers', () => {
			expect(
				filterCharacterSummaries(allSummaries, {
					systems: [SHADOWDARK_ID],
					query: 'NELL'
				}).map((s) => s.id)
			).toEqual(['hidden-id-delta']);

			expect(
				filterCharacterSummaries(allSummaries, {
					query: 'SCOUT-99'
				}).map((s) => s.id)
			).toEqual(['fallback-scout-99']);
		});

		it('does not match hidden identifiers, notes, system labels, dates, or cross-field boundaries', () => {
			expect(filterCharacterSummaries(allSummaries, { query: 'hidden-id-alpha' })).toEqual([]);
			expect(filterCharacterSummaries(allSummaries, { query: 'obsidian' })).toEqual([]);
			expect(filterCharacterSummaries(allSummaries, { query: 'Lower bridge' })).toEqual([]);
			expect(filterCharacterSummaries(allSummaries, { query: 'Shadowdark' })).toEqual([]);
			expect(filterCharacterSummaries(allSummaries, { query: '2014' })).toEqual([]);
			expect(filterCharacterSummaries(allSummaries, { query: 'Mar 15' })).toEqual([]);
			expect(filterCharacterSummaries(allSummaries, { query: '2026' })).toEqual([]);
			expect(filterCharacterSummaries(allSummaries, { query: 'Vael Wizard' })).toEqual([]);
		});
	});
});
