import {
	is5e2024Character,
	isShadowdarkCharacter,
	type CharacterWithSystemData
} from '../schema/index.js';
import { SYSTEM_ID_5E2014 } from '../schema/versions.5e2014.js';
import { SYSTEM_ID_5E2024 } from '../schema/versions-5e2024';
import { SHADOWDARK_ID } from '../schema/system-shadowdark';

export interface CharacterSummary {
	id: string;
	name: string;
	systemId: string;
	systemLabel: string;
	classSummary: string;
	updatedAt: string;
	updatedAtRaw: string;
	createdAt: string;
	createdAtRaw: string;
	raw: CharacterWithSystemData;
}

export const formatCharacterName = (name?: string, fallbackId: string = ''): string => {
	const trimmed = name?.trim();
	return trimmed && trimmed.length > 0 ? trimmed : fallbackId;
};

export const formatSystemLabel = (systemId?: string): string => {
	if (systemId === 'shadowdark') return 'Shadowdark';
	if (systemId === SYSTEM_ID_5E2024) return 'D&D 5e (2024)';
	if (systemId === SYSTEM_ID_5E2014) {
		return 'D&D 5e (2014)';
	}
	return systemId && systemId.trim() ? systemId.trim() : 'Unknown System';
};

export const formatClassSummary = (character: CharacterWithSystemData): string => {
	if (isShadowdarkCharacter(character)) {
		const { className, level } = character.systemData.identity;
		return (
			[className, level === undefined ? undefined : 'Level ' + level].filter(Boolean).join(' · ') ||
			'—'
		);
	}
	if (is5e2024Character(character))
		return (
			character.systemData.classes
				?.map(
					(entry) => `${entry.name.trim()}${entry.level === undefined ? '' : ` ${entry.level}`}`
				)
				.join(', ') || '—'
		);
	return (
		character.systemData.classes.map((entry) => `${entry.name.trim()} ${entry.level}`).join(', ') ||
		'—'
	);
};

export const formatTimestamp = (isoString?: string): string => {
	if (!isoString) return '—';
	const date = new Date(isoString);
	if (Number.isNaN(date.getTime())) return isoString;

	return date.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		timeZone: 'UTC'
	});
};

export const toCharacterSummary = (character: CharacterWithSystemData): CharacterSummary => {
	const id = character.meta?.id ?? '';
	const name = formatCharacterName(character.systemData.identity?.name, id);
	const systemId = character.system?.id ?? '';
	const systemLabel = formatSystemLabel(systemId);
	const classSummary = formatClassSummary(character);
	const updatedAt = formatTimestamp(character.meta?.updatedAt);
	const createdAt = formatTimestamp(character.meta?.createdAt);

	return {
		id,
		name,
		systemId,
		systemLabel,
		classSummary,
		updatedAt,
		updatedAtRaw: character.meta?.updatedAt ?? '',
		createdAt,
		createdAtRaw: character.meta?.createdAt ?? '',
		raw: character
	};
};

export const homeSystemFilterOptions = [
	{ key: SYSTEM_ID_5E2014, label: formatSystemLabel(SYSTEM_ID_5E2014) },
	{ key: SYSTEM_ID_5E2024, label: formatSystemLabel(SYSTEM_ID_5E2024) },
	{ key: SHADOWDARK_ID, label: formatSystemLabel(SHADOWDARK_ID) }
] as const satisfies ReadonlyArray<{ key: string; label: string }>;

export interface CharacterSummaryFilter {
	systems?: ReadonlyArray<string>;
	query?: string;
}

const matchesNormalizedSummary = (
	summary: CharacterSummary,
	systems: ReadonlyArray<string>,
	normalizedQuery: string
): boolean => {
	if (systems.length > 0 && !systems.includes(summary.systemId)) return false;
	if (!normalizedQuery) return true;
	return (
		summary.name.toLowerCase().includes(normalizedQuery) ||
		summary.classSummary.toLowerCase().includes(normalizedQuery)
	);
};

export const filterCharacterSummaries = (
	summaries: ReadonlyArray<CharacterSummary>,
	filter: CharacterSummaryFilter = {}
): CharacterSummary[] => {
	const systems = filter.systems ?? [];
	const normalizedQuery = filter.query?.trim().toLowerCase() ?? '';
	if (systems.length === 0 && !normalizedQuery) return [...summaries];
	return summaries.filter((summary) => matchesNormalizedSummary(summary, systems, normalizedQuery));
};
