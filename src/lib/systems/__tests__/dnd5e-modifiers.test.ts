import { describe, expect, it } from 'vitest';
import { abilityModifier, checkModifier } from '../dnd5e-modifiers';
import type { Skill, Save } from '../../../schema/system.5e2014';
import type { CharacterDocument5e2024 } from '../../../schema/system-5e2024';

describe('D&D modifiers', () => {
	it('rounds down and distinguishes an assumed score of 10 from a recorded one', () => {
		expect([undefined, 1, 9, 10, 11, 12, 30].map((score) => abilityModifier(score).value)).toEqual([
			0, -5, -1, 0, 0, 1, 10
		]);
		expect(abilityModifier().assumedScore).toBe(true);
		expect(abilityModifier(10).assumedScore).toBe(false);
		expect(checkModifier(abilityModifier(undefined, 0), 'skill', {})).toMatchObject({
			value: 0,
			missingAbility: false
		});
		expect(checkModifier(abilityModifier(undefined, 0, 'calculated'), 'skill', {})).toMatchObject({
			value: 0,
			missingAbility: true
		});
	});

	it('keeps the manual ability through score changes, independent of a manual check', () => {
		const arcana = { proficient: true, bonus: 8 };
		for (const score of [18, 20, undefined]) {
			const ability = abilityModifier(score, 3);
			expect(ability).toMatchObject({ value: 3, source: 'manual' });
			expect(checkModifier(ability, 'skill', arcana, 2)).toMatchObject({ value: 8, calculated: 5 });
		}
		const calculated = abilityModifier(20, 3, 'calculated');
		expect(calculated).toMatchObject({ value: 5, manual: 3 });
		expect(
			checkModifier(calculated, 'skill', { ...arcana, modifierSource: 'calculated' }, 2)
		).toMatchObject({ value: 7, manual: 8 });
		expect(checkModifier(abilityModifier(10, 0), 'save', { bonus: 0 })).toMatchObject({
			value: 0,
			source: 'manual'
		});
	});

	it.each(['skill', 'save'] as const)('keeps a %s usable with every input missing', (kind) => {
		for (const flags of [
			{},
			{ proficient: false },
			{ proficient: true },
			{ proficient: true, expertise: true }
		]) {
			expect(checkModifier(abilityModifier(), kind, flags)).toMatchObject({
				value: 0,
				calculated: 0,
				source: 'calculated',
				missingAbility: true,
				missingBonus: !!flags.proficient
			});
		}
		const proficient = { proficient: true, additionalModifier: -1 };
		expect(checkModifier(abilityModifier(18), kind, proficient)).toMatchObject({
			value: 3,
			missingBonus: true
		});
		expect(checkModifier(abilityModifier(), kind, { bonus: 5 })).toMatchObject({
			value: 5,
			calculated: 0,
			source: 'manual'
		});
	});

	it('distinguishes a missing bonus from a known zero or an inapplicable bonus', () => {
		const blank = abilityModifier();
		for (const flags of [{}, { proficient: false }]) {
			expect(checkModifier(blank, 'skill', flags, 2).value).toBe(0);
			expect(checkModifier(abilityModifier(18), 'skill', flags)).toMatchObject({
				value: 4,
				missingBonus: false
			});
		}
		const proficient = { proficient: true };
		expect(checkModifier(blank, 'skill', proficient, 2).value).toBe(2);
		expect(checkModifier(blank, 'skill', proficient, 0).value).toBe(0);
		expect(checkModifier(blank, 'save', { additionalModifier: 0 }).value).toBe(0);
		expect(checkModifier(abilityModifier(10), 'skill', proficient)).toMatchObject({
			value: 0,
			missingBonus: true
		});
		expect(checkModifier(abilityModifier(10), 'skill', proficient, 0)).toMatchObject({
			value: 0,
			missingBonus: false
		});
	});

	it('counts confirmed 2014 proficiency, including skill Expertise only', () => {
		const ability = abilityModifier(18);
		const skill: Skill = { proficient: true, expertise: true };
		const save: Save = { proficient: true };
		expect(checkModifier(ability, 'skill', skill, 2).value).toBe(8);
		expect(checkModifier(ability, 'skill', { ...skill, proficient: false }, 2).value).toBe(4);
		expect(checkModifier(ability, 'save', save, 2).value).toBe(6);
	});

	it('applies signed adjustments and preserves unusual 2024 flags', () => {
		const ability = abilityModifier(18);
		const flags: NonNullable<CharacterDocument5e2024['systemData']['skills']>['arcana'] = {
			expertise: true
		};
		expect(checkModifier(ability, 'skill', flags, 2).value).toBe(4);
		expect(
			checkModifier(ability, 'skill', { ...flags, proficient: true, additionalModifier: 1 }, 2)
				.value
		).toBe(9);
		expect(
			checkModifier(
				abilityModifier(12),
				'save',
				{ ...flags, proficient: true, additionalModifier: -4 },
				2
			).value
		).toBe(-1);
		expect(flags).toEqual({ expertise: true });
	});
});
