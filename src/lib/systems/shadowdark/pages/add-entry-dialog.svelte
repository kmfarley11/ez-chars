<script lang="ts">
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import ScalarEditInput from '$lib/ui/molecules/scalar-edit-input.svelte';
	import type { createSheetSession } from '../sheet-session';
	let {
		kind,
		session,
		onClosed
	}: {
		kind: 'gear' | 'capability' | 'note' | 'talents' | 'spells';
		session: ReturnType<typeof createSheetSession>;
		onClosed: () => void;
	} = $props();
	let open = $state(true);
	let content = $state('');
	let cost = $state('1');
	let description = $state('');
	const title = $derived(
		{
			gear: 'Add gear',
			note: 'Add quick note',
			talents: 'Add talent',
			spells: 'Add spell',
			capability: 'Add capability'
		}[kind]
	);
	const label = $derived(
		{
			gear: 'Item name',
			note: 'Note',
			talents: 'Talent name',
			spells: 'Spell name',
			capability: 'Capability name'
		}[kind]
	);
	const saveLabel = $derived(
		{
			gear: 'Add item',
			note: 'Add note',
			talents: 'Add talent',
			spells: 'Add spell',
			capability: 'Add capability'
		}[kind]
	);
	let badCost = $state(false);
	let error = $state('');
	const id = $props.id();
	function submit(event: SubmitEvent) {
		event.preventDefault();
		const result =
			kind === 'gear'
				? session.addGear(content, badCost ? NaN : cost === '' ? undefined : Number(cost))
				: kind === 'note'
					? session.addNote(content)
					: session.addCapability(
							content,
							description,
							kind === 'capability' ? 'capabilities' : kind
						);
		if (result.ok) open = false;
		else error = result.message;
	}
</script>

<DialogShell bind:open {title} closeText="Cancel" splitFooter onClose={onClosed}>
	<form {id} onsubmit={submit} class="space-y-3">
		<label class="block"
			>{label}
			<ScalarEditInput
				{label}
				kind={kind === 'note' ? 'multiline' : 'text'}
				value={content}
				onChange={(value) => (content = String(value))}
			/>
		</label>
		{#if kind === 'gear'}
			<label class="block"
				>Slot cost
				<ScalarEditInput
					label="Slot cost"
					kind="number"
					value={cost}
					onChange={(value, bad) => {
						cost = String(value);
						badCost = !!bad;
					}}
				/>
			</label>
			<p class="theme-text-muted text-sm">
				Enter the cost of the whole item or bundle. Zero is free. Leave blank if unknown.
			</p>
		{:else if kind !== 'note'}
			<label class="block"
				>Description (optional)
				<ScalarEditInput
					label="Description"
					kind="multiline"
					value={description}
					onChange={(value) => (description = String(value))}
				/>
			</label>
		{/if}
		{#if error}<p role="alert">{error}</p>{/if}
	</form>
	{#snippet actions()}<BaseButton type="submit" form={id}>{saveLabel}</BaseButton>{/snippet}
</DialogShell>
