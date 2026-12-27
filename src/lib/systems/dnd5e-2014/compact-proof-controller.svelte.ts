import type { CompactSheetProofConfig } from './compact-spell-helpers';

export const sectionFocusTargets = [
	{ id: 'sheet-meta-heading', label: 'Metadata', region: 'sheet-overview-heading' },
	{
		id: 'sheet-quick-reference-heading',
		label: 'Quick Reference',
		region: 'sheet-runtime-heading'
	},
	{ id: 'sheet-actions-heading', label: 'Actions', region: 'sheet-runtime-heading' },
	{
		id: 'sheet-abilities-proficiencies-heading',
		label: 'Abilities & Skills',
		region: 'sheet-runtime-heading'
	},
	{
		id: 'sheet-features-traits-heading',
		label: 'Features & Traits',
		region: 'sheet-runtime-heading'
	},
	{ id: 'sheet-spells-heading', label: 'Spells & Slots', region: 'sheet-runtime-heading' },
	{ id: 'sheet-inventory-heading', label: 'Inventory', region: 'sheet-organizational-heading' },
	{
		id: 'sheet-background-notes-heading',
		label: 'Background, Roleplay, & Notes',
		region: 'sheet-organizational-heading'
	}
] as const;

export const regionFocusLabels: Record<string, string> = {
	'sheet-overview-heading': 'Overview',
	'sheet-runtime-heading': 'Runtime',
	'sheet-organizational-heading': 'Organizational'
};

/**
 * 2014-owned disclosure and reversible section-focus controller for the BL-072 Task 1.5.1
 * isolated compact comparison proof. Keeps production sheet rendering untouched when
 * `getConfig()` returns `undefined`.
 */
export class CompactProofController {
	private getConfig: () => CompactSheetProofConfig | undefined;

	regionCollapsed = $state<Record<string, boolean>>({
		'sheet-overview-heading': false,
		'sheet-runtime-heading': false,
		'sheet-organizational-heading': false
	});
	panelCollapsed = $state<Record<string, boolean>>({
		'sheet-meta-heading': false,
		'sheet-quick-reference-heading': false,
		'sheet-actions-heading': false,
		'sheet-abilities-proficiencies-heading': false,
		'sheet-features-traits-heading': false,
		'sheet-spells-heading': false,
		'sheet-inventory-heading': false,
		'sheet-background-notes-heading': false
	});
	compactRegionOverrides = $state<Record<string, boolean>>({});
	compactPanelOverrides = $state<Record<string, boolean>>({});
	focusedSectionId = $state<string | undefined>(undefined);
	temporarilyRevealedEmptyId = $state<string | undefined>(undefined);
	showEmptySections = $state(false);
	showFullReferenceStats = $state(false);

	constructor(getConfig: () => CompactSheetProofConfig | undefined) {
		this.getConfig = getConfig;
	}

	get preserveDrafts(): boolean {
		return this.getConfig() !== undefined;
	}

	get isCompactLayout(): boolean {
		return !!this.getConfig()?.compactLayout;
	}

	get showReversibleFocus(): boolean {
		return !!this.getConfig()?.reversibleSectionFocus;
	}

	get activeFocusedSectionId(): string | undefined {
		return this.showReversibleFocus ? this.focusedSectionId : undefined;
	}

	get activeFocusedLabel(): string | undefined {
		const id = this.activeFocusedSectionId;
		if (!id) return undefined;
		return sectionFocusTargets.find((entry) => entry.id === id)?.label ?? regionFocusLabels[id];
	}

	isRegionCollapsed(id: string): boolean {
		const focused = this.activeFocusedSectionId;
		if (focused) {
			if (id === focused) return false;
			const target = sectionFocusTargets.find((entry) => entry.id === focused);
			return target ? target.region !== id : true;
		}
		if (this.isCompactLayout) {
			if (id in this.compactRegionOverrides) return this.compactRegionOverrides[id];
			return id === 'sheet-overview-heading' || id === 'sheet-organizational-heading';
		}
		return this.regionCollapsed[id];
	}

	isPanelCollapsed(id: string): boolean {
		const focused = this.activeFocusedSectionId;
		if (focused) {
			const target = sectionFocusTargets.find((entry) => entry.id === focused);
			if (target) return focused !== id;
			const panelMeta = sectionFocusTargets.find((entry) => entry.id === id);
			return panelMeta ? panelMeta.region !== focused : true;
		}
		if (this.isCompactLayout) {
			if (id in this.compactPanelOverrides) return this.compactPanelOverrides[id];
			return (
				id === 'sheet-abilities-proficiencies-heading' || id === 'sheet-features-traits-heading'
			);
		}
		return this.panelCollapsed[id];
	}

