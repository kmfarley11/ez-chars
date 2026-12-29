<script lang="ts">
	import type { Snippet } from 'svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import GridContentListRow from '$lib/ui/molecules/grid-content-list-row.svelte';
	import GridContentListView from '$lib/ui/molecules/grid-content-list-view.svelte';
	import IconButton from '$lib/ui/atoms/icon-button.svelte';
	import {
		GRID_CONTENT_LIST_PREVIEW_LIMIT,
		filterGridContentListRows,
		getGridContentListBrowseAndSearchLabel,
		getGridContentListBrowseLabel,
		getGridContentListCountLabel,
		getGridContentListPreview,
		type GridContentListPresentation,
		type GridContentListRow as GridContentListRowData,
		type GridContentListRowAction
	} from '$lib/ui/molecules/grid-content-list';

	interface Props {
		title: string;
		rows: ReadonlyArray<GridContentListRowData>;
		emptyText?: string;
		presentation?: GridContentListPresentation;
		query?: string;
		onOpenRow?: GridContentListRowAction;
		onTogglePinRow?: GridContentListRowAction;
		onAdd?: () => void;
		quietAdd?: boolean;
		onManagePins?: () => void;
		onFocusedOpened?: () => void;
		addTriggerEl?: HTMLButtonElement;
		managePinsTriggerEl?: HTMLButtonElement;
		focusedOpen?: boolean;
		denseThreshold?: number;
		previewLimit?: number;
		browseTriggerPlacement?: 'after' | 'before';
		browseSearchPrompt?: boolean;
		stickyBrowseSearch?: boolean;
		wrapDetail?: boolean;
		controls?: Snippet;
		pinError?: string;
		retrieval?: { total: number; narrowed: boolean; clear: () => void };
	}

	let {
		title,
		rows,
		emptyText = 'No items yet.',
		presentation = 'cards',
		query = $bindable(''),
		onOpenRow,
		onTogglePinRow,
		onAdd,
		quietAdd = false,
		onManagePins,
		onFocusedOpened,
		addTriggerEl = $bindable(),
		managePinsTriggerEl = $bindable(),
		focusedOpen = $bindable(false),
		denseThreshold = GRID_CONTENT_LIST_PREVIEW_LIMIT,
		previewLimit = undefined,
		browseTriggerPlacement = 'after',
		browseSearchPrompt = false,
		stickyBrowseSearch = false,
		wrapDetail = false,
		controls,
		pinError = '',
		retrieval
	}: Props = $props();

	const uid = $props.id();
	let browseTriggerEl = $state<HTMLButtonElement>();
	let browseDialog: ReturnType<typeof DialogShell>;
	let listHeading: HTMLHeadingElement;

	const effectivePreviewLimit = $derived(previewLimit ?? denseThreshold);
	const preview = $derived(getGridContentListPreview(rows, effectivePreviewLimit));
	const isDense = $derived((retrieval?.total ?? rows.length) > denseThreshold);
	const totalCount = $derived(retrieval?.total ?? rows.length);
	const browseLabel = $derived(
		retrieval?.narrowed
			? `Browse ${rows.length} matching items`
			: browseSearchPrompt
				? getGridContentListBrowseAndSearchLabel(totalCount)
				: getGridContentListBrowseLabel(totalCount)
	);

	const useStickyBrowseSearch = $derived(stickyBrowseSearch && !controls);
	const browseHasQuery = $derived(query.trim().length > 0);
	const browseFilteredCount = $derived(
		retrieval ? rows.length : filterGridContentListRows(rows, query).length
	);
	const browseCountLabel = $derived(
		getGridContentListCountLabel(
			browseFilteredCount,
			retrieval?.total ?? rows.length,
			retrieval?.narrowed ?? browseHasQuery
		)
	);
	let lastBrowseQuery = '';

	// When filtering in sticky Browse search, reveal the first matching result from the top.
	$effect(() => {
		if (!focusedOpen || !useStickyBrowseSearch) {
			lastBrowseQuery = query;
			return;
		}
		if (query !== lastBrowseQuery) {
			lastBrowseQuery = query;
			browseDialog?.restoreScroll(0);
		}
	});

	const openFocusedView = () => {
		focusedOpen = true;
	};

	const closeFocusedView = () => {
		focusedOpen = false;
		(browseTriggerEl ?? addTriggerEl ?? managePinsTriggerEl ?? listHeading).focus();
	};

	const openFromList: GridContentListRowAction = (row, restoreRow, trigger) => {
		onOpenRow?.(
			row,
			() => {
				if (restoreRow()) return true;
				if (focusedOpen) return browseDialog.focusHeading();
				// When a local rename removes the last match, keep focus with its filter.
				// Deleted rows and externally filtered lists retain the owner's fallback.
				if (retrieval || !query.trim() || !rows.some((item) => item.key === row.key)) return false;
				listHeading.focus();
				return document.activeElement === listHeading;
			},
			trigger
		);
	};
</script>

