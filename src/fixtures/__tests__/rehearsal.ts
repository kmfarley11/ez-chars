import { readFileSync } from 'node:fs';
import {
	create5e2014Character,
	createCharacterExportEnvelope,
	isShadowdarkCharacter,
	safeParseCharacterExportEnvelope
} from '../../schema';
import { wizard5e2014 } from '../characters-5e2014';
import { playerMira5e2024, sparseCharacter5e2024 } from '../characters-5e2024';
import { playerRosterShadowdark } from '../characters-shadowdark';

export const rehearsalTime = '2026-12-27T00:00:00.000Z';

function stressCopies() {
	const source = readFileSync('src/fixtures/rehearsal-stress-backup.json', 'utf8');
	const parsed = safeParseCharacterExportEnvelope(JSON.parse(source));
	if (!parsed.success) throw new Error('Invalid three-system stress backup');
	for (const character of parsed.data.characters) {
		// Duplicate prose with separate IDs should survive edits, export and restore.
		for (const watch of ['first', 'second']) {
			const id = character.meta.id + '-watch-' + watch;
			const text =
				'The ferry has gone missing. Follow the chalk marks from the flooded archive to the lower bridge. Check the lock, leave the lantern burning and wait for the signal before crossing.';
			if (isShadowdarkCharacter(character)) character.systemData.notes.push({ id, text });
			else character.systemData.notes.push({ id, body: text });
		}
		if (isShadowdarkCharacter(character)) {
			const supply = character.systemData.gear.entries.find((item) => item.id === 'supply-16');
			if (!supply) throw new Error('Expected Survey supply 17');
			supply.annotations = [
				...(supply.annotations ?? []),
				{
					id: 'survey-supply-clue',
					kind: 'note',
					origin: 'user',
					text: 'The ferryman marked the underside with blue chalk.'
				}
			];
		}
	}
	return parsed.data.characters;
}

function shadowdark(id: string) {
	const hero = playerRosterShadowdark.find((c) => c.meta.id === id);
	if (!hero) throw new Error('Missing rehearsal character ' + id);
	return hero;
}

export function rehearsalBackup() {
	const sidekick = create5e2014Character(
		{
			name: 'Minimal 2014 sidekick',
			hp: 6,
			systemData: {
				runtimeActions: [
					{
						id: 'sidekick-guard',
						name: 'Guard',
						timing: 'action',
						notes: 'Watch the lower bridge and warn the party if anyone approaches.'
					}
				]
			}
		},
		{ createId: () => 'rehearsal-sidekick', nowIso: () => rehearsalTime }
	);
	const [adventurer, archivist, surveyor] = stressCopies();
	return {
		...createCharacterExportEnvelope([
			wizard5e2014,
			sidekick,
			adventurer,
			playerMira5e2024,
			sparseCharacter5e2024,
			archivist,
			shadowdark('char-shadowdark-crawler'),
			shadowdark('char-shadowdark-hireling'),
			surveyor
		]),
		exportedAt: rehearsalTime
	};
}
