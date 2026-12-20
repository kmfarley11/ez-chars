<script lang="ts">
	import { hoverHint } from '$lib/ui/atoms/hover-hint';
	let {
		mark,
		label,
		actionHint,
		icon
	}: { label: string; actionHint?: string } & (
		{ mark: string; icon?: never } | { icon: 'pen-nib' | 'warning'; mark?: never }
	) = $props();
</script>

<!-- A readable status, not a checkbox or a cycling control. Meaning comes from the caller. -->
<span
	role="img"
	aria-label={label}
	title={actionHint ? undefined : label}
	{@attach hoverHint(actionHint && `${label}. ${actionHint}`)}
	class={[
		'inline-flex shrink-0 items-center justify-center text-xs leading-none font-semibold',
		icon ? 'size-4' : 'h-5 min-w-5 rounded-sm border border-(--color-surface-border) px-0.5',
		icon === 'warning' && 'rounded-full border border-amber-700 bg-amber-100 text-amber-950'
	]}
>
	{#if icon === 'pen-nib'}
		<svg aria-hidden="true" viewBox="0 0 24 24" class="size-[1em]" fill="currentColor">
			<path d="M13 5 18 0l6 6-5 5zM12 6l6 6-3 8L3 23l7-7a2.5 2.5 0 1 0-2-2l-7 7L4 9z" />
		</svg>
	{:else if icon === 'warning'}!{:else}{mark}{/if}
</span>
