import { describe, it, expect } from 'vitest';
import { createShadowdarkCharacter, shadowdarkDocumentSchema } from '../system-shadowdark';
import { shadowdarkExamples, crawler } from '../../fixtures/characters-shadowdark';
import { createSheetSession } from '../../lib/systems/shadowdark/sheet-session';
import {
	createCharacterExportEnvelope,
	safeParseCharacterExportEnvelope,
	applyCharacterImport
} from '../importExport';
import {
	safeParseStoredCharacterDocuments,
	serializeStoredCharacterDocuments
} from '../storedCharacters';
import { create5e2014Character } from '../system.5e2014';
import { create5e2024Character } from '../system-5e2024';

describe('Shadowdark pre-playtest documents', () => {
	it('preserves earlier entries, explicit choices and independent ability notes without defaults', () => {
		const abilities = {
			Strength: { score: 14, modifier: 2 },
			Dexterity: { modifier: 0 },
			Constitution: { modifier: 0, modifierSource: 'manual' },
			Wisdom: { score: 16, modifier: 2, modifierSource: 'calculated' },
			Charisma: { modifierSource: 'calculated' }
		} as const;
		const fieldNotes = {
			'Strength.score': [{ id: 's', origin: 'user', kind: 'note', text: 'Rolled' }],
			'Strength.modifier': [{ id: 'm', origin: 'user', kind: 'note', text: 'Blessed' }]
		};
		const original = shadowdarkExamples[0];
		const doc = { ...original, systemData: { ...original.systemData, abilities, fieldNotes } };
		expect(shadowdarkDocumentSchema.parse(doc)).toStrictEqual(doc);
	});

	it.each([
		{ score: 10, modifierSource: 'manual' },
		{ modifier: 2, modifierSource: 'auto' },
		{ modifier: 2, calculated: 2 }
	])('rejects inconsistent ability data %o', (Strength) => {
		const original = shadowdarkExamples[0];
		const systemData = { ...original.systemData, abilities: { Strength } };
		expect(shadowdarkDocumentSchema.safeParse({ ...original, systemData }).success).toBe(false);
	});

	it('keeps unknown values absent and preserves authored zero across repeated round trips', () => {
		const empty = createShadowdarkCharacter();
		expect(empty.systemData.currentHp).toBeUndefined();
		expect(empty.systemData.gear.capacity).toBeUndefined();
		const chars = [
			empty,
			createShadowdarkCharacter({ currentHp: 0, gear: { entries: [], capacity: 0 } }),
			...shadowdarkExamples
		];
		const hydrate = () =>
			safeParseStoredCharacterDocuments(
				JSON.parse(JSON.stringify(serializeStoredCharacterDocuments(chars)))
			);
		expect(hydrate()).toEqual({ success: true, data: chars });
		expect(
			chars.map((c) => shadowdarkDocumentSchema.parse(shadowdarkDocumentSchema.parse(c)))
		).toEqual(chars);
	});
	it('rejects incompatible releases, extra data, negative costs and repeated row identities', () => {
		const c = shadowdarkExamples[0];
		for (const invalid of [
			{ ...c, meta: { ...c.meta, schemaVersion: 'shadowdark.schema.v2' } },
			{ ...c, system: { ...c.system, version: 'future' } },
			{ ...c, systemData: { ...c.systemData, usedSlots: 3 } },
			{
				...c,
				systemData: {
					...c.systemData,
					gear: { entries: [{ id: 'item', name: 'Rope', slots: -1 }] }
				}
			},
			{
				...c,
				systemData: {
					...c.systemData,
					capabilities: [...c.systemData.capabilities, ...c.systemData.capabilities]
				}
			}
		])
			expect(safeParseStoredCharacterDocuments([invalid]).success).toBe(false);
	});
	it('keeps field and row notes with their owners after edits and rejects stale edits after removal', () => {
		let data = structuredClone(crawler);
		const session = createSheetSession({
			read: () => data,
			write: (next) => {
				data = next;
				return true;
			}
		});
		const hp = session.openField('currentHp')!;
		expect(hp.commit!(data.currentHp, -1).ok).toBe(false);
		expect(data.currentHp).toBe(crawler.currentHp);
		const note = {
			id: 'test-note',
			origin: 'user' as const,
			kind: 'note' as const,
			text: 'Watch the ledge.'
		};
		const field = session.openField('Strength.modifier')!;
		expect(field.showPositiveSign).toBe(true);
		expect(session.openField('Strength.score')?.showPositiveSign).toBeFalsy();
		expect(field.notes!.commit({ before: undefined, after: note }).ok).toBe(true);
		expect(field.commit!(2, -1).ok).toBe(true);
		const item = session.detail('vale-rope')!.fields[0];
		expect(item.notes!.commit({ before: undefined, after: note }).ok).toBe(true);
		expect(item.commit!('Knotted line', 'Braided line').ok).toBe(true);
		expect(item.notes!.read()).toEqual([note]);
		expect(data.gear.entries[1].annotations).toBeUndefined();
		session.removeGear('vale-rope');
		expect(item.notes!.commit({ before: undefined, after: note }).ok).toBe(false);
		expect(createShadowdarkCharacter(data).systemData.fieldNotes?.['Strength.modifier']).toEqual([
			note
		]);
	});
	it('reviews an entire three-system backup and applies distinct character identities', () => {
		const chars = [create5e2014Character(), create5e2024Character(), ...shadowdarkExamples];
		const envelope = createCharacterExportEnvelope(chars);
		const parsed = safeParseCharacterExportEnvelope(JSON.parse(JSON.stringify(envelope)));
		if (!parsed.success) throw new Error('Mixed backup rejected');
		expect(applyCharacterImport([], parsed.data, 'replace').characters).toEqual(chars);
		const repeated = {
			...envelope,
			characters: [
				...chars,
				{ ...shadowdarkExamples[0], meta: { ...shadowdarkExamples[0].meta, id: chars[0].meta.id } }
			]
		};
		expect(() => applyCharacterImport([], repeated, 'replace')).toThrow(/Duplicate/);
		expect(applyCharacterImport([], repeated, 'merge-new').skippedDuplicateCount).toBe(1);
		expect(
			safeParseCharacterExportEnvelope({
				...envelope,
				characters: [...chars, { ...shadowdarkExamples[0], systemData: {} }]
			}).success
		).toBe(false);
	});
});
