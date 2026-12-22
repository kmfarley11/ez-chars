<script lang="ts">
	import type { Snippet } from 'svelte';
	import { formatResourcePage, type ResourceDisposition } from '$lib/resources/resourceCatalog';
	let { disposition, outline }: { disposition: ResourceDisposition; outline?: Snippet } = $props();
	let online = $state(true);
	const guidanceId = $props.id();
</script>

<svelte:window bind:online />
{#if disposition.kind === 'unavailable' || !online}
	<p role="status">Publisher link unavailable{online ? '' : ' offline'}.</p>
{:else}
	<a
		class="theme-link touch-target inline-flex items-center underline"
		aria-describedby={guidanceId}
		href={disposition.kind === 'external' ? disposition.externalHref : disposition.generalHref}
		target="_blank"
		rel="external noopener noreferrer"
	>
		Open at publisher (external)
	</a>
{/if}
{#if disposition.locator.health === 'stale'}
	<p role="status">Exact location needs review.</p>
{:else if !outline && disposition.locator.page !== undefined}
	<p>{disposition.locator.label} · {formatResourcePage(disposition.locator)}</p>
{/if}
{@render outline?.()}
<p id={guidanceId} class="theme-text-muted text-sm">
	{disposition.resource.accessGuidance ?? 'Source not included; opens at the publisher.'}
	Publisher links need an internet connection.
</p>
