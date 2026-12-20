import type { Dnd5e2024SystemData } from '../../../schema/system-5e2024';
import { abilityKeys2024, skillAbilities2024 } from '../../../schema/fields-5e2024';
import { inputReading, modifierReading, projectModifier } from '../dnd5e-modifier-readings';
import { proficiencyLevel } from './proficiency-level';
import { abilityLabels } from './sheet-fields';

type Ability = (typeof abilityKeys2024)[number];
type Target =
	| { kind: 'ability' | 'save'; ability: Ability }
	| { kind: 'skill'; ability: Ability; skill: keyof typeof skillAbilities2024 };

const targets = new Map<string, Target>();
const scores = new Map<string, Ability>();
for (const ability of abilityKeys2024) {
	scores.set(`abilities.${ability}.score`, ability);
	targets.set(`abilities.${ability}.modifier`, { kind: 'ability', ability });
	targets.set(`saves.${ability}.bonus`, { kind: 'save', ability });
}
for (const skill of Object.keys(skillAbilities2024) as Array<keyof typeof skillAbilities2024>) {
	targets.set(`skills.${skill}.bonus`, {
		kind: 'skill',
		skill,
		ability: skillAbilities2024[skill]
	});
}

export const modifierTarget = (key: string) => targets.get(key);
export const isScore = (key: string) => scores.has(key);

export function read2024Modifier(data: Dnd5e2024SystemData, target: Target) {
	const entry = data.abilities?.[target.ability];
	const inputs = [target.ability, entry?.score, entry?.modifier, entry?.modifierSource] as const;
	if (target.kind === 'ability') return modifierReading(...inputs);
	const flags =
		(target.kind === 'skill' ? data.skills?.[target.skill] : data.saves?.[target.ability]) ?? {};
	return modifierReading(...inputs, {
		kind: target.kind,
		flags,
		level: proficiencyLevel(flags, target.kind === 'skill'),
		proficiencyBonus: data.proficiencyBonus
	});
}

export function projectReading(data: Dnd5e2024SystemData, key: string) {
	if (key === 'proficiencyBonus') return inputReading(data.proficiencyBonus);
	const ability = scores.get(key);
	if (ability) return inputReading(data.abilities?.[ability]?.score, abilityLabels[ability]);
	const target = modifierTarget(key);
	if (target) return projectModifier(read2024Modifier(data, target));
}
