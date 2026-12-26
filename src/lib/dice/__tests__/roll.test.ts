import { describe, expect, it, vi } from 'vitest';
import { dice, rollDice, rollDie } from '../roll';

describe('single-die rolls', () => {
	it('offers the standard dice in tray order', () => {
		expect(dice).toEqual([4, 6, 8, 10, 12, 20, 100]);
	});

	it.each(dice)('maps one sample to a face of d%i', (sides) => {
		const sample = vi
			.fn()
			.mockReturnValueOnce(0)
			.mockReturnValueOnce(1 - Number.EPSILON);
		expect(rollDie(sides, sample)).toBe(1);
		expect(rollDie(sides, sample)).toBe(sides);
		expect(sample).toHaveBeenCalledTimes(2);

		for (let face = 1; face <= sides; face++) {
			expect(rollDie(sides, () => (face - 0.5) / sides)).toBe(face);
		}
	});

	it('draws once for each activation even when faces repeat or the die changes', () => {
		const sample = vi.fn(() => 0.5);
		expect(rollDie(20, sample)).toBe(11);
		expect(rollDie(20, sample)).toBe(11);
		expect(rollDie(6, sample)).toBe(4);
		expect(sample).toHaveBeenCalledTimes(3);
	});
});

describe('same-die groups', () => {
	it('totals the displayed faces without drawing again or carrying them into the next roll', () => {
		const sample = vi.fn().mockReturnValueOnce(0).mockReturnValueOnce(0.99).mockReturnValue(0.5);
		expect(rollDice(6, 3, sample)).toEqual({ die: 6, faces: [1, 6, 4], total: 11 });
		expect(rollDice(20, 1, sample)).toEqual({ die: 20, faces: [11], total: 11 });
		expect(sample).toHaveBeenCalledTimes(4);
	});
});
