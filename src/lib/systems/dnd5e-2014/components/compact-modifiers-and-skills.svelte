<script lang="ts">
	import { tick } from 'svelte';
	import { formatSignedNumber } from '$utils/displayHelpers';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import PanelSurface from '$lib/ui/molecules/panel-surface.svelte';
	import { getSmallEditAccess } from '$lib/ui/organisms/small-edit-context';
	import { collectLeafInputs, toGridJsonPointer } from '$lib/utils/gridContentHelpers';
	import { isGridNestedFields } from '$lib/utils/gridFieldGuards';
	import type { GridAnnotationEditorConfig, GridContentData } from '$lib/utils/gridContentTypes';
	import type { AbilityRuntimeColumn } from '../sheet-projections';
	import type {
		CompactAbilityBadge,
		CompactResourcePill,
		CompactSkillRow,
		CompactSpellcastingTile
	} from '../compact-spell-helpers';

	interface Props {
		proficiencyBonusData: GridContentData;
		abilityBadges: ReadonlyArray<CompactAbilityBadge>;
		abilityColumns: ReadonlyArray<AbilityRuntimeColumn>;
		skills: ReadonlyArray<CompactSkillRow>;
		spellcastingTiles: ReadonlyArray<CompactSpellcastingTile>;
		spellcastingRuntimeData: GridContentData;
		resourcePills: ReadonlyArray<CompactResourcePill>;
		hasSpellcasting: boolean;
		showSkills: boolean;
		showSaves: boolean;
		proficientOnly: boolean;
		annotationEditorConfig?: GridAnnotationEditorConfig;
		// eslint-disable-next-line no-unused-vars
		onNavigateToSection: (fragmentId: string, trigger: HTMLButtonElement) => void;
	}

	let {
		proficiencyBonusData,
		abilityBadges,
		abilityColumns,
		skills,
		spellcastingTiles,
		spellcastingRuntimeData,
		resourcePills,
		hasSpellcasting,
		showSkills = $bindable(),
		showSaves = $bindable(),
		proficientOnly = $bindable(),
		annotationEditorConfig = undefined,
		onNavigateToSection
	}: Props = $props();

	const smallEdit = getSmallEditAccess();
	let filterButton = $state<HTMLButtonElement>();
	const bonus = $derived(proficiencyBonusData.proficiencyBonus.value);

	const columnByKey = $derived(new Map(abilityColumns.map((col) => [col.key, col])));
	const proficientSkills = $derived(skills.filter((skill) => skill.proficientOrBetter));
	const visibleSkills = $derived(proficientOnly ? proficientSkills : skills);

	const spellSummaryGridData = $derived<GridContentData>(
		isGridNestedFields(spellcastingRuntimeData.spellcastingSummary?.value)
			? Object.fromEntries(
					Object.entries(spellcastingRuntimeData.spellcastingSummary.value).map(([key, field]) => [
						key,
						{ ...field, label: undefined }
					])
				)
			: spellcastingRuntimeData
	);

	const resolveSelectedPointer = (data: GridContentData, fieldKey: string): string => {
		const field = data[fieldKey];
		const leaves = field ? collectLeafInputs(field, [field.fieldName ?? fieldKey]) : [];
		// Check tiles display the roll total. Its proficiency and expertise are supporting fields.
		const leaf = leaves.find(({ path }) => path.at(-1) === 'bonus') ?? leaves[0];
		const path = leaf?.field.binding?.valuePatchPath ?? leaf?.bindPath;
		return path ? toGridJsonPointer(path) : fieldKey;
	};

	const openField = (
		data: GridContentData,
		title: string,
		key: string,
		trigger: HTMLButtonElement
	) => {
		if (!smallEdit?.enabled) return;
		smallEdit.openGrid({
			data,
			title,
			selectedKey: resolveSelectedPointer(data, key),
			annotationEditorConfig,
			onClosed: async () => {
				await tick();
				// Removing proficiency can remove the originating skill from the filtered list.
				(trigger.isConnected ? trigger : filterButton)?.focus();
			}
		});
	};

	const openAbilityField = (
		abilityKey: CompactAbilityBadge['key'],
		selectedKey: string,
		trigger: HTMLButtonElement
	) => {
		const column = columnByKey.get(abilityKey);
		if (column)
			openField(column.data, `${column.shortLabel} ability and skills`, selectedKey, trigger);
	};

	const jump = (id: string, event: MouseEvent) => {
		if (event.currentTarget instanceof HTMLButtonElement)
			onNavigateToSection(id, event.currentTarget);
	};
