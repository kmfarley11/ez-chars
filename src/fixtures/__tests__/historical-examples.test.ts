import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
	createCharacterExportEnvelope,
	safeParseCharacterExportEnvelope,
	safeParseStoredCharacterDocuments
} from '../../schema';
import {
	historical2014Examples,
	historicalExamples,
	rehearsalStressExamples
} from '../historical-examples';

const REHEARSAL_BACKUP_TIMESTAMP = '2026-12-23T00:00:00.000Z';
const REHEARSAL_BACKUP_PATH = resolve(process.cwd(), 'src/fixtures/rehearsal-stress-backup.json');

describe('isolated historical and stress rehearsal examples', () => {
	it('retains all eleven original review examples with unique identities', () => {
		expect(historical2014Examples).toHaveLength(5);
		expect(historicalExamples).toHaveLength(11);
		expect(safeParseStoredCharacterDocuments(historicalExamples).success).toBe(true);
		expect(historicalExamples.map((character) => character.meta.id)).toEqual([
			'char-bryltin',
			'char-zindra',
			'char-001',
			'char-002',
			'char-5e-2014-saturated',
			'char-5e-2024-representative',
			'char-5e-2024-sparse',
			'char-5e-2024-saturated',
			'char-shadowdark-crawler',
			'char-shadowdark-hireling',
			'char-shadowdark-saturated'
		]);
	});

	it('produces a valid reproducible three-system stress rehearsal backup matching the on-disk artifact', () => {
		expect(rehearsalStressExamples.map((character) => character.meta.id)).toEqual([
			'char-5e-2014-saturated',
			'char-5e-2024-saturated',
			'char-shadowdark-saturated'
		]);
		const envelope = {
			...createCharacterExportEnvelope(rehearsalStressExamples),
			exportedAt: REHEARSAL_BACKUP_TIMESTAMP
		};
		const serialized = `${JSON.stringify(envelope, null, '\t')}\n`;

		const parsed = safeParseCharacterExportEnvelope(JSON.parse(serialized));
		expect(parsed.success).toBe(true);
		if (parsed.success) {
			expect(parsed.data.characters).toHaveLength(3);
			expect(parsed.data.characters.map((character) => character.system.id)).toEqual([
				'dnd5e-2014',
				'dnd5e-2024',
				'shadowdark'
			]);
		}

		// Assert unconditional parity with the committed archive-safe rehearsal backup file.
		const onDisk = JSON.parse(readFileSync(REHEARSAL_BACKUP_PATH, 'utf8'));
		expect(onDisk).toEqual({
			...envelope,
			characters: envelope.characters.map((c) => ({
				...c,
				meta: { ...c.meta, schemaVersion: c.system.id + '.schema.v0' }
			}))
		});
		expect(safeParseCharacterExportEnvelope(onDisk)).toStrictEqual({
			success: true,
			data: JSON.parse(serialized)
		});
	});
});
