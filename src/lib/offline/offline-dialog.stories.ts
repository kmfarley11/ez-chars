import type { Meta, StoryObj } from '@storybook/sveltekit';
import DialogStory from './offline-dialog-story.svelte';

const meta = {
	title: 'Application/Offline & Install',
	component: DialogStory,
	args: { phase: 'interrupted', mode: 'iphone', update: 'idle', firstVisit: false },
	argTypes: {
		update: {
			control: 'select',
			options: [
				'idle',
				'checking',
				'downloading',
				'current',
				'failed',
				'ready',
				'blocked',
				'applying',
				'retry'
			]
		},
		phase: {
			control: 'select',
			options: ['idle', 'preparing', 'app', 'partial', 'interrupted', 'ready']
		},
		mode: { control: 'select', options: ['browser', 'available', 'iphone', 'installed'] }
	}
} satisfies Meta<typeof DialogStory>;
export default meta;
export const Readiness: StoryObj<typeof meta> = {};
