<script lang="ts">
	import { tick } from 'svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import IconButton from '$lib/ui/atoms/icon-button.svelte';
	import WrappingTextInput from '$lib/ui/atoms/wrapping-text-input.svelte';
	import { activateReading } from '$lib/ui/field-activation';
	import type { CollectionUndo, GriddedCollectionModel } from './gridded-collection';

	let { model }: { model: GriddedCollectionModel } = $props();
	const names = $derived(model.read());
	const item = $derived(model.itemLabel);

	const id = $props.id();
	let draft = $state.raw<{ before?: readonly string[]; index?: number }>();
	let value = $state('');
	let error = $state('');
	let removal = $state.raw<{ name: string; index: number; undo: CollectionUndo }>();
	let addButton = $state<HTMLButtonElement>();
	let undoButton = $state<HTMLButtonElement>();
	let input: HTMLTextAreaElement;

	function focusInput(node: HTMLTextAreaElement) {
		input = node;
		node.focus();
	}

	function start(index?: number) {
		if (draft) return;
		error = '';
		value = index === undefined ? '' : (names?.[index] ?? '');
		draft = { before: names?.slice(), index };
	}

	async function finish(index?: number) {
		draft = undefined;
		error = '';
		await tick();
		const target = index === undefined ? null : document.getElementById(`${id}-edit-${index}`);
		(target ?? addButton)?.focus();
	}

	function save() {
		if (!draft) return;
		const { before, index } = draft;
		const result = model.commit(
			before,
			index === undefined ? { type: 'add', name: value } : { type: 'edit', index, name: value }
		);
		if (!result.ok) {
			error = result.message;
			input.focus();
			return;
		}
		removal = undefined;
		void finish(index);
	}

	async function remove(index: number, name: string) {
		const result = model.commit(names, { type: 'remove', index });
		if (!result.ok) {
			error = result.message;
			return;
		}
		if (!result.undo) return;
		error = '';
		removal = { name, index, undo: result.undo };
		await tick();
		undoButton?.focus();
	}

	function undo() {
		if (!removal) return;
		const result = removal.undo();
		if (!result.ok) {
			error = result.message;
			return;
		}
		const { index } = removal;
		removal = undefined;
		void finish(index);
	}

	function handleKey(event: KeyboardEvent) {
		if (event.isComposing || !['Enter', 'Escape'].includes(event.key)) return;
		event.preventDefault();
		event.stopPropagation();
		if (event.key === 'Enter') save();
		else void finish(draft?.index);
	}
</script>

{#snippet editor()}
	<div class="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1">
		<WrappingTextInput
			label={`${item.charAt(0).toUpperCase()}${item.slice(1)} name`}
			{value}
			singleLine
			inputRef={focusInput}
			onchange={(next) => {
				value = next;
				error = '';
			}}
			onkeydown={handleKey}
		/>
		<IconButton variant="confirm" ariaLabel={`Save ${item}`} shadingVariant="dark" onclick={save} />
		<IconButton
			variant="cancel"
			ariaLabel={`Cancel ${item} edit`}
			onclick={() => finish(draft?.index)}
		/>
	</div>
{/snippet}

<section aria-label={model.title} class="space-y-1 text-sm">
	<div class="flex items-center justify-between gap-2">
		<h4 class="font-semibold wrap-anywhere">{model.title}</h4>
		<BaseButton
			size="sm"
			ariaLabel={`Add ${item}`}
			bind:buttonEl={addButton}
			disabled={!!draft}
			onclick={() => start()}
		>
			<span aria-hidden="true">+</span> Add
		</BaseButton>
	</div>
	{#if draft && (draft.index === undefined || names?.[draft.index] === undefined)}
		{@render editor()}
	{/if}
	{#if names?.length}
		<ul class="flex flex-wrap gap-1.5">
			{#each names as name, index (index)}
				{@const label = name.trim() ? name : `Unnamed ${item}`}
				{#if draft && draft.index === index}
					<li class="w-full min-w-0">{@render editor()}</li>
				{:else}
					<li class="entry">
						<div
							class={['reading', { editable: !draft }]}
							{@attach activateReading(() => start(index))}
						>
							<span>{label}</span>
							<IconButton
								variant="edit"
								size="sm"
								quiet
								id={`${id}-edit-${index}`}
								ariaLabel={`Edit ${item} ${index + 1}, ${label}`}
								disabled={!!draft}
								onclick={() => start(index)}
							/>
						</div>
						<IconButton
							variant="cancel"
							size="sm"
							quiet
							classes="shrink-0"
							ariaLabel={`Remove ${item} ${index + 1}, ${label}`}
							disabled={!!draft}
							onclick={() => remove(index, label)}
						/>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
	{#if removal}
		<div class="flex items-center justify-between gap-2">
			<span role="status" class="wrap-anywhere">Removed {removal.name}</span>
			<BaseButton size="sm" bind:buttonEl={undoButton} disabled={!!draft} onclick={undo}>
				Undo
			</BaseButton>
		</div>
	{/if}
	{#if error}
		<p role="alert" class="font-semibold">{error}</p>
	{/if}
</section>

<style>
	.entry,
	.reading {
		display: flex;
		align-items: center;
		min-width: 0;
	}

	.entry {
		max-width: 100%;
		border: 1px solid var(--color-surface-border);
		border-radius: 0.75rem;
		background: var(--color-surface-hover);
	}

	.reading {
		padding-inline-start: 0.625rem;
		border-inline-end: 1px solid var(--color-surface-border);
	}

	.reading span {
		overflow-wrap: anywhere;
		white-space: pre-wrap;
		font-weight: 500;
	}

	.editable {
		cursor: pointer;
	}
</style>
