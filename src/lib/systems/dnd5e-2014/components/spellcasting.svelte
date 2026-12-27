<script lang="ts">
	import type { JSONPatchDocument } from 'immutable-json-patch';
	import GridContentCard from '$lib/ui/organisms/grid-content-card.svelte';
	import { getSmallEditAccess } from '$lib/ui/organisms/small-edit-context';
	import { isGridNestedFields } from '$lib/utils/gridFieldGuards';
	const smallEdit = getSmallEditAccess();
	import PanelSurface from '$lib/ui/molecules/panel-surface.svelte';
	import ResponsiveGrid from '$lib/ui/molecules/responsive-grid.svelte';
	import type { CollectionPrioritySave } from '$lib/ui/molecules/collection-priority';
	import type { Dnd5e2014DenseCollectionRow } from '$lib/systems/dnd5e-2014/dense-collection-rows';
	import type {
		GridAnnotationEditorConfig,
		GridContentData,
		GridContentPatch
	} from '$lib/utils/gridContentTypes';
	import type { CharacterDocument5e2014 } from '../../../../schema/index';
	import type { SheetEditIntent } from '$lib/systems/dnd5e-2014/editing/sheet-edit-intents';
	import DenseCollectionCard from '$lib/systems/dnd5e-2014/components/dense-collection-card.svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import { selectConfiguredSpellSlotKeys } from '$lib/systems/dnd5e-2014/compact-spell-helpers';

	interface Props {
		readFirstSlots?: boolean;
		play?: boolean;
		character: CharacterDocument5e2014;
		summaryData: GridContentData;
		slotData: GridContentData;
		spellRows: ReadonlyArray<Dnd5e2014DenseCollectionRow>;
		annotationEditorConfig?: GridAnnotationEditorConfig;
		query?: string;
		levels?: string[];
		preparedOnly?: boolean;
		showAllSlotLevels?: boolean;
		// eslint-disable-next-line no-unused-vars
		onFieldSavePatch?: (patch: JSONPatchDocument) => void;
		// eslint-disable-next-line no-unused-vars
		onSavePatches?: (patches: Array<GridContentPatch>) => boolean | void;
		// eslint-disable-next-line no-unused-vars
		onIntents: (intents: ReadonlyArray<SheetEditIntent>) => boolean | void;
		onSavePins?: CollectionPrioritySave;
	}

	let {
		readFirstSlots = false,
		play = false,
		character,
		summaryData,
		slotData,
		spellRows,
		annotationEditorConfig = undefined,
		query = $bindable(''),
		levels = $bindable([]),
		preparedOnly = $bindable(false),
		showAllSlotLevels = $bindable(false),
		onFieldSavePatch = undefined,
		onSavePatches = undefined,
		onIntents,
		onSavePins = undefined
	}: Props = $props();
	const summaryFields = $derived(
		smallEdit?.enabled && isGridNestedFields(summaryData.spellcastingSummary?.value)
			? Object.fromEntries(
					Object.entries(summaryData.spellcastingSummary.value).map(([key, field]) => [
						key,
						{ ...field, label: undefined }
					])
				)
			: summaryData
	);
	const slotFields = (value: GridContentData[string]['value']): GridContentData =>
		isGridNestedFields(value)
			? Object.fromEntries(
					Object.entries(value).map(([key, field]) => [
						key,
						{
							...field,
							label: field.fieldName,
							interaction: { ...field.interaction, tier: 'read-first' as const }
						}
					])
				)
			: {};
	const slotSummary = $derived(selectConfiguredSpellSlotKeys(character, slotData));
	const visibleSlotEntries = $derived.by(() => {
		const entries = Object.entries(slotData);
		if (!play || showAllSlotLevels) return entries;
		const allowed = new Set(slotSummary.configuredKeys);
		return entries.filter(([key]) => allowed.has(key));
	});
</script>

<ResponsiveGrid cols={1} classes="gap-3">
	<section aria-label="Spellcasting summary">
		<PanelSurface>
			<GridContentCard
				detailTitle="Spellcasting summary"
				handleFieldSavePatch={onFieldSavePatch}
				handleEditSavePatches={onSavePatches}
				{annotationEditorConfig}
				displayAlign="center"
				inlineFieldControls={!smallEdit?.enabled}
				data={summaryFields}
			/>
		</PanelSurface>
	</section>
	<section aria-label="Spell slots">
		<PanelSurface>
			{#if smallEdit?.enabled && readFirstSlots}
				{#if play && visibleSlotEntries.length === 0}
					<p class="theme-text-muted mb-2 text-sm">
						No spell slots configured (all {slotSummary.totalLevels} levels are unset).
					</p>
				{/if}
				{#if visibleSlotEntries.length > 0}
					<ResponsiveGrid cols={1} colsMd={2} colsLg={3} classes="gap-2">
						{#each visibleSlotEntries as [key, slot] (key)}
							<section
								class="theme-panel min-w-0 rounded-md border p-2"
								aria-label={`${slot.fieldName} spell slots`}
							>
								<GridContentCard
									detailTitle={`${slot.fieldName} spell slots`}
									data={{ [key]: { ...slot, value: slotFields(slot.value) } }}
									inlineFieldControls={false}
									displayMaxCols={1}
									displayAlign="center"
									{annotationEditorConfig}
									handleEditSavePatches={onSavePatches}
								/>
							</section>
						{/each}
					</ResponsiveGrid>
				{/if}
				{#if play && slotSummary.hiddenKeys.length > 0}
					<div class="mt-2 flex flex-wrap items-center justify-between gap-2">
						<BaseButton
							size="sm"
							ariaPressed={showAllSlotLevels}
							onclick={() => (showAllSlotLevels = !showAllSlotLevels)}
						>
							{showAllSlotLevels
								? 'Show configured slot levels only'
								: `Show all ${slotSummary.totalLevels} slot levels (${slotSummary.hiddenKeys.length} hidden)`}
						</BaseButton>
					</div>
				{/if}
			{:else}
				<GridContentCard
					detailTitle="Spell slots"
					handleFieldSavePatch={onFieldSavePatch}
					handleEditSavePatches={onSavePatches}
					{annotationEditorConfig}
					displayAlign="center"
					data={slotData}
				/>
			{/if}
		</PanelSurface>
	</section>
	<section aria-label="Spells collection">
		<PanelSurface>
			<DenseCollectionCard
				title="Spells"
				rows={spellRows}
				{character}
				collection={{ kind: 'spell' }}
				spellbookDerivedFilters={play}
				bind:query
				bind:levels
				bind:preparedOnly
				{annotationEditorConfig}
				emptyText="No spells yet."
				{onIntents}
				{onSavePins}
			/>
		</PanelSurface>
	</section>
</ResponsiveGrid>
