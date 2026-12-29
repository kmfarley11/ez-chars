import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import {
	applyCharacterImport,
	is5e2014Character,
	is5e2024Character,
	isShadowdarkCharacter,
	safeParseCharacterExportEnvelope
} from '../../schema';
import { seedChars } from '../characters';
import { rehearsalStressExamples } from '../historical-examples';
import { rehearsalBackup } from './rehearsal';

it('prepares nine distinct v1 cases without changing roster or historical inputs', () => {
	const originals = structuredClone([seedChars, rehearsalStressExamples]);
	const backup = rehearsalBackup();
	const json = JSON.stringify(backup, null, '\t') + '\n';
	expect(JSON.stringify(rehearsalBackup(), null, '\t') + '\n').toBe(json);
	expect(backup.characters.map((c) => c.meta.id)).toEqual([
		'char-5e-2014-wizard',
		'rehearsal-sidekick',
		'char-5e-2014-saturated',
		'char-5e-2024-representative',
		'char-5e-2024-sparse',
		'char-5e-2024-saturated',
		'char-shadowdark-crawler',
		'char-shadowdark-hireling',
		'char-shadowdark-saturated'
	]);
	const reviewed = safeParseCharacterExportEnvelope(JSON.parse(json));
	if (!reviewed.success) throw new Error('Rehearsal file failed import review');
	const restored = applyCharacterImport([], reviewed.data, 'replace');
	expect(restored).toStrictEqual({
		characters: backup.characters,
		addedCount: 9,
		skippedDuplicateCount: 0
	});
	expect(
		restored.characters.map((c) =>
			isShadowdarkCharacter(c) ? c.systemData.currentHp : c.systemData.combat?.hitPoints?.current
		)
	).toEqual([20, 6, 41, 20, 8, 22, 13, 3, 7]);
	const [, sidekick, adventurer, , pip, archivist, , nell, ira] = restored.characters;
	if (
		!is5e2014Character(sidekick) ||
		!is5e2014Character(adventurer) ||
		!is5e2024Character(pip) ||
		!is5e2024Character(archivist) ||
		!isShadowdarkCharacter(nell) ||
		!isShadowdarkCharacter(ira)
	)
		throw new Error('Wrong system in rehearsal');
	expect(sidekick.systemData.classes).toEqual([]);
	expect(Object.values(sidekick.systemData.abilities)).toEqual([{}, {}, {}, {}, {}, {}]);
	expect(sidekick.systemData).not.toHaveProperty('spellcasting');
	expect(sidekick.systemData.runtimeActions.map((a) => a.name)).toEqual(['Guard']);
	expect(pip.systemData).not.toHaveProperty('classes');
	expect(pip.systemData).not.toHaveProperty('abilities');
	expect(pip.systemData.combat?.hitPoints).not.toHaveProperty('max');
	expect(nell.systemData.identity).not.toHaveProperty('className');
	expect(nell.systemData.gear).not.toHaveProperty('capacity');
	expect(nell.systemData).not.toHaveProperty('abilities');
	for (const stress of [adventurer, archivist, ira]) {
		const [first, second] = stress.systemData.notes.slice(-2);
		expect(first.id).not.toBe(second.id);
		const body = 'text' in first ? first.text : first.body;
		expect(body.length).toBeGreaterThan(150);
		expect('text' in second ? second.text : second.body).toBe(body);
	}
	expect(
		adventurer.systemData.inventory.find((i) => i.name === 'Random rock')?.annotations?.[0].text
	).toContain('sage');
	expect(
		archivist.systemData.inventory.find((i) => i.name === 'Travel pack')?.annotations?.[0].text
	).toContain('outer pocket');
	expect(
		ira.systemData.gear.entries.find((i) => i.name === 'Survey supply 17')?.annotations?.[0].text
	).toContain('blue chalk');
	expect([seedChars, rehearsalStressExamples]).toStrictEqual(originals);
	expect(seedChars).toHaveLength(14);
	if (process.env.BL072_BACKUP_OUT) writeFileSync(process.env.BL072_BACKUP_OUT, json, 'utf8');
});