</script>

{#snippet statusCue(status: CompactSkillRow['status'], omitProficient = false)}
	{#if status.mark}
		<span class="sr-only"> ({status.label})</span>
		{#if !omitProficient || status.mark !== 'P'}
			<span aria-hidden="true" class="theme-text-muted text-xs" title={status.hint}>
				({status.mark})
			</span>
		{/if}
	{/if}
{/snippet}

<section aria-label="Compact checks, skills and resources">
	<PanelSurface>
		<div class="@container/checks space-y-1.5">
			<div class="flex flex-wrap items-center justify-between gap-1">
				<h3 class="text-sm font-semibold">Checks, Saves & Skills</h3>
				<BaseButton
					size="sm"
					classes="gap-1 px-2 text-xs"
					onclick={(event) => jump('sheet-abilities-proficiencies-heading', event)}
				>
					Abilities →
				</BaseButton>
			</div>
			<p class="theme-text-muted text-xs">Roll 1d20 and add the modifier shown.</p>
			<div class="grid grid-cols-2 gap-1 @[14rem]/checks:grid-cols-3 @[29rem]/checks:grid-cols-6">
				{#each abilityBadges as badge (badge.key)}
					<button
						type="button"
						aria-haspopup="dialog"
						title={`Inspect or edit ${badge.label} score and modifier`}
						class="stat theme-muted-surface touch-target"
						onclick={(event) => openAbilityField(badge.key, 'ability', event.currentTarget)}
					>
						<span class="theme-text-muted font-semibold">{badge.shortLabel}</span>
						<strong class="text-base">{badge.modText}</strong>
					</button>
				{/each}
			</div>
			<div class="flex flex-wrap gap-1">
				<BaseButton
					size="sm"
					classes="gap-1 px-2 text-xs"
					ariaExpanded={showSaves}
					shadingVariant={showSaves ? 'dark' : 'light'}
					onclick={() => (showSaves = !showSaves)}
				>
					Saves <span aria-hidden="true">{showSaves ? '▴' : '▾'}</span>
				</BaseButton>
				<BaseButton
					size="sm"
					classes="gap-1 px-2 text-xs"
					ariaExpanded={showSkills}
					shadingVariant={showSkills ? 'dark' : 'light'}
					onclick={() => (showSkills = !showSkills)}
				>
					Skills ({skills.length}) <span aria-hidden="true">{showSkills ? '▴' : '▾'}</span>
				</BaseButton>
				<BaseButton
					size="sm"
					classes="px-1.5 text-xs"
					ariaHaspopup="dialog"
					onclick={(event) => {
						if (event.currentTarget instanceof HTMLButtonElement)
							openField(
								proficiencyBonusData,
								'Proficiency Bonus',
								'proficiencyBonus',
								event.currentTarget
							);
					}}
				>
					Proficiency {typeof bonus === 'number' ? formatSignedNumber(bonus) : '—'}
				</BaseButton>
			</div>
			{#if showSaves}
				<h4 class="text-xs font-semibold">Saving throws</h4>
				<div class="grid grid-cols-2 gap-1 @[15rem]/checks:grid-cols-3 @[32rem]/checks:grid-cols-6">
					{#each abilityBadges as badge (badge.key)}
						<button
							type="button"
							aria-haspopup="dialog"
							title={`Inspect or edit ${badge.label} saving throw`}
							class="stat theme-panel touch-target"
							onclick={(event) => openAbilityField(badge.key, 'save', event.currentTarget)}
						>
							<span class="theme-text-muted">
								{badge.shortLabel}<span class="sr-only"> Save</span>
							</span>
							<strong>{badge.saveText}{@render statusCue(badge.saveStatus)}</strong>
						</button>
					{/each}
				</div>
			{/if}
			{#if showSkills}
				<div class="flex flex-wrap items-center justify-between gap-1">
					<h4 class="text-xs font-semibold">Skills (A–Z)</h4>
					<BaseButton
						size="sm"
						bind:buttonEl={filterButton}
						ariaPressed={proficientOnly}
						shadingVariant={proficientOnly ? 'dark' : 'light'}
						onclick={() => (proficientOnly = !proficientOnly)}
					>
						Proficient only ({proficientSkills.length})
					</BaseButton>
				</div>
				<div
					class="grid grid-cols-1 gap-1 @[16rem]/checks:grid-cols-2 @[30rem]/checks:grid-cols-3 @[58rem]/checks:grid-cols-6"
				>
					{#each visibleSkills as skill (skill.name)}
						<button
							type="button"
							aria-haspopup="dialog"
							class="stat skill theme-muted-surface touch-target @container/skill"
							onclick={(event) =>
								openAbilityField(skill.abilityKey, skill.name, event.currentTarget)}
						>
							<span class="min-w-0 font-medium wrap-anywhere">
								{skill.name}
								<span class="theme-text-muted block @[11rem]/skill:inline">
									({skill.abilityShort})
								</span>
							</span>
							<strong class="shrink-0 text-right">
								{skill.modText}<span class="block @[11rem]/skill:inline">
									{@render statusCue(skill.status, proficientOnly)}
								</span>
							</strong>
						</button>
					{:else}
						<p class="theme-text-muted col-span-full text-xs">
							No proficient skills recorded. Turn off Proficient only to see all skills.
						</p>
					{/each}
				</div>
			{/if}
			{#if hasSpellcasting && spellcastingTiles.length > 0}
				<div class="flex flex-wrap items-center justify-between gap-1 border-t pt-1">
					<h4 class="text-xs font-semibold">Spellcasting</h4>
					<BaseButton
						size="sm"
						classes="gap-1 px-2 text-xs"
						onclick={(event) => jump('sheet-spells-heading', event)}
					>
						Spells & Slots →
					</BaseButton>
				</div>
				<div class="grid grid-cols-3 gap-1">
					{#each spellcastingTiles as tile (tile.key)}
						<button
							type="button"
							aria-haspopup="dialog"
							class="stat theme-muted-surface touch-target flex-col wrap-anywhere"
							onclick={(event) =>
								openField(
									spellSummaryGridData,
									'Spellcasting summary',
									tile.key,
									event.currentTarget
								)}
						>
							<span class="theme-text-muted font-semibold">{tile.label}</span>
							<strong class="text-sm">{tile.value}</strong>
						</button>
					{/each}
				</div>
			{/if}
			{#if resourcePills.length > 0}
				<h4 class="text-xs font-semibold">Slots remaining</h4>
				<div class="flex flex-wrap gap-1">
					{#each resourcePills as pill (pill.id)}
						<BaseButton
							size="sm"
							classes="gap-1 px-2 text-xs"
							onclick={(event) => jump(pill.targetFragmentId, event)}
						>
							{pill.label}: {pill.value} →
						</BaseButton>
					{/each}
				</div>
			{/if}
		</div>
	</PanelSurface>
</section>

<style>
	.stat {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.125rem 0.375rem;
		min-height: 44px;
		border: 1px solid var(--color-surface-border);
		border-radius: 0.375rem;
		padding: 0.125rem 0.25rem;
		font-size: 0.75rem;
		cursor: pointer;
	}
	.stat.skill {
		text-align: left;
		flex-wrap: nowrap;
		justify-content: space-between;
		padding-inline: 0.375rem;
	}
	.stat:hover {
		border-color: var(--color-brand);
	}
	.stat:focus-visible {
		outline: 2px solid var(--color-brand);
		outline-offset: 2px;
	}
</style>
