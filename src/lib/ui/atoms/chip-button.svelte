<script lang="ts">
	import BaseButton from '$lib/ui/atoms/base-button.svelte';

	// Controlled button presentation: omission of selected means an ordinary action.
	let {
		label,
		ariaLabel,
		selected,
		disabled = false,
		slim = false,
		onclick
	}: {
		label: string;
		ariaLabel?: string;
		selected?: boolean;
		disabled?: boolean;
		slim?: boolean;
		onclick?: () => void;
	} = $props();
	const classes = $derived(
		slim
			? 'chip-slim min-h-8 min-w-0 rounded-full border-transparent! bg-transparent! p-0 text-xs font-semibold shadow-none ring-0 hover:bg-transparent!'
			: 'min-h-8 rounded-full px-2.5 py-1 text-xs font-semibold shadow-none ring-0'
	);
</script>

<BaseButton
	size="sm"
	{ariaLabel}
	{classes}
	{disabled}
	{onclick}
	ariaPressed={selected}
	shadingVariant={selected ? 'dark' : 'light'}
>
	{#if slim}
		<span
			data-chip-pill
			class={[
				'chip-slim-pill inline-flex items-center justify-center rounded-full border px-2.5 py-1 text-xs leading-none font-semibold',
				selected ? 'theme-btn-dark' : 'theme-btn-light'
			]}
		>
			{label}
		</span>
	{:else}
		<span>{label}</span>
	{/if}
</BaseButton>

<style>
	:global(button.chip-slim:hover:not(:disabled)) .chip-slim-pill.theme-btn-light {
		background-color: var(--color-surface-hover);
	}

	:global(button.chip-slim:hover:not(:disabled)) .chip-slim-pill.theme-btn-dark {
		background-color: var(--color-brand-hover);
	}
</style>
