import type { GridContentField } from '$lib/utils/gridContentTypes';
import { abilityModifier, checkModifier } from './dnd5e-modifiers';
import { formatSignedNumber as signed } from '$utils/displayHelpers';

export function proficiencyHint(mark: string) {
	return mark === 'P'
		? 'Calculations add the proficiency bonus once.'
		: mark === 'E'
			? 'Calculations add the proficiency bonus twice.'
			: undefined;
}

function totalText(
	{
		value,
		source,
		calculated
	}: Pick<ReturnType<typeof checkModifier>, 'value' | 'source' | 'calculated'>,
	provisional: boolean
) {
	const calculation =
		calculated === undefined
			? undefined
			: `${provisional ? 'Provisional' : 'Calculated'} ${signed(calculated)}`;
	const manual = source === 'manual' && value !== undefined;
	return {
		display: manual ? `Manual ${signed(value)}` : (calculation ?? '—'),
		comparison: manual ? (calculation ?? 'No calculated total') : undefined
	};
}

export function modifierReading(
	key: string,
	score: number | undefined,
	manual: number | undefined,
	source: 'manual' | 'calculated' | undefined,
	check?: {
		kind: 'skill' | 'save';
		flags: Parameters<typeof checkModifier>[2];
		level: string;
		proficiencyBonus?: number;
	}
) {
	const ability = abilityModifier(score, manual, source);
	if (!check) {
		return {
			...ability,
			...totalText(ability, ability.assumedScore),
			breakdown: undefined,
			hint:
				score === undefined
					? 'Missing score. Assuming 10 gives +0 until a score is entered.'
					: `Score ${score} gives ${signed(ability.calculated)}. Subtract 10, divide by 2 and round down.`
		};
	}
	const { kind, flags, level, proficiencyBonus } = check;
	const result = checkModifier(ability, kind, flags, proficiencyBonus);
	const abilityDetail = result.missingAbility
		? 'not recorded, using 10'
		: ability.source === 'manual'
			? 'manual'
			: `score ${score}`;
	const levelDetail =
		level === 'Custom (preserved)'
			? result.multiplier
				? 'custom, proficiency only'
				: 'custom, no confirmed proficiency'
			: level.toLowerCase();
	const proficiencyDetail = result.missingBonus
		? `${levelDetail}, bonus not recorded`
		: result.multiplier === 2
			? `expertise, 2 × ${signed(proficiencyBonus!)}`
			: levelDetail;
	return {
		...result,
		...totalText(result, result.missingAbility || result.missingBonus),
		hint: undefined,
		breakdown: [
			{
				label: key.toUpperCase(),
				value: signed(ability.value ?? 0),
				detail: abilityDetail
			},
			{ label: 'Proficiency', value: signed(result.proficiency), detail: proficiencyDetail },
			{
				label: 'Other mod',
				value: signed(result.adjustment ?? 0),
				detail: result.adjustment === undefined ? 'not recorded' : 'recorded'
			}
		]
	};
}

export const missingScoreHint = 'Calculations assume 10 (+0). A manual modifier takes precedence.';
export const missingBonusHint = 'Proficient checks use +0 until a bonus is entered.';

type Projection = Pick<GridContentField, 'reading' | 'displayExplanation'>;

export function inputReading(value: number | undefined, abilityName?: string): Projection {
	const label = abilityName ? `${abilityName} score missing` : 'Proficiency bonus missing';
	return {
		reading: {
			value,
			cue:
				value === undefined
					? { icon: 'warning', label, hint: abilityName ? missingScoreHint : missingBonusHint }
					: undefined
		},
		displayExplanation: value === undefined ? label : undefined
	};
}

export function projectModifier({
	value,
	source,
	display,
	comparison,
	breakdown
}: ReturnType<typeof modifierReading>): Projection {
	const terms = value === undefined ? undefined : breakdown;
	const cue =
		source === 'manual'
			? {
					icon: 'pen-nib' as const,
					label: 'Manual override',
					hint: 'This value replaces the calculation. Select the field name to edit it.'
				}
			: undefined;
	return {
		reading: { value, secondary: true, suffix: terms ? 'mod' : undefined, cue },
		displayExplanation: terms
			? [
					comparison ? `${display} · ${comparison}` : display,
					...terms.map(({ label, value, detail }) => `${label} ${value} (${detail})`)
				].join('\n')
			: cue?.label
	};
}
