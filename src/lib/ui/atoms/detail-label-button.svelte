<script lang="ts">
	import BaseButton from '$lib/ui/atoms/base-button.svelte';

	interface Props {
		buttonEl?: HTMLButtonElement;
		id?: string;
		label: string;
		colon?: boolean;
		truncate?: boolean;
		secondary?: boolean;
		ariaLabel?: string;
		presentation?: 'label' | 'button';
		// eslint-disable-next-line no-unused-vars
		onclick: (event: MouseEvent) => void;
	}
	let {
		buttonEl = $bindable<HTMLButtonElement>(),
		id,
		label,
		colon = false,
		truncate = false,
		secondary = false,
		ariaLabel = `View ${label} details`,
		presentation = 'label',
		onclick
	}: Props = $props();
</script>

<BaseButton
	bind:buttonEl
	{id}
	size="sm"
	{ariaLabel}
	ariaHaspopup="dialog"
	{onclick}
	classes={`min-h-0 min-w-0 max-w-full justify-start rounded-sm px-1 py-0.5 leading-normal text-left whitespace-normal wrap-break-word shadow-none ring-0 ${secondary ? 'text-xs font-normal' : 'font-medium'} ${
		presentation === 'label'
			? 'detail-label border-transparent! bg-transparent! text-(--color-brand)! underline decoration-dotted underline-offset-4'
			: ''
	}`}
>
	{#if truncate}<span class="min-w-0 truncate">{label}</span>{:else}{colon
			? `${label}:`
			: label}{/if}
</BaseButton>
