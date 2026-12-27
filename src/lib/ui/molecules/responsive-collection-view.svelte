<script lang="ts">
	import type { Snippet } from 'svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import BoundedCollectionRegion from '$lib/ui/molecules/bounded-collection-region.svelte';
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import {
		getGridContentListBrowseLabel,
		getGridContentListCountLabel
	} from '$lib/ui/molecules/grid-content-list';

	interface Props {
		title: string;
		totalCount: number;
		filteredCount: number;
		query?: string;
		focusedOpen?: boolean;
		threshold: number;
		emptyText?: string;
		preview: Snippet;
		results: Snippet;
		focusedActions?: Snippet;
		onFocusedOpened?: () => void;
		controls?: Snippet;
		narrowed?: boolean;
		onClearAll?: () => void;
	}

	let {
		title,
		totalCount,
		filteredCount,
		query = $bindable(''),
		focusedOpen = $bindable(false),
		threshold,
		emptyText = 'No items yet.',
		preview,
		results,
		focusedActions = undefined,
		onFocusedOpened = undefined,
		controls,
		narrowed = false,
		onClearAll
	}: Props = $props();

	const uid = $props.id();
	const isDense = $derived(totalCount > threshold);
	const hasQuery = $derived(query.trim().length > 0);
	const searchLabel = $derived(`Search ${title}`);
	const countLabel = $derived(
		getGridContentListCountLabel(filteredCount, totalCount, hasQuery || narrowed)
	);
	const browseLabel = $derived(
		narrowed ? `Browse ${filteredCount} matching items` : getGridContentListBrowseLabel(totalCount)
	);
	let browseTriggerEl = $state<HTMLButtonElement>();
	let focusedScrollTop = $state(0);

	const clearSearch = () => {
		query = '';
	};

	const openFocusedView = () => {
		focusedOpen = true;
	};

	const closeFocusedView = () => {
		focusedOpen = false;
		browseTriggerEl?.focus();
	};
</script>

{#snippet searchControls(suffix: string)}
	<div class="space-y-2">
		{#if controls}
			{@render controls()}
		{:else}
			<div class="flex flex-wrap items-end gap-2">
				<label class="min-w-48 flex-1" for={`${uid}-${suffix}-search`}>
					<span class="sr-only">{searchLabel}</span>
					<input
						id={`${uid}-${suffix}-search`}
						type="search"
						class="theme-input touch-target w-full rounded-md border px-3 py-1.5 text-base md:text-sm"
						placeholder={`Search ${title.toLocaleLowerCase()}`}
						bind:value={query}
					/>
				</label>
				{#if hasQuery}
					<BaseButton size="sm" ariaLabel="Clear search" onclick={clearSearch}>Clear</BaseButton>
				{/if}
			</div>
		{/if}
		<p class="theme-text-muted text-xs" role="status" aria-live="polite">{countLabel}</p>
	</div>
{/snippet}

{#snippet collectionResults(bounded: boolean)}
	{#if totalCount === 0}
		<p class="theme-text-muted rounded-md border px-3 py-3 text-sm italic">{emptyText}</p>
	{:else if filteredCount === 0}
		<p class="theme-text-muted rounded-md border px-3 py-3 text-sm" role="status">
			{#if controls}
				No {title.toLocaleLowerCase()} match the current search and filters.
				<BaseButton size="sm" onclick={onClearAll}>Clear all</BaseButton>
			{:else}
				No {title.toLocaleLowerCase()} match “{query.trim()}”.
				<button
					type="button"
					class="theme-link cursor-pointer font-semibold underline underline-offset-2"
					onclick={clearSearch}
				>
					Clear
				</button>
				or revise the search.
			{/if}
		</p>
	{:else if bounded}
		<BoundedCollectionRegion
			ariaLabel={`${title} scrollable results`}
			viewportId="bounded-collection"
			maxHeight="22rem"
		>
			{@render results()}
		</BoundedCollectionRegion>
	{:else}
		{@render results()}
	{/if}
{/snippet}

<div class="hidden space-y-2 sm:block">
	{#if isDense || controls}
		{@render searchControls('desktop')}
	{:else if totalCount > 0}
		<p class="theme-text-muted text-xs">{countLabel}</p>
	{/if}
	{@render collectionResults(isDense)}
</div>

<div class="space-y-2 sm:hidden">
	{#if controls}{@render searchControls('phone')}{/if}
	{#if totalCount === 0}
		{@render collectionResults(false)}
	{:else if isDense}
		{#if filteredCount > 0}{@render preview()}{:else}{@render collectionResults(false)}{/if}
		<BaseButton
			size="sm"
			onclick={openFocusedView}
			bind:buttonEl={browseTriggerEl}
			classes="w-full"
		>
			{browseLabel}
		</BaseButton>
	{:else}
		{#if !controls}<p class="theme-text-muted text-xs">{countLabel}</p>{/if}
		{@render collectionResults(false)}
	{/if}
</div>

{#if focusedOpen}
	<DialogShell
		bind:open={focusedOpen}
		reading
		bind:scrollTop={focusedScrollTop}
		{title}
		closeText={`Close ${title}`}
		fullHeightMobile={true}
		scrollAffordance={true}
		onOpened={onFocusedOpened}
		onClose={closeFocusedView}
	>
		<div class="space-y-2">
			<div class="theme-dialog sticky top-0 z-10 pb-2">
				{#if focusedActions}
					<div class="mb-2 flex justify-end gap-2">
						{@render focusedActions()}
					</div>
				{/if}
				{@render searchControls('dialog')}
			</div>
			{@render collectionResults(false)}
		</div>
	</DialogShell>
{/if}
