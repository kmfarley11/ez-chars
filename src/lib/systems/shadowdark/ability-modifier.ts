import { formatSignedNumber } from '$lib/utils/displayHelpers';
import type { abilities, ShadowdarkSheet } from '../../../schema/system-shadowdark';

type Ability = NonNullable<ShadowdarkSheet['abilities']>[(typeof abilities)[number]];

export function abilityModifier(score?: number, manual?: number, choice?: 'manual' | 'calculated') {
	const calculated = Math.max(-4, Math.min(4, Math.floor(((score ?? 10) - 10) / 2)));
	const source = choice ?? (manual === undefined ? 'calculated' : 'manual');
	return {
		source,
		calculated,
		value: source === 'manual' ? manual : calculated,
		assumedScore: score === undefined
	};
}

export function abilityReading(entry: Ability = {}) {
	const { score, modifier, modifierSource } = entry;
	const result = abilityModifier(score, modifier, modifierSource);
	const label =
		result.source === 'manual' ? 'Manual' : result.assumedScore ? 'Provisional' : 'Calculated';
	const display = label + ' ' + formatSignedNumber(result.value!);
	let hint: string;
	if (result.source === 'manual') {
		hint = 'The score isn’t used for this modifier.';
	} else if (score === undefined) {
		hint = 'No score recorded. The calculation assumes 10.';
	} else if (score >= 18) {
		hint = 'Scores of 18 or higher give +4, the maximum calculated modifier in Shadowdark.';
	} else if (score < 1) {
		hint = 'The minimum calculated modifier is -4.';
	} else {
		hint = `Score ${score} gives ${formatSignedNumber(result.calculated)}.`;
	}
	return { ...result, display, hint };
}
