import type { Meta, StoryObj } from '@storybook/sveltekit';
import GriddedCollectionStory from './gridded-collection-story.svelte';

const meta = {
	title: 'Design System/Molecules/Gridded Collection',
	component: GriddedCollectionStory,
	parameters: {
		docs: {
			description: {
				component:
					'Two independent ordered lists. Remove the second Travel tag, add a place, then undo the tag removal. Try renaming the unnamed entry and compare wrapping at phone width.'
			}
		}
	}
} satisfies Meta<typeof GriddedCollectionStory>;

export default meta;
export const IndependentLists: StoryObj<typeof meta> = {};
