<script lang="ts">
	import { hoverHint } from '$lib/ui/atoms/hover-hint';
	import FieldAnnotationControl from '$lib/ui/molecules/field-annotation-control.svelte';
	import GridPrimitiveField from '$lib/ui/molecules/grid-primitive-field.svelte';
	import GridRuntimeFieldGroup from '$lib/ui/molecules/grid-runtime-field-group.svelte';
	import IconButton from '$lib/ui/atoms/icon-button.svelte';
	import DetailLabelButton from '$lib/ui/atoms/detail-label-button.svelte';
	import Badge from '$lib/ui/atoms/badge.svelte';
	import ReadonlyCheckbox from '$lib/ui/atoms/readonly-checkbox.svelte';
	import StatusIndicator from '$lib/ui/atoms/status-indicator.svelte';
	import type { SmallEditEntryStyle } from '$lib/ui/organisms/small-edit-context';
	import { getSmallEditAccess, usesDetailLabels } from '$lib/ui/organisms/small-edit-context';
	import { detailValueHint } from '$lib/ui/field-activation';
	const smallEdit = getSmallEditAccess();
	import {
		formatFieldValue,
		getLabeledDisplayParts,
		isDirectEditablePrimitiveField,
		isInlineRuntimeFieldGroup,
		normalizeData
	} from '$lib/utils/gridContentHelpers';
	import { isGridFieldArray, isGridNestedFields } from '$lib/utils/gridFieldGuards';
	import type {
		RuntimeTileLabels,
		CompactMobileRows,
		GridAnnotationEditorConfig,
		GridContentAnnotation,
		GridContentData,
		GridContentField,
		GridContentPatch,
		GridContentBindPath
	} from '$lib/utils/gridContentTypes';
	import type { JSONPatchDocument } from 'immutable-json-patch';

	interface Props {
		data: GridContentData;
		// eslint-disable-next-line no-unused-vars
		onTargetField?: (field: GridContentField, invoker: HTMLElement) => void;
		targetEntryStyle?: SmallEditEntryStyle;
		displayMaxCols?: number;
		compactColumns?: boolean;
		compactMobileRows?: CompactMobileRows;
		runtimeTiles?: RuntimeTileLabels;
		displayAlign?: 'left' | 'center';
		displayArrayMode?: 'inline' | 'stack';
		displayPrimitiveMode?: 'inline' | 'stacked';
		displaySectionBreakBefore?: string;
		displaySectionBreakLabel?: string;
		interactive?: boolean;
		annotationEditorConfig?: GridAnnotationEditorConfig;
		onFieldSavePatch?: (
			/* eslint-disable no-unused-vars */
			_patch: JSONPatchDocument,
			_compatibilityPatches: Array<GridContentPatch>
			/* eslint-enable no-unused-vars */
		) => boolean | void;
		handleFieldSaveAnnotations?: (
			/* eslint-disable no-unused-vars */
			_path: GridContentBindPath,
			_annotations: Array<GridContentAnnotation>
			/* eslint-enable no-unused-vars */
		) => void;
		onFocusedSavePatches?: (
			// eslint-disable-next-line no-unused-vars
			_patches: Array<GridContentPatch>
		) => boolean | void;
	}

	let {
		data,
		onTargetField,
		targetEntryStyle = 'label',
		displayMaxCols = 3,
		compactColumns = false,
		compactMobileRows = false,
		runtimeTiles,
		displayAlign = 'left',
		displayArrayMode = 'inline',
		displayPrimitiveMode = 'inline',
		displaySectionBreakBefore = undefined,
		displaySectionBreakLabel = undefined,
		interactive = true,
		annotationEditorConfig = undefined,
		onFieldSavePatch,
		handleFieldSaveAnnotations,
		onFocusedSavePatches
	}: Props = $props();

	const normalizedData = $derived<GridContentData>(normalizeData(data));
	let activeTileKey = $state<string>();
	const displayEntries = $derived(Object.entries(normalizedData));
	const contextualLabel = (parent: string, child?: string) =>
		child && child !== parent ? `${parent} ${child}` : parent;

	const saveFieldAnnotations = (
		field: GridContentField,
		nextAnnotations: Array<GridContentAnnotation>
	) => {
		if (!field.annotationBindPath || !handleFieldSaveAnnotations) return;
		handleFieldSaveAnnotations(field.annotationBindPath, nextAnnotations);
	};

	const savePrimitiveFieldAnnotations = (
		nextAnnotations: Array<GridContentAnnotation>,
		annotationPath?: GridContentBindPath
	) => {
		if (!annotationPath || !handleFieldSaveAnnotations) return;
		handleFieldSaveAnnotations(annotationPath, nextAnnotations);
	};

	const savePrimitiveFieldPatch = (
		patch: JSONPatchDocument,
		compatibilityPatches: Array<GridContentPatch>
	) => {
		if (!onFieldSavePatch) throw new Error('This field has no save handler.');
		return onFieldSavePatch(patch, compatibilityPatches);
	};

	const displayItemClass = $derived(
		displayAlign === 'center' ? 'block w-full text-center' : 'block w-full text-left'
	);

	const inlineNestedFields = (field: GridContentField) =>
		interactive && isInlineRuntimeFieldGroup(field) && isGridNestedFields(field.value)
			? Object.entries(field.value)
			: undefined;
	const valueHint = (field: GridContentField) =>
		onTargetField &&
		field.bindPath &&
		(targetEntryStyle === 'label' || targetEntryStyle === 'button')
			? detailValueHint(field.fieldName)
			: undefined;
	const hasDetailNoteEntry = (field: GridContentField) =>
		!!onTargetField &&
		!!field.bindPath &&
		usesDetailLabels(smallEdit) &&
		!!smallEdit?.targeted({ field });
