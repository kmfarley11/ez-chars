<script lang="ts">
	import type { Snippet } from 'svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import PanelSurface from '$lib/ui/molecules/panel-surface.svelte';
	import { getSmallEditAccess } from '$lib/ui/organisms/small-edit-context';
	import { collectLeafInputs, toGridJsonPointer } from '$lib/utils/gridContentHelpers';
	import type { GridAnnotationEditorConfig, GridContentData } from '$lib/utils/gridContentTypes';
	import type { CompactDefenseTile } from '../compact-spell-helpers';

	interface Props {
		children: Snippet;
		defenses: ReadonlyArray<CompactDefenseTile>;
		referenceData: GridContentData;
		annotationEditorConfig?: GridAnnotationEditorConfig;
		showFullReferenceStats?: boolean;
	}

	let {
		children,
		defenses,
		referenceData,
		annotationEditorConfig = undefined,
		showFullReferenceStats = $bindable(false)
	}: Props = $props();

	const smallEdit = getSmallEditAccess();

	const openDefenseTile = (tile: CompactDefenseTile, trigger: HTMLButtonElement) => {
		if (!smallEdit?.enabled) return;
		const data = referenceData;
		const field = data[tile.selectedKey];
		const leaf = field
			? collectLeafInputs(field, [field.fieldName ?? tile.selectedKey])[0]
			: undefined;
		const path = leaf?.field.binding?.valuePatchPath ?? leaf?.bindPath;
		smallEdit.openGrid({
			data,
			title: 'Reference stats',
			selectedKey: path ? toGridJsonPointer(path) : tile.selectedKey,
			annotationEditorConfig,
			onClosed: () => trigger.focus()
		});
	};
</script>

<PanelSurface>
	<section aria-label="Defenses and speeds" class="@container/defenses space-y-1.5">
		<h3 class="text-sm font-semibold">Defenses & Speeds</h3>
		<div class="grid grid-cols-2 gap-1.5 @[16rem]/defenses:grid-cols-4">
			{#each defenses as tile (tile.selectedKey)}
				<button
					type="button"
					aria-haspopup="dialog"
					class="theme-muted-surface touch-target flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-md border px-1.5 py-1 text-center text-xs hover:border-(--color-brand) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand)"
					onclick={(event) => openDefenseTile(tile, event.currentTarget)}
				>
					<span class="theme-text-muted text-[11px] font-semibold">{tile.label}</span>
					<span class="text-sm leading-tight font-bold">{tile.value}</span>
				</button>
			{/each}
		</div>
		<BaseButton
			size="sm"
			classes="gap-1 px-2 text-xs"
			ariaExpanded={showFullReferenceStats}
			onclick={() => (showFullReferenceStats = !showFullReferenceStats)}
		>
			{showFullReferenceStats ? 'Hide details' : 'More details'}
			<span aria-hidden="true">{showFullReferenceStats ? '▴' : '▾'}</span>
		</BaseButton>
		{#if showFullReferenceStats}
			<hr class="border-(--color-surface-border)" />
			{@render children()}
		{/if}
	</section>
</PanelSurface>
