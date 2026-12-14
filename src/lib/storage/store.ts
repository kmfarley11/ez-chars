import { get, readonly, writable, type Writable } from 'svelte/store';
import { browser } from '$app/env';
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

export let charsArray: Writable<CharacterWithSystemData[]> = writable<CharacterWithSystemData[]>(
	initialCharactersLoad.characters
);

export const createNewCharacter = (systemId: SupportedSystemId): CharacterWithSystemData => {
	const nextCharacter = createCharacterForSystem(systemId);
	charsArray.update((entries) => [...entries, nextCharacter]);
	return nextCharacter;
};

export const deleteCharacterById = (characterId: string): void => {
	charsArray.update((entries) => entries.filter((entry) => entry.meta.id !== characterId));
};

// A confirmed reset writes first so a storage failure leaves the visible list intact.
let alreadySaved: CharacterWithSystemData[] | undefined;
if (browser) {
	charsArray.subscribe((value) => {
		// Recovery is a session-long write barrier, not a skipped initial subscription.
		if (value === alreadySaved || get(storageIssue)) return;
		saveStoredCharacters(value);
	});
}

function saveReset(next: CharacterWithSystemData[]): boolean {
	if (!saveStoredCharacters(next)) return false;
	alreadySaved = next;
	try {
		charsArray.set(next);
	} finally {
		alreadySaved = undefined;
	}
	return true;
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
	return saveReset([...next, ...byId.values()]);
};

export const resetRejectedStoredCharacters = (): boolean => {
	if (!get(storageIssue)) return false;
	if (!saveReset(structuredClone(seedChars))) return false;
	storageIssue.set(null);
	return true;
};

export const importCharacters = (
	envelope: CharacterExportEnvelope,
	mode: CharacterImportMode
): CharacterImportApplyResult | null => {
	if (get(storageIssue)) return null;
	const result = applyCharacterImport(get(charsArray), envelope, mode);
	charsArray.set(result.characters);
	return result;
};
