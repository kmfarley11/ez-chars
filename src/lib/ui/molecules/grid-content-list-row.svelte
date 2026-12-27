<script lang="ts">
	import Badge from '$lib/ui/atoms/badge.svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import IconPin from '$lib/ui/atoms/icon-pin.svelte';
	import IconButton from '$lib/ui/atoms/icon-button.svelte';
	import DetailLabelButton from '$lib/ui/atoms/detail-label-button.svelte';
	import { activateReading } from '$lib/ui/field-activation';
	import { getSmallEditAccess, usesDetailLabels } from '$lib/ui/organisms/small-edit-context';
	const smallEdit = getSmallEditAccess();
	import type {
		GridContentListPresentation,
		GridContentListRow,
		GridContentListRowAction
	} from '$lib/ui/molecules/grid-content-list';

	interface Props {
		row: GridContentListRow;
		compact?: boolean;
		wrapDetail?: boolean;
		presentation?: GridContentListPresentation;
		onOpenRow?: GridContentListRowAction;
		onTogglePinRow?: GridContentListRowAction;
	}

	let {
		row,
		compact = false,
		wrapDetail = false,
		presentation = 'cards',
		onOpenRow,
		onTogglePinRow
	}: Props = $props();
	const labelEntry = $derived(!!onOpenRow && usesDetailLabels(smallEdit));
	const openableCard = $derived(presentation === 'cards' && !!onOpenRow);
	let detailTriggerEl = $state<HTMLButtonElement>();
	let pinTriggerEl = $state<HTMLButtonElement>();

	const annotationCount = $derived(row.annotations?.length ?? 0);
	const hasMetadata = $derived(!!row.context || !!row.badges?.length || annotationCount > 0);
	const isPinned = $derived('pinned' in row && row.pinned === true);
	const accessibleRowLabel = $derived(
		[row.label, row.context, row.detail].filter((value) => value?.trim()).join(', ')
	);

	const runCommand = (
		command: GridContentListRowAction | undefined,
		trigger: HTMLButtonElement | undefined
	) => {
		command?.(
			row,
			() => {
				const stableTrigger = trigger?.isConnected
					? trigger
					: document.getElementById(`${row.key}-detail-action`);
				if (!(stableTrigger instanceof HTMLElement)) return false;
				stableTrigger.focus();
				return document.activeElement === stableTrigger;
			},
			trigger
		);
	};
</script>

