<script lang="ts">
	import { tick } from 'svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import CollectionQuickfilters from '$lib/ui/molecules/collection-quickfilters.svelte';
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import Table from '$lib/ui/molecules/table.svelte';
	import TableRow from '$lib/ui/atoms/table-row.svelte';
	import TableCell from '$lib/ui/atoms/table-cell.svelte';
	import TableHeader from '$lib/ui/molecules/table-header.svelte';
	import MenuButton from '$lib/ui/molecules/menu-button.svelte';
	import MenuItemButton from '$lib/ui/molecules/menu-item-button.svelte';
	import { capitalizeFirstLetter } from '$utils/stringFormatters';
	import type { CharacterWithSystemData } from '../../schema/index.js';
	import {
		filterCharacterSummaries,
		homeSystemFilterOptions,
		toCharacterSummary,
		type CharacterSummary
	} from '../characterSummary.js';

	interface Props {
		characters: CharacterWithSystemData[];
		// eslint-disable-next-line no-unused-vars
		onSelect: (character: CharacterWithSystemData) => void;
		// eslint-disable-next-line no-unused-vars
		onDelete?: (character: CharacterWithSystemData) => boolean | void;
		secondaryActionPlacement?: 'direct' | 'menu';
	}

	let {
		characters,
		onSelect,
		onDelete = undefined,
		secondaryActionPlacement = 'direct'
	}: Props = $props();

	let selectedSystems = $state<string[]>([]);
	let searchQuery = $state('');
	let searchInputEl = $state<HTMLInputElement>();

	let summaries = $derived(characters.map(toCharacterSummary));
	let filteredSummaries = $derived(
		filterCharacterSummaries(summaries, { systems: selectedSystems, query: searchQuery })
	);
	const showDelete = $derived(typeof onDelete === 'function');
	const headers = ['identity', 'system', 'classes', 'updated', 'actions'];

	let deleteError = $state('');
	let pendingDeleteCharacter = $state<CharacterSummary | null>(null);
	let menuTriggerEls = $state<Record<string, HTMLButtonElement>>({});
	let activeDeleteTriggerEl = $state<HTMLButtonElement | null>(null);

	const resetFilters = () => {
		selectedSystems = [];
		searchQuery = '';
	};

	const handleSelect = (character: CharacterWithSystemData) => {
		resetFilters();
		onSelect(character);
	};

	const handlePageShow = (event: PageTransitionEvent) => {
		if (event.persisted) {
			resetFilters();
		}
	};

	const handleOpenDelete = (summary: CharacterSummary, triggerEl?: HTMLButtonElement) => {
		activeDeleteTriggerEl = triggerEl ?? menuTriggerEls[summary.id] ?? null;
		deleteError = '';
		pendingDeleteCharacter = summary;
	};

	const handleConfirmDelete = (close: () => void) => {
		if (!pendingDeleteCharacter || !onDelete) return;
		if (onDelete(pendingDeleteCharacter.raw) === false) {
			deleteError =
				'Could not save the deletion. Your character is still here. Check browser storage and try again.';
			return;
		}
		close();
	};
	const handleCloseDelete = async () => {
		pendingDeleteCharacter = null;
		await tick();
		if (activeDeleteTriggerEl?.isConnected) {
			activeDeleteTriggerEl.focus();
		} else if (searchInputEl?.isConnected) {
			searchInputEl.focus();
		}
		activeDeleteTriggerEl = null;
	};
</script>

<svelte:window onpageshow={handlePageShow} />

