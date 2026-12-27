<script lang="ts">
	import type { Snippet } from 'svelte';
	interface Props {
		title: string;
		message?: string;
		summary?: string;
		tone?: 'amber' | 'orange';
		role?: 'note' | 'alert';
		ariaLabel?: string;
		children?: Snippet;
	}
	let {
		title,
		message,
		summary,
		tone = 'amber',
		role = 'note',
		ariaLabel,
		children
	}: Props = $props();
</script>

{#snippet heading()}
	<span
		class={[
			'text-sm font-semibold',
			tone === 'orange'
				? 'text-orange-700 dark:text-orange-400'
				: 'text-amber-800 dark:text-amber-400'
		]}
	>
		<span aria-hidden="true">🚧</span>
		{title}
	</span>
{/snippet}

{#snippet body()}
	<div class="theme-text-muted space-y-1 text-sm">
		{#if message}<p>{message}</p>{/if}
		{@render children?.()}
	</div>
{/snippet}

<div
	{role}
	aria-label={ariaLabel ?? title}
	class={[
		'theme-grid-layer rounded-md border',
		summary ? 'mx-2 mt-1 px-2' : 'mx-4 mt-4 space-y-1 p-4'
	]}
	style:border-color={tone === 'orange' ? 'var(--color-orange-500)' : 'var(--color-amber-500)'}
>
	{#if summary}
		<details>
			<summary class="touch-target cursor-pointer content-center rounded-sm py-1 text-sm">
				{@render heading()} <span class="inline-block">{summary}</span>
			</summary>
			<div class="pb-2">{@render body()}</div>
		</details>
	{:else}
		<p>{@render heading()}</p>
		{@render body()}
	{/if}
</div>
