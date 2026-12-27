<script lang="ts">
	import CollectionQuickfilters from '$lib/ui/molecules/collection-quickfilters.svelte';
	import ChipButton from '$lib/ui/atoms/chip-button.svelte';
	import {
		retrieveSpells,
		spellLevelOptions
	} from '$lib/systems/dnd5e-2014/collection-quickfilters';
	import { getSpellbookLevelFilterOptions } from '$lib/systems/dnd5e-2014/compact-spell-helpers';
	import { getSmallEditAccess } from '$lib/ui/organisms/small-edit-context';
	const smallEdit = getSmallEditAccess();
	import { tick } from 'svelte';
	import GridContentEditDialog from '$lib/ui/organisms/grid-content-edit-dialog.svelte';
	import GridContentList from '$lib/ui/organisms/grid-content-list.svelte';
	import GridRecordDetailWorkflow from '$lib/ui/organisms/grid-record-detail-workflow.svelte';
	import ManagePinsDialog from '$lib/ui/organisms/manage-pins-dialog.svelte';
	import {
		GRID_CONTENT_LIST_PREVIEW_LIMIT,
		type GridContentListFocusRestore,
		type GridContentListRow,
		type GridContentListRowAction
	} from '$lib/ui/molecules/grid-content-list';
	import type { Dnd5e2014DenseCollectionRow } from '$lib/systems/dnd5e-2014/dense-collection-rows';
	import { resolveDenseCollectionRow } from '$lib/systems/dnd5e-2014/dense-collection-rows';
	import type { CollectionPrioritySave } from '$lib/ui/molecules/collection-priority';
	import {
		animateCollectionRowMovement,
		captureCollectionRowPositions
	} from '$lib/ui/molecules/collection-priority';
	import type {
		GridAnnotationEditorConfig,
		GridContentAnnotation,
		GridContentData
	} from '$lib/utils/gridContentTypes';
	import type { CharacterDocument5e2014 } from '../../../../schema/index';
	import {
		decodeDenseCollectionAddIntent,
		decodeDenseCollectionRemoveIntent,
		decodeDenseCollectionSaveIntents,
		projectDenseCollectionAddData,
		projectDenseCollectionEditData,
		projectDenseCollectionNotesData
	} from '$lib/systems/dnd5e-2014/editing/dense-collection-editing';
	import type { InventoryGroup } from '$lib/systems/dnd5e-2014/sheet-constants';
	import type { SheetEditIntent } from '$lib/systems/dnd5e-2014/editing/sheet-edit-intents';

	type DenseCollectionKind = { kind: 'item'; group: InventoryGroup } | { kind: 'spell' };
	// eslint-disable-next-line no-unused-vars
	type IntentsCallback = (_intents: ReadonlyArray<SheetEditIntent>) => boolean | void;
	type SaveResult = { ok: true; value: undefined } | { ok: false; message: string };

	interface Props {
		title: string;
		rows: ReadonlyArray<Dnd5e2014DenseCollectionRow>;
		character: CharacterDocument5e2014;
		collection: DenseCollectionKind;
		annotationEditorConfig?: GridAnnotationEditorConfig;
		emptyText?: string;
		query?: string;
		onIntents: IntentsCallback;
		onSavePins?: CollectionPrioritySave;
		showManagePins?: boolean;
		spellbookDerivedFilters?: boolean;
	}

	let {
		title,
		rows,
		character,
		collection,
		annotationEditorConfig,
		emptyText = 'No items yet.',
		query = $bindable(''),
		onIntents,
		onSavePins = undefined,
		showManagePins = false,
		spellbookDerivedFilters = false
	}: Props = $props();

	let selectedKey = $state<string | undefined>(undefined);
	let levels = $state<string[]>([]);
	let preparation = $state<string[]>([]);
	let retrievalOwner = $state<string>();
	// Mutable session input survives record edits; only a different character resets it.
	$effect(() => {
		if (retrievalOwner !== character.meta.id) {
			if (retrievalOwner !== undefined) {
				query = '';
				levels = [];
				preparation = [];
			}
			retrievalOwner = character.meta.id;
		}
	});
	const filtering = $derived(collection.kind === 'spell');
	const isOtherGear = $derived(collection.kind === 'item' && collection.group === 'other');
	const matches = $derived(
		retrieveSpells(rows, character.systemData.spellcasting?.spells ?? [], {
			query,
			levels,
			preparedOnly: preparation.includes('prepared')
		})
	);
	const activeSpellLevelOptions = $derived(
		spellbookDerivedFilters
			? getSpellbookLevelFilterOptions(character.systemData.spellcasting?.spells ?? [], levels)
			: spellLevelOptions
	);
	const clearAll = () => {
		query = '';
		levels = [];
		preparation = [];
	};
	let isDetailOpen = $state(false);
	let isAddOpen = $state(false);
	let isFocusedListOpen = $state(false);
	let returnToFocusedList = $state(false);
	let isManagePinsOpen = $state(false);
	let restoreRowFocus = $state<() => boolean>(() => false);
	let addTriggerEl = $state<HTMLButtonElement>();
	let managePinsTriggerEl = $state<HTMLButtonElement>();
	let priorityActionError = $state('');
	let pendingFocusedRestore = $state<'selected' | 'start' | undefined>();

	const selectedRow = $derived(resolveDenseCollectionRow(character, selectedKey));
	const selectedEditData = $derived(projectDenseCollectionEditData(character, selectedRow));
	const selectedNotesData = $derived(projectDenseCollectionNotesData(character, selectedRow));
	const selectedAnnotations = $derived<Array<GridContentAnnotation>>(
		selectedNotesData.record?.annotations ?? []
	);
	const addData = $derived(projectDenseCollectionAddData(collection));

	const selectRow = (row: GridContentListRow, restoreFocus: GridContentListFocusRestore) => {
		const ownedRow = rows.find((candidate) => candidate.key === row.key);
		if (!ownedRow) return;
		selectedKey = ownedRow.key;
		restoreRowFocus = restoreFocus;
	};

	const requestDetail: GridContentListRowAction = async (row, restoreFocus) => {
		selectRow(row, restoreFocus);
		returnToFocusedList = isFocusedListOpen;
		if (isFocusedListOpen) {
			isFocusedListOpen = false;
			await tick();
		}
		if (
			smallEdit?.openRecord(
				row.key,
				returnFromDetail,
				() => {
					if (!selectedRow) return false;
					return onIntents([decodeDenseCollectionRemoveIntent(character, selectedRow)]);
				},
				row.key.startsWith('spell:') ? 'Remove spell' : 'Remove item'
			)
		)
			return;
		isDetailOpen = true;
	};

	const returnFromDetail = async () => {
		isDetailOpen = false;
		await tick();
		if (returnToFocusedList) {
			pendingFocusedRestore = 'selected';
			isFocusedListOpen = true;
		} else {
			if (!restoreRowFocus()) addTriggerEl?.focus();
		}
	};

	const restoreFocusedDialogFocus = () => {
		const target = pendingFocusedRestore;
		pendingFocusedRestore = undefined;
		if (!target) return;
		const focusedDialog = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].find(
			(dialog) => dialog.getAttribute('aria-label') === title
		);
		if (target === 'selected') {
			const detailAction = focusedDialog?.querySelector<HTMLElement>(
				`#${CSS.escape(`${selectedKey}-detail-action`)}`
			);
			if (detailAction instanceof HTMLElement) {
				detailAction.focus();
				return;
			}
		}
		focusedDialog?.querySelector<HTMLElement>('input, button')?.focus();
	};

	const restorePriorityActionFocus = async (restoreFocus: GridContentListFocusRestore) => {
		await tick();
		requestAnimationFrame(() => {
			if (!restoreFocus()) (managePinsTriggerEl ?? addTriggerEl)?.focus();
		});
	};

	const requestTogglePin: GridContentListRowAction = async (row, restoreFocus, trigger) => {
		const ownedRow = rows.find((candidate) => candidate.key === row.key);
		if (!ownedRow || !onSavePins) return;
		priorityActionError = '';
		const list = trigger?.closest('ul') ?? null;
		const positions = captureCollectionRowPositions(list);
		const nextPinnedIdentities = rows
			.filter((candidate) =>
				candidate.identity === ownedRow.identity ? !ownedRow.pinned : candidate.pinned
			)
			.map((candidate) => candidate.identity);
		try {
			const result = await onSavePins(nextPinnedIdentities);
			if (!result.ok) priorityActionError = result.message;
		} catch {
			priorityActionError = 'Pins could not be saved. Review the collection and try again.';
		}
		await tick();
		animateCollectionRowMovement(list, positions);
		await restorePriorityActionFocus(restoreFocus);
	};

	const saveSelectedRow = (
		data: GridContentData,
		annotations: Array<GridContentAnnotation>
	): SaveResult => {
		if (!selectedRow) return { ok: false, message: 'The selected record is no longer available.' };
		const intents = decodeDenseCollectionSaveIntents(selectedRow, data, annotations);
		if (!intents) return { ok: false, message: 'Review the record fields and annotations.' };
		if (onIntents(intents) === false) {
			return { ok: false, message: 'The record could not be saved.' };
		}
		return { ok: true, value: undefined };
	};

	const removeSelectedRow = () => {
		if (!selectedRow) return false;
		if (onIntents([decodeDenseCollectionRemoveIntent(character, selectedRow)]) === false)
			return false;
		isDetailOpen = false;
		void tick().then(() => {
			if (returnToFocusedList) {
				pendingFocusedRestore = 'start';
				isFocusedListOpen = true;
			} else requestAnimationFrame(() => addTriggerEl?.focus());
		});
		return true;
	};

	const requestAdd = () => {
		isAddOpen = true;
	};

	const saveAddedRow = (data: GridContentData) => {
		const intent = decodeDenseCollectionAddIntent(character, collection, data);
		if (!intent) return false;
		if (onIntents([intent]) === false) return false;
		return true;
	};

	const requestManagePins = () => {
		priorityActionError = '';
		isManagePinsOpen = true;
	};
