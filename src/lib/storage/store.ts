import { get, readonly, writable, type Writable } from 'svelte/store';

import { seedChars } from '$fixtures/characters.js';
import {
	loadStoredCharacters,
	saveStoredCharacters,
	type StoredCharactersLoadIssue
} from './characterStorage.js';
import {
	type CharacterWithSystemData,
	applyCharacterImport,
	type CharacterExportEnvelope,
	type CharacterImportMode,
	type CharacterImportApplyResult
} from '../../schema/index.js';

import {
	createCharacterForSystem,
	type SupportedSystemId
} from '$lib/characters/character-dispatch';

const initialCharactersLoad = loadStoredCharacters(structuredClone(seedChars));

const storageIssue: Writable<StoredCharactersLoadIssue | null> = writable(
	initialCharactersLoad.issue
);
export const charsStorageIssue = readonly(storageIssue);

const committed = writable(initialCharactersLoad.characters);
export const charsArray = readonly(committed);

// Nothing subscribes to save. Inspection, including a v0 read, never changes storage.
function commit(next: CharacterWithSystemData[]): boolean {
	if (!saveStoredCharacters(next)) return false;
	committed.set(next);
	return true;
}

export function createNewCharacter(systemId: SupportedSystemId): CharacterWithSystemData | null {
	if (get(storageIssue)) return null;
	const character = createCharacterForSystem(systemId);
	return commit([...get(committed), character]) ? character : null;
}

export function deleteCharacterById(id: string): boolean {
	if (get(storageIssue)) return false;
	const entries = get(committed);
	const next = entries.filter((c) => c.meta.id !== id);
	return next.length !== entries.length && commit(next);
}

export function saveCharacter(character: CharacterWithSystemData): boolean {
	const entries = get(committed);
	const index = entries.findIndex(
		(c) => c.meta.id === character.meta.id && c.system.id === character.system.id
	);
	if (index < 0) return false;
	const next = entries.slice();
	next[index] = character;
	// Recovery explicitly allows editing temporary examples, never the original.
	if (get(storageIssue)) {
		committed.set(next);
		return true;
	}
	return commit(next);
}

export const resetExampleCharacters = (): boolean => {
	if (get(storageIssue)) return false;
	const examples = structuredClone(seedChars);
	const byId = new Map(examples.map((example) => [example.meta.id, example]));
	const next = get(charsArray).map((character) => {
		const example = byId.get(character.meta.id);
		if (!example) return character;
		byId.delete(character.meta.id);
		return example;
	});
	return commit([...next, ...byId.values()]);
};

export const resetRejectedStoredCharacters = (): boolean => {
	if (!get(storageIssue)) return false;
	if (!commit(structuredClone(seedChars))) return false;
	storageIssue.set(null);
	return true;
};

export const importCharacters = (
	envelope: CharacterExportEnvelope,
	mode: CharacterImportMode
): CharacterImportApplyResult | null => {
	if (get(storageIssue)) return null;
	const result = applyCharacterImport(get(charsArray), envelope, mode);
	return commit(result.characters) ? result : null;
};
