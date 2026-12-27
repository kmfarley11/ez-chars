<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { dnd5e2014ResourceCatalog } from '$lib/resources/dnd5e2014ResourceCatalog';
	import { resolveAssetUrl } from '$lib/resources/asset-url';
	import { create5eAnnotationReferenceProvider } from '../annotation-reference';
	import { setAnnotationReferenceProvider } from '$lib/resources/annotation-reference-context';
	setAnnotationReferenceProvider(
		create5eAnnotationReferenceProvider((path) => resolveAssetUrl(path))
	);
	import type { SheetNavigationHost } from '$lib/navigation/sheet-navigation-host';
	import type { SheetEditOwner } from '../editing/sheet-edit-session';
	import SmallEditScope from '$lib/ui/organisms/small-edit-scope.svelte';
	import GridContentEditDialog from '$lib/ui/organisms/grid-content-edit-dialog.svelte';
	import type { SmallEditAction } from '$lib/utils/smallEdit';
	import {
		create5eSmallGridModel,
		create5eSmallRecordModel,
		shouldTarget5eSmallGrid
	} from '$lib/systems/dnd5e-2014/editing/small-edit-adapters';
	import { setupSheetNavigation } from '$lib/navigation/sheet-navigation-session';
	import SheetRulesShortcut from '$lib/ui/molecules/sheet-rules-shortcut.svelte';
	import RuntimeActionsCard from '$lib/systems/dnd5e-2014/components/runtime-actions-card.svelte';
	import SupportingCollectionCard from '$lib/systems/dnd5e-2014/components/supporting-collection-card.svelte';
	import ClassCollection from '../components/class-collection.svelte';
	import DenseCollectionCard from '$lib/systems/dnd5e-2014/components/dense-collection-card.svelte';
	import QuickReference from '$lib/ui/organisms/quick-reference.svelte';
	import GriddedCollection from '$lib/ui/molecules/gridded-collection.svelte';
	import AbilitiesAndProficiencies from '$lib/systems/dnd5e-2014/components/abilities-and-proficiencies.svelte';
	import Spellcasting from '$lib/systems/dnd5e-2014/components/spellcasting.svelte';
	import ResponsiveGrid from '$lib/ui/molecules/responsive-grid.svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import IconBookOpen from '$lib/ui/atoms/icon-book-open.svelte';
	import PanelSurface from '$lib/ui/molecules/panel-surface.svelte';
	import SheetReferenceController from '$lib/ui/organisms/sheet-reference-controller.svelte';
	import GridContentCard from '$lib/ui/organisms/grid-content-card.svelte';
	import type { GridContentPatch } from '$utils/gridContentTypes';
	import {
		create5eSheetEditSession,
		type SheetCommitResult
	} from '$lib/systems/dnd5e-2014/editing/sheet-edit-session';

	import type { JSONPatchDocument } from 'immutable-json-patch';
	import { type RuntimeActionSource } from '../../../../schema';
	import {
		resolve5eRuntimeActionSource,
		type RuntimeActionDraft
	} from '$lib/systems/dnd5e-2014/runtime-action-sources';
	import type { SheetEditIntent } from '$lib/systems/dnd5e-2014/editing/sheet-edit-intents';
	import type { InventoryGroup } from '$lib/systems/dnd5e-2014/sheet-constants';
	import {
		projectPrioritizedInventoryDenseCollectionRows,
		projectPrioritizedSpellDenseCollectionRows
	} from '$lib/systems/dnd5e-2014/dense-collection-rows';
	import { project5eSheet } from '$lib/systems/dnd5e-2014/sheet-projections';
	import {
		projectPrioritizedSupportingCollectionRows,
		type SupportingCollectionKind
	} from '$lib/systems/dnd5e-2014/components/supporting-collection-rows';
	import type { CollectionPriorityKind5e2014 } from '../../../../schema';
	import type { CollectionPrioritySaveResult } from '$lib/ui/molecules/collection-priority';
	import {
		DND5E_2014_CLASS_LOCATOR_ID,
		DND5E_2014_EQUIPMENT_LOCATOR_ID,
		DND5E_2014_GENERAL_LOCATOR_ID,
		DND5E_2014_SPELLCASTING_LOCATOR_ID
	} from '$lib/resources/dnd5e2014ResourceCatalog';
	import NavigablePanel from '$lib/ui/molecules/navigable-panel.svelte';
	import NavigableRegion from '$lib/ui/molecules/navigable-region.svelte';
	import SheetNavigation from '$lib/ui/organisms/sheet-navigation.svelte';
	import SheetHeading from '$lib/ui/molecules/sheet-heading.svelte';

	import {
		dnd5e2014SheetLandmarks,
		type Dnd5e2014SheetLandmark
	} from '$lib/systems/dnd5e-2014/sheet-landmarks';
	import {
		projectCompactAbilityBadges,
		projectCompactDefenses,
		projectCompactResourcePills,
		projectCompactSkillsList,
		projectCompactSpellcastingSummary,
		summarizeCompactEmptySections,
		type CompactSheetProofConfig
	} from '$lib/systems/dnd5e-2014/compact-spell-helpers';
	import { CompactProofController } from '$lib/systems/dnd5e-2014/compact-proof-controller.svelte';
	import CompactPlaySummary from '$lib/systems/dnd5e-2014/components/compact-play-summary.svelte';
	import CompactDefensesStrip from '$lib/systems/dnd5e-2014/components/compact-defenses-strip.svelte';
	import CompactModifiersAndSkills from '$lib/systems/dnd5e-2014/components/compact-modifiers-and-skills.svelte';

	interface Props {
		owner: SheetEditOwner;
		navigation: SheetNavigationHost;
		compactProof?: CompactSheetProofConfig;
	}

	const { owner, navigation, compactProof = undefined }: Props = $props();
	const char = $derived(owner.read());
	const openSheetReference = (locatorId: string, returnFocusId: string) =>
		navigation.openReference(locatorId, returnFocusId);

	const landmarkById = new Map(
		dnd5e2014SheetLandmarks.map((landmark) => [landmark.fragmentId, landmark])
	);
	const landmark = (fragmentId: string): Dnd5e2014SheetLandmark => {
		const result = landmarkById.get(fragmentId);
		if (!result) throw new Error(`Missing 2014 sheet landmark: ${fragmentId}`);
		return result;
	};
	const liveTileLabels = {
		currentHp: 'Current HP',
		tempHp: 'Temp HP',
		deathSavesOk: 'Death save ✓',
		deathSavesRip: 'Death save ✕',
		hitDiceRemaining: 'Hit dice',
		inspiration: 'Inspiration'
	};
	const compact = new CompactProofController(() => compactProof);

	onMount(() => {
		compactProof?.registerRevealDraft?.(async () => {
			compact.expandAllForFullSheet();
			await tick();
		});
	});

	let quickRefJump = $state.raw<{
		destination: string;
		trigger: HTMLButtonElement;
		previousFocus?: string;
	}>();
	const navCoordinator = setupSheetNavigation(
		dnd5e2014SheetLandmarks,
		() => navigation,
		(fragmentId) => {
			if (fragmentId !== quickRefJump?.destination) quickRefJump = undefined;
			compact.handleOutlineNavigate(fragmentId);
		}
	);
	const jumpFromQuickRef = (destination: string, trigger: HTMLButtonElement) => {
		quickRefJump = { destination, trigger, previousFocus: compact.activeFocusedSectionId };
		void navCoordinator.navigate(destination, { recordHistory: false });
	};
	const returnToQuickRef = async () => {
		const { trigger, previousFocus } = quickRefJump ?? {};
		quickRefJump = undefined;
		if (!trigger?.isConnected) {
			await navCoordinator.navigate('sheet-quick-reference-heading', { recordHistory: false });
			return;
		}
		if (compact.activeFocusedSectionId) compact.focusedSectionId = previousFocus;
		if (
			compact.isPanelCollapsed('sheet-quick-reference-heading') ||
			compact.isRegionCollapsed('sheet-runtime-heading')
		) {
			compact.revealTargetSection('sheet-runtime-heading', 'sheet-quick-reference-heading');
		}
		await tick();
		trigger.scrollIntoView({ block: 'center' });
		trigger.focus({ preventScroll: true });
	};
	let inventoryCardElements = $state<Partial<Record<InventoryGroup, HTMLElement>>>({});
	let spellCardElements = $state<Partial<Record<string, HTMLElement>>>({});
	let inventoryCollectionQueries = $state<Record<InventoryGroup, string>>({
		weapons: '',
		armorShields: '',
		other: ''
	});
	let spellCollectionQuery = $state('');
	let supportingCollectionQueries = $state<Record<SupportingCollectionKind, string>>({
		features: '',
		traits: '',
		languages: '',
		tools: ''
	});
	let featuresCardElement = $state<HTMLElement>();
	let traitsCardElement = $state<HTMLElement>();
	const inventoryGroupLabels: Record<InventoryGroup, string> = {
		weapons: 'Weapons inventory',
		armorShields: 'Armor and shields inventory',
		other: 'Other inventory'
	};
	const inventoryCollectionTitles: Record<InventoryGroup, string> = {
		weapons: 'Weapons',
		armorShields: 'Armor & Shields',
		other: 'Other Gear'
	};
	const rulesTriggerId = 'sheet-rules-trigger';
	const openRules = () => openSheetReference(DND5E_2014_GENERAL_LOCATOR_ID, rulesTriggerId);
	const classReferencesTriggerId = 'sheet-class-references-trigger';
	const equipmentReferencesTriggerId = 'sheet-equipment-references-trigger';
	const spellReferencesTriggerId = 'sheet-spell-references-trigger';

	const {
		annotationEditorConfig,
		metaPrimaryData,
		metaSecondaryData,
		metaTertiaryData,
		quickRefLiveData,
		quickRefReferenceData,
		proficiencyBonusRuntimeData,
		abilityRuntimeColumns,
		inventoryCurrencyRuntimeData,
		inventoryRuntimeCards,
		organizationalBackgroundData,
		roleplayPrimaryData,
		roleplaySecondaryData,
		scratchpadNotesData,
		spellcastingRuntimeData,
		spellSlotRuntimeData
	} = $derived(project5eSheet(char));
	const inventoryPins = $derived(new Set(char.systemData.collectionPins?.inventory ?? []));
	const spellPins = $derived(new Set(char.systemData.collectionPins?.spells ?? []));
	const inventoryDenseRows = $derived({
		weapons: projectPrioritizedInventoryDenseCollectionRows(
			char.systemData.inventory,
			'weapons',
			inventoryPins
		),
		armorShields: projectPrioritizedInventoryDenseCollectionRows(
			char.systemData.inventory,
			'armorShields',
			inventoryPins
		),
		other: projectPrioritizedInventoryDenseCollectionRows(
			char.systemData.inventory,
			'other',
			inventoryPins
		)
	});
	const spellDenseRows = $derived(
		projectPrioritizedSpellDenseCollectionRows(
			char.systemData.spellcasting?.spells ?? [],
			spellPins
		)
	);
	const supportingCollectionRows = $derived({
		features: projectPrioritizedSupportingCollectionRows(char, 'features'),
		traits: projectPrioritizedSupportingCollectionRows(char, 'traits'),
		languages: projectPrioritizedSupportingCollectionRows(char, 'languages'),
		tools: projectPrioritizedSupportingCollectionRows(char, 'tools')
	});
	const compactSummary = $derived(summarizeCompactEmptySections(char, spellSlotRuntimeData));
	const compactDefenses = $derived(projectCompactDefenses(char));
	const compactAbilityBadges = $derived(projectCompactAbilityBadges(char));
	const compactSkills = $derived(projectCompactSkillsList(char));
	const compactSpellcastingTiles = $derived(projectCompactSpellcastingSummary(char));
	const compactResourcePills = $derived(projectCompactResourcePills(char, spellSlotRuntimeData));
	const compactIdentityLine = $derived(
		[
			char.systemData.classes
				.map(
					(entry) => `${entry.name} ${entry.level}${entry.subclass ? ` (${entry.subclass})` : ''}`
				)
				.join(' / '),
			char.systemData.identity.ancestryLineage ?? char.systemData.race?.name,
			char.systemData.identity.background ?? char.systemData.background?.name
		]
			.filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
			.join(' · ')
	);
	const compactEmptyInventoryCount = $derived(
		inventoryRuntimeCards.filter((card) => inventoryDenseRows[card.key].length === 0).length
	);
	const compactAllEmptyLabels = $derived([
		...compactSummary.emptySectionLabels,
		...(compactEmptyInventoryCount > 0
			? [
					`${compactEmptyInventoryCount} empty gear ${compactEmptyInventoryCount === 1 ? 'group' : 'groups'}`
				]
			: [])
	]);
	const hideEmptyFeatures = $derived(
		compact.isEmptySectionHidden(
			'sheet-features-traits-heading',
			compactSummary.hasFeaturesOrTraits
		)
	);
	const hideEmptySpells = $derived(
		compact.isEmptySectionHidden('sheet-spells-heading', compactSummary.hasSpellcastingContent)
	);
	const currentlyHiddenEmptyLabels = $derived([
		...(hideEmptyFeatures ? ['Features & Traits'] : []),
		...(hideEmptySpells ? ['Spells & Slots'] : []),
		...(compact.isEmptySectionHidden('sheet-inventory-heading', compactEmptyInventoryCount === 0)
			? [
					`${compactEmptyInventoryCount} empty gear ${compactEmptyInventoryCount === 1 ? 'group' : 'groups'}`
				]
			: [])
	]);
	let showQuickNotes = $state(false);
	let quickNotesSectionEl = $state<HTMLElement>();

	const jumpToQuickNotes = async () => {
		showQuickNotes = true;
		compact.revealTargetSection('sheet-runtime-heading', 'sheet-quick-reference-heading');
		await tick();
		quickNotesSectionEl?.scrollIntoView({ block: 'center' });
		quickNotesSectionEl?.focus({ preventScroll: true });
	};
	const smallEditOwner = {
		read: () => owner.read(),
		write: (next: ReturnType<SheetEditOwner['read']>) => owner.write(next),
		reject: () => owner.reject?.() ?? false
	};
	const edits = create5eSheetEditSession(smallEditOwner);
	let quickNoteTrigger = $state<HTMLButtonElement>();
	let quickNoteAction = $state.raw<SmallEditAction>();
	let addingQuickNote = $state(false);

	const startQuickNote = () => {
		quickNoteAction = create5eSmallGridModel(
			smallEditOwner,
			scratchpadNotesData,
			'Scratchpad notes',
			annotationEditorConfig
		)?.actions?.find((action) => action.key === 'add-scratch-note');
		addingQuickNote = !!quickNoteAction;
	};

	const reportSave = (result: SheetCommitResult) => {
		if (!result.ok) console.warn('Could not apply structured 5e sheet edit.', result.message);
		return result.ok;
	};
	const handleSheetIntents = (intents: ReadonlyArray<SheetEditIntent>) =>
		reportSave(edits.intents(intents));

	const handlePrioritySave = (
		collection: CollectionPriorityKind5e2014,
		identities: ReadonlyArray<string>
	): CollectionPrioritySaveResult => edits.pins(collection, identities);

	const handleInventoryPrioritySave = (
		group: InventoryGroup,
		draft: ReadonlyArray<string>
	): CollectionPrioritySaveResult => edits.inventoryPins(group, draft);

	const handleFieldPatchSave = (patch: JSONPatchDocument) => {
		const result = edits.patch(patch);
		if (!result.ok) throw new Error(result.message);
	};

	const handleCreateRuntimeAction = (draft: RuntimeActionDraft) => {
		handleSheetIntents([{ type: 'create-runtime-action', draft }]);
	};

	const handleResyncRuntimeAction = (actionId: string) => {
		handleSheetIntents([{ type: 'resync-runtime-action', actionId }]);
	};

	const handleNavigateToSource = async (source: RuntimeActionSource) => {
		const resolvedSource = resolve5eRuntimeActionSource(char, source);
		if (!resolvedSource) return;
		const destination = resolvedSource.destination;
		const targetPanelId =
			destination.kind === 'inventory'
				? 'sheet-inventory-heading'
				: destination.kind === 'spell'
					? 'sheet-spells-heading'
					: 'sheet-features-traits-heading';
		const targetRegionId =
			destination.kind === 'inventory' ? 'sheet-organizational-heading' : 'sheet-runtime-heading';

		compact.revealTargetSection(targetRegionId, targetPanelId, destination.kind === 'inventory');

		if (destination.kind === 'inventory') {
			inventoryCollectionQueries[destination.group] = '';
		} else if (destination.kind === 'spell') {
			spellCollectionQuery = '';
		} else if (destination.kind === 'features') {
			supportingCollectionQueries.features = '';
		} else {
			supportingCollectionQueries.traits = '';
		}

		await tick();

		const cardElement =
			destination.kind === 'inventory'
				? inventoryCardElements[destination.group]
				: destination.kind === 'spell'
					? spellCardElements[String(destination.level)]
					: destination.kind === 'features'
						? featuresCardElement
						: traitsCardElement;
		cardElement?.scrollIntoView({ block: 'center' });
		cardElement?.focus({ preventScroll: true });
	};

	const registerInventoryCard = (group: InventoryGroup) => (element: HTMLElement) => {
		inventoryCardElements[group] = element;

		return () => {
			if (inventoryCardElements[group] === element) delete inventoryCardElements[group];
		};
	};

	const registerSpellCollection = (element: HTMLElement) => {
		for (let level = 0; level <= 9; level += 1) {
			spellCardElements[String(level)] = element;
		}
		return () => {
			for (let level = 0; level <= 9; level += 1) {
				if (spellCardElements[String(level)] === element) {
					delete spellCardElements[String(level)];
				}
			}
		};
	};

	const registerFeaturesCard = (element: HTMLElement) => {
		featuresCardElement = element;
		return () => {
			if (featuresCardElement === element) featuresCardElement = undefined;
		};
	};

	const registerTraitsCard = (element: HTMLElement) => {
		traitsCardElement = element;
		return () => {
			if (traitsCardElement === element) traitsCardElement = undefined;
		};
	};

	const handleGridPatchesSave = (patches: Array<GridContentPatch>) => {
		return reportSave(edits.grid(patches));
	};
