<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { JSONPatchDocument } from 'immutable-json-patch';
	import GridContentCard from '$lib/ui/organisms/grid-content-card.svelte';
	import PanelSurface from '$lib/ui/molecules/panel-surface.svelte';
	import ResponsiveGrid from '$lib/ui/molecules/responsive-grid.svelte';
	import type {
		CompactMobileRows,
		GridAnnotationEditorConfig,
		GridContentData,
		GridContentPatch,
		RuntimeTileLabels
	} from '$lib/utils/gridContentTypes';

	interface Props {
		liveData: GridContentData;
		afterLiveFields?: Snippet;
		compactContent?: Snippet<[Snippet]>;
		referenceData: GridContentData;
		compactMobileRows?: CompactMobileRows;
		liveTileLabels?: RuntimeTileLabels;
		sectionBreakBefore?: string;
		annotationEditorConfig?: GridAnnotationEditorConfig;
		// eslint-disable-next-line no-unused-vars
		onFieldSavePatch?: (patch: JSONPatchDocument) => void;
		// eslint-disable-next-line no-unused-vars
		onSavePatches?: (patches: Array<GridContentPatch>) => boolean | void;
	}

	let {
		liveData,
		afterLiveFields,
		compactContent,
		referenceData,
		compactMobileRows = false,
		liveTileLabels,
		sectionBreakBefore = 'speed',
		annotationEditorConfig = undefined,
		onFieldSavePatch = undefined,
		onSavePatches = undefined
	}: Props = $props();
</script>

{#snippet referenceFields()}
	<section
		aria-label="Reference stats"
		class={compactMobileRows ? 'space-y-2 max-md:space-y-1' : 'space-y-2'}
	>
		<h3 class="text-sm font-semibold">Reference stats</h3>
		<GridContentCard
			detailTitle="Reference stats"
			inlineFieldControls={false}
			handleFieldSavePatch={onFieldSavePatch}
			handleEditSavePatches={onSavePatches}
			{annotationEditorConfig}
			{compactMobileRows}
			displayMaxCols={2}
			displaySectionBreakBefore={sectionBreakBefore}
			displaySectionBreakLabel="Speeds"
			data={referenceData}
		/>
	</section>
{/snippet}

<ResponsiveGrid
	cols={1}
	colsMd={liveTileLabels ? 1 : 2}
	classes={liveTileLabels ? 'gap-0' : compactMobileRows ? 'gap-3 max-md:gap-y-0' : 'gap-3'}
>
	<PanelSurface>
		<section aria-label="Live state" class="space-y-2">
			<h3 class="text-sm font-semibold">Live state</h3>
			<GridContentCard
				handleFieldSavePatch={onFieldSavePatch}
				handleEditSavePatches={onSavePatches}
				{annotationEditorConfig}
				displayMaxCols={2}
				runtimeTiles={liveTileLabels}
				data={liveData}
			/>
			{@render afterLiveFields?.()}
		</section>
	</PanelSurface>

	{#if liveTileLabels && compactContent}
		{@render compactContent(referenceFields)}
	{:else}
		<div class="grid">
			<PanelSurface>{@render referenceFields()}</PanelSurface>
		</div>
	{/if}
</ResponsiveGrid>
