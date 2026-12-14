<script lang="ts">
	import type { Snippet } from 'svelte';
	import { formatResourcePage } from '$lib/resources/resourceCatalog';

	interface Props {
		sections: ReadonlyArray<{ label: string; page: number; printedPage?: number }>;
		expanded?: boolean;
		currentPage?: number;
		// eslint-disable-next-line no-unused-vars
		onGoToPage?: (page: number) => void;
		children?: Snippet;
	}

	let { sections, expanded = $bindable(true), currentPage, onGoToPage, children }: Props = $props();
</script>

<details bind:open={expanded}>
	<summary class="touch-target cursor-pointer font-semibold">
		{onGoToPage ? 'Document outline' : '(External) Document outline'}
	</summary>
	<div class="mt-2 space-y-2">
		{#if sections.length}
			<p class="theme-text-muted text-xs">Curated sections</p>
			<ul class="space-y-1" aria-label="Curated sections">
				{#each sections as section (`${section.label}-${section.page}`)}
					{@const citation = `${section.label} — ${formatResourcePage(section)}`}
					<li
						class="text-sm"
						class:current-section={section.page === currentPage}
						class:font-semibold={section.page === currentPage}
					>
						{#if onGoToPage}
							<button
								type="button"
								class="theme-link touch-target cursor-pointer text-left underline"
								aria-current={section.page === currentPage ? 'location' : undefined}
								onclick={() => onGoToPage?.(section.page)}
							>
								{citation}
							</button>
						{:else}
							<span aria-current={section.page === currentPage ? 'location' : undefined}>
								{citation}
							</span>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
		{@render children?.()}
	</div>
</details>

<style>
	li {
		border-inline-start: 3px solid transparent;
		border-radius: 0.25rem;
		padding-inline: 0.5rem;
	}
	.current-section {
		border-inline-start-color: var(--color-brand);
		background-color: color-mix(in oklab, var(--color-brand) 12%, var(--color-surface));
	}
</style>
