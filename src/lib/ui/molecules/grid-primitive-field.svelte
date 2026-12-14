<script lang="ts">
	import { hoverHint } from '$lib/ui/atoms/hover-hint';
	import { tick } from 'svelte';
	import WrappingTextInput from '../atoms/wrapping-text-input.svelte';
	import { getSmallEditAccess, usesDetailLabels } from '$lib/ui/organisms/small-edit-context';
	const smallEdit = getSmallEditAccess();
	import {
		activateReading,
		detailValueHint,
		supportsRuntimeFieldActivation
	} from '$lib/ui/field-activation';
	import Badge from '$lib/ui/atoms/badge.svelte';
	import DetailLabelButton from '$lib/ui/atoms/detail-label-button.svelte';
	import { FieldDraft, commitFieldDraft } from '$lib/utils/fieldDraftHelpers';
	import FieldAnnotationControl from '$lib/ui/molecules/field-annotation-control.svelte';
	import FocusedDetailWorkflow, {
		type FocusedDetailMode
	} from '$lib/ui/organisms/focused-detail-workflow.svelte';
	import GridContentAnnotationsDisplay from '$lib/ui/molecules/grid-content-annotations-display.svelte';
	import GridContentAnnotationsEditor from '$lib/ui/molecules/grid-content-annotations-editor.svelte';
	import IconButton from '$lib/ui/atoms/icon-button.svelte';
	import {
		cloneAnnotations,
		findRemovedDraftAnnotation,
		restoreRemovedDraftAnnotation,
		validateDraftAnnotations,
		type AnnotationRemoval
	} from '$lib/utils/focusedDraft';
	import { toGridJsonPointer } from '$lib/utils/gridContentHelpers';
	import type { JSONPatchDocument, JSONPointer } from 'immutable-json-patch';
	import type {
		GridAnnotationEditorConfig,
		GridContentAnnotation,
		GridContentBindPath,
		GridContentField,
		GridContentPatch,
		GridFieldPatchOperation
	} from '$lib/utils/gridContentTypes';

	type PrimitiveFieldValue = string | number | boolean;

	interface Props {
		fieldKey: string;
		field: GridContentField;
		// eslint-disable-next-line no-unused-vars
		onTargetDetail?: (invoker: HTMLElement) => void;
		jsonPatchPath?: JSONPointer;
		annotationEditorConfig?: GridAnnotationEditorConfig;
		contextLabel?: string;
		surfaceVariant?: 'standalone' | 'nested';
		displayAlign?: 'left' | 'center';
		onSavePatch?: (
			// eslint-disable-next-line no-unused-vars
			_patch: JSONPatchDocument,
			// eslint-disable-next-line no-unused-vars
			_compatibilityPatches: Array<GridContentPatch>
		) => boolean | void;
		onSaveAnnotations?: (
			// eslint-disable-next-line no-unused-vars
			_annotations: Array<GridContentAnnotation>,
			// eslint-disable-next-line no-unused-vars
			_annotationPath?: GridContentBindPath
		) => void;
		onSaveFocusedPatches?: (
			// eslint-disable-next-line no-unused-vars
			_patches: Array<GridContentPatch>
		) => boolean | void;
	}

	let {
		fieldKey,
		field,
		onTargetDetail,
		jsonPatchPath = undefined,
		annotationEditorConfig = undefined,
		contextLabel = undefined,
		surfaceVariant = 'standalone',
		displayAlign = 'left',
		onSavePatch = undefined,
		onSaveAnnotations = undefined,
		onSaveFocusedPatches = undefined
	}: Props = $props();

	let draft = $state<FieldDraft<PrimitiveFieldValue> | undefined>(undefined);
	let draftValue = $state('');
	let error = $state<string | undefined>(undefined);
	let inputEl = $state<HTMLInputElement | HTMLTextAreaElement>();
	const registerInput = (element: HTMLInputElement | HTMLTextAreaElement) => {
		inputEl = element;
		return () => {
			if (inputEl === element) inputEl = undefined;
		};
	};
	const controlId = $props.id();
	let editButtonEl = $state<HTMLButtonElement>();
	let detailButtonEl = $state<HTMLButtonElement>();
	let focusedOpen = $state(false);
	let focusedMode = $state<FocusedDetailMode>('detail');
	let focusedDraftValue = $state('');
	let focusedDraftAnnotations = $state<Array<GridContentAnnotation>>([]);
	let focusedRemoval = $state<AnnotationRemoval | undefined>();
	let focusedError = $state('');

	const fieldLabel = $derived(field.fieldName ?? fieldKey);
	const labelEntry = $derived(
		usesDetailLabels(smallEdit) && smallEdit?.targeted({ [fieldKey]: field })
	);
	const actionLabel = $derived(contextLabel ? `${contextLabel} ${fieldLabel}` : fieldLabel);
	const valuePatchPath = $derived(field.binding?.valuePatchPath ?? field.bindPath);
	const effectiveJsonPatchPath = $derived(
		jsonPatchPath ?? (valuePatchPath ? toGridJsonPointer(valuePatchPath) : undefined)
	);
	const annotationPatchPath = $derived(
		field.binding?.annotationPatchPath ?? field.annotationBindPath
	);
	const patchOperation = $derived<GridFieldPatchOperation>(
		field.binding?.valuePatchOperation ?? 'replace'
	);
	const inputKind = $derived(
		field.inputKind ?? (typeof field.value === 'number' ? 'number' : 'text')
	);
	const isRuntimeField = $derived(field.interaction?.tier === 'runtime');
	const booleanSurface = $derived(inputKind === 'boolean');
	const surfaceEdit = $derived(
		supportsRuntimeFieldActivation(
			inputKind,
			!!onSavePatch &&
				!!effectiveJsonPatchPath &&
				field.capabilities?.canEditValue !== false &&
				!field.capabilities?.isDerived
		)
	);
	const annotationAffordance = $derived(
		field.interaction?.annotationAffordance ?? (isRuntimeField ? 'persistent' : 'badge')
	);
	const annotations = $derived(field.annotations ?? []);
	const shouldRenderAnnotationControl = $derived(
		annotationPatchPath !== undefined ||
			annotations.length > 0 ||
			(annotationAffordance !== 'badge' && onSaveAnnotations !== undefined)
	);
	const currentValue = $derived<PrimitiveFieldValue>(
		inputKind === 'boolean'
			? field.value === true
			: typeof field.value === 'number'
				? field.value
				: String(field.value)
	);
	const displayValue = $derived(currentValue === '' ? '___' : String(currentValue));
	const noteCountLabel = $derived(
		`${annotations.length} ${annotations.length === 1 ? 'note' : 'notes'}`
	);

	const focusEditButton = async () => {
		await tick();
		editButtonEl?.focus();
	};

	const beginEdit = async () => {
		if (!effectiveJsonPatchPath) return;
		draft = FieldDraft.begin({
			kind: 'value',
			path: effectiveJsonPatchPath,
			value: currentValue,
			operation: patchOperation
		});
		draftValue = String(currentValue);
		error = undefined;
		await tick();
		inputEl?.focus({ preventScroll: true });
		if (inputKind === 'text') {
			try {
				inputEl?.select();
			} catch {
				// Non-text inputs do not support select in standard DOM.
			}
		}
	};

	const cancelEdit = async () => {
		draft = draft?.cancel();
		draftValue = '';
		error = undefined;
		await focusEditButton();
	};

	const readDraftValue = (): PrimitiveFieldValue => {
		if (inputKind === 'text') return draftValue;
		if (field.allowBlankNumber && draftValue === '') {
			if (inputEl?.validity.badInput) throw new Error('Expected a finite number.');
			return '';
		}

		const parsedValue = Number(draftValue);
		if (!Number.isFinite(parsedValue)) {
			throw new Error('Expected a finite number.');
		}

		return parsedValue;
	};

	const saveEdit = async () => {
		if (!draft) return;

		try {
			const nextDraft = draft.update(readDraftValue());
			commitFieldDraft(nextDraft, onSavePatch, valuePatchPath);
			await cancelEdit();
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not save this field.';
		}
	};

	const toggleBoolean = async (event: Event) => {
		const target = event.currentTarget as HTMLInputElement;
		error = undefined;
		try {
			if (!effectiveJsonPatchPath || !onSavePatch)
				throw new Error('This field has no save handler.');
			const next = FieldDraft.begin({
				kind: 'value' as const,
				path: effectiveJsonPatchPath,
				value: field.value === true,
				operation: patchOperation
			}).update(target.checked);
			commitFieldDraft(next, onSavePatch, valuePatchPath);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not save this field.';
		}
		await tick();
		// Native activation changes the DOM even when rejected without a reactive value change.
		target.checked = field.value === true;
	};

	const onInput = (event: Event) => {
		const target = event.currentTarget;
		if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
			draftValue = target.value;
		}
	};

	const onKeydown = (event: KeyboardEvent) => {
		if (event.isComposing) return;
		if (event.key === 'Enter' && !field.multiline) {
			event.preventDefault();
			saveEdit();
		}
		if (event.key === 'Escape') {
			event.preventDefault();
			cancelEdit();
		}
	};

	const openFocusedDetail = () => {
		if (onTargetDetail && detailButtonEl) return onTargetDetail(detailButtonEl);
		if (openSmallDetail(false, detailButtonEl)) return;
		focusedMode = 'detail';
		focusedOpen = true;
	};
	const openSmallDetail = (showNotes: boolean, invoker?: HTMLElement, targeted = false): boolean =>
		smallEdit?.openGrid({
			data: { [fieldKey]: field },
			title: fieldLabel,
			annotationEditorConfig,
			showNotes,
			selectedKey: targeted && valuePatchPath ? toGridJsonPointer(valuePatchPath) : undefined,
			onClosed: () => invoker?.focus()
		}) ?? false;

	const beginFocusedEdit = () => {
		focusedDraftValue = String(currentValue);
		focusedDraftAnnotations = cloneAnnotations(annotations);
		focusedRemoval = undefined;
		focusedError = '';
	};

	const updateFocusedAnnotations = (next: Array<GridContentAnnotation>) => {
		focusedRemoval = findRemovedDraftAnnotation(focusedDraftAnnotations, next);
		focusedDraftAnnotations = next;
		focusedError = '';
	};

	const undoFocusedAnnotationRemoval = () => {
		if (!focusedRemoval) return;
		focusedDraftAnnotations = restoreRemovedDraftAnnotation(
			focusedDraftAnnotations,
			focusedRemoval
		);
		focusedRemoval = undefined;
	};

	const saveFocusedEdit = (): boolean => {
		if (!valuePatchPath) {
			focusedError = 'This field is not editable.';
			return false;
		}
		let nextValue: PrimitiveFieldValue;
		if (inputKind === 'number') {
			const parsedValue = Number(focusedDraftValue);
			if (!Number.isFinite(parsedValue)) {
				focusedError = 'Expected a finite number.';
				return false;
			}
			nextValue = parsedValue;
		} else {
			nextValue = focusedDraftValue;
		}
		const annotationError = validateDraftAnnotations(focusedDraftAnnotations);
		if (annotationError) {
			focusedError = annotationError;
			return false;
		}
		const patches: Array<GridContentPatch> = [{ path: valuePatchPath, value: nextValue }];
		if (annotationPatchPath) {
			patches.push({ path: annotationPatchPath, value: cloneAnnotations(focusedDraftAnnotations) });
		}
		try {
			if (onSaveFocusedPatches?.(patches) === false) {
				focusedError = 'Could not save these changes. Review the edited values and try again.';
				return false;
			}
		} catch (error) {
			focusedError = error instanceof Error ? error.message : 'Could not save these changes.';
			return false;
		}
		focusedRemoval = undefined;
		focusedError = '';
		return true;
	};

	const closeFocusedDetail = async () => {
		focusedOpen = false;
		focusedMode = 'detail';
		focusedRemoval = undefined;
		focusedError = '';
		await tick();
		detailButtonEl?.focus();
	};
