<script lang="ts">
	import BaseButton from '$lib/ui/atoms/base-button.svelte';

	interface Props {
		isCompactLayout: boolean;
		identityLine: string;
		activeFocusedLabel?: string;
		hasReturnToFullSheet: boolean;
		onEditIdentity: () => void;
		onReturnToFullSheet: () => void;
		onShowAllSections: () => void;
	}

	let {
		isCompactLayout,
		identityLine,
		activeFocusedLabel = undefined,
		hasReturnToFullSheet,
		onEditIdentity,
		onReturnToFullSheet,
		onShowAllSections
	}: Props = $props();
</script>

{#if isCompactLayout}
	<section
		aria-label="Compact play summary"
		class="theme-grid-layer flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-sm"
		style="--grid-layer-depth:1"
	>
		<p class="min-w-0 flex-1 font-medium">
			{identityLine || 'Identity details collapsed below'}
		</p>
		<div class="flex flex-wrap items-center gap-1.5">
			<BaseButton size="sm" onclick={onEditIdentity}>Edit identity →</BaseButton>
			{#if hasReturnToFullSheet}
				<BaseButton size="sm" onclick={onReturnToFullSheet}>Return to full sheet</BaseButton>
			{/if}
		</div>
	</section>
{/if}

{#if activeFocusedLabel}
	<section
		aria-label="Focused section banner"
		class="theme-grid-layer flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
		style="--grid-layer-depth:1"
	>
		<span class="font-semibold">
			Focused on {activeFocusedLabel}
			<span class="theme-text-muted font-normal">(drafts preserved)</span>
		</span>
		<BaseButton size="sm" shadingVariant="dark" onclick={onShowAllSections}>
			Show all sections
		</BaseButton>
	</section>
{/if}
