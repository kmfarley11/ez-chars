import type { AbilityKey, CharacterDocument5e2014, SpellRef } from '../../../schema/index';
import type { GridContentData } from '$lib/utils/gridContentTypes';
import { isGridNestedFields } from '$lib/utils/gridFieldGuards';
import { formatSignedNumber } from '$utils/displayHelpers';
import { spellLevelOptions } from '$lib/systems/dnd5e-2014/collection-quickfilters';
import {
	abilityMetadata,
	skillMetadata,
	spellSlotLevelMetadata
} from '$lib/systems/dnd5e-2014/sheet-constants';
import { checkStatus, read2014Modifier } from '$lib/systems/dnd5e-2014/modifier-readings';

export interface CompactSheetProofConfig {
	compactLayout?: boolean;
	reversibleSectionFocus?: boolean;
	configuredSpellSlots?: boolean;
	spellbookDerivedFilters?: boolean;
	onReturnToFullSheet?: () => void;
	registerRevealDraft?: (reveal: () => Promise<void>) => void;
}

export interface CompactDefenseTile {
	label: string;
	value: string;
	selectedKey: string;
}

export const projectCompactDefenses = (
	character: CharacterDocument5e2014
): CompactDefenseTile[] => {
	const combat = character.systemData.combat;
	const speed = combat.speed ?? character.systemData.race?.speed;
	return [
		{
			label: 'AC',
			value: combat.armorClass !== undefined ? String(combat.armorClass) : '—',
			selectedKey: 'armorClass'
		},
		{
			label: 'Max HP',
			value: combat.hitPoints.max !== undefined ? String(combat.hitPoints.max) : '—',
			selectedKey: 'maxHp'
		},
		{
			label: 'Init',
			value: combat.initiative !== undefined ? formatSignedNumber(combat.initiative) : '+0',
			selectedKey: 'initiative'
		},
		{
			label: 'Speed',
			value: speed !== undefined ? `${speed} ft` : '—',
			selectedKey: 'speed'
		}
	];
};

export interface CompactAbilityBadge {
	key: AbilityKey;
	shortLabel: string;
	label: string;
	modText: string;
	saveText: string;
	saveStatus: ReturnType<typeof checkStatus>;
}

export const projectCompactAbilityBadges = (
	character: CharacterDocument5e2014
): CompactAbilityBadge[] =>
	abilityMetadata.map(({ key, shortLabel, label }) => {
		const ability = read2014Modifier(character.systemData, ['systemData', 'abilities', key]);
		const save = read2014Modifier(character.systemData, ['systemData', 'saves', key]);
		const status = checkStatus(character.systemData.saves[key]);
		return {
			key,
			shortLabel,
			label,
			modText: formatSignedNumber(ability.value),
			saveText: formatSignedNumber(save.value),
			saveStatus: status
		};
	});

export interface CompactSkillRow {
	name: (typeof skillMetadata)[number]['name'];
	abilityKey: AbilityKey;
	abilityShort: string;
	modText: string;
	status: ReturnType<typeof checkStatus>;
	proficientOrBetter: boolean;
}

const sortedSkillMetadata = [...skillMetadata].sort((a, b) => a.name.localeCompare(b.name));
const abilityShortByKey = new Map(abilityMetadata.map((entry) => [entry.key, entry.shortLabel]));

/**
 * Project all 18 D&D 5e skills in alphabetical order using the exact same
 * `read2014Modifier` calculation and proficiency status as the full sheet.
 */
export const projectCompactSkillsList = (character: CharacterDocument5e2014): CompactSkillRow[] =>
	sortedSkillMetadata.map(({ name, abilityKey }) => {
		const reading = read2014Modifier(character.systemData, ['systemData', 'skills', name]);
		const status = checkStatus(character.systemData.skills[name]);
		return {
			name,
			abilityKey,
			abilityShort: abilityShortByKey.get(abilityKey) ?? abilityKey.toUpperCase(),
			modText: formatSignedNumber(reading.value),
			status,
			proficientOrBetter: status.mark === 'P' || status.mark === 'E'
		};
	});

export interface CompactSpellcastingTile {
	key: 'ability' | 'spellSaveDC' | 'spellAttackBonus';
	label: string;
	value: string;
}

export const projectCompactSpellcastingSummary = (
	character: CharacterDocument5e2014
): CompactSpellcastingTile[] => {
	const sc = character.systemData.spellcasting;
	if (!sc) return [];
	const abilityKey =
		sc.ability ??
		character.systemData.classes.find((entry) => entry.spellcasting?.ability)?.spellcasting
			?.ability;
	return [
		{
			key: 'ability',
			label: 'Spell Ability',
			value: abilityKey ? (abilityShortByKey.get(abilityKey) ?? abilityKey.toUpperCase()) : '—'
		},
		{
			key: 'spellSaveDC',
			label: 'Save DC',
			value: sc.spellSaveDC !== undefined ? String(sc.spellSaveDC) : '—'
		},
		{
			key: 'spellAttackBonus',
			label: 'Spell Attack',
			value: sc.spellAttackBonus !== undefined ? formatSignedNumber(sc.spellAttackBonus) : '—'
		}
	];
};