{#if summaries.length === 0}
	<div class="rounded-lg border border-(--color-surface-border) p-6 text-center theme-text-muted">
		No characters found. Create or import a character to get started.
	</div>
{:else}
	<div class="space-y-4">
		<CollectionQuickfilters
			title="Characters"
			label="Systems"
			options={homeSystemFilterOptions}
			bind:selected={selectedSystems}
			bind:query={searchQuery}
			bind:searchInputEl
		/>

		{#if filteredSummaries.length === 0}
			<div
				role="status"
				class="rounded-lg border border-(--color-surface-border) p-6 text-center theme-text-muted"
			>
				No characters match. Clear search or reset systems.
			</div>
		{:else}
			<!-- Desktop View: Semantic HTML <table> (>= 768px / md) -->
			<div class="hidden max-w-full overflow-x-auto p-0 md:block">
				<Table aria-label="Characters">
					<TableHeader {headers} formatHeader={capitalizeFirstLetter} align="left" />
					<tbody>
						{#each filteredSummaries as summary (summary.id)}
							<TableRow class="cursor-pointer" onclick={() => handleSelect(summary.raw)}>
								<TableCell class="font-semibold">
									{summary.name}
								</TableCell>
								<TableCell>
									{summary.systemLabel}
								</TableCell>
								<TableCell>
									{summary.classSummary}
								</TableCell>
								<TableCell>
									{summary.updatedAt}
								</TableCell>
								<TableCell
									class="w-px whitespace-nowrap"
									onclick={(event) => event.stopPropagation()}
								>
									<div class="flex items-center justify-start gap-2">
										<BaseButton
											size="sm"
											ariaLabel={`Open ${summary.name}`}
											onclick={() => handleSelect(summary.raw)}
										>
											Open
										</BaseButton>
										{#if showDelete}
											<BaseButton
												size="sm"
												ariaLabel={`Delete ${summary.name}`}
												onclick={(event) => {
													event.stopPropagation();
													handleOpenDelete(summary, event.currentTarget as HTMLButtonElement);
												}}
											>
												Delete
											</BaseButton>
										{/if}
									</div>
								</TableCell>
							</TableRow>
						{/each}
					</tbody>
				</Table>
			</div>

			<!-- Mobile View: Semantic Card List (< 768px / md) -->
			<div class="block md:hidden">
				<ul role="list" aria-label="Characters list" class="m-0 list-none space-y-3 p-0">
					{#each filteredSummaries as summary (summary.id)}
						<li>
							<article
								aria-label={`Character card for ${summary.name}`}
								class="flex flex-col gap-3 rounded-lg border border-(--color-surface-border) bg-(--color-surface) p-4 text-(--color-surface-text) shadow-sm"
							>
								<div class="flex items-start justify-between gap-2">
									<h3 class="m-0 text-lg leading-tight font-bold wrap-break-word">
										{summary.name}
									</h3>
									<span
										class="theme-btn-light inline-flex shrink-0 items-center rounded border border-(--color-surface-border) px-2 py-0.5 text-xs font-semibold"
									>
										{summary.systemLabel}
									</span>
								</div>

								<div class="theme-text-muted space-y-1 text-sm">
									<div>
										<span class="font-medium text-(--color-surface-text)">Classes:</span>
										{summary.classSummary}
									</div>
									<div>
										<span class="font-medium text-(--color-surface-text)">Updated:</span>
										{summary.updatedAt}
									</div>
								</div>

								<div
									class="flex items-center justify-end gap-3 border-t border-(--color-surface-border) pt-2"
								>
									<BaseButton
										size="sm"
										ariaLabel={`Open ${summary.name}`}
										onclick={() => handleSelect(summary.raw)}
									>
										Open
									</BaseButton>
									{#if showDelete}
										{#if secondaryActionPlacement === 'menu'}
											<MenuButton
												buttonIconOnly={true}
												buttonSize="sm"
												iconVariant="ellipsis"
												ariaLabel={`Options for ${summary.name}`}
												title={`Options for ${summary.name}`}
												bind:triggerEl={menuTriggerEls[summary.id]}
											>
												<MenuItemButton onclick={() => handleOpenDelete(summary)}>
													Delete
												</MenuItemButton>
											</MenuButton>
										{:else}
											<BaseButton
												size="sm"
												ariaLabel={`Delete ${summary.name}`}
												onclick={(event) =>
													handleOpenDelete(summary, event.currentTarget as HTMLButtonElement)}
											>
												Delete
											</BaseButton>
										{/if}
									{/if}
								</div>
							</article>
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	</div>
{/if}

{#if showDelete}
	<DialogShell
		open={pendingDeleteCharacter !== null}
		title="Delete character"
		closeText="Cancel"
		onClose={handleCloseDelete}
	>
		<div class="space-y-2 p-1 text-left text-sm">
			<h3 class="text-lg leading-none font-semibold">Delete character?</h3>
			<p class="theme-text-muted">
				This will permanently remove
				<strong>{pendingDeleteCharacter?.name}</strong>
				from local storage.
			</p>
			{#if deleteError}<p class="theme-error" role="alert">{deleteError}</p>{/if}
		</div>
		{#snippet actions(closeDialog: () => void)}
			<button
				type="button"
				class="theme-btn-dark touch-target btn cursor-pointer rounded-md border px-3 py-1"
				onclick={() => handleConfirmDelete(closeDialog)}
			>
				Delete
			</button>
		{/snippet}
	</DialogShell>
{/if}
