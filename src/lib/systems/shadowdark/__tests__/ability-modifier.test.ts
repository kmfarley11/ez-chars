import { describe, expect, it } from 'vitest';
import { abilityModifier, abilityReading } from '../ability-modifier';

describe('Shadowdark ability modifiers', () => {
	it.each([
		[-1, -4],
		[0, -4],
		[1, -4],
		[3, -4],
		[4, -3],
		[9, -1],
		[10, 0],
		[11, 0],
		[14, 2],
		[16, 3],
		[17, 3],
		[18, 4],
		[20, 4]
	])('calculates score %i as %i', (score, value) => {
		expect(abilityModifier(score)).toEqual({
			source: 'calculated',
			calculated: value,
			value,
			assumedScore: false
		});
	});

	it('distinguishes an assumed score from a recorded 10 or manual zero', () => {
		expect(abilityModifier()).toEqual({
			source: 'calculated',
			calculated: 0,
			value: 0,
			assumedScore: true
		});
		expect(abilityModifier(undefined, 0)).toEqual({
			source: 'manual',
			calculated: 0,
			value: 0,
			assumedScore: true
		});
	});

	it('explains the upper bound only for active calculations at the limit', () => {
		expect(abilityReading({ score: 17 }).hint).toBe('Score 17 gives +3.');
		const capped = abilityReading({ score: 18 });
		expect(capped.display).toBe('Calculated +4');
		expect(capped.hint).toContain('maximum calculated modifier');
		expect(abilityReading({ score: 20, modifier: 6 })).toMatchObject({
			display: 'Manual +6',
			hint: 'The score isn’t used for this modifier.'
		});
	});

	it('uses intent even at equal values and never caps a manual number', () => {
		expect(abilityModifier(14, 2).source).toBe('manual');
		expect(abilityModifier(14, 2, 'calculated').source).toBe('calculated');
		expect(abilityModifier(20, 6, 'manual').value).toBe(6);
		expect(abilityModifier(20, 6, 'calculated').value).toBe(4);
		expect(abilityModifier(1, -7).value).toBe(-7);
	});
});
