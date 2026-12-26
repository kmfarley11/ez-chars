<script lang="ts">
	import { wizard5e2014 } from '../../fixtures/characters-5e2014';
	import { playerMira5e2024 } from '../../fixtures/characters-5e2024';
	import { playerRosterShadowdark } from '../../fixtures/characters-shadowdark';
	import CanonicalSheetHost from '$lib/systems/dnd5e-2014/pages/canonical-sheet-host.svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import DiceTray, { type TrayOptions } from './dice-tray.svelte';

	let {
		repeatResults = false,
		reminder = true,
		...options
	}: TrayOptions & { repeatResults?: boolean } = $props();
	let reading = $state(false);
	let headerHeight = $state(0);
	const sample = () => (repeatResults ? 0.5 : Math.random());

	const vale = playerRosterShadowdark
		.flatMap(({ systemData }) => systemData.capabilities)
		.find((entry) => entry.id === 'vale-longsword-strike')!;
	const mira = playerMira5e2024.systemData.runtimeActions.find(
		(entry) => entry.id === 'mira-action-fire-bolt'
	)!;
	const shatter = wizard5e2014.systemData.runtimeActions.find(
		(entry) => entry.id === 'tamsin-action-shatter'
	)!;
</script>

<div class="playground theme-page" style:--header-height={`${headerHeight}px`}>
	<header
		bind:clientHeight={headerHeight}
		class="theme-dialog flex items-center justify-between gap-2 border-b p-2"
	>
		<div>
			<h1 class="text-base font-bold sm:text-lg">Dice tray playground</h1>
			<p class="hidden text-sm sm:block">
				Try Dice with Tamsin’s Fire Bolt or open the reading dialog.
			</p>
		</div>
		<BaseButton classes="shrink-0 px-2" ariaHaspopup="dialog" onclick={() => (reading = true)}>
			Read moves
		</BaseButton>
	</header>
	{#if !reading}
		<DiceTray {sample} bind:reminder {...options} />
	{/if}
	<CanonicalSheetHost fixture={wizard5e2014} showGuidance={false} />
</div>

<DialogShell bind:open={reading} title="Read moves" fullHeightMobile scrollAffordance>
	<div class="space-y-4 pb-60">
		<section>
			<h3 class="font-bold">Vale · {vale.name}</h3>
			<p>{vale.description}</p>
		</section>
		<section>
			<h3 class="font-bold">Mira · {mira.name}</h3>
			<p>{mira.detail}</p>
		</section>
		<section>
			<h3 class="font-bold">Tamsin · {shatter.name}</h3>
			<p>{shatter.target}</p>
			<p>{shatter.notes}</p>
		</section>
	</div>
	{#snippet actions()}
		{#if reading}
			<DiceTray {sample} bind:reminder {...options} />
		{/if}
	{/snippet}
</DialogShell>

<style>
	.playground {
		--clearance: 15rem;
		padding-bottom: calc(var(--clearance) + env(safe-area-inset-bottom));
	}

	.playground :global(nav[aria-label='Character sheet navigation']) {
		max-height: calc(100dvh - var(--header-height) - 4.5rem - env(safe-area-inset-bottom));
	}

	.playground:has(:global(.dice-tray:popover-open)) {
		--outline-clearance: calc(var(--clearance) - 4.5rem);
	}
</style>
