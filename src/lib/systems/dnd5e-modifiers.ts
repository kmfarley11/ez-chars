type Source = 'manual' | 'calculated';

function resolve(calculated: number, manual: number | undefined, choice?: Source) {
	const useManual = manual !== undefined && choice !== 'calculated';
	const source: Source = useManual ? 'manual' : 'calculated';
	return { source, manual, calculated, value: useManual ? manual : calculated };
}

export function abilityModifier(score?: number, manual?: number, choice?: Source) {
	const calculated = Math.floor(((score ?? 10) - 10) / 2);
	return { ...resolve(calculated, manual, choice), assumedScore: score === undefined };
}

type Check = {
	proficient?: boolean;
	expertise?: boolean;
	additionalModifier?: number;
	bonus?: number;
	modifierSource?: Source;
};

export function checkModifier(
	ability: ReturnType<typeof abilityModifier>,
	kind: 'skill' | 'save',
	check: Check,
	proficiencyBonus?: number
) {
	const multiplier = !check.proficient ? 0 : kind === 'skill' && check.expertise ? 2 : 1;
	const proficiency =
		proficiencyBonus === undefined || !multiplier ? 0 : proficiencyBonus * multiplier;
	const missingBonus = multiplier > 0 && proficiencyBonus === undefined;
	const adjustment = check.additionalModifier;
	const missingAbility = ability.assumedScore && ability.source === 'calculated';
	const calculated = ability.value + proficiency + (adjustment ?? 0);
	return {
		...resolve(calculated, check.bonus, check.modifierSource),
		ability,
		missingAbility,
		multiplier,
		proficiency,
		missingBonus,
		adjustment
	};
}
