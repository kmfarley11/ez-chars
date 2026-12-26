<script lang="ts">
	import type { Snippet } from 'svelte';
	import { setReadingTool } from '$lib/ui/molecules/reading-tool';
	import DiceTray from './dice-tray.svelte';

	let { children }: { children?: Snippet } = $props();
	let reminder = $state(true);
	setReadingTool(roller);
</script>

{#snippet roller()}
	<DiceTray bind:reminder />
{/snippet}

<div class="dice-surface">
	{@render children?.()}
	<div class="page-roller">
		{@render roller()}
	</div>
</div>

<style>
	.dice-surface {
		--tray-height: calc(15rem + env(safe-area-inset-bottom));
		padding-bottom: var(--tray-height);
	}

	/* A native modal owns focus. Only its reading tool can be operated. */
	:global(body:has(dialog:modal)) .page-roller {
		display: none;
	}

	.dice-surface :global(nav[aria-label='Character sheet navigation']) {
		max-height: calc(100dvh - var(--header-visible, 0px) - 4.5rem - env(safe-area-inset-bottom));
	}

	.dice-surface:has(.page-roller :global(:popover-open)) {
		--outline-clearance: calc(var(--tray-height) - 4.5rem);
	}

	/* Reserve scrolling room only when the tray actually covers the end of a list. */
	@media (width < 36rem), (height > 36rem) {
		.dice-surface :global(dialog:has(.dice-tray:popover-open)) {
			--reading-clearance: var(--tray-height);
		}
	}

	/* Browse filters can otherwise fill the entire space above the open tray. */
	.dice-surface :global(dialog:has(.dice-tray:popover-open) .sticky) {
		position: static;
	}

	@media (min-width: 36rem) and (max-height: 36rem) {
		.dice-surface :global(dialog:has(.dice-tray:popover-open)) {
			width: calc(100dvw - min(22rem, 50dvw));
			margin-right: 0;
		}
	}
</style>
