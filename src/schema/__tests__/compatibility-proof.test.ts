import { expect, it } from 'vitest';
import { characterExportEnvelopeSchema } from '../importExport';
import {
	safeParseStoredCharacterDocuments as readCollection,
	serializeStoredCharacterDocuments
} from '../storedCharacters';
import { seedChars } from '../../fixtures/characters';
import { finalV0Document5e2014Schema } from '../zod';
import { finalV0Document5e2024Schema } from '../zod/system-5e2024';
import { finalV0ShadowdarkSchema } from '../system-shadowdark';
import { proofBackup } from './compatibility-proof';

it('moves only the tag, preserving every field through repeated reads and mixed restore', () => {
	const backup = proofBackup();
	const original = structuredClone(backup);
	expect(backup.characters.every((c) => c.meta.schemaVersion.endsWith('.v0'))).toBe(true);
	const expected = structuredClone(backup.characters).map((doc) => ({
		...doc,
		meta: { ...doc.meta, schemaVersion: doc.meta.schemaVersion.replace(/v0$/, 'v1') }
	}));

	const migrated = readCollection(backup.characters);
	expect(migrated).toMatchObject({ success: true });
	if (!migrated.success) throw new Error('Valid v0 input rejected');
	expect(migrated.data).toStrictEqual(expected);
	const mixed = backup.characters.map((doc, i) => (i % 2 ? migrated.data[i] : doc));
	const reviewed = characterExportEnvelopeSchema.parse(
		JSON.parse(JSON.stringify({ ...backup, characters: mixed }))
	);
	const restored = readCollection(reviewed.characters);
	if (!restored.success) throw new Error('Mixed backup rejected');
	expect(restored.data).toStrictEqual(expected);
	expect(readCollection(serializeStoredCharacterDocuments(restored.data))).toStrictEqual(restored);
	expect(backup).toStrictEqual(original);
	expect(proofBackup()).toStrictEqual(original);
	expect(readCollection(seedChars).success).toBe(true);
});

const [tamsin, , , mira, , , vale] = proofBackup().characters;

it('rejects earlier 2014 rules versions at the migration boundary', () => {
	const other = { ...tamsin, system: { ...tamsin.system, version: 'unknown' } };

	expect(readCollection([other]).success).toBe(false);
});

for (const doc of [tamsin, mira, vale]) {
	it(
		doc.system.id + ' checks both sides of the transition, including rules and nested structure',
		() => {
			const result = readCollection([doc]);
			if (!result.success) throw new Error('Valid document rejected');
			const [v1] = result.data;
			const previous = {
				'dnd5e-2014': finalV0Document5e2014Schema,
				'dnd5e-2024': finalV0Document5e2024Schema,
				shadowdark: finalV0ShadowdarkSchema
			}[doc.system.id];
			expect(previous.safeParse(doc).success).toBe(true);
			expect(previous.safeParse(v1).success).toBe(false);
			// Exercise the runtime guard for stale JavaScript callers, bypassing TypeScript only.
			expect(() => Reflect.apply(serializeStoredCharacterDocuments, undefined, [[doc]])).toThrow();

			expect(serializeStoredCharacterDocuments([v1])).toStrictEqual([v1]);
			for (const value of [doc, v1]) {
				for (const [index, invalid] of [
					{ ...value, system: { ...value.system, version: 'different release' } },
					{ ...value, systemData: { ...value.systemData, obsolete: true } },
					{ ...value, systemData: { ...value.systemData, identity: { name: 99 } } },
					{ ...value, meta: { ...value.meta, schemaVersion: '0.0.1' } },
					{ ...value, meta: { ...value.meta, schemaVersion: value.system.id + '.schema.v2' } }
				].entries()) {
					expect(
						readCollection([invalid]).success,
						value.meta.schemaVersion + ' case ' + index
					).toBe(false);
				}
			}
		}
	);
}
