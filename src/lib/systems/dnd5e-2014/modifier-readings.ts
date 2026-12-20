import type { CharacterDocument5e2014, Skill } from '../../../schema';
import type { GridContentBindPath } from '$lib/utils/gridContentTypes';
import { modifierReading, proficiencyHint } from '../dnd5e-modifier-readings';
import { abilityMetadata, skillMetadata } from './sheet-constants';

export function checkStatus(flags: Skill = {}) {
	const { proficient, expertise } = flags;
	const mark = expertise && !proficient ? '!' : expertise ? 'E' : proficient ? 'P' : '';
	const label =
		mark === '!'
			? 'Expertise without proficiency'
			: mark === 'E'
				? 'Expertise'
				: mark === 'P'
					? 'Proficient'
					: proficient === false
						? 'None'
						: 'Not recorded';
	return {
		mark,
		label,
		hint: mark === '!' ? 'Expertise requires proficiency. No bonus applies.' : proficiencyHint(mark)
	};
}

export function read2014Modifier(
	data: CharacterDocument5e2014['systemData'],
	path: GridContentBindPath
) {
	const [, group, name] = path;
	const skill = group === 'skills' ? skillMetadata.find((entry) => entry.name === name) : undefined;
	const key = skill?.abilityKey ?? abilityMetadata.find((entry) => entry.key === name)?.key;
	if (!key || (!skill && group !== 'saves' && group !== 'abilities'))
		throw new Error('Unknown 2014 modifier target');
	const { score, mod, modifierSource } = data.abilities[key];
	if (group === 'abilities') return modifierReading(key, score, mod, modifierSource);
	const flags = (skill ? data.skills[skill.name] : data.saves[key]) ?? {};
	return modifierReading(key, score, mod, modifierSource, {
		kind: skill ? 'skill' : 'save',
		flags,
		level: checkStatus(flags).label,
		proficiencyBonus: data.proficiencyBonus
	});
}
