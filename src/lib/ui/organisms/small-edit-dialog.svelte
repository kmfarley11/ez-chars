<script lang="ts">
	import { hoverHint } from '$lib/ui/atoms/hover-hint';
	import { tick } from 'svelte';
	import { formatReadingNumber } from '$lib/utils/displayHelpers';
	import { activateReading } from '$lib/ui/field-activation';
	const editId = $props.id();
	import { SvelteMap } from 'svelte/reactivity';
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import IconButton from '$lib/ui/atoms/icon-button.svelte';
	import OpenCloseToggleButton from '$lib/ui/atoms/open-close-toggle-button.svelte';
	import Badge from '$lib/ui/atoms/badge.svelte';
	import DetailSource from '$lib/ui/molecules/detail-source.svelte';
	import ScalarEditInput from '$lib/ui/molecules/scalar-edit-input.svelte';
	import GridContentAnnotationsEditor from '$lib/ui/molecules/grid-content-annotations-editor.svelte';
	import GridContentAnnotationsDisplay from '$lib/ui/molecules/grid-content-annotations-display.svelte';
	import ReferencePdfViewer from '$lib/ui/organisms/reference-pdf-viewer.svelte';
	import {
		getAnnotationReferenceProvider,
		type InternalAnnotationReference
	} from '$lib/resources/annotation-reference-context';
	const { resolve: resolveAnnotationReference, sections: annotationReferenceSections } =
		getAnnotationReferenceProvider();
	import type { GridContentReference } from '$lib/utils/gridContentTypes';
	import type { SmallEditRequest } from '$lib/ui/organisms/small-edit-context';
	import {
		beginSmallDraft,
		saveSmallDraft,
		createSmallNote,
		changeSmallDraft,
		isSmallDraftDirty,
		parseSmallScalar,
		type ScalarValue,
		type SmallDraft,
		type SmallEditField,
		type SmallEditAction,
		type SmallEditModel
	} from '$lib/utils/smallEdit';
	import type { Annotation } from '../../../schema/index';
	import { createId } from '../../../schema/helpers';

	let {
		request,
		onClosed,
		removeInFooter = false
	}: { request: SmallEditRequest; onClosed: () => void; removeInFooter?: boolean } = $props();
	type Payload = { raw: string | boolean; clear: boolean; note?: Annotation; remove: boolean };
	type Editor = {
		field: SmallEditField;
		kind: 'value' | 'note';
		before: ScalarValue;
		beforeNote?: Annotation;
		noteIndex?: number;
		noteSiblings?: Array<Annotation>;
		draft: SmallDraft<Payload>;
		invoker: HTMLElement;
	};
	let open = $state(true);
	let relatedModel = $state.raw<SmallEditModel>();
	const model = $derived(relatedModel ?? request.model);
	let trail = $state.raw<
		Array<{
			model: SmallEditModel;
			scrollTop: number;
			notesKey?: string;
			highlightedKey?: string;
		}>
	>([]);
	let sourceError = $state('');
	let commandError = $state<{ key: string; message: string }>();
	let sourceInvoker: HTMLElement | undefined;
	let editor = $state.raw<Editor>();
	let operation = $state.raw<{
		action: SmallEditAction;
		draft: SmallDraft<Record<string, string | boolean>>;
		invoker: HTMLElement;
	}>();
	let pending = $state.raw<() => void>();
	let notesKey = $state<string>();
	let highlightedKey = $state<string>();
	let removingRecord = $state(false);
	let recordError = $state('');
	let reference = $state.raw<InternalAnnotationReference>();
	let referenceInvoker: HTMLElement | undefined;
	let readingScrollTop = 0;
	let scrollTop = $state(0);
	let shell: ReturnType<typeof DialogShell>;
	const previewReference = (ref: GridContentReference, invoker: HTMLElement) => {
		const resolved = resolveAnnotationReference(ref);
		if (!resolved) return;
		readingScrollTop = scrollTop;
		referenceInvoker = invoker;
		reference = resolved;
		void tick().then(() => shell?.focusHeading());
	};
	const inspectReference = (ref: GridContentReference, invoker: HTMLElement) =>
		navigate(() => previewReference(ref, invoker));
	const leaveReference = async () => {
		reference = undefined;
		await tick();
		shell.restoreScroll(readingScrollTop);
		referenceInvoker?.focus({ preventScroll: true });
	};
	let root: HTMLDivElement;
	let resolution = $state<HTMLDivElement>();
	const fieldElements = new SvelteMap<string, HTMLElement>();
	const buttonClass =
		'theme-btn-light touch-target cursor-pointer rounded-md border px-2 py-1 text-sm';
	const restore = async (el?: HTMLElement) => {
		await tick();
		el?.focus({ preventScroll: true });
	};
	let hasNavigated = false;
	const opened = async () => {
		// DialogShell reports opening on the next frame. An earlier edit owns focus.
		if (hasNavigated || !open) return;
		const key = request.selectedKey;
		highlightedKey = key;
		if (request.showNotes) notesKey = key ?? request.model.fields[0]?.key;
		await tick();
		if (hasNavigated || !open) return;
		const el = key ? fieldElements.get(key) : undefined;
		const region = el?.closest('section');
		if (region) shell.revealRegion(region);
		else el?.scrollIntoView({ block: 'nearest' });
		el?.focus({ preventScroll: true });
	};
	const navigate = (next: () => void) => {
		hasNavigated = true;
		if ((editor && isSmallDraftDirty(editor.draft)) || operation) {
			pending = next;
			void tick().then(() => resolution?.focus());
		} else {
			editor = undefined;
			operation = undefined;
			next();
		}
	};
	const change = (value: Partial<Payload>) => {
		if (editor)
			editor = {
				...editor,
				draft: changeSmallDraft(editor.draft, { ...editor.draft.value, ...value })
			};
	};
	const viewSource = () =>
		navigate(() => {
			const next = model.source?.open();
			if (!next) {
				sourceError = 'This source is no longer available. Close and reopen this detail.';
				return;
			}
			trail = [...trail, { model, scrollTop, notesKey, highlightedKey }];
			relatedModel = next;
			notesKey = undefined;
			highlightedKey = undefined;
			removingRecord = false;
			sourceError = '';
			void tick().then(() => {
				shell.restoreScroll(0);
				shell.focusHeading();
			});
		});
	const back = () => {
		if (reference) {
			void leaveReference();
			return;
		}
		if (!trail.length) {
			navigate(close);
			return;
		}
		navigate(() => {
			const previous = trail[trail.length - 1];
			trail = trail.slice(0, -1);
			relatedModel = previous.model;
			notesKey = previous.notesKey;
			highlightedKey = previous.highlightedKey;
			removingRecord = false;
			sourceError = '';
			void tick().then(() => {
				shell.restoreScroll(previous.scrollTop);
				sourceInvoker?.focus({ preventScroll: true });
			});
		});
	};
	const runAlternative = (
		field: SmallEditField,
		command: NonNullable<SmallEditField['alternative']>,
		invoker: HTMLElement
	) =>
		navigate(() => {
			const result = command.commit();
			commandError = result.ok ? undefined : { key: field.key, message: result.message };
			void restore(invoker);
		});
	const startOperation = (action: SmallEditAction, invoker: HTMLElement) =>
		navigate(() => {
			removingRecord = false;
			operation = {
				action,
				invoker,
				draft: beginSmallDraft(
					Object.fromEntries(
						(action.fields ?? []).map((field) => [
							field.key,
							field.kind === 'boolean' ? field.read() === true : String(field.read() ?? '')
						])
					)
				)
			};
			void tick().then(() => {
				const target = root?.querySelector<HTMLElement>('[data-small-editor]');
				target?.scrollIntoView({ block: 'nearest' });
				target?.focus();
			});
		});
	const start = (
		field: SmallEditField,
		invoker: HTMLElement,
		note?: Annotation,
		newNote = false,
		noteIndex?: number
	) =>
		navigate(() => {
			commandError = undefined;
			const before = field.read();
			const unset = !!field.canClear && before === undefined;
			removingRecord = false;
			highlightedKey = field.key;
			const payload: Payload = {
				raw: field.kind === 'boolean' && !unset ? before === true : String(before ?? ''),
				clear: unset,
				remove: false
			};
			if (note || newNote) {
				payload.note = note ? $state.snapshot(note) : createSmallNote(createId);
				notesKey = field.key;
			}
			editor = {
				field,
				kind: note || newNote ? 'note' : 'value',
				before,
				beforeNote: note ? $state.snapshot(note) : undefined,
				noteIndex,
				noteSiblings: note && !note.id ? $state.snapshot(field.notes?.read()) : undefined,
				draft: beginSmallDraft(payload),
				invoker
			};
			// A newly requested note is unsaved work, even before its first keystroke.
			if (newNote)
				editor = {
					...editor,
					draft: { ...editor.draft, initial: { ...payload, note: undefined } }
				};
			void tick().then(() =>
				root
					?.querySelector<HTMLElement>(
						'[data-small-editor] input, [data-small-editor] textarea, [data-small-editor] select'
					)
					?.focus()
			);
		});
	const noteEditId = (field: SmallEditField, note: Annotation, index: number) =>
		editId + '-note-' + encodeURIComponent(JSON.stringify([field.key, note.id ?? index]));
	const returnTarget = (current: Editor) => {
		if (current.beforeNote && !current.draft.value.remove && current.invoker.id) {
			const pencil = root.ownerDocument.getElementById(current.invoker.id);
			if (pencil) return pencil;
		}
		const button =
			current.kind === 'value'
				? root.ownerDocument.getElementById(editId + current.field.key)
				: undefined;
		return (
			button ??
			(current.invoker.isConnected ? current.invoker : fieldElements.get(current.field.key))
		);
	};
	const cancel = () => {
		if (operation) {
			const invoker = operation.invoker;
			operation = undefined;
			pending = undefined;
			void restore(invoker);
			return;
		}
		const current = editor;
		editor = undefined;
		pending = undefined;
		void tick().then(() => restore(current ? returnTarget(current) : undefined));
	};
	const save = (restoreFocus = true): boolean => {
		if (operation) {
			const current = operation;
			const draft = saveSmallDraft(current.draft, (values) =>
				current.action.commit(
					Object.fromEntries(
						(current.action.fields ?? []).map((field) => [
							field.key,
							parseSmallScalar(field.kind, values[field.key], field.options)
						])
					)
				)
			);
			if (draft) {
				operation = { ...current, draft };
				return false;
			}
			operation = undefined;
			highlightedKey = undefined;
			notesKey = undefined;
			if (restoreFocus)
				void tick().then(() => {
					if (current.invoker.isConnected) return restore(current.invoker);
					shell?.focusHeading();
				});
			return true;
		}
		if (!editor) return true;
		const current = editor;
		const draft = saveSmallDraft(
			current.draft,
			(value) =>
				(current.kind === 'note'
					? current.field.notes?.commit({
							before: current.beforeNote,
							position:
								current.noteSiblings && current.noteIndex !== undefined
									? { index: current.noteIndex, siblings: current.noteSiblings }
									: undefined,
							after: value.remove ? undefined : value.note
						})
					: current.field.commit?.(
							current.before,
							value.clear
								? undefined
								: parseSmallScalar(current.field.kind, value.raw, current.field.options)
						)) ?? { ok: false, message: 'This information is not editable.' }
		);
		if (draft) {
			editor = { ...current, draft };
			void tick().then(() => root?.querySelector<HTMLElement>('[data-small-editor]')?.focus());
			return false;
		}
		editor = undefined;
		if (restoreFocus) void tick().then(() => restore(returnTarget(current)));
		return true;
	};
	const continuePending = (shouldSave: boolean) => {
		if (shouldSave && !save(false)) return;
		const next = pending;
		editor = undefined;
		pending = undefined;
		operation = undefined;
		next?.();
	};
	const close = () => {
		open = false;
	};
	async function showRemoval(confirm: boolean) {
		recordError = '';
		removingRecord = confirm;
		await tick();
		root.ownerDocument
			.getElementById(editId + (confirm ? '-keep-record' : '-remove-record'))
			?.focus();
	}
	const handleCancel = () => {
		if (reference) leaveReference();
		else navigate(close);
		return false;
	};
