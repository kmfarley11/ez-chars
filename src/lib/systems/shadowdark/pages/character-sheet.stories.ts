import type { Meta, StoryObj } from '@storybook/sveltekit';
import CanonicalSheetHost from './canonical-sheet-host.svelte';
import { crawler, hireling, saturated } from '../../../../fixtures/characters-shadowdark';

const meta = {
	title: 'Systems/Shadowdark/Character Sheet',
	component: CanonicalSheetHost,
	args: { fixture: crawler },
	argTypes: { fixture: { control: false } },
	parameters: { layout: 'fullscreen' }
} satisfies Meta<typeof CanonicalSheetHost>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Crawler: Story = {};
export const Hireling: Story = { args: { fixture: hireling } };
export const Saturated: Story = { args: { fixture: saturated } };
