import type { Meta, StoryObj } from '@storybook/sveltekit';
import CharacterSheetStory from './character-sheet-story.svelte';
import { saturatedCharacter5e2014 } from '../../../../fixtures/saturatedCharacter.5e2014';
import {
	historicalBryltin as bryltin,
	historicalTheren as theren,
	historicalZindra as zindra
} from '../../../../fixtures/historical-examples';

const meta = {
	title: 'Systems/D&D 2014/Character Sheet',
	component: CharacterSheetStory,
	args: { fixture: saturatedCharacter5e2014 },
	argTypes: { fixture: { control: false } },
	// Full-sheet axe scans can block interactive Canvas review for ~19s.
	// The addon supplies this env key in BOTH CLI and manager-driven Vitest runs.
	// In tests, let the addon choose from its run configuration (CLI defaults to audits).
	// Human Canvas review uses Accessibility → Run test.
	...(import.meta.env.VITEST_STORYBOOK === undefined
		? { globals: { a11y: { manual: true } } }
		: {}),
	parameters: { layout: 'fullscreen' }
} satisfies Meta<typeof CharacterSheetStory>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Saturated: Story = {};
export const Bryltin: Story = { args: { fixture: bryltin } };
export const Zindra: Story = { args: { fixture: zindra } };

// Pair two feature-owning classes with temporary state in one isolated example.
export const Theren: Story = {
	args: {
		fixture: {
			...theren,
			systemData: {
				...theren.systemData,
				combat: { ...theren.systemData.combat, conditions: ['Prone', 'Poisoned'] }
			}
		}
	},
	parameters: {
		docs: {
			description: {
				story:
					'Open Wizard by tapping Evocation, add a note to its level and close Detail. Try the note count, keyboard entry and focus return. Compare with inline editing in Conditions.'
			}
		}
	}
};

export const CompactComparison: Story = {
	args: { compactComparison: true },
	parameters: {
		docs: {
			description: {
				story:
					'Isolated BL-072 Task 1.5.1 comparison between the approved 2014 full sheet and the compact play-first proof across Doran, Tamsin, and Bryltin, with independent toggles for F14 reversible section focus, F17 configured spell slots, and F18 spellbook-derived spell filters.'
			}
		}
	}
};