</script>

{#snippet backToQuickRef(destination: string)}
	{#if compact.isCompactLayout && quickRefJump?.destination === destination}
		<BaseButton size="sm" onclick={returnToQuickRef}>← Back to Quick Reference</BaseButton>
	{/if}
{/snippet}

{#snippet scratchpadPanel()}
	{@const inQuickRef = !compact.showScratchpadInNotesSection}
	<PanelSurface>
		{#if inQuickRef}<h3 class="mb-1.5 text-sm font-semibold">Notes & Inventory</h3>{/if}
		<div
			class={inQuickRef
				? 'flex flex-wrap items-center justify-between gap-1 md:justify-start md:gap-2'
				: undefined}
		>
			<BaseButton
				size="sm"
				ariaHaspopup="dialog"
				classes={inQuickRef ? 'gap-0.5 px-1 text-xs' : undefined}
				ariaLabel={inQuickRef ? 'Add quick note' : undefined}
				bind:buttonEl={quickNoteTrigger}
				onclick={startQuickNote}
			>
				{#if inQuickRef}<span aria-hidden="true">+</span> Quick note{:else}Add quick note{/if}
			</BaseButton>
			{#if inQuickRef}
				<BaseButton
					size="sm"
					classes="gap-0.5 px-1 text-xs"
					ariaExpanded={showQuickNotes}
					shadingVariant={showQuickNotes ? 'dark' : 'light'}
					onclick={() => (showQuickNotes = !showQuickNotes)}
				>
					Notes ({char.systemData.notes.length})
					<span aria-hidden="true">{showQuickNotes ? '▴' : '▾'}</span>
				</BaseButton>
				<BaseButton
					size="sm"
					classes="px-1 text-xs"
					onclick={(event) => {
						if (event.currentTarget instanceof HTMLButtonElement)
							jumpFromQuickRef('sheet-inventory-heading', event.currentTarget);
					}}
				>
					Gear & coins →
				</BaseButton>
			{/if}
		</div>
		{#if !inQuickRef || showQuickNotes}
			<GridContentCard
				detailTitle="Scratchpad notes"
				handleFieldSavePatch={handleFieldPatchSave}
				handleEditSavePatches={handleGridPatchesSave}
				{annotationEditorConfig}
				displayArrayMode="stack"
				displayMaxCols={1}
				data={scratchpadNotesData}
			/>
		{/if}
	</PanelSurface>
{/snippet}

<SmallEditScope
	enabled
	canTarget={shouldTarget5eSmallGrid}
	buildGrid={(input) =>
		create5eSmallGridModel(
			smallEditOwner,
			input.data,
			input.title,
			input.annotationEditorConfig,
			input.selectedKey
		)}
	buildRecord={(key) => create5eSmallRecordModel(smallEditOwner, key, annotationEditorConfig)}
>
	<div class="sheet-page">
		<SheetReferenceController
			{navigation}
			catalog={dnd5e2014ResourceCatalog}
			systemId="dnd5e-2014"
		/>
		{#if !compact.isCompactLayout}
			<SheetRulesShortcut id={rulesTriggerId} onOpen={openRules} />
		{/if}
		<div class="sheet-layout">
			<SheetNavigation landmarks={dnd5e2014SheetLandmarks} homeHref={navigation.homeHref}>
				{#snippet shortcut(labeled, dismissOutline)}
					{#if compact.isCompactLayout}
						<SheetRulesShortcut
							embedded
							{labeled}
							id={dismissOutline ? 'sheet-outline-rules-trigger' : rulesTriggerId}
							onOpen={async () => {
								if (dismissOutline) await dismissOutline();
								openRules();
							}}
						/>
					{/if}
				{/snippet}
			</SheetNavigation>
			<main class="sheet-content" aria-label="2014 character sheet">
				<SheetHeading systemLabel="D&D 5e (2014)" name={char.systemData.identity.name} />
				<GridContentEditDialog
					title="Add quick note"
					bind:open={addingQuickNote}
					data={{ body: { fieldName: 'Note', value: '', multiline: true } }}
					handleEditSave={({ body }) => {
						if (typeof body.value !== 'string' || !body.value.trim()) return false;
						const saved = quickNoteAction?.commit({ body: body.value, kind: 'quick' }).ok ?? false;
						if (saved && compact.isCompactLayout) showQuickNotes = true;
						return saved;
					}}
					onClosed={() => quickNoteTrigger?.focus()}
				/>
				<CompactPlaySummary
					isCompactLayout={compact.isCompactLayout}
					identityLine={compactIdentityLine}
					activeFocusedLabel={compact.activeFocusedLabel}
					hasReturnToFullSheet={!!compactProof?.onReturnToFullSheet}
					onEditIdentity={() => {
						void navCoordinator.navigate('sheet-meta-heading', { recordHistory: false });
					}}
					onReturnToFullSheet={() => {
						compact.expandAllForFullSheet();
						compactProof?.onReturnToFullSheet?.();
					}}
					onShowAllSections={() => compact.clearSectionFocus()}
				/>
				<NavigableRegion
					landmark={landmark('sheet-overview-heading')}
					bind:isCollapsed={
						() => compact.isRegionCollapsed('sheet-overview-heading'),
						(next) => compact.setRegionCollapsed('sheet-overview-heading', next)
					}
					preserveContentWhenCollapsed={compact.preserveDrafts}
				>
					<NavigablePanel
						landmark={landmark('sheet-meta-heading')}
						bind:isCollapsed={
							() => compact.isPanelCollapsed('sheet-meta-heading'),
							(next) => compact.setPanelCollapsed('sheet-meta-heading', next)
						}
						preserveContentWhenCollapsed={compact.preserveDrafts}
					>
						{#snippet headerActions()}
							<BaseButton
								id={classReferencesTriggerId}
								size="sm"
								iconOnly={true}
								ariaLabel="References: classes"
								title="Open class references"
								onclick={() =>
									openSheetReference(DND5E_2014_CLASS_LOCATOR_ID, classReferencesTriggerId)}
							>
								<IconBookOpen classes="h-4 w-4" />
							</BaseButton>
						{/snippet}
						<ResponsiveGrid cols={1} colsMd={3} classes="gap-3 max-md:gap-y-0">
							<PanelSurface>
								<GridContentCard
									detailTitle="Character identity"
									handleFieldSavePatch={handleFieldPatchSave}
									handleEditSavePatches={handleGridPatchesSave}
									{annotationEditorConfig}
									data={{ name: metaPrimaryData.name, playerName: metaPrimaryData.playerName }}
									displayMaxCols={1}
									compactMobileRows="pair"
									inlineFieldControls={false}
								/>
								<div class="mt-2 border-t border-(--color-surface-border) pt-2">
									<ClassCollection owner={smallEditOwner} {annotationEditorConfig} />
								</div>
							</PanelSurface>
							<PanelSurface>
								<GridContentCard
									detailTitle="Ancestry and background"
									handleFieldSavePatch={handleFieldPatchSave}
									handleEditSavePatches={handleGridPatchesSave}
									{annotationEditorConfig}
									compactMobileRows="pair"
									data={metaSecondaryData}
								/>
							</PanelSurface>
							<PanelSurface>
								<GridContentCard
									detailTitle="Alignment and appearance"
									handleFieldSavePatch={handleFieldPatchSave}
									handleEditSavePatches={handleGridPatchesSave}
									{annotationEditorConfig}
									compactMobileRows="pair"
									data={metaTertiaryData}
								/>
							</PanelSurface>
						</ResponsiveGrid>
					</NavigablePanel>
				</NavigableRegion>

				<NavigableRegion
					landmark={landmark('sheet-runtime-heading')}
					bind:isCollapsed={
						() => compact.isRegionCollapsed('sheet-runtime-heading'),
						(next) => compact.setRegionCollapsed('sheet-runtime-heading', next)
					}
					preserveContentWhenCollapsed={compact.preserveDrafts}
				>
					<NavigablePanel
						landmark={landmark('sheet-quick-reference-heading')}
						bind:isCollapsed={
							() => compact.isPanelCollapsed('sheet-quick-reference-heading'),
							(next) => compact.setPanelCollapsed('sheet-quick-reference-heading', next)
						}
						preserveContentWhenCollapsed={compact.preserveDrafts}
					>
						<QuickReference
							liveData={quickRefLiveData}
							referenceData={quickRefReferenceData}
							compactMobileRows={{ detailLabelMinHeight: 35 }}
							liveTileLabels={compact.isCompactLayout ? liveTileLabels : undefined}
							{annotationEditorConfig}
							onFieldSavePatch={handleFieldPatchSave}
							onSavePatches={handleGridPatchesSave}
						>
							{#snippet afterLiveFields()}
								<GriddedCollection model={edits.conditions} />
							{/snippet}
							{#snippet compactContent(referenceFields)}
								{#if !compact.showScratchpadInNotesSection}
									<section
										id="compact-quick-notes"
										bind:this={quickNotesSectionEl}
										tabindex="-1"
										aria-label="Compact quick notes"
										class="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
									>
										{@render scratchpadPanel()}
									</section>
								{/if}
								<CompactDefensesStrip
									defenses={compactDefenses}
									referenceData={quickRefReferenceData}
									{annotationEditorConfig}
									bind:showFullReferenceStats={compact.showFullReferenceStats}
								>
									{@render referenceFields()}
								</CompactDefensesStrip>
								<CompactModifiersAndSkills
									abilityBadges={compactAbilityBadges}
									proficiencyBonusData={proficiencyBonusRuntimeData}
									abilityColumns={abilityRuntimeColumns}
									skills={compactSkills}
									spellcastingTiles={compactSpellcastingTiles}
									{spellcastingRuntimeData}
									resourcePills={compactResourcePills}
									hasSpellcasting={compactSummary.hasSpellcastingContent}
									{annotationEditorConfig}
									onNavigateToSection={jumpFromQuickRef}
								/>
							{/snippet}
						</QuickReference>
					</NavigablePanel>
					<NavigablePanel
						landmark={landmark('sheet-actions-heading')}
						bind:isCollapsed={
							() => compact.isPanelCollapsed('sheet-actions-heading'),
							(next) => compact.setPanelCollapsed('sheet-actions-heading', next)
						}
						preserveContentWhenCollapsed={compact.preserveDrafts}
					>
						<ResponsiveGrid cols={1} classes="gap-3">
							<PanelSurface>
								<RuntimeActionsCard
									character={char}
									{annotationEditorConfig}
									onIntents={handleSheetIntents}
									onCreateAction={handleCreateRuntimeAction}
									onResyncAction={handleResyncRuntimeAction}
									onNavigateToSource={handleNavigateToSource}
								/>
							</PanelSurface>
						</ResponsiveGrid>
					</NavigablePanel>
					<NavigablePanel
						landmark={landmark('sheet-abilities-proficiencies-heading')}
						bind:isCollapsed={
							() => compact.isPanelCollapsed('sheet-abilities-proficiencies-heading'),
							(next) => compact.setPanelCollapsed('sheet-abilities-proficiencies-heading', next)
						}
						preserveContentWhenCollapsed={compact.preserveDrafts}
					>
						{@render backToQuickRef('sheet-abilities-proficiencies-heading')}
						<AbilitiesAndProficiencies
							character={char}
							proficiencyBonusData={proficiencyBonusRuntimeData}
							abilityColumns={abilityRuntimeColumns}
							languageRows={supportingCollectionRows.languages}
							toolRows={supportingCollectionRows.tools}
							{annotationEditorConfig}
							bind:languageQuery={supportingCollectionQueries.languages}
							bind:toolQuery={supportingCollectionQueries.tools}
							onFieldSavePatch={handleFieldPatchSave}
							onSavePatches={handleGridPatchesSave}
							onIntents={handleSheetIntents}
							onSaveLanguagePins={(draft) => handlePrioritySave('languages', draft)}
							onSaveToolPins={(draft) => handlePrioritySave('tools', draft)}
						/>
					</NavigablePanel>
					<div hidden={hideEmptyFeatures}>
						<NavigablePanel
							landmark={landmark('sheet-features-traits-heading')}
							bind:isCollapsed={
								() => compact.isPanelCollapsed('sheet-features-traits-heading'),
								(next) => compact.setPanelCollapsed('sheet-features-traits-heading', next)
							}
							preserveContentWhenCollapsed={compact.preserveDrafts}
						>
							<ResponsiveGrid cols={1} colsMd={2} classes="gap-3">
								<section
									{@attach registerFeaturesCard}
									tabindex="-1"
									aria-label="Features"
									class="grid rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
								>
									<PanelSurface>
										<SupportingCollectionCard
											title="Features"
											kind="features"
											rows={supportingCollectionRows.features}
											character={char}
											{annotationEditorConfig}
											onIntents={handleSheetIntents}
											bind:query={supportingCollectionQueries.features}
											onSavePins={(draft) => handlePrioritySave('features', draft)}
										/>
									</PanelSurface>
								</section>
								<section
									{@attach registerTraitsCard}
									tabindex="-1"
									aria-label="Traits"
									class="grid rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
								>
									<PanelSurface>
										<SupportingCollectionCard
											title="Traits"
											kind="traits"
											rows={supportingCollectionRows.traits}
											character={char}
											{annotationEditorConfig}
											onIntents={handleSheetIntents}
											bind:query={supportingCollectionQueries.traits}
											onSavePins={(draft) => handlePrioritySave('traits', draft)}
										/>
									</PanelSurface>
								</section>
							</ResponsiveGrid>
						</NavigablePanel>
					</div>
					<div hidden={hideEmptySpells}>
						<NavigablePanel
							landmark={landmark('sheet-spells-heading')}
							bind:isCollapsed={
								() => compact.isPanelCollapsed('sheet-spells-heading'),
								(next) => compact.setPanelCollapsed('sheet-spells-heading', next)
							}
							preserveContentWhenCollapsed={compact.preserveDrafts}
						>
							{#snippet headerActions()}
								<BaseButton
									id={spellReferencesTriggerId}
									size="sm"
									iconOnly={true}
									ariaLabel="References: spells"
									title="Open spell references"
									onclick={() =>
										openSheetReference(
											DND5E_2014_SPELLCASTING_LOCATOR_ID,
											spellReferencesTriggerId
										)}
								>
									<IconBookOpen classes="h-4 w-4" />
								</BaseButton>
							{/snippet}
							{@render backToQuickRef('sheet-spells-heading')}
							<section
								{@attach registerSpellCollection}
								tabindex="-1"
								aria-label="Spellcasting section"
								class="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
							>
								<Spellcasting
									readFirstSlots
									configuredSlotsOnly={!!compactProof?.configuredSpellSlots}
									spellbookDerivedFilters={!!compactProof?.spellbookDerivedFilters}
									character={char}
									summaryData={spellcastingRuntimeData}
									slotData={spellSlotRuntimeData}
									spellRows={spellDenseRows}
									{annotationEditorConfig}
									bind:query={spellCollectionQuery}
									onFieldSavePatch={handleFieldPatchSave}
									onSavePatches={handleGridPatchesSave}
									onIntents={handleSheetIntents}
									onSavePins={(draft) => handlePrioritySave('spells', draft)}
								/>
							</section>
						</NavigablePanel>
					</div>
				</NavigableRegion>

				<NavigableRegion
					landmark={landmark('sheet-organizational-heading')}
					bind:isCollapsed={
						() => compact.isRegionCollapsed('sheet-organizational-heading'),
						(next) => compact.setRegionCollapsed('sheet-organizational-heading', next)
					}
					preserveContentWhenCollapsed={compact.preserveDrafts}
				>
					<NavigablePanel
						landmark={landmark('sheet-inventory-heading')}
						bind:isCollapsed={
							() => compact.isPanelCollapsed('sheet-inventory-heading'),
							(next) => compact.setPanelCollapsed('sheet-inventory-heading', next)
						}
						preserveContentWhenCollapsed={compact.preserveDrafts}
					>
						{#snippet headerActions()}
							<BaseButton
								id={equipmentReferencesTriggerId}
								size="sm"
								iconOnly={true}
								ariaLabel="References: equipment"
								title="Open equipment references"
								onclick={() =>
									openSheetReference(DND5E_2014_EQUIPMENT_LOCATOR_ID, equipmentReferencesTriggerId)}
							>
								<IconBookOpen classes="h-4 w-4" />
							</BaseButton>
						{/snippet}
						{@render backToQuickRef('sheet-inventory-heading')}
						<ResponsiveGrid cols={1} classes="gap-3">
							<PanelSurface>
								<GridContentCard
									detailTitle="Treasure"
									handleEditSavePatches={handleGridPatchesSave}
									{annotationEditorConfig}
									displayAlign="center"
									displayMaxCols={5}
									data={inventoryCurrencyRuntimeData}
								/>
							</PanelSurface>
							<ResponsiveGrid cols={1} colsMd={3} classes="gap-3">
								{#each inventoryRuntimeCards as inventoryCard (inventoryCard.key)}
									{@const hideEmptyGear = compact.isEmptySectionHidden(
										'sheet-inventory-heading',
										inventoryDenseRows[inventoryCard.key].length > 0
									)}
									<section
										{@attach registerInventoryCard(inventoryCard.key)}
										tabindex="-1"
										aria-label={inventoryGroupLabels[inventoryCard.key]}
										data-inventory-group={inventoryCard.key}
										hidden={hideEmptyGear}
										class="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
									>
										<PanelSurface>
											<DenseCollectionCard
												title={inventoryCollectionTitles[inventoryCard.key]}
												rows={inventoryDenseRows[inventoryCard.key]}
												character={char}
												collection={{ kind: 'item', group: inventoryCard.key }}
												bind:query={inventoryCollectionQueries[inventoryCard.key]}
												{annotationEditorConfig}
												emptyText={`No ${inventoryCollectionTitles[inventoryCard.key].toLocaleLowerCase()} yet.`}
												onIntents={handleSheetIntents}
												onSavePins={(draft) =>
													handleInventoryPrioritySave(inventoryCard.key, draft)}
											/>
										</PanelSurface>
									</section>
								{/each}
							</ResponsiveGrid>
						</ResponsiveGrid>
					</NavigablePanel>
					<NavigablePanel
						landmark={landmark('sheet-background-notes-heading')}
						bind:isCollapsed={
							() => compact.isPanelCollapsed('sheet-background-notes-heading'),
							(next) => compact.setPanelCollapsed('sheet-background-notes-heading', next)
						}
						preserveContentWhenCollapsed={compact.preserveDrafts}
					>
						<ResponsiveGrid cols={1} classes="gap-3">
							{#if compact.showScratchpadInNotesSection}
								{@render scratchpadPanel()}
							{:else}
								<PanelSurface>
									<div class="flex flex-wrap items-center justify-between gap-2 text-xs">
										<span class="theme-text-muted">
											Scratchpad notes ({char.systemData.notes.length} saved) are promoted in Quick Notes
											above.
										</span>
										<BaseButton size="sm" onclick={() => void jumpToQuickNotes()}>
											Jump to Quick Notes →
										</BaseButton>
									</div>
								</PanelSurface>
							{/if}
							<ResponsiveGrid cols={1} colsMd={3} classes="gap-3">
								<PanelSurface>
									<GridContentCard
										detailTitle="Background details"
										handleFieldSavePatch={handleFieldPatchSave}
										handleEditSavePatches={handleGridPatchesSave}
										{annotationEditorConfig}
										displayMaxCols={1}
										data={organizationalBackgroundData}
									/>
								</PanelSurface>
								<PanelSurface>
									<GridContentCard
										detailTitle="Roleplay"
										handleFieldSavePatch={handleFieldPatchSave}
										handleEditSavePatches={handleGridPatchesSave}
										{annotationEditorConfig}
										displayMaxCols={1}
										data={roleplayPrimaryData}
									/>
								</PanelSurface>
								<PanelSurface>
									<GridContentCard
										detailTitle="Additional character notes"
										handleFieldSavePatch={handleFieldPatchSave}
										handleEditSavePatches={handleGridPatchesSave}
										{annotationEditorConfig}
										displayMaxCols={1}
										data={roleplaySecondaryData}
									/>
								</PanelSurface>
							</ResponsiveGrid>
						</ResponsiveGrid>
					</NavigablePanel>
				</NavigableRegion>
				{#if compact.isCompactLayout && compactAllEmptyLabels.length > 0}
					<section
						aria-label="Empty sections toggle"
						class="theme-grid-layer flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
						style="--grid-layer-depth:1"
					>
						<span class="theme-text-muted">
							{#if compact.showEmptySections}
								Showing empty sections ({compactAllEmptyLabels.join(', ')}).
							{:else if currentlyHiddenEmptyLabels.length > 0}
								Empty sections tucked: {currentlyHiddenEmptyLabels.join(', ')}.
							{:else}
								Empty sections temporarily visible in current view.
							{/if}
						</span>
						<BaseButton
							size="sm"
							shadingVariant={compact.showEmptySections ? 'dark' : 'light'}
							ariaPressed={compact.showEmptySections}
							onclick={() => (compact.showEmptySections = !compact.showEmptySections)}
						>
							{compact.showEmptySections ? 'Hide empty sections' : 'Show empty sections'}
						</BaseButton>
					</section>
				{/if}
			</main>
		</div>
	</div>
</SmallEditScope>

<style>
	.sheet-page {
		display: grid;
		gap: 0.75rem;
		padding: 0.5rem 0.5rem 0.5rem 0;
	}

	.sheet-layout {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		min-width: 0;
	}

	.sheet-content {
		display: flex;
		min-width: 0;
		flex: 1;
		flex-direction: column;
		gap: 0.75rem;
	}

	@media (max-width: 767px) {
		.sheet-page {
			padding: 0.25rem 0.25rem 0.25rem 0;
		}

		.sheet-layout {
			gap: 0.25rem;
		}

		.sheet-content {
			gap: 0.5rem;
		}

		.sheet-content :global(section.theme-grid-layer) {
			padding: 0.375rem 0.25rem;
		}

		.sheet-content :global(.theme-grid-layer .theme-grid-layer) {
			margin: 0.25rem 0;
			padding: 0.375rem;
		}
	}
</style>
