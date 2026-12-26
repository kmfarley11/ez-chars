<script module lang="ts">
	import type { Die } from './roll';

	// Each result uses the same silhouette as its button, with alternating lit facets.
	const shapes = {
		4: {
			outline: 'M20 2 39 36H1Z',
			seams: 'M20 2 12 30 1 36M12 30 39 36',
			facet: 'M20 2 12 30 1 36Z'
		},
		6: {
			outline: 'M3 9 12 2H37V31L28 38H3Z',
			seams: 'M3 9H28L37 2M28 9V38',
			facet: 'M28 9 37 2V31L28 38Z'
		},
		8: {
			outline: 'M20 1 38 20 20 39 2 20Z',
			seams: 'M2 20 25 23 38 20M20 1 25 23 20 39',
			facet: 'M20 1 38 20 20 39 25 23Z'
		},
		10: {
			outline: 'M20 1 38 15 36 26 20 39 4 26 2 15Z',
			seams: 'M2 15 10 18 20 1 30 18 38 15M4 26 10 18 20 24 30 18 36 26M20 24V39',
			facet: 'M20 1 30 18 20 24 10 18Z'
		},
		12: {
			outline: 'M20 1 33 6 39 20 32 34 20 39 8 34 1 20 7 6Z',
			seams: 'M20 1V8L8 16 12 29H28L32 16 20 8M1 20 8 16M32 16 39 20M8 34 12 29M28 29 32 34',
			facet: 'M20 8 8 16 12 29H28L32 16Z'
		},
		20: {
			outline: 'M20 1 37 10V30L20 39 3 30V10Z',
			seams: 'M3 10 20 7 37 10 31 27 20 39 9 27ZM3 30 9 27 20 7 31 27 37 30M9 27H31M20 1V7',
			facet: 'M9 27 20 7 31 27Z'
		}
	};
</script>

<script lang="ts">
	let { die, roll }: { die: Die; roll?: number } = $props();
	const shape = $derived(shapes[die === 100 ? 10 : die]);
	const inverted = $derived(roll !== undefined && roll % 2 === 0);
</script>

{#snippet solid()}
	<path d={shape.outline} fill="var(--die-surface)" />
	<path d={shape.outline} opacity={inverted ? 0.75 : 0.07} />
	<path
		d={shape.facet}
		fill={inverted ? 'var(--die-surface)' : 'currentColor'}
		opacity={roll ? 1 : 0.24}
	/>
	<path
		d={shape.seams}
		fill="none"
		stroke="currentColor"
		opacity={roll ? 1 : 0.8}
		stroke-width="1.5"
	/>
	<path d={shape.outline} fill="none" stroke="currentColor" stroke-width="2" />
{/snippet}

<svg viewBox="0 0 40 40" aria-hidden="true" fill="currentColor" stroke-linejoin="round">
	{#if die === 100}
		<g transform="translate(-1 0) scale(.72)">{@render solid()}</g>
		<g transform="translate(12 11) scale(.72)">{@render solid()}</g>
	{:else}
		{@render solid()}
	{/if}
</svg>