</script>

{#if isRuntimeField}
	<div
		{@attach surfaceEdit && !draft ? activateReading(() => void beginEdit()) : undefined}
		class:cursor-pointer={surfaceEdit && !draft}
		class:field-edit-surface={(surfaceEdit && !draft) || booleanSurface}
		class:boolean-surface={booleanSurface}
		class={surfaceVariant === 'nested'
			? 'grid min-h-12 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-1'
			: 'theme-panel grid min-h-16 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border p-2'}
	>
		{#if inputKind === 'boolean'}
			<label class="touch-target flex min-w-0 cursor-pointer items-center gap-2 py-1">
				<input
					type="checkbox"
					class="theme-input h-5 w-5 shrink-0 rounded border"
					checked={field.value === true}
					aria-label={actionLabel}
					aria-describedby={patchOperation === 'add' ? `${controlId}-presence` : undefined}
					onchange={toggleBoolean}
				/>
				<span class="text-sm font-semibold">{fieldLabel}</span>
			</label>
			{#if patchOperation === 'add'}<span id={`${controlId}-presence`} class="sr-only">
					Not recorded
				</span>{/if}
			{#if shouldRenderAnnotationControl}
				<FieldAnnotationControl
					{annotations}
					{annotationAffordance}
					{annotationEditorConfig}
					fieldLabel={actionLabel}
					compact={true}
					onOpen={(invoker) => openSmallDetail(true, invoker)}
					onSaveAnnotations={(next) => onSaveAnnotations?.(next, annotationPatchPath)}
				/>
			{/if}
		{:else if draft}
			<label class={['min-w-0', displayAlign === 'center' ? 'text-center' : 'text-left']}>
				<span class="theme-text-muted block text-xs font-semibold tracking-wide uppercase">
					{fieldLabel}
				</span>
				{#if inputKind === 'text' && field.multiline}
					<div class="mt-1">
						<WrappingTextInput
							label={actionLabel}
							value={draftValue}
							inputRef={registerInput}
							onchange={(value) => (draftValue = value)}
							onkeydown={onKeydown}
						/>
					</div>
				{:else}<input
						{@attach registerInput}
						class={[
							'theme-input touch-target mt-1 h-8 w-full rounded-md border px-2 py-1 text-base',
							inputKind === 'number' && 'max-w-24 font-bold',
							displayAlign === 'center' ? 'text-center' : 'text-left'
						]}
						type={inputKind}
						value={draftValue}
						aria-label={actionLabel}
						oninput={onInput}
						onkeydown={onKeydown}
					/>{/if}
				{#if field.label}
					<span class="theme-text-muted text-xs italic">({field.label})</span>
				{/if}
			</label>
			<div class="runtime-field-actions flex min-w-[3.75rem] items-center justify-end gap-1">
				<IconButton
					variant="confirm"
					size="sm"
					ariaLabel={`Confirm ${actionLabel}`}
					onclick={saveEdit}
				/>
				<IconButton
					variant="cancel"
					size="sm"
					ariaLabel={`Cancel editing ${actionLabel}`}
					onclick={cancelEdit}
				/>
			</div>
		{:else}
			<div
				class={[
					'min-w-0',
					surfaceEdit && 'cursor-pointer select-text',
					displayAlign === 'center' ? 'text-center' : 'text-left'
				]}
				{@attach hoverHint(surfaceEdit ? `Edit ${actionLabel}` : undefined)}
			>
				<span class="theme-text-muted block text-xs font-semibold tracking-wide uppercase">
					{fieldLabel}
				</span>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex (bounded multiline text needs a named keyboard-scrollable region, as in BoundedCollectionRegion) -->
				<span
					class={[
						inputKind === 'number'
							? 'runtime-field-value mt-1 flex h-8 items-center text-2xl font-bold tabular-nums'
							: field.multiline
								? 'wrapping-text-content mt-1 block'
								: 'runtime-field-value mt-1 block min-h-8 whitespace-pre-wrap break-words text-base [overflow-wrap:anywhere]',
						displayAlign === 'center' && 'justify-center'
					]}
					role={inputKind === 'text' && field.multiline ? 'region' : undefined}
					aria-label={inputKind === 'text' && field.multiline ? actionLabel + ' text' : undefined}
					tabindex={inputKind === 'text' && field.multiline ? 0 : undefined}
				>
					{displayValue}{field.multiline ? '\u200b' : ''}
				</span>
				{#if field.label}
					<span class="theme-text-muted text-xs italic">({field.label})</span>
				{/if}
			</div>
			<div class="runtime-field-actions flex min-w-[3.75rem] items-center justify-end gap-1">
				{#if surfaceEdit}
					<IconButton
						bind:buttonEl={editButtonEl}
						variant="edit"
						size="sm"
						ariaLabel={`Edit ${actionLabel}`}
						onclick={beginEdit}
					/>
				{/if}
				{#if shouldRenderAnnotationControl}
					<FieldAnnotationControl
						{annotations}
						{annotationAffordance}
						{annotationEditorConfig}
						fieldLabel={actionLabel}
						compact={true}
						onOpen={(invoker) => openSmallDetail(true, invoker)}
						onSaveAnnotations={(nextAnnotations) => {
							onSaveAnnotations?.(nextAnnotations, annotationPatchPath);
						}}
					/>
				{/if}
			</div>
		{/if}

		{#if error}
			<p class="theme-error col-span-full text-xs" role="alert">{error}</p>
		{/if}
	</div>
{:else}
	<div
		class={`grid min-h-16 w-full ${labelEntry ? 'grid-cols-1' : 'grid-cols-[minmax(0,1fr)_auto]'} items-center gap-2 rounded-lg border p-2`}
	>
		<div class={['min-w-0', displayAlign === 'center' ? 'text-center' : 'text-left']}>
			<div
				class={[
					'flex flex-wrap items-center gap-x-1.5 gap-y-1',
					displayAlign === 'center' && 'justify-center'
				]}
			>
				<span class="theme-text-muted text-xs font-semibold tracking-wide uppercase">
					{#if labelEntry}
						<DetailLabelButton
							label={fieldLabel}
							presentation={smallEdit?.entryStyle === 'button' ? 'button' : 'label'}
							onclick={(event) => {
								const invoker = event.currentTarget as HTMLElement;
								if (onTargetDetail) onTargetDetail(invoker);
								else openSmallDetail(false, invoker, true);
							}}
						/>
					{:else}{fieldLabel}{/if}
				</span>
			</div>
			<div
				class={[
					'mt-1 flex flex-wrap items-center gap-1.5',
					displayAlign === 'center' && 'justify-center'
				]}
			>
				<span
					class="min-w-0 truncate font-semibold"
					{@attach hoverHint(detailValueHint(labelEntry ? fieldLabel : undefined))}
				>
					{displayValue}
				</span>
				{#if annotations.length > 0}<Badge label={noteCountLabel} />{/if}
			</div>
		</div>
		{#if !labelEntry}<IconButton
				bind:buttonEl={detailButtonEl}
				variant="detail"
				size="sm"
				ariaLabel={`View ${fieldLabel} details`}
				onclick={openFocusedDetail}
			/>{/if}
	</div>

	<FocusedDetailWorkflow
		bind:open={focusedOpen}
		bind:mode={focusedMode}
		title={fieldLabel}
		onBeginEdit={beginFocusedEdit}
		onCancelEdit={beginFocusedEdit}
		onSave={saveFocusedEdit}
		onClosed={closeFocusedDetail}
	>
		{#snippet detail()}
			<div class="space-y-5">
				<section>
					<h3 class="text-sm font-semibold">Authored information</h3>
					<p class="mt-1 whitespace-pre-wrap">{displayValue}</p>
				</section>
				<section>
					<h3 class="text-sm font-semibold">Provenance</h3>
					<p class="theme-text-muted mt-1 text-sm">Character-authored field</p>
				</section>
				<section>
					<h3 class="text-sm font-semibold">Notes</h3>
					<div class="mt-1"><GridContentAnnotationsDisplay {annotations} /></div>
				</section>
				<section>
					<h3 class="text-sm font-semibold">References</h3>
					<p class="theme-text-muted mt-1 text-sm">
						References remain attached to the annotations above.
					</p>
				</section>
			</div>
		{/snippet}
		{#snippet edit()}
			<div class="space-y-4">
				<label class="block space-y-1">
					<span class="text-sm font-semibold">Authored {fieldLabel.toLocaleLowerCase()}</span>
					{#if field.multiline}
						<textarea
							class="theme-input touch-target w-full rounded-md border p-2 text-base md:text-sm"
							rows="5"
							bind:value={focusedDraftValue}></textarea>
					{:else}
						<input
							class="theme-input touch-target w-full rounded-md border p-2 text-base md:text-sm"
							type={inputKind}
							bind:value={focusedDraftValue}
						/>
					{/if}
				</label>
				<GridContentAnnotationsEditor
					annotations={focusedDraftAnnotations}
					referenceTemplates={annotationEditorConfig?.referenceTemplates}
					defaultKind={annotationEditorConfig?.defaultKind}
					defaultOrigin={annotationEditorConfig?.defaultOrigin}
					onChange={updateFocusedAnnotations}
				/>
				{#if focusedRemoval}
					<button
						type="button"
						class="theme-btn-light touch-target btn rounded-md border px-2 py-1 text-sm"
						onclick={undoFocusedAnnotationRemoval}
					>
						Undo annotation removal
					</button>
				{/if}
				{#if focusedError}<p class="theme-error text-sm" role="alert">{focusedError}</p>{/if}
			</div>
		{/snippet}
	</FocusedDetailWorkflow>
{/if}

<style>
	.boolean-surface {
		position: relative;
		isolation: isolate;
	}
	/* Extend the native label behind its siblings so Notes keeps its own hit target. */
	.boolean-surface > label::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
	}
	@media (pointer: coarse), (max-width: 767px) {
		.runtime-field-actions {
			/* Reserve two 44px controls plus their gap in both read and edit states. */
			min-inline-size: 92px;
		}

		.runtime-field-value {
			min-block-size: 44px;
		}
	}
</style>
