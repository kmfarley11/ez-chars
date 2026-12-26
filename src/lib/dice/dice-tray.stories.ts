import type { Meta, StoryObj } from '@storybook/sveltekit';
import DiceTrayPlayground from './dice-tray-playground.svelte';

const meta = {
	title: 'Application/Dice Tray',
	component: DiceTrayPlayground,
	args: {
		feedback: 'tumble',
		illustrated: true,
		expanded: 'wide',
		matchDie: true,
		quantityControl: true,
		reminder: true,
		repeatResults: false
	},
	argTypes: {
		feedback: { control: 'inline-radio', options: ['instant', 'reveal', 'tumble'] },
		illustrated: { control: 'boolean', description: 'Draw a silhouette behind each die label.' },
		expanded: {
			control: 'inline-radio',
			options: ['never', 'wide', 'always'],
			description: 'Use a larger result on roomy desktop screens.'
		},
		matchDie: {
			control: 'boolean',
			description: 'Tumble the selected die shape. Disable for a fixed d20.'
		},
		quantityControl: { control: 'boolean', description: 'Choose one to ten dice before rolling.' },
		reminder: {
			control: 'boolean',
			description: 'Start with the reminder pinned. Toggle it after rolling.'
		},
		repeatResults: {
			control: 'boolean',
			description: 'Use a fixed sample so consecutive rolls of one die match.'
		}
	},
	// As in the canonical full sheet, keep automated scans and run interactive scans on demand.
	...(import.meta.env.VITEST_STORYBOOK === undefined
		? { globals: { a11y: { manual: true } } }
		: {}),
	parameters: { layout: 'fullscreen' }
} satisfies Meta<typeof DiceTrayPlayground>;

export default meta;
export const Playground: StoryObj<typeof meta> = {};
