import { describe, expect, it } from 'vitest';
import {
	representativeCharacter5e2024 as mira,
	sparseCharacter5e2024 as pip
} from '../../../../../fixtures/characters-5e2024';
import { seedChars } from '../../../../../fixtures/characters';
import { is5e2014Character } from '../../../../../schema/storedCharacters';
import { safeParse5e2024CharacterDocument } from '../../../../../schema/system-5e2024';
import { abilityModifier, checkModifier } from '../../../dnd5e-modifiers';
import { createSheetEditSession } from '../sheet-edit-session';
import { formatFieldValue } from '$lib/utils/gridContentHelpers';

function setup(fixture = mira) {
	let character = structuredClone(fixture);
	let reject = false;
	const writes: (typeof character)[] = [];
	const session = createSheetEditSession(
		{
			read: () => character,
			reject: () => reject,
			write: (next) => {
				writes.push(next);
				character = next;
			}
		},
		{ createId: () => 'proof-id', nowIso: () => '2026-12-19T12:00:00.000Z' }
	);
	return {
		session,
		writes,
		read: () => character,
		reject: (value: boolean) => {
			reject = value;
		}
	};
}

const detail = (scope: ReturnType<typeof setup>, ...keys: string[]) =>
	scope.session.buildGrid({ title: 'Intelligence', data: scope.session.project(keys) })!.fields;

