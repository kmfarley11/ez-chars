<script lang="ts">
	import GridContentList from '$lib/ui/organisms/grid-content-list.svelte';
	import GridPrimitiveField from '$lib/ui/molecules/grid-primitive-field.svelte';
	import GridContentCard from '$lib/ui/organisms/grid-content-card.svelte';
	import Badge from '$lib/ui/atoms/badge.svelte';
	import NavigablePanel from '$lib/ui/molecules/navigable-panel.svelte';
	import NavigableRegion from '$lib/ui/molecules/navigable-region.svelte';
	import PanelSurface from '$lib/ui/molecules/panel-surface.svelte';
	import ResponsiveGrid from '$lib/ui/molecules/responsive-grid.svelte';
	import SheetNavigation from '$lib/ui/organisms/sheet-navigation.svelte';
	import SheetHeading from '$lib/ui/molecules/sheet-heading.svelte';
	import SheetRulesShortcut from '$lib/ui/molecules/sheet-rules-shortcut.svelte';
	import SheetReferenceController from '$lib/ui/organisms/sheet-reference-controller.svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import IconBookOpen from '$lib/ui/atoms/icon-book-open.svelte';
	import { sheetLandmarks, region, landmark } from '../sheet-landmarks';
	import { shadowdarkCatalog, quickstartLocator } from '$lib/resources/shadowdark-resource-catalog';
	import type { SheetNavigationHost } from '$lib/navigation/sheet-navigation-host';
	import type { SmallEditField } from '$lib/utils/smallEdit';
	import type { GridContentData } from '$lib/utils/gridContentTypes';
	import DetailLabelButton from '$lib/ui/atoms/detail-label-button.svelte';
	import { getSmallEditAccess } from '$lib/ui/organisms/small-edit-context';
	import type { GridContentListRowAction } from '$lib/ui/molecules/grid-content-list';
	import { abilityReading } from '../ability-modifier';
	import { summarizeGear } from '../carried-gear';
	import type { createSheetSession, ShadowdarkSheet } from '../sheet-session';
	import AddEntryDialog from './add-entry-dialog.svelte';

	let {
		sheet,
		session,
		navigation
	}: {
		sheet: ShadowdarkSheet;
		session: ReturnType<typeof createSheetSession>;
		navigation: SheetNavigationHost;
	} = $props();
	function project(fields: SmallEditField[]): GridContentData {
		return Object.fromEntries(
			fields.map((field) => [
				field.key,
				{
					fieldName: field.label,
					value: field.read() ?? '',
					showPositiveSign: field.showPositiveSign,
					bindPath: [field.key],
					interaction: { tier: 'read-first' },
					annotations: field.notes?.read()
				}
			])
		);
	}
	function projectAbility(group: (typeof session.abilityGroups)[number]) {
		const data = project(group.fields);
		const ability = group.title;
		const entry = sheet.abilities?.[ability];
		const result = abilityReading(entry);
		data[ability + '.score'].reading = {
			value: entry?.score,
			cue: result.assumedScore
				? {
						icon: 'warning',
						label: ability + ' score missing',
						hint:
							result.source === 'manual'
								? 'The manual modifier applies without a score.'
								: 'Calculations assume 10 (+0).'
					}
				: undefined
		};
		data[ability + '.modifier'].reading = {
			value: result.value,
			hint: `${result.display}\n${result.hint}`,
			cue:
				result.source === 'manual'
					? {
							icon: 'pen-nib',
							label: ability + ' manual override',
							hint: 'This value replaces the calculation. Select the field name to edit it.'
						}
					: undefined
		};
		return data;
	}
	const detail = getSmallEditAccess();
	const summary = $derived(summarizeGear(sheet.gear));
	type Kind = 'gear' | 'note' | 'capability' | 'talents' | 'spells';
	const magicCollections = ['talents', 'spells'] as const;
	let adding = $state<Kind>();
	let magicTriggers = $state<Partial<Record<'talents' | 'spells', HTMLButtonElement>>>({});
	let capabilityTrigger = $state<HTMLButtonElement>();
	let gearTrigger = $state<HTMLButtonElement>();
	let noteTrigger = $state<HTMLButtonElement>();
	const gearRows = $derived(
		sheet.gear.entries.map((item) => ({
			key: item.id,
			label: item.name,
			annotations: item.annotations,
			badges: [
				item.slots === undefined
					? 'Cost unknown'
					: item.slots === 0
						? 'Free'
						: item.slots + (item.slots === 1 ? ' slot' : ' slots')
			]
		}))
	);
	function openRecord(kind: Kind): GridContentListRowAction {
		return (row, restore) => {
			const controls = {
				gear: { trigger: gearTrigger, remove: session.removeGear },
				capability: { trigger: capabilityTrigger, remove: session.removeCapability },
				talents: {
					trigger: magicTriggers.talents,
					remove: (id: string) => session.removeCapability(id, 'talents')
				},
				spells: {
					trigger: magicTriggers.spells,
					remove: (id: string) => session.removeCapability(id, 'spells')
				},
				note: { trigger: noteTrigger, remove: session.removeNote }
			}[kind];
			detail?.openRecord(
				kind + '/' + row.key,
				() => {
					if (!restore()) controls.trigger?.focus();
				},
				() => controls.remove(row.key)
			);
		};
	}
	function notePreview(text: string) {
		const newline = text.search(/[\r\n]/);
		return newline === -1 ? text : text.slice(0, newline).trimEnd() + '…';
	}