{#snippet pinFailure()}
	{#if pinError}<p class="theme-error mt-2 text-sm" role="alert">{pinError}</p>{/if}
{/snippet}

<section
	class={presentation === 'cards' ? 'space-y-3' : 'space-y-1'}
	aria-labelledby={`${uid}-heading`}
>
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h3 id={`${uid}-heading`} bind:this={listHeading} tabindex="-1" class="text-sm font-semibold">
			{title}
		</h3>
		{#if onAdd || onManagePins}
			<div class="flex items-center gap-1">
				{#if onAdd}
					<IconButton
						variant="add"
						quiet={quietAdd}
						size="sm"
						ariaLabel={`Add ${title}`}
						onclick={onAdd}
						bind:buttonEl={addTriggerEl}
					/>
				{/if}
				{#if onManagePins}
					<BaseButton size="sm" onclick={onManagePins} bind:buttonEl={managePinsTriggerEl}>
						Manage Pins
					</BaseButton>
				{/if}
			</div>
		{/if}
	</div>

	{#if !focusedOpen}{@render pinFailure()}{/if}
	<div class="hidden sm:block">
		<GridContentListView
			{title}
			{presentation}
			{rows}
			{controls}
			{retrieval}
			bind:query
			bounded={isDense}
			searchEnabled={isDense}
			{emptyText}
			onOpenRow={onOpenRow && openFromList}
			{onTogglePinRow}
		/>
	</div>

	<div class="space-y-2 sm:hidden">
		{#if isDense && controls}
			{@render controls()}
			<p class="theme-text-muted text-xs" role="status">
				{rows.length} of {retrieval?.total ?? rows.length} items
			</p>
		{/if}
		{#if rows.length === 0 && retrieval}
			<GridContentListView
				{title}
				{presentation}
				{rows}
				{retrieval}
				controls={isDense ? undefined : controls}
				searchEnabled={false}
				{emptyText}
				{onOpenRow}
				{onTogglePinRow}
			/>
		{:else if rows.length === 0}
			<p class="theme-text-muted rounded-md border px-3 py-3 text-sm italic">{emptyText}</p>
		{:else if isDense}
			{#if browseTriggerPlacement === 'before'}
				<BaseButton
					size="sm"
					onclick={openFocusedView}
					bind:buttonEl={browseTriggerEl}
					classes="w-full"
				>
					{browseLabel}
				</BaseButton>
			{/if}
			<ul
				class={presentation === 'grouped' ? 'flex flex-wrap gap-1.5' : 'space-y-2'}
				aria-label={`${title} preview`}
			>
				{#each preview.rows as row, index (row.key)}
					{#if row.groupLabel && row.groupLabel !== preview.rows[index - 1]?.groupLabel}
						<li aria-hidden="true" class="px-1 pt-1 first:pt-0">
							<h4 class="theme-text-muted text-xs font-bold tracking-wide uppercase">
								{row.groupLabel}
							</h4>
						</li>
					{/if}
					<GridContentListRow
						{row}
						{presentation}
						compact={true}
						{wrapDetail}
						{onOpenRow}
						{onTogglePinRow}
					/>
				{/each}
			</ul>
			{#if browseTriggerPlacement !== 'before'}
				<BaseButton
					size="sm"
					onclick={openFocusedView}
					bind:buttonEl={browseTriggerEl}
					classes="w-full"
				>
					{browseLabel}
				</BaseButton>
			{/if}
		{:else}
			<GridContentListView
				{title}
				{presentation}
				{rows}
				{controls}
				{retrieval}
				bind:query
				searchEnabled={false}
				{emptyText}
				{onOpenRow}
				{onTogglePinRow}
			/>
		{/if}
	</div>
</section>

{#snippet browseSearchHeader()}
	<div class="space-y-1">
		<div class="flex items-center gap-1.5">
			<label class="min-w-0 flex-1" for={`${uid}-browse-search`}>
				<span class="sr-only">Search {title}</span>
				<input
					id={`${uid}-browse-search`}
					type="search"
					class="theme-input touch-target w-full rounded-md border px-3 py-1.5 text-base md:text-sm"
					placeholder={`Search ${title.toLocaleLowerCase()}`}
					bind:value={query}
				/>
			</label>
			{#if browseHasQuery}
				<BaseButton
					size="sm"
					classes="shrink-0"
					ariaLabel="Clear search"
					onclick={() => (query = '')}
				>
					Clear
				</BaseButton>
			{/if}
		</div>
		<p class="theme-text-muted text-xs leading-tight" role="status" aria-live="polite">
			{browseCountLabel}
		</p>
	</div>
{/snippet}

<DialogShell
	bind:this={browseDialog}
	bind:open={focusedOpen}
	reading
	{title}
	closeText={`Close ${title}`}
	fullHeightMobile={true}
	scrollAffordance={true}
	subheader={useStickyBrowseSearch ? browseSearchHeader : undefined}
	onOpened={onFocusedOpened}
	onClose={closeFocusedView}
>
	{#if focusedOpen}{@render pinFailure()}{/if}
	{#if controls}
		<div class="theme-dialog sticky top-0 z-10">{@render controls()}</div>
	{/if}
	<GridContentListView
		{title}
		{rows}
		{retrieval}
		searchEnabled={!controls && !useStickyBrowseSearch}
		externalSearch={useStickyBrowseSearch}
		presentation={presentation === 'grouped' ? 'grouped' : 'cards'}
		bind:query
		{emptyText}
		onOpenRow={onOpenRow && openFromList}
		{onTogglePinRow}
	/>
</DialogShell>