</script>

<DialogShell
	bind:this={shell}
	bind:open
	bind:scrollTop
	splitFooter={removeInFooter}
	reading={!editor && !operation && !pending && !removingRecord && !reference}
	title={reference?.resource.title ?? model.title}
	fullHeightMobile
	wide={!!reference}
	scrollAffordance={!reference}
	contentFillsSpace={!!reference}
	onClose={onClosed}
	onOpened={opened}
	onCancel={handleCancel}
	showBack
	onBack={back}
>
	<div bind:this={root} class="space-y-3" hidden={!!reference} inert={!!reference}>
		{#if model.badges}<div class="flex flex-wrap items-center gap-1">
				{#each model.badges() as label, index (index)}<Badge {label} />{/each}
			</div>{/if}
		{#if model.source}
			<div
				{@attach (el) => {
					sourceInvoker = el.querySelector<HTMLElement>('button') ?? undefined;
					return () => {
						sourceInvoker = undefined;
					};
				}}
			>
				<DetailSource
					label={model.source.label()}
					description={model.source.description}
					onView={viewSource}
					onRefresh={model.source.refresh
						? (invoker) => startOperation(model.source!.refresh!, invoker)
						: undefined}
				/>
			</div>
		{/if}
		{#if sourceError}<p role="alert">{sourceError}</p>{/if}
		{#each model.fields as field (field.key)}
			<section
				class="small-edit-field border-b pb-3 last:border-0"
				class:highlighted={highlightedKey === field.key}
				aria-current={highlightedKey === field.key ? 'location' : undefined}
				aria-label={field.label}
			>
				<h3
					tabindex="-1"
					class="font-semibold focus:outline-offset-2"
					{@attach (el) => {
						fieldElements.set(field.key, el);
						return () => {
							fieldElements.delete(field.key);
						};
					}}
				>
					{field.label}
				</h3>
				{#if editor?.field.key === field.key && editor.kind === 'value'}
					{@render editBody()}
				{:else}
					{@const surfaceEdit = !!field.commit}
					{@const readingValue = field.display?.() ?? field.read()}
					{@const wraps = surfaceEdit && (field.kind === 'text' || field.kind === 'multiline')}
					<div
						class={surfaceEdit ? 'scalar-value-row' : 'flex items-start justify-between gap-2'}
						class:compact-scalar={surfaceEdit && !wraps}
						class:cursor-pointer={surfaceEdit}
						class:field-edit-surface={surfaceEdit}
						{@attach surfaceEdit
							? activateReading(() => {
									const pencil = root.ownerDocument.getElementById(editId + field.key);
									if (pencil) start(field, pencil);
								})
							: undefined}
					>
						<p
							class={[
								'min-w-0 whitespace-pre-wrap wrap-break-word',
								surfaceEdit && 'grow select-text',
								surfaceEdit &&
									field.kind === 'number' &&
									'border border-transparent px-2 py-1 text-base',
								wraps && 'wrapping-text-content'
							]}
							{@attach hoverHint(surfaceEdit ? `Edit ${field.label}` : undefined)}
						>
							{typeof readingValue === 'boolean'
								? readingValue
									? 'Yes'
									: 'No'
								: typeof readingValue === 'number'
									? formatReadingNumber(readingValue, field.showPositiveSign)
									: (readingValue ?? '—')}
						</p>
						{#if field.commit}
							<span class={wraps ? 'reading-pencil' : 'contents'}>
								<IconButton
									id={editId + field.key}
									variant="edit"
									size="sm"
									ariaLabel={`Edit ${field.label}`}
									onclick={(event) => start(field, event.currentTarget as HTMLElement)}
								/>
							</span>
						{/if}
					</div>
				{/if}
				{#if editor?.field.key === field.key && editor.kind === 'value' && field.editHint}
					<p class="theme-text-muted text-sm">{field.editHint}</p>
				{:else}
					{@const breakdown = field.breakdown}
					{#if field.hint}<p class="theme-text-muted text-sm">{field.hint}</p>{/if}
					{#if breakdown}
						<dl class="mt-1 grid grid-cols-[auto_auto_1fr] gap-x-2 text-sm">
							{#each breakdown as term (term.label)}
								<dt class="font-medium">{term.label}</dt>
								<dd class="contents">
									<span class="text-right font-semibold tabular-nums">{term.value}</span>
									<span class="theme-text-muted">({term.detail})</span>
								</dd>
							{/each}
						</dl>
					{/if}
				{/if}
				{#if editor?.field.key !== field.key || editor.kind !== 'value'}
					{@const command = field.alternative}
					{#if command}
						<button
							class={buttonClass}
							onclick={(event) => runAlternative(field, command, event.currentTarget)}
						>
							{command.label}
						</button>
					{/if}
				{/if}
				{#if commandError?.key === field.key}<p role="alert">{commandError.message}</p>{/if}
				{#if field.explanation}<details class="text-sm">
						<summary class="touch-target cursor-pointer">
							About {field.label}
						</summary>{field.explanation}
					</details>{/if}
				{#if field.notes}
					{@const notes = field.notes.read()}
					{@const expanded = notesKey === field.key}
					{@const notesId = editId + '-notes-' + encodeURIComponent(field.key)}
					{@const countLabel = notes.length + (notes.length === 1 ? ' note' : ' notes')}
					{@const toggleNotes = () =>
						navigate(() => {
							notesKey = notesKey === field.key ? undefined : field.key;
						})}
					<div class="mt-1 flex flex-wrap items-center gap-2">
						{#if notes.length}
							<OpenCloseToggleButton
								text={countLabel}
								iconVariant="chevron"
								isOpen={expanded}
								ariaControls={notesId}
								handleClick={toggleNotes}
								size="sm"
								classes="min-h-0 gap-1 rounded-md px-2 py-1 font-normal leading-5 shadow-none ring-0"
							/>
						{/if}
						<button
							type="button"
							class={buttonClass}
							onclick={(event) => {
								start(field, event.currentTarget, undefined, true);
							}}
						>
							Add note<span class="sr-only"> for {field.label}</span>
						</button>
					</div>
					<div id={notesId} hidden={!expanded}>
						{#if expanded}
							{#each notes as note, index (note.id ?? index)}
								{@const notePencil = noteEditId(field, note, index)}
								<div class="mt-2">
									{#if editor?.kind === 'note' && editor.field.key === field.key && editor.beforeNote && (note.id ? editor.beforeNote.id === note.id : editor.noteIndex === index)}
										{@render editBody()}
									{:else}
										<div
											role="group"
											aria-label={`Note ${index + 1} for ${field.label}`}
											class="field-edit-surface grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-start gap-2 border-s-2 ps-2"
											{@attach activateReading(() => {
												const pencil = root.ownerDocument.getElementById(notePencil);
												if (pencil) start(field, pencil, note, false, index);
											})}
										>
											<GridContentAnnotationsDisplay
												annotations={[note]}
												onInspectReference={inspectReference}
												canInspectReference={(ref) => !!resolveAnnotationReference(ref)}
											/>
											<span class="reading-pencil">
												<IconButton
													id={notePencil}
													variant="edit"
													size="sm"
													ariaLabel={`Edit note ${note.name ?? index + 1}`}
													onclick={(event) =>
														start(field, event.currentTarget as HTMLElement, note, false, index)}
												/>
											</span>
										</div>
									{/if}
								</div>
							{/each}
							{#if editor?.kind === 'note' && editor.field.key === field.key && editor.beforeNote && !notes.some( (note, index) => (note.id ? note.id === editor?.beforeNote?.id : index === editor?.noteIndex) )}
								{@render editBody()}
							{/if}
						{/if}
					</div>
					{#if editor?.field.key === field.key && editor.kind === 'note' && !editor.beforeNote}{@render editBody()}{/if}
				{/if}
			</section>
		{/each}
		{#each model.actions ?? [] as action (action.key)}
			<button class={buttonClass} onclick={(event) => startOperation(action, event.currentTarget)}>
				{action.label}
			</button>
		{/each}
		{#if operation}
			<div
				data-small-editor
				tabindex="-1"
				role="group"
				aria-label={operation.action.label}
				class="space-y-2 rounded-md border p-2"
			>
				<h3 class="font-semibold">{operation.action.label}</h3>
				{#if operation.action.confirmation}<p>{operation.action.confirmation}</p>{/if}
				{#each operation.action.fields ?? [] as field (field.key)}
					<div class="space-y-1">
						<p class="text-sm font-medium">{field.label}</p>
						<ScalarEditInput
							label={field.label}
							kind={field.kind}
							options={field.options}
							value={operation.draft.value[field.key]}
							onChange={(value) => {
								if (operation)
									operation = {
										...operation,
										draft: changeSmallDraft(operation.draft, {
											...operation.draft.value,
											[field.key]: value
										})
									};
							}}
						/>
					</div>
				{/each}
				{#if operation.draft.error}<p role="alert">{operation.draft.error}</p>{/if}
				<button
					class={buttonClass}
					onclick={() => {
						if (save()) pending = undefined;
					}}
				>
					{operation.action.confirmLabel ??
						(operation.action.confirmation ? 'Confirm removal' : operation.action.label)}
				</button>
				<button class={buttonClass} onclick={cancel}>Cancel</button>
			</div>
		{/if}
		{#if !removeInFooter && request.onRemove && !trail.length}
			{@render recordRemoval()}
		{/if}
	</div>
	{#if reference}
		<div class="flex min-h-0 flex-1">
			<ReferencePdfViewer
				title={reference.resource.title}
				url={reference.generalHref}
				browserHref={reference.browserHref}
				initialPage={reference.locator.page!}
				curatedSections={annotationReferenceSections(reference)}
			/>
		</div>
	{/if}
	{#snippet actions()}
		{#if pending}
			<div
				bind:this={resolution}
				tabindex="-1"
				class="flex min-w-0 flex-wrap gap-2"
				role="group"
				aria-label="Unsaved changes"
			>
				<p class="w-full text-sm">Save this edit before continuing?</p>
				<button class={buttonClass} onclick={() => continuePending(true)}>Save and continue</button>
				<button class={buttonClass} onclick={() => continuePending(false)}>
					Discard and continue
				</button>
				<button
					class={buttonClass}
					onclick={() => {
						pending = undefined;
						void tick().then(() =>
							root?.querySelector<HTMLElement>('[data-small-editor]')?.focus()
						);
					}}
				>
					Keep editing
				</button>
			</div>
		{:else if removeInFooter && request.onRemove && !reference && !trail.length}
			{@render recordRemoval()}
		{/if}
	{/snippet}
</DialogShell>

{#snippet recordRemoval()}
	{#if removingRecord}
		<div
			role="group"
			aria-label="Confirm record removal"
			class="flex min-w-0 flex-wrap items-center gap-2"
			class:justify-end={removeInFooter}
		>
			{#if !removeInFooter}
				<p class="w-full text-sm">Remove this record? This cannot be undone.</p>
			{/if}
			<button id={editId + '-keep-record'} class={buttonClass} onclick={() => showRemoval(false)}>
				{removeInFooter ? 'Cancel' : 'Keep record'}
			</button>
			<button
				class={buttonClass}
				onclick={() => {
					if (request.onRemove?.() !== false) close();
					else recordError = 'Unable to remove this record.';
				}}
			>
				{removeInFooter ? 'Confirm' : 'Confirm removal'}
			</button>
			{#if recordError}<p role="alert">{recordError}</p>{/if}
		</div>
	{:else}
		<button
			id={editId + '-remove-record'}
			class={buttonClass}
			onclick={() => navigate(() => void showRemoval(true))}
		>
			{request.removeLabel ?? (removeInFooter ? 'Remove' : 'Remove record')}
		</button>
	{/if}
{/snippet}

{#snippet editBody()}
	{#if editor}
		{@const inlineUnset = editor.kind === 'value' && !!editor.field.canClear}
		{@const scalarRow = editor.kind === 'value'}
		{@const wraps =
			scalarRow && (editor.field.kind === 'text' || editor.field.kind === 'multiline')}
		<div
			data-small-editor
			tabindex="-1"
			class={scalarRow ? 'scalar-value-row' : 'mt-2 space-y-2 rounded-md border p-2'}
			class:compact-scalar={scalarRow && !wraps}
			role="group"
			aria-label={editor.kind === 'note'
				? `Editing note for ${editor.field.label}`
				: `Editing ${editor.field.label}`}
		>
			{#if editor.draft.value.remove}
				<p>Note will be removed.</p>
				<button class={buttonClass} onclick={() => change({ remove: false, clear: false })}>
					Undo
				</button>
			{:else if editor.kind === 'note' && editor.draft.value.note}
				<p class="theme-text-muted text-xs font-semibold">
					{editor.beforeNote ? 'Edit note' : 'New note'} · {editor.field.label}
				</p>
				<GridContentAnnotationsEditor
					singleNote
					onInspectReference={previewReference}
					canInspectReference={(ref) => !!resolveAnnotationReference(ref)}
					annotations={[editor.draft.value.note]}
					referenceTemplates={model.annotationEditorConfig?.referenceTemplates}
					onChange={(notes) => change({ note: notes[0] })}
				/>
			{:else}
				<ScalarEditInput
					wrapText={wraps}
					allowUnset={inlineUnset}
					label={editor.field.label}
					kind={editor.field.kind}
					value={editor.draft.value.raw}
					options={editor.field.options}
					onChange={(raw, badInput) =>
						change({ raw, clear: inlineUnset && raw === '' && !badInput })}
				/>
			{/if}
			{#if editor.draft.error}<p role="alert" class="col-span-full text-sm">
					{editor.draft.error}
				</p>{/if}
			<div
				class={[
					'flex flex-wrap items-center gap-2',
					scalarRow && 'col-start-2 row-start-1 justify-end'
				]}
			>
				<IconButton
					variant="confirm"
					size={scalarRow ? 'sm' : 'md'}
					ariaLabel={editor.draft.value.remove
						? 'Confirm note removal'
						: `Save ${editor.kind === 'note' ? 'note' : editor.field.label}`}
					onclick={() => {
						if (save()) pending = undefined;
					}}
				/>
				<IconButton
					variant="cancel"
					size={scalarRow ? 'sm' : 'md'}
					ariaLabel={`Cancel ${editor.kind === 'note' ? 'note' : editor.field.label} edit`}
					onclick={cancel}
				/>
				{#if editor.kind === 'note' && editor.beforeNote && !editor.draft.value.remove}<button
						class={buttonClass}
						onclick={() => change({ remove: true })}
					>
						Remove note
					</button>{/if}
			</div>
		</div>
	{/if}
{/snippet}

<style>
	.scalar-value-row {
		--wrapping-text-limit: none;
		display: grid;
		/* Reserve the same action column for the pencil and the wrapped editor controls. */
		grid-template-columns: minmax(0, 1fr) 6rem;
		align-items: start;
		justify-items: end;
		column-gap: 0.5rem;
	}
	.scalar-value-row > :global(:first-child) {
		min-inline-size: 0;
		justify-self: stretch;
	}
	.compact-scalar {
		align-items: center;
		min-block-size: 2.125rem;
	}
	@media (pointer: coarse), (max-width: 767px) {
		.compact-scalar {
			min-block-size: 44px;
		}
	}
	/* Center on short rows while keeping the pencil within reach at the top of long passages. */
	.reading-pencil {
		display: flex;
		align-self: stretch;
		align-items: center;
		max-block-size: 2.75rem;
	}
	.small-edit-field {
		border-inline-start: 3px solid transparent;
		padding-inline: 0.5rem;
		scroll-margin-block: 0.5rem;
	}
	.small-edit-field.highlighted {
		border-inline-start-color: var(--color-brand);
		background-color: color-mix(in srgb, var(--color-brand) 10%, transparent);
	}
</style>
