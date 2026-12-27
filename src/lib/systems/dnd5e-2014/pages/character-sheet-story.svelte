<script lang="ts">
	import type { CharacterDocument5e2014 } from '../../../../schema';
	import CanonicalSheetHost from './canonical-sheet-host.svelte';
	import CompactSheetComparisonHost from './compact-sheet-comparison-host.svelte';
	let {
		fixture,
		compactComparison = false
	}: { fixture: CharacterDocument5e2014; compactComparison?: boolean } = $props();
</script>

{#if compactComparison}
	<CompactSheetComparisonHost />
{:else}
	<!-- Fixture switching replaces dialogs, navigation and rejection controls too. -->
	{#key fixture}
		<CanonicalSheetHost {fixture} />
	{/key}
{/if}
