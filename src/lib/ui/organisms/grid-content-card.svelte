<script lang="ts">
	import FieldGroupView from '$lib/ui/molecules/field-group-view.svelte';
	import GridContentDetailWorkflow from '$lib/ui/organisms/grid-content-detail-workflow.svelte';
	import IconButton from '$lib/ui/atoms/icon-button.svelte';
	import { getSmallEditAccess, usesDetailLabels } from '$lib/ui/organisms/small-edit-context';
	import {
		collectLeafInputs,
		hasReadFirstLabelTarget,
		toGridJsonPointer
	} from '$lib/utils/gridContentHelpers';
	import type {
		RuntimeTileLabels,
		CompactMobileRows,
		GridAnnotationEditorConfig,
		GridContentAnnotation,
		GridContentData,
		GridContentField,
		GridContentPatch
	} from '$lib/utils/gridContentTypes';
	import type { JSONPatchDocument } from 'immutable-json-patch';
	import { isInlineRuntimeContent } from '$lib/utils/gridContentHelpers';
	import { isGridFieldArray, isGridNestedFields } from '$lib/utils/gridFieldGuards';

	interface Props {
		data: GridContentData;
		displayMaxCols?: number;
		compactColumns?: boolean;
		compactMobileRows?: CompactMobileRows;
		runtimeTiles?: RuntimeTileLabels;
		displayAlign?: 'left' | 'center';
		displayArrayMode?: 'inline' | 'stack';
		displayPrimitiveMode?: 'inline' | 'stacked';
		inlineFieldControls?: boolean;
		displaySectionBreakBefore?: string;
		displaySectionBreakLabel?: string;
		detailTitle?: string;
		// Optional domain-level annotation behavior injected by page/feature layers.
		annotationEditorConfig?: GridAnnotationEditorConfig;
		// eslint-disable-next-line no-unused-vars
		handleEditSave?: (_payload: GridContentData) => boolean | void;
		// eslint-disable-next-line no-unused-vars
		handleEditSavePatches?: (_patches: Array<GridContentPatch>) => boolean | void;
		// eslint-disable-next-line no-unused-vars
		handleFieldSavePatch?: (_patch: JSONPatchDocument) => void;
		handleEditCancel?: () => void;
		hideActions?: boolean;
	}

	let {
		data,
		displayMaxCols = 3,
		compactColumns = false,
		compactMobileRows = false,
		runtimeTiles,
		displayAlign = 'left',
		displayArrayMode = 'inline',
		displayPrimitiveMode = 'inline',
		inlineFieldControls = true,
		displaySectionBreakBefore = undefined,
		displaySectionBreakLabel = undefined,
		detailTitle = undefined,
		annotationEditorConfig = undefined,
		handleEditSave,
		handleEditSavePatches,
		handleFieldSavePatch,
		handleEditCancel = undefined,
		hideActions = false
	}: Props = $props();

	let focusedOpen = $state(false);
	const smallEdit = getSmallEditAccess();
	const openDetail = (field?: GridContentField, invoker?: HTMLElement) => {
		const leaf = field ? collectLeafInputs(field, [field.fieldName ?? 'field'])[0] : undefined;
		const path = leaf?.field.binding?.valuePatchPath ?? leaf?.bindPath;
		if (
			smallEdit?.openGrid({
				data,
				title: focusedTitle,
				annotationEditorConfig,
				selectedKey: path ? toGridJsonPointer(path) : undefined,
				onClosed: invoker ? () => invoker.focus() : restoreCardActionsFocus
			})
		)
			return;
		if (
			field &&
			smallEdit?.openGrid({
				data: { field },
				title: field.fieldName ?? focusedTitle,
				selectedKey: path ? toGridJsonPointer(path) : undefined,
				annotationEditorConfig,
				onClosed: invoker ? () => invoker.focus() : restoreCardActionsFocus
			})
		)
			return;
		legacyInvoker = invoker;
		focusedOpen = true;
	};
	let legacyInvoker: HTMLElement | undefined;
	let cardActionsTriggerEl = $state<HTMLButtonElement>();

	const restoreCardActionsFocus = () => {
		(legacyInvoker ?? cardActionsTriggerEl)?.focus();
		legacyInvoker = undefined;
	};
	const hasFocusedContent = $derived(
		Object.values(data).length > 0 && !Object.values(data).every(isInlineRuntimeContent)
	);
	const canOpenFocusedDetail = $derived(
		hasFocusedContent && (handleEditSavePatches !== undefined || handleEditSave !== undefined)
	);
	// Any visible label that opens the complete group also provides overview access.
	// Keep a fallback for standalone/unsupported compositions with no such entry.
	const hasLabelEntry = $derived(
		usesDetailLabels(smallEdit) && smallEdit?.targeted(data) && hasReadFirstLabelTarget(data)
	);
	const showDetailAction = $derived(!hideActions && canOpenFocusedDetail && !hasLabelEntry);
	const focusedTitle = $derived(
		detailTitle ??
			Object.values(data).find(
				(field) => isGridFieldArray(field.value) || isGridNestedFields(field.value)
			)?.fieldName ??
			'Details'
	);

	const handleFieldSaveAnnotations = (
		path: NonNullable<GridContentField['annotationBindPath']>,
		nextAnnotations: Array<GridContentAnnotation>
	) => {
		handleEditSavePatches?.([{ path, value: nextAnnotations }]);
	};
	const savePrimitiveFieldPatch = (
		patch: JSONPatchDocument,
		compatibilityPatches: Array<GridContentPatch>
	) => {
		if (handleFieldSavePatch) {
			return handleFieldSavePatch(patch);
		}
		if (compatibilityPatches.length > 0 && handleEditSavePatches) {
			return handleEditSavePatches(compatibilityPatches);
		}
		throw new Error('This field has no save handler.');
	};
</script>

<div class="grid-content-shell relative min-h-8" role="presentation">
	{#if showDetailAction}
		<div class="absolute top-0 right-0">
			<IconButton
				bind:buttonEl={cardActionsTriggerEl}
				variant="detail"
				size="sm"
				ariaLabel={`View ${focusedTitle}`}
				onclick={() => openDetail()}
			/>
		</div>
	{/if}
	<div class={showDetailAction ? 'grid-content-body' : ''}>
		<FieldGroupView
			{data}
			{displayMaxCols}
			{compactColumns}
			{compactMobileRows}
			{runtimeTiles}
			{displayAlign}
			{displayArrayMode}
			{displayPrimitiveMode}
			{displaySectionBreakBefore}
			{displaySectionBreakLabel}
			{annotationEditorConfig}
			onTargetField={smallEdit?.enabled && smallEdit.entryStyle !== 'group'
				? openDetail
				: undefined}
			interactive={inlineFieldControls}
			targetEntryStyle={smallEdit?.entryStyle}
			onFieldSavePatch={savePrimitiveFieldPatch}
			{handleFieldSaveAnnotations}
			onFocusedSavePatches={handleEditSavePatches}
		/>
	</div>
	{#if canOpenFocusedDetail && (!smallEdit?.enabled || focusedOpen)}
		<GridContentDetailWorkflow
			bind:open={focusedOpen}
			title={focusedTitle}
			{data}
			{annotationEditorConfig}
			onSaveData={handleEditSave}
			onSavePatches={handleEditSavePatches}
			onCancel={handleEditCancel}
			onClosed={restoreCardActionsFocus}
		/>
	{/if}
</div>

<style>
	.grid-content-body {
		padding-inline-end: 2.25rem;
	}

	@media (pointer: coarse) {
		.grid-content-body {
			padding-inline-end: 3rem;
		}
	}
</style>
