import type { SheetLandmark } from '$lib/navigation/sheet-landmarks';

export const region: SheetLandmark = {
	fragmentId: 'shadowdark-sheet',
	label: 'Character',
	kind: 'region',
	order: 0
};
export const sections = {
	identity: { label: 'Identity & progression', icon: 'identity' },
	live: { label: 'Live state', icon: 'quick-reference' },
	abilities: { label: 'Abilities', icon: 'abilities' },
	magic: { label: 'Talents & spells', icon: 'spells' },
	gear: { label: 'Carried gear', icon: 'inventory' },
	notes: { label: 'Journal', icon: 'notes' }
} as const;
export function landmark(key: keyof typeof sections): SheetLandmark {
	return {
		...sections[key],
		fragmentId: 'shadowdark-' + key,
		parentId: region.fragmentId,
		kind: 'section',
		order: Object.keys(sections).indexOf(key)
	};
}
export const sheetLandmarks = [
	region,
	...(Object.keys(sections) as (keyof typeof sections)[]).map(landmark)
];