describe('focused modifier edits', () => {
	const ability = (scope: ReturnType<typeof setup>) =>
		detail(scope, 'abilities.int.score', 'abilities.int.modifier');
	const skill = (scope: ReturnType<typeof setup>) =>
		detail(scope, 'skills.arcana.proficient', 'skills.arcana.expertise', 'skills.arcana.bonus');
	it('puts the final roll last and keeps the tooltip in sync with Detail for skills and saves', () => {
		const scope = setup();
		for (const key of ['skills.arcana.bonus', 'saves.int.bonus']) {
			const [adjustment, roll] = detail(scope, key);
			expect([adjustment.label, roll.label]).toEqual(['Additional modifier', 'Roll modifier']);
			const tooltip = () => scope.session.project([key])[key].displayExplanation;
			expect(tooltip()).toContain('Manual +6 · Calculated +6');
			expect(adjustment.commit!(undefined, -1).ok).toBe(true);
			expect(tooltip()).toBe(
				[
					`${roll.display!()} · ${roll.hint}`,
					'INT +4 (manual)',
					'Proficiency +2 (proficient)',
					'Other mod -1 (recorded)'
				].join('\n')
			);
			expect(roll.alternative!.commit().ok).toBe(true);
			expect(tooltip()?.split('\n')[0]).toBe('Calculated +5');
		}
	});
	it('keeps overrides through score edits and updates the open comparison and calculated checks', () => {
		const scope = setup();
		const [score, modifier] = ability(scope);
		const [, , arcana] = skill(scope);
		expect(arcana.alternative!.commit().ok).toBe(true);
		expect(modifier.commit!(4, 3).ok).toBe(true);
		expect(score.commit!(18, 20).ok).toBe(true);
		expect(modifier.display!()).toBe('Manual +3');
		expect(modifier.hint).toContain('Calculated +5');
		expect(arcana.display!()).toBe('Calculated +5');
		expect(arcana.breakdown?.[0]).toEqual({ label: 'INT', value: '+3', detail: 'manual' });
		expect(modifier.alternative!.commit().ok).toBe(true);
		expect(arcana.display!()).toBe('Calculated +7');
		expect(modifier.alternative!.commit().ok).toBe(true);
		expect(score.commit!(20, undefined).ok).toBe(true);
		expect(score.hint).toContain('Missing score');
		expect(modifier.display!()).toBe('Manual +3');
		expect(arcana.display!()).toBe('Calculated +5');
	});
	it('keeps provisional, manual and calculated zero separate when scores change', () => {
		const scope = setup(pip);
		const [score, modifier] = ability(scope);
		const [, , arcana] = skill(scope);
		expect(modifier.display!()).toBe('Provisional +0');
		expect(modifier.hint).toContain('Assuming 10');
		expect(arcana.display!()).toBe('Provisional +0');
		expect(scope.writes).toHaveLength(0);
		expect(modifier.commit!(undefined, 0).ok).toBe(true);
		expect(arcana.display!()).toBe('Calculated +0');
		expect(detail(scope, 'saves.int.bonus')[1].breakdown?.[0]).toEqual({
			label: 'INT',
			value: '+0',
			detail: 'manual'
		});
		expect(score.commit!(undefined, 11).ok).toBe(true);
		expect(modifier.display!()).toBe('Manual +0');
		expect(modifier.hint).toContain('Calculated +0');
		expect(modifier.alternative!.commit().ok).toBe(true);
		expect(modifier.display!()).toBe('Calculated +0');
		expect(score.commit!(11, undefined).ok).toBe(true);
		expect(modifier.display!()).toBe('Provisional +0');
		expect(modifier.alternative!.label).toBe('Restore manual +0');
		expect(arcana.display!()).toBe('Provisional +0');
		expect(scope.read().systemData.abilities?.int?.score).toBeUndefined();
	});
	it('clears a manual zero without retaining it or filling the assumed score', () => {
		const scope = setup(pip);
		const [score, modifier] = ability(scope);
		expect(modifier.commit!(undefined, 0).ok).toBe(true);
		expect(modifier.commit!(0, undefined).ok).toBe(true);
		expect(modifier.alternative).toBeUndefined();
		expect(modifier.display!()).toBe('Provisional +0');
		expect(scope.read().systemData.abilities?.int).toEqual({});
		expect(score.commit!(undefined, 10).ok).toBe(true);
		expect(modifier.display!()).toBe('Calculated +0');
		expect(modifier.alternative).toBeUndefined();
	});
	it('keeps an equal manual roll independent of expertise and adjustment edits', () => {
		const scope = setup();
		const [level, adjustment, roll] = skill(scope);
		const [, save] = detail(scope, 'saves.int.bonus');
		expect(level.commit!('Proficient', 'Expertise').ok).toBe(true);
		expect(roll.display!()).toBe('Manual +6');
		expect(roll.hint).toBe('Calculated +8');
		expect(roll.alternative!.commit().ok).toBe(true);
		expect(roll.display!()).toBe('Calculated +8');
		expect(adjustment.commit!(undefined, 1).ok).toBe(true);
		expect(roll.display!()).toBe('Calculated +9');
		expect(adjustment.commit!(1, undefined).ok).toBe(true);
		expect(roll.display!()).toBe('Calculated +8');
		expect(roll.alternative!.commit().ok).toBe(true);
		expect(roll.display!()).toBe('Manual +6');
		expect(save.display!()).toBe('Manual +6');
		expect(save.hint).toBe('Calculated +6');
	});
	it('explains custom flags without rewriting them or granting save expertise', () => {
		const scope = setup();
		const data = scope.read().systemData;
		data.skills!.arcana = { proficient: false, expertise: true };
		data.saves!.int = { proficient: true, expertise: true };
		const before = structuredClone(data);
		const [, , arcana] = skill(scope);
		const [, save] = detail(scope, 'saves.int.bonus');
		expect(arcana.breakdown?.[1]).toMatchObject({
			value: '+0',
			detail: 'custom, no confirmed proficiency'
		});
		expect(save.breakdown?.[1]).toMatchObject({ value: '+2', detail: 'custom, proficiency only' });
		expect(data).toEqual(before);
		expect(scope.writes).toHaveLength(0);
	});
	it('adds an override in one write, preserves notes, switches and clears without reviving it', () => {
		const scope = setup(pip);
		const [, save] = detail(scope, 'saves.int.bonus');
		expect(save.commit!(undefined, 0)).toEqual({ ok: true });
		expect(
			scope.session.project(['saves.int.bonus'])['saves.int.bonus'].displayExplanation
		).toContain('Manual +0 · Provisional +0');
		expect(scope.writes).toHaveLength(1);
		expect(scope.read().systemData.saves?.int).toEqual({ bonus: 0, modifierSource: 'manual' });
		const note = { id: 'saved', origin: 'user', kind: 'note', text: 'Shield' } as const;
		expect(save.notes!.commit({ before: undefined, after: note }).ok).toBe(true);
		expect(save.alternative!.commit().ok).toBe(true);
		expect(save.display!()).toBe('Provisional +0');
		expect(save.alternative!.label).toBe('Restore manual +0');
		expect(save.alternative!.commit().ok).toBe(true);
		expect(save.commit!(0, undefined).ok).toBe(true);
		expect(save.alternative).toBeUndefined();
		expect(scope.read().systemData.saves?.int).toEqual({});
		expect(save.notes!.read()).toEqual([note]);
	});
	it('rejects changed sources, changed numbers and changed owners, including across identical totals', () => {
		const scope = setup();
		const [, stale] = ability(scope);
		expect(ability(scope)[1].alternative!.commit().ok).toBe(true);
		expect(stale.commit!(4, 2).ok).toBe(false);
		const [, changed] = ability(scope);
		scope.read().systemData.abilities!.int!.modifier = 1;
		expect(changed.alternative!.commit().ok).toBe(false);
		const [, , other] = skill(scope);
		scope.read().meta.id = 'another';
		expect(other.commit!(6, 7).ok).toBe(false);
		expect(scope.writes).toHaveLength(1);
	});
	it('retains active state after rejection and explains partial terms through independent edits', () => {
		const scope = setup(pip);
		const [level, adjustment, arcana] = skill(scope);
		const [bonus] = detail(scope, 'proficiencyBonus');
		expect(arcana.breakdown).toEqual([
			{ label: 'INT', value: '+0', detail: 'not recorded, using 10' },
			{ label: 'Proficiency', value: '+0', detail: 'not recorded' },
			{ label: 'Other mod', value: '+0', detail: 'not recorded' }
		]);
		expect(level.commit!('Not recorded', 'None').ok).toBe(true);
		expect(arcana.breakdown?.[1]).toEqual({ label: 'Proficiency', value: '+0', detail: 'none' });
		expect(level.commit!('None', 'Expertise').ok).toBe(true);
		expect(adjustment.commit!(undefined, 0).ok).toBe(true);
		expect(arcana.breakdown?.[2]).toEqual({ label: 'Other mod', value: '+0', detail: 'recorded' });
		expect(adjustment.commit!(0, -1).ok).toBe(true);
		expect(arcana.breakdown?.[1]).toMatchObject({
			value: '+0',
			detail: 'expertise, bonus not recorded'
		});
		expect(bonus.commit!(undefined, -1).ok).toBe(false);
		expect(bonus.commit!(undefined, 2).ok).toBe(true);
		expect(arcana.display!()).toBe('Provisional +3');
		expect(
			scope.session.project(['skills.arcana.bonus'])['skills.arcana.bonus'].displayExplanation
		).toContain('Provisional +3\nINT +0 (not recorded, using 10)');
		expect(arcana.breakdown).toEqual([
			{ label: 'INT', value: '+0', detail: 'not recorded, using 10' },
			{ label: 'Proficiency', value: '+4', detail: 'expertise, 2 × +2' },
			{ label: 'Other mod', value: '-1', detail: 'recorded' }
		]);
		expect(adjustment.commit!(-1, 0.5).ok).toBe(false);
		expect(arcana.commit!(undefined, 1.5).ok).toBe(false);
		expect(arcana.commit!(undefined, 3).ok).toBe(true);
		scope.reject(true);
		expect(arcana.alternative!.commit().ok).toBe(false);
		expect(arcana.display!()).toBe('Manual +3');
		expect(adjustment.read()).toBe(-1);
	});
});

