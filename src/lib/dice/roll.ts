export const dice = [4, 6, 8, 10, 12, 20, 100] as const;
export type Die = (typeof dice)[number];

export function rollDie(sides: Die, sample = Math.random): number {
	return 1 + Math.floor(sample() * sides);
}

export function rollDice(die: Die, quantity: number, sample = Math.random) {
	const faces = Array.from({ length: quantity }, () => rollDie(die, sample));
	return { die, faces, total: faces.reduce((sum, face) => sum + face, 0) };
}