export interface CompactResourcePill {
	id: string;
	label: string;
	value: string;
	targetFragmentId: string;
}

export const projectCompactResourcePills = (
	character: CharacterDocument5e2014,
	slotData: GridContentData
): CompactResourcePill[] => {
	const pills: CompactResourcePill[] = [];
	const { configuredKeys } = selectConfiguredSpellSlotKeys(character, slotData);
	const rawSlots = character.systemData.spellcasting?.slots;
	for (const { key, label } of spellSlotLevelMetadata) {
		if (!configuredKeys.includes(`slot${key}`)) continue;
		const slot = rawSlots?.[key];
		const max = slot?.max ?? 0;
		const used = slot?.used ?? 0;
		const remaining = Math.max(0, max - used);
		pills.push({
			id: `slot-${key}`,
			label: `${label} slots`,
			value: `${remaining}/${max}`,
			targetFragmentId: 'sheet-spells-heading'
		});
	}
	return pills;
};

export interface ConfiguredSpellSlotsSummary {
	configuredKeys: string[];
	hiddenKeys: string[];
	totalLevels: number;
}

/**
 * F17: Select spell slot levels that are explicitly configured, spent, explicitly recorded
 * as zero, or carry field notes. Unconfigured levels remain reachable via the full-list toggle.
 */
export const selectConfiguredSpellSlotKeys = (
	character: CharacterDocument5e2014,
	slotData: GridContentData
): ConfiguredSpellSlotsSummary => {
	const slots = character.systemData.spellcasting?.slots;
	const configuredKeys: string[] = [];
	const hiddenKeys: string[] = [];

	for (const { key } of spellSlotLevelMetadata) {
		const dataKey = `slot${key}`;
		const rawSlot = slots?.[key];
		const field = slotData[dataKey];
		const hasAnnotations =
			!!field?.annotations?.length ||
			(field &&
				isGridNestedFields(field.value) &&
				Object.values(field.value).some((nested) => (nested.annotations?.length ?? 0) > 0));
		const isConfigured = rawSlot !== undefined || hasAnnotations;

		if (isConfigured) configuredKeys.push(dataKey);
		else hiddenKeys.push(dataKey);
	}

	return {
		configuredKeys,
		hiddenKeys,
		totalLevels: spellSlotLevelMetadata.length
	};
};

/**
 * F18: Derive spell level quickfilter chips from the character's actual spellbook rather than
 * slot maxima, always keeping cantrips, learned spells without slots, and active selections.
 */
export const getSpellbookLevelFilterOptions = (
	spells: ReadonlyArray<SpellRef>,
	selectedLevels: ReadonlyArray<string> = []
): ReadonlyArray<{ key: string; label: string }> => {
	const present = new Set<string>(selectedLevels);
	for (const spell of spells) {
		present.add(String(spell.level));
	}
	return spellLevelOptions.filter((option) => present.has(option.key));
};

export interface CompactEmptySectionsSummary {
	hasSpellcastingContent: boolean;
	hasFeaturesOrTraits: boolean;
	hasLanguagesOrTools: boolean;
	emptySectionLabels: string[];
}

/**
 * Identify genuinely empty secondary sections for the compact-sheet proof so sparse NPCs and
 * non-casters can tuck empty placeholders reversibly without hiding authored values or notes.
 */
export const summarizeCompactEmptySections = (
	character: CharacterDocument5e2014,
	slotData: GridContentData
): CompactEmptySectionsSummary => {
	const { configuredKeys } = selectConfiguredSpellSlotKeys(character, slotData);
	const spells = character.systemData.spellcasting?.spells ?? [];
	const sc = character.systemData.spellcasting;
	const hasSpellcastingSummary =
		sc !== undefined &&
		(sc.ability !== undefined || sc.spellSaveDC !== undefined || sc.spellAttackBonus !== undefined);
	const hasSpellcastingContent =
		spells.length > 0 || configuredKeys.length > 0 || hasSpellcastingSummary;

	const hasFeaturesOrTraits =
		character.systemData.features.length > 0 ||
		(character.systemData.race?.traits?.length ?? 0) > 0;

	const hasLanguagesOrTools =
		(character.systemData.proficiencies?.languages?.length ?? 0) > 0 ||
		(character.systemData.proficiencies?.tools?.length ?? 0) > 0;

	const emptySectionLabels: string[] = [];
	if (!hasFeaturesOrTraits) emptySectionLabels.push('Features & Traits');
	if (!hasSpellcastingContent) emptySectionLabels.push('Spells & Slots');

	return {
		hasSpellcastingContent,
		hasFeaturesOrTraits,
		hasLanguagesOrTools,
		emptySectionLabels
	};
};