describe('modifier data', () => {
	it('projects the whole roster without changing unrelated fields', () => {
		const key = 'skills.arcana.bonus';
		const { session, writes } = setup(pip);
		const fields = session.project([
			key,
			'abilities.int.score',
			'proficiencyBonus',
			'skills.history.bonus',
			'abilities.str.modifier',
			'saves.dex.bonus',
			'initiative'
		]);
		for (const check of [key, 'skills.history.bonus', 'saves.dex.bonus']) {
			expect(formatFieldValue(fields[check])).toBe('+0');
			expect(fields[check].reading?.suffix).toBe('mod');
			expect(fields[check].displayExplanation).toContain('Provisional +0');
			expect(fields[check].reading?.cue).toBeUndefined();
		}
		expect(fields['abilities.int.score'].reading?.cue?.icon).toBe('warning');
		expect(fields.proficiencyBonus.reading?.cue?.icon).toBe('warning');
		expect(fields['abilities.str.modifier'].reading).toBeDefined();
		expect(fields.initiative.reading).toBeUndefined();
		expect(writes).toHaveLength(0);
	});

	it('uses the right ability and warning for all six abilities, eighteen skills and six saves', () => {
		const scope = setup(pip);
		const roster = {
			str: ['athletics'],
			dex: ['acrobatics', 'sleightOfHand', 'stealth'],
			con: [],
			int: ['arcana', 'history', 'investigation', 'nature', 'religion'],
			wis: ['animalHandling', 'insight', 'medicine', 'perception', 'survival'],
			cha: ['deception', 'intimidation', 'performance', 'persuasion']
		} as const;
		for (const [i, [key, skills]] of Object.entries(roster).entries()) {
			const path = 'abilities.' + key + '.score';
			const mod = 'abilities.' + key + '.modifier';
			expect(scope.session.project([path])[path].reading?.cue?.icon).toBe('warning');
			const [score, modifier] = detail(scope, path, mod);
			expect(score.commit!(undefined, 10 + 2 * i).ok).toBe(true);
			expect(modifier.display!()).toBe('Calculated +' + i);
			expect(scope.session.project([path])[path].reading?.cue).toBeUndefined();
			for (const prefix of ['saves.' + key, ...skills.map((name) => 'skills.' + name)]) {
				const bonus = prefix + '.bonus';
				const [adjustment, roll] = detail(scope, bonus);
				expect(roll.breakdown?.[0].label).toBe(key.toUpperCase());
				expect(adjustment.commit!(undefined, 1).ok).toBe(true);
				expect(scope.session.project([bonus])[bonus].reading?.value).toBe(i + 1);
			}
		}
	});
	it('projects the active value without binding it to the retained number', () => {
		const { session, read } = setup();
		const key = 'skills.arcana.bonus';
		const arcana = read().systemData.skills!.arcana!;
		arcana.bonus = 0;
		expect(session.project([key])[key].reading).toMatchObject({
			value: 0,
			cue: { icon: 'pen-nib' }
		});
		arcana.modifierSource = 'calculated';
		arcana.additionalModifier = -2;
		const field = session.project([key])[key];
		expect(formatFieldValue(field)).toBe('+4');
		expect(field.value).toBe(0);
		expect(field.reading?.cue).toBeUndefined();
		expect(field.annotationBindPath).toEqual([
			'systemData',
			'fieldNotes',
			'/systemData/skills/arcana/bonus'
		]);
		expect(safeParse5e2024CharacterDocument(read()).success).toBe(true);
	});

	it('checks manual choices and signed integer limits at the document boundary', () => {
		const valid = (data: object) =>
			safeParse5e2024CharacterDocument({ ...pip, systemData: { ...pip.systemData, ...data } })
				.success;
		expect(valid({ abilities: { int: { modifierSource: 'manual' } } })).toBe(false);
		expect(valid({ abilities: { int: { modifierSource: 'manual', modifier: 0 } } })).toBe(true);
		expect(valid({ skills: { arcana: { modifierSource: 'manual' } } })).toBe(false);
		expect(valid({ saves: { int: { modifierSource: 'auto' } } })).toBe(false);
		for (const additionalModifier of [
			0,
			-1,
			Number.MAX_SAFE_INTEGER,
			0.5,
			Infinity,
			Number.MAX_SAFE_INTEGER + 1
		]) {
			expect(valid({ saves: { int: { additionalModifier } } })).toBe(
				Number.isSafeInteger(additionalModifier)
			);
		}
	});

	it('preserves the existing 2014 fixture and its independent recorded values', () => {
		const theren = seedChars.find((c) => c.meta.id === 'char-001');
		if (!theren || !is5e2014Character(theren)) throw Error('Missing 2014 fixture');
		const { abilities, skills, saves, proficiencyBonus } = theren.systemData;
		const int = abilityModifier(abilities.int.score, abilities.int.mod);
		expect(int).toMatchObject({ source: 'manual', value: 2, calculated: 2 });
		expect(checkModifier(int, 'skill', skills.Arcana!, proficiencyBonus)).toMatchObject({
			source: 'manual',
			value: 4,
			calculated: 4
		});
		expect(checkModifier(int, 'save', saves.int!, proficiencyBonus).value).toBe(4);
	});
});
