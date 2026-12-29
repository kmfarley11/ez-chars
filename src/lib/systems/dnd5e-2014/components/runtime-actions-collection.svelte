<script lang="ts">
	import { tick } from 'svelte';
	import Badge from '$lib/ui/atoms/badge.svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import IconButton from '$lib/ui/atoms/icon-button.svelte';
	import DetailLabelButton from '$lib/ui/atoms/detail-label-button.svelte';
	import { activateReading } from '$lib/ui/field-activation';
	import { getSmallEditAccess, usesDetailLabels } from '$lib/ui/organisms/small-edit-context';
	const smallEdit = getSmallEditAccess();
	const labelEntry = $derived(usesDetailLabels(smallEdit));
	import MenuButton from '$lib/ui/molecules/menu-button.svelte';
	import MenuItemButton from '$lib/ui/molecules/menu-item-button.svelte';
	import ResponsiveCollectionView from '$lib/ui/molecules/responsive-collection-view.svelte';
	import type { RuntimeActionSource } from '../../../../schema/index';
	import type { RuntimeActionRow } from '$lib/systems/dnd5e-2014/runtime-action-rows';
	import { get5eRuntimeActionSourceSectionLabel } from '$lib/systems/dnd5e-2014/runtime-action-sources';
	import CollectionQuickfilters from '$lib/ui/molecules/collection-quickfilters.svelte';
	import {
		actionTimingOptions,
		retrieveRuntimeActions,
		type PrioritizedActionRow
	} from '$lib/systems/dnd5e-2014/collection-quickfilters';
	import {
		captureCollectionRowPositions,
		animateCollectionRowMovement
	} from '$lib/ui/molecules/collection-priority';

	// eslint-disable-next-line no-unused-vars
	type ActionCallback = (..._args: [boolean?]) => void;
	type OpenActionCallback = (
		// eslint-disable-next-line no-unused-vars
		row: RuntimeActionRow,
		// eslint-disable-next-line no-unused-vars
		restoreFocus: () => boolean,
		// eslint-disable-next-line no-unused-vars
		fromFocusedView: boolean
	) => void;
	// eslint-disable-next-line no-unused-vars
	type NavigateCallback = (source: RuntimeActionSource) => void;
	// eslint-disable-next-line no-unused-vars
	type ResyncCallback = (actionId: string, actionName: string, sourceLabel: string) => void;

	interface Props {
		rows: ReadonlyArray<RuntimeActionRow>;
		query?: string;
		denseThreshold?: number;
		previewLimit?: number;
		onAdd: ActionCallback;
		onOpenAction: OpenActionCallback;
		onViewSource?: OpenActionCallback;
		onNavigateToSource: NavigateCallback;
		onResyncAction: ResyncCallback;
		sourceError?: string;
		addActionTriggerEl?: HTMLButtonElement;
		focusedOpen?: boolean;
		onFocusedOpened?: () => void;
		timings?: string[];
		pins?: ReadonlySet<string>;
		showTimingHeadings?: boolean;
		// eslint-disable-next-line no-unused-vars
		onTogglePin?: (id: string) => boolean | void;
	}

	let {
		rows,
		query = $bindable(''),
		denseThreshold = 5,
		previewLimit = 3,
		onAdd,
		onOpenAction,
		onViewSource = undefined,
		onNavigateToSource,
		onResyncAction,
		sourceError = '',
		addActionTriggerEl = $bindable(),
		focusedOpen = $bindable(false),
		onFocusedOpened = undefined,
		timings = $bindable([]),
		pins = new Set(),
		showTimingHeadings = true,
		onTogglePin
	}: Props = $props();

	const uid = $props.id();
	const retrieval = $derived(
		retrieveRuntimeActions(rows, { query, timings }, pins, showTimingHeadings)
	);
	const filteredRows = $derived(retrieval.rows);
	const effectivePreviewLimit = $derived(previewLimit);
	const previewRows = $derived(filteredRows.slice(0, effectivePreviewLimit));
	let pinError = $state('');
	const clearAll = () => {
		query = '';
		timings = [];
	};
	const togglePin = async (id: string, button: HTMLButtonElement) => {
		const list = button.closest('ul');
		const before = captureCollectionRowPositions(list);
		pinError = onTogglePin?.(id) === false ? 'Pins could not be saved. Try again.' : '';
		await tick();
		animateCollectionRowMovement(list, before);
		if (button.isConnected) button.focus();
		else addActionTriggerEl?.focus();
	};

	const navigateToSource = async (source: RuntimeActionSource) => {
		focusedOpen = false;
		await tick();
		onNavigateToSource(source);
	};

	const viewSource = async (action: RuntimeActionRow, originEl?: EventTarget | null) => {
		if (!onViewSource) return;
		const rowEl =
			originEl instanceof Element ? originEl.closest<HTMLElement>('li[data-row-key]') : null;
		const trigger =
			rowEl?.querySelector<HTMLButtonElement>('button[popovertarget]') ??
			rowEl?.querySelector<HTMLButtonElement>(
				`#${CSS.escape(`runtime-action-${action.id}-detail`)}`
			);
		const fromFocusedView = focusedOpen;
		onViewSource(
			action,
			() => {
				const target =
					trigger && trigger.isConnected
						? trigger
						: document.getElementById(`runtime-action-${action.id}-detail`);
				if (!(target instanceof HTMLElement)) return false;
				target.focus();
				return document.activeElement === target;
			},
			fromFocusedView
		);
	};

	const activateCard = (action: RuntimeActionRow) => (node: HTMLElement) =>
		activateReading(() => {
			const trigger = node.querySelector<HTMLButtonElement>(
				`#${CSS.escape(`runtime-action-${action.id}-detail`)}`
			);
			if (trigger) void openAction(action, trigger);
		})(node);

	const addAction = async () => {
		const fromFocusedView = focusedOpen;
		if (fromFocusedView) {
			focusedOpen = false;
			await tick();
		}
		onAdd(fromFocusedView);
	};

	const openAction = async (action: RuntimeActionRow, element: HTMLButtonElement) => {
		const fromFocusedView = focusedOpen;
		if (fromFocusedView) {
			focusedOpen = false;
			await tick();
		}
		onOpenAction(
			action,
			() => {
				const target = element.isConnected
					? element
					: document.getElementById(`runtime-action-${action.id}-detail`);
				if (!(target instanceof HTMLElement)) return false;
				target.focus();
				return document.activeElement === target;
			},
			fromFocusedView
		);
	};