{#snippet metadata()}
	{#if hasMetadata}
		<span
			class={[
				'flex flex-wrap items-center gap-1.5',
				presentation === 'grouped' && 'min-w-0 wrap-anywhere',
				presentation === 'cards' && 'mt-1'
			]}
		>
			{#each row.badges ?? [] as badge (`${row.key}-${badge}`)}
				<Badge label={badge} />
			{/each}
			{#if row.context}
				<span class="theme-text-muted text-xs">{row.context}</span>
			{/if}
			{#if annotationCount > 0}
				<Badge label={`${annotationCount} ${annotationCount === 1 ? 'note' : 'notes'}`} />
			{/if}
		</span>
	{/if}
{/snippet}

{#if presentation === 'grouped' && onOpenRow && !onTogglePinRow}
	<li class="min-w-0 max-w-full" data-row-key={row.key}>
		<BaseButton
			bind:buttonEl={detailTriggerEl}
			id={`${row.key}-detail-action`}
			size="sm"
			ariaHaspopup="dialog"
			classes="min-h-8 max-w-full flex-wrap justify-start gap-x-2 gap-y-1 rounded-xl bg-(--color-surface-hover)! px-2 py-1 text-left leading-normal font-medium whitespace-normal shadow-none ring-0 hover:border-(--color-brand)! hover:bg-(--color-surface)! select-text"
			onclick={(event) => {
				const trigger = event.currentTarget as HTMLButtonElement;
				const selection = trigger.ownerDocument.getSelection();
				if (
					event.detail &&
					selection &&
					!selection.isCollapsed &&
					selection.containsNode(trigger, true)
				)
					return;
				runCommand(onOpenRow, trigger);
			}}
		>
			<span class="min-w-0 wrap-anywhere"><span class="sr-only">Open </span>{row.label}</span>
			{@render metadata()}
		</BaseButton>
	</li>
{:else}
	<li
		class={[
			presentation === 'compact' ? 'min-w-0 max-w-full' : 'rounded-md border px-3 py-2',
			openableCard &&
				'cursor-pointer hover:bg-(--color-surface-hover) has-focus-visible:outline-2 has-focus-visible:outline-(--color-brand)'
		]}
		{@attach openableCard
			? activateReading(() => runCommand(onOpenRow, detailTriggerEl))
			: undefined}
		data-row-key={row.key}
	>
		<div
			class={presentation === 'compact'
				? 'flex min-w-0 items-center justify-between gap-2'
				: wrapDetail && compact
					? 'flex min-w-0 flex-wrap items-start gap-x-3 gap-y-1'
					: 'flex min-w-0 items-start justify-between gap-3'}
		>
			<div
				class={presentation === 'compact'
					? 'flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1'
					: wrapDetail && compact
						? 'min-w-0 grow basis-56'
						: 'min-w-0 flex-1'}
			>
				<p
					class={compact && !wrapDetail
						? 'flex min-w-0 items-baseline gap-1 overflow-hidden text-sm'
						: 'text-sm'}
				>
					<span
						class={compact && !wrapDetail
							? 'flex min-w-0 items-center gap-1.5 truncate font-semibold'
							: 'flex items-center gap-1.5 font-semibold'}
					>
						{#if 'pinned' in row && row.pinned}
							<span title="Pinned" aria-hidden="true" class="flex items-center justify-center">
								<IconPin classes="theme-text shrink-0 h-3.5 w-3.5" />
							</span>
							<span class="sr-only">Pinned</span>
						{/if}
						{#if labelEntry}
							<DetailLabelButton
								bind:buttonEl={detailTriggerEl}
								id={`${row.key}-detail-action`}
								label={row.label}
								truncate={row.truncateLabel}
								ariaLabel={`Open ${accessibleRowLabel}`}
								presentation={smallEdit?.entryStyle === 'button' ? 'button' : 'label'}
								onclick={(event) => runCommand(onOpenRow, event.currentTarget as HTMLButtonElement)}
							/>
						{:else}<span class={{ truncate: row.truncateLabel }}>{row.label}</span>{/if}
					</span>
					{#if row.detail && presentation !== 'compact' && !wrapDetail}
						<span aria-hidden="true" class="shrink-0">:</span>
						<span
							class={compact
								? 'theme-text-muted min-w-0 flex-1 truncate italic'
								: 'theme-text-muted whitespace-pre-line italic'}
						>
							{row.detail}
						</span>
					{/if}
				</p>
				{#if row.detail && presentation !== 'compact' && wrapDetail}
					<p class="theme-text-muted mt-1 text-sm whitespace-pre-line italic">{row.detail}</p>
				{/if}
				{@render metadata()}
			</div>
			{#if onTogglePinRow || (onOpenRow && !labelEntry)}<div
					class={['flex shrink-0 items-center gap-1', wrapDetail && compact && 'ml-auto']}
				>
					{#if onTogglePinRow}
						<IconButton
							bind:buttonEl={pinTriggerEl}
							variant="pin"
							size="sm"
							shadingVariant={isPinned ? 'dark' : 'light'}
							ariaLabel={`${isPinned ? 'Unpin' : 'Pin'} ${accessibleRowLabel}`}
							ariaPressed={isPinned}
							onclick={() => runCommand(onTogglePinRow, pinTriggerEl)}
						/>
					{/if}
					{#if onOpenRow && !labelEntry}
						<IconButton
							id={`${row.key}-detail-action`}
							bind:buttonEl={detailTriggerEl}
							variant="detail"
							size="sm"
							ariaLabel={`View ${accessibleRowLabel} details`}
							onclick={() => runCommand(onOpenRow, detailTriggerEl)}
						/>
					{/if}
				</div>{/if}
		</div>
	</li>
{/if}
