import {
	getSheetLandmarkRegions,
	getSheetLandmarkChildren,
	resolveSheetLandmarkPath,
	validateSheetLandmarks,
	type SheetLandmark
} from '$lib/navigation/sheet-landmarks';
export type {
	SheetLandmark as Dnd5e2014SheetLandmark,
	SheetLandmarkIcon as Dnd5e2014SheetLandmarkIcon,
	SheetLandmarkKind as Dnd5e2014SheetLandmarkKind,
	SheetLandmarkValidationIssue as Dnd5e2014SheetLandmarkValidationIssue
} from '$lib/navigation/sheet-landmarks';

type Section = Pick<SheetLandmark, 'fragmentId' | 'label' | 'icon'>;

const overview: Section[] = [
	{ fragmentId: 'sheet-meta-heading', label: 'Meta / Top-level Info', icon: 'identity' }
];
const runtime: Section[] = [
	{
		fragmentId: 'sheet-quick-reference-heading',
		label: 'Quick Reference',
		icon: 'quick-reference'
	},
	{ fragmentId: 'sheet-actions-heading', label: 'Actions / Runtime Summary', icon: 'actions' }
];
const characterStats: Section[] = [
	{
		fragmentId: 'sheet-abilities-proficiencies-heading',
		label: 'Abilities & Proficiencies',
		icon: 'abilities'
	},
	{ fragmentId: 'sheet-features-traits-heading', label: 'Features & Traits', icon: 'features' },
	{ fragmentId: 'sheet-spells-heading', label: 'Spells', icon: 'spells' }
];
const equipmentAndNotes: Section[] = [
	{ fragmentId: 'sheet-inventory-heading', label: 'Inventory / Equipment', icon: 'inventory' },
	{
		fragmentId: 'sheet-background-notes-heading',
		label: 'Background, Roleplay, & Notes',
		icon: 'notes'
	}
];

function region(
	fragmentId: string,
	label: string,
	order: number,
	sections: Section[]
): SheetLandmark[] {
	return [
		{ fragmentId, label, kind: 'region', order },
		...sections.map((section, index): SheetLandmark => ({
			...section,
			kind: 'section',
			order: index,
			parentId: fragmentId
		}))
	];
}

// The boundary moves, but existing links to any region or section stay valid.
function createLandmarks(play: boolean): readonly SheetLandmark[] {
	return [
		...region('sheet-overview-heading', 'Overview', 0, overview),
		...region(
			'sheet-runtime-heading',
			'Runtime',
			1,
			play ? runtime : [...runtime, ...characterStats]
		),
		...region(
			'sheet-organizational-heading',
			play ? 'Character details' : 'Organizational',
			2,
			play ? [...characterStats, ...equipmentAndNotes] : equipmentAndNotes
		)
	];
}

export const dnd5e2014SheetLandmarks = createLandmarks(false);
export const dnd5e2014PlayLandmarks = createLandmarks(true);

export const getDnd5e2014SheetLandmarkRegions = (landmarks = dnd5e2014SheetLandmarks) =>
	getSheetLandmarkRegions(landmarks);
export const getDnd5e2014SheetLandmarkChildren = (
	parentId: string,
	landmarks = dnd5e2014SheetLandmarks
) => getSheetLandmarkChildren(parentId, landmarks);
export const resolveDnd5e2014SheetLandmarkPath = (
	fragmentId: string,
	landmarks = dnd5e2014SheetLandmarks
) => resolveSheetLandmarkPath(fragmentId, landmarks);
export const validateDnd5e2014SheetLandmarks = (landmarks = dnd5e2014SheetLandmarks) =>
	validateSheetLandmarks(landmarks);
