// Both D&D sheets record the player's final modifier independently of proficiency.
export const rollModifier = {
	label: 'Roll modifier',
	detailLabel: (target: string) => `(Optional) ${target}: Roll modifier`,
	hint: 'Leave blank to track proficiency alone. To record a modifier, enter the total you add to the d20, including any proficiency and other bonuses. Update it manually when it changes.'
} as const;