</script>

<SheetReferenceController {navigation} catalog={shadowdarkCatalog} systemId="shadowdark" />
<SheetRulesShortcut
	id="sheet-rules-trigger"
	onOpen={() => navigation.openReference(quickstartLocator('Gameplay'), 'sheet-rules-trigger')}
/>
<div class="flex min-w-0 items-start gap-2 py-2 pr-2">
	<SheetNavigation landmarks={sheetLandmarks} homeHref={navigation.homeHref} />
	<main
		class="@container/sheet flex min-w-0 flex-1 flex-col gap-3"
		aria-label="Shadowdark character sheet"
	>
		<SheetHeading systemLabel="Shadowdark" name={sheet.identity.name} />
		<NavigableRegion landmark={region}>
			<div class="grid min-w-0 gap-2 @2xl/sheet:grid-cols-2 @6xl/sheet:grid-cols-3">
				<NavigablePanel landmark={landmark('identity')}>
					{#snippet headerActions()}{@render reference('Characters')}{/snippet}
					<GridContentCard
						data={project(session.identityFields)}
						detailTitle="Identity & progression"
						displaySectionBreakBefore="ancestry"
						inlineFieldControls={false}
					/>
				</NavigablePanel>
				<NavigablePanel landmark={landmark('live')}>
					{#snippet headerActions()}{@render reference('Gameplay')}{/snippet}
					<GridPrimitiveField
						fieldKey="currentHp"
						field={{
							fieldName: 'Current HP',
							value: sheet.currentHp ?? '',
							inputKind: 'number',
							allowBlankNumber: true,
							bindPath: ['currentHp'],
							interaction: { tier: 'runtime' },
							annotationBindPath: ['fieldNotes', 'currentHp'],
							annotations: sheet.fieldNotes?.currentHp,
							capabilities: { canEditValue: true, canEditAnnotations: true }
						}}
						onSavePatch={(patch, edits) => {
							const guard = patch[0];
							return guard?.op === 'test' && session.setHP(guard.value, edits[0]?.value);
						}}
					/>
					<div class="mb-2 border-b border-(--color-surface-border) pb-1">
						<GridContentCard
							data={project(session.vitalFields)}
							detailTitle="Vitals"
							inlineFieldControls={false}
						/>
					</div>
					<GridContentList
						title="Capabilities"
						quietAdd
						wrapDetail
						rows={sheet.capabilities.map((item) => ({
							key: item.id,
							label: item.name,
							detail: item.description,
							searchText: item.description,
							annotations: item.annotations
						}))}
						onOpenRow={openRecord('capability')}
						onAdd={() => (adding = 'capability')}
						bind:addTriggerEl={capabilityTrigger}
					/>
				</NavigablePanel>
				<NavigablePanel landmark={landmark('abilities')}>
					<ResponsiveGrid cols={1} colsSm={2}>
						{#each session.abilityGroups as group (group.title)}
							<PanelSurface classes="m-0 py-1">
								<h3 class="font-semibold">{group.title}</h3>
								<GridContentCard
									data={projectAbility(group)}
									displayMaxCols={1}
									compactMobileRows="pair"
									detailTitle={group.title}
									inlineFieldControls={false}
								/>
							</PanelSurface>
						{/each}
					</ResponsiveGrid>
				</NavigablePanel>
				<NavigablePanel landmark={landmark('magic')} classes="@container">
					<div class="grid gap-3 @[26rem]:grid-cols-2">
						{#each magicCollections as kind (kind)}
							<GridContentList
								title={kind === 'spells' ? 'Spells' : 'Talents'}
								quietAdd
								rows={sheet[kind].map((item) => ({
									key: item.id,
									label: item.name,
									searchText: item.description,
									annotations: item.annotations,
									badges:
										'tier' in item && typeof item.tier === 'number' ? ['Tier ' + item.tier] : []
								}))}
								emptyText={kind === 'spells' ? 'No spells yet.' : 'No talents yet.'}
								onOpenRow={openRecord(kind)}
								onAdd={() => (adding = kind)}
								bind:addTriggerEl={magicTriggers[kind]}
							/>
						{/each}
					</div>
				</NavigablePanel>
				<NavigablePanel landmark={landmark('gear')}>
					{#snippet headerActions()}{@render reference('Gear')}{/snippet}
					<div class="mb-2 border-b border-(--color-surface-border) pb-1">
						<GridContentCard
							data={project(session.coinFields)}
							detailTitle="Coins"
							displayAlign="center"
							compactColumns
							inlineFieldControls={false}
						/>
					</div>
					<h2 class="font-semibold">Carried slots</h2>
					<p role="status" class="font-medium">
						{#if summary.missingCosts}
							{summary.knownUsed} known slots · {summary.missingCosts}
							{summary.missingCosts === 1 ? 'item needs' : 'items need'} a cost
						{:else if sheet.gear.capacity !== undefined}
							{summary.knownUsed} of {sheet.gear.capacity} slots used
						{:else}
							{summary.knownUsed} slots used
						{/if}
						{#if summary.overBy}
							· {summary.overBy} over capacity{/if}
					</p>
					<p class="text-sm">
						<DetailLabelButton
							label="Slot capacity"
							onclick={(event) => {
								const trigger = event.currentTarget as HTMLElement;
								detail?.openRecord('capacity', () => trigger.focus());
							}}
						/>
						{sheet.gear.capacity ?? 'Not recorded'}
						{#if sheet.fieldNotes?.capacity?.length}<Badge
								label={sheet.fieldNotes.capacity.length === 1
									? '1 note'
									: sheet.fieldNotes.capacity.length + ' notes'}
							/>{/if}
					</p>
					<GridContentList
						title="Gear"
						quietAdd
						rows={gearRows}
						emptyText="No carried gear."
						onOpenRow={openRecord('gear')}
						onAdd={() => (adding = 'gear')}
						bind:addTriggerEl={gearTrigger}
					/>
				</NavigablePanel>
				<NavigablePanel landmark={landmark('notes')}>
					<GridContentList
						title="Quick notes"
						quietAdd
						rows={sheet.notes.map((note) => ({
							key: note.id,
							label: notePreview(note.text),
							truncateLabel: true,
							searchText: note.text
						}))}
						onOpenRow={openRecord('note')}
						emptyText="No notes yet."
						onAdd={() => (adding = 'note')}
						bind:addTriggerEl={noteTrigger}
					/>
				</NavigablePanel>
			</div>
		</NavigableRegion>
	</main>
</div>

{#snippet reference(heading: 'Characters' | 'Gear' | 'Gameplay')}
	<BaseButton
		id={'ref-' + heading}
		iconOnly
		size="sm"
		ariaLabel={'References: ' + heading}
		onclick={() => navigation.openReference(quickstartLocator(heading), 'ref-' + heading)}
	>
		<IconBookOpen classes="h-4 w-4" />
	</BaseButton>
{/snippet}

{#if adding}
	<AddEntryDialog
		kind={adding}
		{session}
		onClosed={() => {
			const trigger =
				adding === 'gear'
					? gearTrigger
					: adding === 'capability'
						? capabilityTrigger
						: adding === 'talents' || adding === 'spells'
							? magicTriggers[adding]
							: noteTrigger;
			adding = undefined;
			trigger?.focus();
		}}
	/>
{/if}
