import { dnd5e2014PlayLandmarks, dnd5e2014SheetLandmarks } from './sheet-landmarks';

// One instance per mounted character. Each view remembers its own disclosure choices.
export class SheetView {
	isPlay = $state(true);
	private playCollapsed = $state<Record<string, boolean>>({
		'sheet-overview-heading': true,
		'sheet-organizational-heading': true,
		'sheet-abilities-proficiencies-heading': true,
		'sheet-features-traits-heading': true
	});
	private fullCollapsed = $state<Record<string, boolean>>({});
	private revealedSection = $state<string>();
	showEmptySections = $state(false);
	showFullReferenceStats = $state(false);
	showSkills = $state(false);
	showSaves = $state(false);
	proficientOnly = $state(false);

	get landmarks() {
		return this.isPlay ? dnd5e2014PlayLandmarks : dnd5e2014SheetLandmarks;
	}

	find(id: string) {
		return this.landmarks.find((entry) => entry.fragmentId === id);
	}

	private get collapsed() {
		return this.isPlay ? this.playCollapsed : this.fullCollapsed;
	}

	isCollapsed(id: string) {
		return this.collapsed[id] ?? false;
	}

	setCollapsed(id: string, next: boolean) {
		this.collapsed[id] = next;
	}

	reveal(id: string) {
		const target = this.find(id);
		if (!target) return;
		if (target.parentId) this.setCollapsed(target.parentId, false);
		this.setCollapsed(id, false);
		// A direct link can reveal an empty destination until the next jump.
		if (this.isPlay) this.revealedSection = id;
	}

	toggleEmptySections() {
		this.showEmptySections = !this.showEmptySections;
		this.revealedSection = undefined;
		if (this.showEmptySections) this.setCollapsed('sheet-organizational-heading', false);
	}

	isEmptySectionHidden(id: string, hasContent: boolean) {
		return this.isPlay && !this.showEmptySections && this.revealedSection !== id && !hasContent;
	}
}