</script>

<div>
	{#if displayEntries.length > 0}
		<div class="@container/gridcontent">
			<div
				style:--detail-label-min-height={typeof compactMobileRows === 'object'
					? `${compactMobileRows.detailLabelMinHeight}px`
					: undefined}
				class={[
					runtimeTiles ? 'runtime-tiles' : 'grid grid-cols-1 gap-2',
					compactMobileRows === 'pair' && 'paired-rows',
					compactMobileRows === 'pair' && displayMaxCols >= 2 && 'can-split',
					typeof compactMobileRows === 'object' && 'compact-detail-rows',
					compactMobileRows && 'max-md:gap-y-0',
					compactColumns && 'wrap-anywhere',
					!runtimeTiles &&
						displayMaxCols >= 2 &&
						(compactColumns
							? '@[6.5rem]/gridcontent:grid-cols-2'
							: '@[400px]/gridcontent:grid-cols-2'),
					!runtimeTiles &&
						displayMaxCols >= 3 &&
						(compactColumns
							? '@[10rem]/gridcontent:grid-cols-3'
							: '@[600px]/gridcontent:grid-cols-3')
				]}
			>
				{#each displayEntries as [fieldKey, field] (fieldKey)}
					{#if fieldKey === displaySectionBreakBefore}
						<div
							class={[
								'col-span-full border-t border-(--color-surface-border) pt-2',
								compactMobileRows && 'max-md:mt-1 max-md:pt-1'
							]}
						>
							{#if displaySectionBreakLabel}
								<p class="theme-text-muted text-xs font-semibold tracking-wide uppercase">
									{displaySectionBreakLabel}
								</p>
							{/if}
						</div>
					{/if}
					{@const labeledParts = getLabeledDisplayParts(field)}
					{@const fieldLabel = field.fieldName ?? fieldKey}
					{@const runtimeFields = inlineNestedFields(field)}
					{@const primitiveField =
						interactive &&
						!field.displayStatus &&
						(field.displayAs !== 'checkbox' ||
							(field.inputKind === 'boolean' && field.interaction?.tier === 'runtime')) &&
						isDirectEditablePrimitiveField(field)}
					<div
						class={displayAlign === 'center'
							? 'flex w-full min-w-0 justify-center'
							: 'w-full min-w-0'}
					>
						<div
							class={displayAlign === 'center' ? 'w-full min-w-0 text-center' : 'w-full min-w-0'}
						>
							<div
								data-grid-auto-item
								class={displayItemClass}
								role={field.groupLabel ? 'group' : undefined}
								aria-label={field.groupLabel}
							>
								{#if runtimeFields}
									<GridRuntimeFieldGroup
										label={fieldLabel}
										fields={runtimeFields}
										{displayAlign}
										{annotationEditorConfig}
										onSavePatches={onFocusedSavePatches}
										onFieldSavePatch={savePrimitiveFieldPatch}
										onSaveAnnotations={savePrimitiveFieldAnnotations}
									/>
								{:else if primitiveField}
									<GridPrimitiveField
										bind:activeTileKey
										{runtimeTiles}
										{fieldKey}
										{field}
										{displayAlign}
										{annotationEditorConfig}
										onTargetDetail={onTargetField
											? (invoker) => onTargetField?.(field, invoker)
											: undefined}
										onSavePatch={savePrimitiveFieldPatch}
										onSaveAnnotations={savePrimitiveFieldAnnotations}
										onSaveFocusedPatches={onFocusedSavePatches}
									/>
								{:else if typeof field.value === 'boolean' || field.displayAs === 'checkbox'}
									<span class="inline-flex items-center gap-2 align-middle">
										<ReadonlyCheckbox
											value={typeof field.value === 'boolean' ? field.value : undefined}
											label={fieldLabel}
											explanation={field.displayExplanation}
											actionHint={valueHint(field)}
										/>
										{@render fieldHeading(field)}
									</span>
								{:else if !field.displayStatus && displayPrimitiveMode === 'stacked' && (typeof field.value === 'string' || typeof field.value === 'number')}
									<span class="block min-w-0">
										<span
											class="theme-text-muted block text-xs font-semibold tracking-wide uppercase"
										>
											{@render fieldHeading(field, false)}
										</span>
										<span
											class="mt-1 block truncate font-semibold"
											{@attach hoverHint(valueHint(field))}
										>
											{formatFieldValue(field)}
										</span>
									</span>
								{:else if field.displayStatus || (labeledParts && field.displayLayout === 'indicators')}
									<span class="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
										{#if field.displayStatus}
											<StatusIndicator
												mark={field.displayStatus.mark}
												actionHint={field.displayStatus.hint ?? valueHint(field)}
												label={`${fieldLabel}: ${field.displayStatus.label}`}
											/>
										{:else}
											{#each (labeledParts ?? []).filter((part) => typeof part.field.value === 'boolean' || part.field.displayAs === 'checkbox') as part, index (`${fieldKey}-indicator-${index}`)}
												<ReadonlyCheckbox
													value={typeof part.field.value === 'boolean'
														? part.field.value
														: undefined}
													label={contextualLabel(fieldLabel, part.field.fieldName ?? part.label)}
													explanation={part.field.displayExplanation}
													actionHint={valueHint(field)}
												/>
											{/each}
										{/if}
										{@render fieldHeading(field, false)}
										{#each (labeledParts ?? []).filter((part) => typeof part.field.value !== 'boolean' && part.field.displayAs !== 'checkbox') as part, index (`${fieldKey}-context-${index}`)}
											{#if part.field.reading}
												{@render reading(
													part.field,
													part.value,
													fieldLabel,
													part.field.displayExplanation
												)}
											{:else}
												<span
													class="theme-text-muted text-xs"
													title={part.field.displayExplanation ? undefined : part.field.fieldName}
													{@attach hoverHint(part.field.displayExplanation)}
												>
													{part.label ? `${part.label}: ${part.value}` : part.value}
												</span>
											{/if}
										{/each}
										{#if smallEdit?.enabled}
											{#each labeledParts ?? [] as part, index (`${fieldKey}-notes-${index}`)}{@render fieldNotes(
													part.field,
													part.field.fieldName ?? ''
												)}{/each}
										{/if}
									</span>
								{:else if labeledParts}
									<span
										class={[
											'inline-flex flex-wrap gap-y-0.5',
											labeledParts[0]?.field.reading ? 'items-center' : 'items-baseline gap-x-1',
											displayAlign === 'center' && 'justify-center'
										]}
									>
										{@render fieldHeading(field)}
										{#each labeledParts as part, idx (`${fieldKey}-${idx}`)}
											{#if idx > 0 && !part.field.reading}
												<span aria-hidden="true">/</span>
											{/if}
											<span
												class={[
													'inline-flex items-center',
													part.field.reading && idx > 0 ? 'ms-1' : 'gap-1',
													!part.field.reading && 'flex-wrap'
												]}
											>
												{#if typeof part.field.value === 'boolean' || part.field.displayAs === 'checkbox'}
													<ReadonlyCheckbox
														value={typeof part.field.value === 'boolean'
															? part.field.value
															: undefined}
														label={contextualLabel(fieldLabel, part.label ?? part.field.fieldName)}
														explanation={part.field.displayExplanation}
														actionHint={part.label ? valueHint(part.field) : undefined}
													/>
												{:else}
													{@render reading(
														part.field,
														part.value,
														fieldLabel,
														part.label ? valueHint(part.field) : undefined
													)}
												{/if}
												{#if part.label}
													<span class="theme-text-muted text-xs italic">
														{#if onTargetField && part.field.bindPath}
															{@render fieldHeading(part.field, false)}
														{:else}&nbsp;{part.label}{/if}
													</span>
												{/if}
												{#if smallEdit?.enabled}{@render fieldNotes(
														part.field,
														part.label ?? ''
													)}{/if}
											</span>
										{/each}
									</span>
								{:else if displayArrayMode === 'stack' && isGridFieldArray(field.value)}
									{@const arrayValue = field.value as GridContentField[]}
									{@render fieldHeading(field)}
									<span class="mt-1 block">
										{#if arrayValue.length === 0}
											<span class="theme-text-muted text-sm italic">No entries yet.</span>
										{:else}
											<ul class="mt-1 list-disc space-y-1 pl-5">
												{#each arrayValue as arrayEntry, arrayIdx (`${fieldKey}-${arrayIdx}`)}
													<li>{formatFieldValue(arrayEntry, '___', ' ')}</li>
												{/each}
											</ul>
										{/if}
									</span>
								{:else}
									{@render fieldHeading(field)}
									{@render reading(field, formatFieldValue(field), fieldLabel, valueHint(field))}
								{/if}
								{#if field.label}
									<span class="theme-text-muted text-xs italic"> ({field.label}) </span>
								{/if}
								<!-- Primitive fields own their in-box note badge/control and Detail entry. -->
								{#if !primitiveField}{@render fieldNotes(field, fieldLabel)}{/if}
							</div>
						</div>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>

{#snippet reading(field: GridContentField, value: string, label: string, hint?: string)}
	{#if field.reading}
		<span
			class={[
				'inline-flex items-center gap-1 align-middle font-semibold tabular-nums',
				field.reading.secondary ? 'text-xs italic' : 'text-sm'
			]}
		>
			{#if field.reading.cue}
				{@const marker = field.reading.cue}
				<StatusIndicator
					icon={marker.icon}
					label={`${label}: ${marker.label}`}
					actionHint={marker.hint}
				/>
			{/if}
			<span
				class={field.reading.suffix && 'whitespace-nowrap'}
				{@attach hoverHint(field.reading.hint ?? hint)}
			>
				{field.reading.suffix ? `${value} ${field.reading.suffix}` : value}
			</span>
		</span>
	{:else}
		<span {@attach hoverHint(hint)}>{value}</span>
	{/if}
{/snippet}

{#snippet fieldNotes(field: GridContentField, fieldLabel: string)}
	{#if hasDetailNoteEntry(field)}
		{#if field.annotations?.length}
			<span class="ml-1 inline-flex align-middle">
				<Badge
					label={`${field.annotations.length} ${field.annotations.length === 1 ? 'note' : 'notes'}`}
				/>
			</span>
		{/if}
	{:else if field.annotationBindPath}
		<span class="ml-1 inline-flex align-middle">
			<FieldAnnotationControl
				{fieldLabel}
				annotations={field.annotations ?? []}
				annotationAffordance="badge"
				onOpen={(invoker) =>
					smallEdit?.openGrid({
						data: { field },
						title: fieldLabel,
						annotationEditorConfig,
						showNotes: true,
						onClosed: () => invoker.focus()
					}) ?? false}
				{annotationEditorConfig}
				onSaveAnnotations={(nextAnnotations) => saveFieldAnnotations(field, nextAnnotations)}
			/>
		</span>
	{/if}
{/snippet}

{#snippet fieldHeading(field: GridContentField, colon = true)}
	{#if onTargetField && field.bindPath}
		{#if targetEntryStyle === 'label' || targetEntryStyle === 'button'}
			<DetailLabelButton
				label={field.fieldName ?? ''}
				colon={colon && typeof field.value !== 'boolean' && field.displayAs !== 'checkbox'}
				presentation={targetEntryStyle}
				secondary={field.reading?.secondary}
				onclick={(event) => onTargetField?.(field, event.currentTarget as HTMLElement)}
			/>
		{:else}
			<span class="inline-flex items-center gap-1">
				<span class="font-medium">{field.fieldName}</span><IconButton
					variant="detail"
					size="sm"
					ariaLabel={`View ${field.fieldName}`}
					onclick={(event) => onTargetField?.(field, event.currentTarget as HTMLElement)}
				/>
			</span>
		{/if}
	{:else}<span class="font-medium">
			{field.fieldName}{typeof field.value === 'boolean' || !colon ? '' : ':'}
		</span>{/if}
{/snippet}

<style>
	.runtime-tiles {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.25rem;
	}
	/* Allow for centered commands on edge tiles at narrow widths. */
	@container gridcontent (width < max(14rem, 266px)) {
		.runtime-tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container gridcontent (width < max(8rem, 180px)) {
		.runtime-tiles {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container gridcontent (width >= 32rem) {
		.runtime-tiles {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
	}

	/* BL-072 exception for labels opening Detail. Keep the shared width and allow wrapping. */
	@media (max-width: 767px) {
		.compact-detail-rows :global(button.detail-label) {
			min-block-size: var(--detail-label-min-height);
		}
	}

	/* The desktop row pitch is 35px. Shift each label 4.5px inward within its 44px
	   touch target by adding 9px to the outer side of the usual 2px padding. */
	@media (pointer: coarse), (max-width: 767px) {
		.paired-rows {
			row-gap: 0;
		}

		.paired-rows > :first-child :global(button[aria-haspopup='dialog']) {
			padding-block-start: var(--pair-padding, 0.6875rem);
		}

		.paired-rows > :last-child :global(button[aria-haspopup='dialog']) {
			padding-block-end: var(--pair-padding, 0.6875rem);
		}

		/* Once the two fields share a row, both labels need the same baseline. */
		@container gridcontent (min-width: 400px) {
			.paired-rows.can-split {
				--pair-padding: 0.125rem;
			}
		}
	}
</style>