</script>

{#snippet filters()}
	<CollectionQuickfilters
		title="Spells"
		label="Level"
		heading="Spell level & preparedness"
		options={activeSpellLevelOptions}
		slimPills
		bind:selected={levels}
		bind:query
	>
		{#snippet extra()}
			<ChipButton
				label="Prepared only"
				slim
				selected={preparation.includes('prepared')}
				onclick={() => (preparation = preparation.includes('prepared') ? [] : ['prepared'])}
			/>
		{/snippet}
	</CollectionQuickfilters>
{/snippet}

<GridContentList
	{title}
	rows={filtering ? matches.rows : rows}
	controls={filtering && (rows.length > 0 || matches.narrowed) ? filters : undefined}
	retrieval={filtering
		? { total: rows.length, narrowed: matches.narrowed, clear: clearAll }
		: undefined}
	denseThreshold={GRID_CONTENT_LIST_PREVIEW_LIMIT}
	previewLimit={3}
	browseTriggerPlacement={isOtherGear ? 'before' : 'after'}
	browseSearchPrompt={isOtherGear}
	stickyBrowseSearch={isOtherGear}
	{emptyText}
	bind:query
	bind:focusedOpen={isFocusedListOpen}
	onOpenRow={requestDetail}
	onTogglePinRow={onSavePins ? requestTogglePin : undefined}
	onAdd={requestAdd}
	onManagePins={showManagePins && onSavePins && rows.length > 0 ? requestManagePins : undefined}
	onFocusedOpened={restoreFocusedDialogFocus}
	bind:addTriggerEl
	bind:managePinsTriggerEl
/>

{#if priorityActionError}
	<p class="theme-error mt-3 rounded-md border px-3 py-2 text-sm" role="alert">
		{priorityActionError}
	</p>
{/if}

{#if selectedRow && (!smallEdit?.enabled || isDetailOpen)}
	<GridRecordDetailWorkflow
		bind:open={isDetailOpen}
		title={selectedRow.label}
		data={selectedEditData}
		annotations={selectedAnnotations}
		{annotationEditorConfig}
		provenance={selectedRow.context ??
			(selectedRow.source.kind === 'spell' ? 'Spell record' : 'Inventory record')}
		showBrowseBack={returnToFocusedList}
		onBrowseBack={() => void returnFromDetail()}
		onSave={saveSelectedRow}
		onRemove={removeSelectedRow}
		removeLabel={selectedRow.source.kind === 'spell' ? 'Remove spell' : 'Remove item'}
		onClosed={() => void returnFromDetail()}
	/>
{/if}

<GridContentEditDialog
	bind:open={isAddOpen}
	data={addData}
	title={`Add ${title}`}
	handleEditSave={saveAddedRow}
	onClosed={() => addTriggerEl?.focus()}
/>

{#if onSavePins && isManagePinsOpen}
	<ManagePinsDialog
		{title}
		{rows}
		bind:open={isManagePinsOpen}
		bind:query
		searchEnabled={rows.length > GRID_CONTENT_LIST_PREVIEW_LIMIT}
		onSave={onSavePins}
		onClosed={() => managePinsTriggerEl?.focus()}
	/>
{/if}