</script>

{#snippet filters()}
	<CollectionQuickfilters
		title="Runtime actions"
		label="Timing"
		options={actionTimingOptions}
		slimPills
		bind:selected={timings}
		bind:query
	/>
{/snippet}

{#snippet actions(focused = false)}
	{#if focused}
		<BaseButton size="sm" onclick={() => void addAction()} bind:buttonEl={addActionTriggerEl}>
			Add action
		</BaseButton>
	{:else}
		<BaseButton size="sm" onclick={() => void addAction()} bind:buttonEl={addActionTriggerEl}>
			Add action
		</BaseButton>
	{/if}
{/snippet}

{#snippet actionRows(items: ReadonlyArray<RuntimeActionRow | PrioritizedActionRow>, label: string)}
	<ul class="space-y-2" aria-label={label}>
		{#each items as action, index (action.id)}
			{@const group = 'groupLabel' in action ? action.groupLabel : undefined}
			{@const previous = items[index - 1] as PrioritizedActionRow | undefined}
			{#if group && group !== previous?.groupLabel}
				<li class="theme-text-muted text-xs font-bold"><h4>{group}</h4></li>
			{/if}
			<li
				class="cursor-pointer rounded-md border px-3 py-2 hover:bg-(--color-surface-hover) has-focus-visible:outline-2 has-focus-visible:outline-(--color-brand) max-sm:px-2"
				{@attach activateCard(action)}
				data-row-key={action.id}
			>
				<div class="flex flex-wrap items-start gap-x-3 gap-y-1">
					<div class="min-w-0 grow basis-72 wrap-anywhere">
						<div class="flex flex-wrap items-center gap-x-1.5 gap-y-1">
							<span class="min-w-0 text-sm font-semibold">
								{#if labelEntry}
									<DetailLabelButton
										id={`runtime-action-${action.id}-detail`}
										label={action.name}
										ariaLabel={`Open ${action.name}`}
										presentation={smallEdit?.entryStyle === 'button' ? 'button' : 'label'}
										onclick={(event) =>
											void openAction(action, event.currentTarget as HTMLButtonElement)}
									/>
								{:else}{action.name}{/if}
							</span>
							<Badge label={action.timingLabel} />
							{#if action.categoryLabel}<Badge label={action.categoryLabel} />{/if}
							{#if action.sourceCategoryLabel}
								<Badge label={action.sourceCategoryLabel} />
							{/if}
							{#if action.source?.context}
								<span class="theme-text-muted text-xs">{action.source.context}</span>
							{/if}
						</div>
						{#if action.target}
							<p class="theme-text-muted mt-1 text-xs">Target: {action.target}</p>
						{/if}
						{#if (action.annotations?.length ?? 0) > 0}
							<Badge
								label={`${action.annotations?.length} ${(action.annotations?.length ?? 0) === 1 ? 'note' : 'notes'}`}
							/>
						{/if}
						{#if action.notes}
							<p class="theme-text-muted mt-1 whitespace-pre-line text-sm italic">
								{action.notes}
							</p>
						{/if}
					</div>
					{#if action.source || action.sourceUnavailable || !labelEntry || onTogglePin}<div
							class="ml-auto flex flex-wrap items-center gap-1"
						>
							{#if onTogglePin}
								<IconButton
									variant="pin"
									size="sm"
									ariaPressed={pins.has(action.id)}
									shadingVariant={pins.has(action.id) ? 'dark' : 'light'}
									ariaLabel={`${pins.has(action.id) ? 'Unpin' : 'Pin'} ${action.name}`}
									onclick={(event) =>
										void togglePin(action.id, event.currentTarget as HTMLButtonElement)}
								/>
							{/if}
							{#if action.source}
								{@const source = action.source}
								{@const sectionLabel = get5eRuntimeActionSourceSectionLabel(source.destination)}
								<MenuButton
									text="Source"
									iconVariant="chevron"
									buttonSize="sm"
									ariaLabel={`Source actions for ${action.name}`}
									title={`Source actions for ${action.name}`}
								>
									{#if onViewSource}
										<MenuItemButton
											onclick={(event) => void viewSource(action, event.currentTarget)}
										>
											View source: {source.label}
										</MenuItemButton>
									{/if}
									<MenuItemButton onclick={() => void navigateToSource(source.reference)}>
										Go to {sectionLabel} section
									</MenuItemButton>
									<MenuItemButton
										onclick={() => onResyncAction(action.id, action.name, source.label)}
									>
										Resync from source
									</MenuItemButton>
								</MenuButton>
							{:else if action.sourceUnavailable && onViewSource}
								<MenuButton
									text="Source"
									iconVariant="chevron"
									buttonSize="sm"
									ariaLabel={`Source actions for ${action.name}`}
									title={`Source actions for ${action.name}`}
								>
									<MenuItemButton onclick={(event) => void viewSource(action, event.currentTarget)}>
										View source (unavailable)
									</MenuItemButton>
								</MenuButton>
							{/if}
							{#if !labelEntry}<IconButton
									id={`runtime-action-${action.id}-detail`}
									variant="detail"
									size="sm"
									ariaLabel={`View ${action.name} details`}
									onclick={(event) =>
										void openAction(action, event.currentTarget as HTMLButtonElement)}
								/>{/if}
						</div>{/if}
				</div>
			</li>
		{/each}
	</ul>
{/snippet}

<section class="space-y-3" aria-labelledby={`${uid}-heading`}>
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h3 id={`${uid}-heading`} class="text-sm font-semibold">Runtime actions</h3>
		<div class="flex items-center gap-2">
			{@render actions()}
		</div>
	</div>

	<ResponsiveCollectionView
		controls={rows.length > 0 || retrieval.narrowed ? filters : undefined}
		narrowed={retrieval.narrowed}
		onClearAll={clearAll}
		title="Runtime actions"
		totalCount={rows.length}
		filteredCount={filteredRows.length}
		threshold={denseThreshold}
		emptyText="No runtime actions yet."
		bind:query
		bind:focusedOpen
		{onFocusedOpened}
	>
		{#snippet preview()}
			{#if previewRows.length < filteredRows.length}
				<p class="theme-text-muted text-xs">
					Showing {previewRows.length} of {filteredRows.length} actions. Search above or browse all below.
				</p>
			{/if}
			{@render actionRows(previewRows, 'Runtime actions preview')}
		{/snippet}
		{#snippet results()}
			{#if focusedOpen && pinError}<p role="alert" class="text-sm">{pinError}</p>{/if}
			{#if focusedOpen && sourceError}<p
					role="alert"
					class="mb-2 rounded-md border px-3 py-2 text-sm"
				>
					{sourceError}
				</p>{/if}
			{@render actionRows(filteredRows, 'Runtime actions results')}
		{/snippet}
		{#snippet focusedActions()}
			{@render actions(true)}
		{/snippet}
	</ResponsiveCollectionView>
	{#if sourceError && !focusedOpen}<p role="alert" class="rounded-md border px-3 py-2 text-sm">
			{sourceError}
		</p>{/if}
	{#if pinError && !focusedOpen}<p role="alert" class="text-sm">{pinError}</p>{/if}
</section>