	private exitFocusToManualState() {
		if (!this.activeFocusedSectionId) return;
		if (this.isCompactLayout) {
			for (const key of Object.keys(this.regionCollapsed)) {
				this.compactRegionOverrides[key] = this.isRegionCollapsed(key);
			}
			for (const key of Object.keys(this.panelCollapsed)) {
				this.compactPanelOverrides[key] = this.isPanelCollapsed(key);
			}
		} else {
			for (const key of Object.keys(this.regionCollapsed)) {
				this.regionCollapsed[key] = this.isRegionCollapsed(key);
			}
			for (const key of Object.keys(this.panelCollapsed)) {
				this.panelCollapsed[key] = this.isPanelCollapsed(key);
			}
		}
		this.focusedSectionId = undefined;
	}

	setRegionCollapsed(id: string, next: boolean) {
		if (next === this.isRegionCollapsed(id)) return;
		this.exitFocusToManualState();
		if (this.isCompactLayout) this.compactRegionOverrides[id] = next;
		else this.regionCollapsed[id] = next;
	}

	setPanelCollapsed(id: string, next: boolean) {
		if (next === this.isPanelCollapsed(id)) return;
		this.exitFocusToManualState();
		if (this.isCompactLayout) this.compactPanelOverrides[id] = next;
		else this.panelCollapsed[id] = next;
	}

	focusOnlySection(sectionId: string) {
		if (
			sectionFocusTargets.some((entry) => entry.id === sectionId) ||
			sectionId in regionFocusLabels
		) {
			this.focusedSectionId = sectionId;
			this.temporarilyRevealedEmptyId = undefined;
		}
	}

	handleOutlineNavigate(fragmentId: string) {
		if (this.showReversibleFocus) {
			this.focusOnlySection(fragmentId);
			return;
		}
		if (!this.isCompactLayout) return;

		const panelTarget = sectionFocusTargets.find((entry) => entry.id === fragmentId);
		if (panelTarget) {
			this.compactRegionOverrides[panelTarget.region] = false;
			this.compactPanelOverrides[panelTarget.id] = false;
		} else if (fragmentId in regionFocusLabels) {
			this.compactRegionOverrides[fragmentId] = false;
		}
		// Keep temporary empty-section visibility scoped strictly to the latest jump target
		// so navigating away re-tucks empty sections and keeps the footer summary accurate.
		this.temporarilyRevealedEmptyId =
			fragmentId === 'sheet-spells-heading' ||
			fragmentId === 'sheet-features-traits-heading' ||
			fragmentId === 'sheet-inventory-heading'
				? fragmentId
				: undefined;
	}

	revealTargetSection(regionId: string, panelId: string, allowEmptyReveal = false) {
		if (this.activeFocusedSectionId) {
			this.focusOnlySection(panelId);
			return;
		}
		if (this.isCompactLayout) {
			this.compactRegionOverrides[regionId] = false;
			this.compactPanelOverrides[panelId] = false;
			if (allowEmptyReveal) this.temporarilyRevealedEmptyId = panelId;
		} else {
			this.regionCollapsed[regionId] = false;
			this.panelCollapsed[panelId] = false;
		}
	}

	clearSectionFocus() {
		this.focusedSectionId = undefined;
		this.temporarilyRevealedEmptyId = undefined;
		if (this.isCompactLayout) {
			this.compactRegionOverrides = {};
			this.compactPanelOverrides = {};
		} else {
			for (const key of Object.keys(this.regionCollapsed)) this.regionCollapsed[key] = false;
			for (const key of Object.keys(this.panelCollapsed)) this.panelCollapsed[key] = false;
		}
	}

	expandAllForFullSheet() {
		this.focusedSectionId = undefined;
		this.temporarilyRevealedEmptyId = undefined;
		this.compactRegionOverrides = {};
		this.compactPanelOverrides = {};
		for (const key of Object.keys(this.regionCollapsed)) this.regionCollapsed[key] = false;
		for (const key of Object.keys(this.panelCollapsed)) this.panelCollapsed[key] = false;
	}

	isEmptySectionHidden(sectionId: string, hasContent: boolean): boolean {
		return (
			this.isCompactLayout &&
			!this.showEmptySections &&
			this.activeFocusedSectionId !== sectionId &&
			this.temporarilyRevealedEmptyId !== sectionId &&
			!hasContent
		);
	}

	get showScratchpadInNotesSection(): boolean {
		return (
			!this.isCompactLayout ||
			this.activeFocusedSectionId === 'sheet-background-notes-heading' ||
			this.activeFocusedSectionId === 'sheet-organizational-heading'
		);
	}
}
