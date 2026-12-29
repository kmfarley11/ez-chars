// Add non-default choices to disposable copies, then construct final-v0 inputs.
import { rehearsalBackup, rehearsalTime } from '../../fixtures/__tests__/rehearsal';
import { createShadowdarkCharacter } from '../system-shadowdark';
import { is5e2014Character, is5e2024Character, isShadowdarkCharacter } from '../storedCharacters';
export function proofBackup() {
	const backup = rehearsalBackup();
	const [wizard, , , mira, , , vale] = backup.characters;
	if (!is5e2014Character(wizard) || !is5e2024Character(mira) || !isShadowdarkCharacter(vale))
		throw new Error('Unexpected rehearsal order');
	wizard.systemData.abilities.int = { score: 16, mod: 0, modifierSource: 'calculated' };
	wizard.systemData.skills.Arcana = { bonus: 0, modifierSource: 'manual', proficient: true };
	wizard.systemData.runtimeActions[0].notes = 'Keep this edited Fire Bolt text.';
	wizard.systemData.runtimeActions[0].annotations = [
		{ id: 'reminder', origin: 'user', kind: 'note', text: 'Watch for cover.' }
	];
	wizard.systemData.runtimeActions.push({
		id: 'feature-action',
		name: 'Recover',
		source: { kind: 'feature', id: 'tamsin-feat-arcane-recovery' },
		notes: ''
	});
	mira.systemData.abilities = {
		...mira.systemData.abilities,
		int: { score: 16, modifier: 0, modifierSource: 'manual' }
	};
	mira.systemData.runtimeActions[0].detail = 'Keep this other Fire Bolt text.';
	vale.systemData.abilities = {
		...vale.systemData.abilities,
		Strength: { score: 15, modifier: 0, modifierSource: 'manual' }
	};
	backup.characters.push(
		createShadowdarkCharacter(
			{ identity: { name: 'Bridge scout' } },
			{ createId: () => 'proof-scout', nowIso: () => rehearsalTime }
		)
	);
	return {
		...backup,
		characters: backup.characters.map((c) => ({
			...c,
			meta: { ...c.meta, schemaVersion: c.system.id + '.schema.v0' }
		}))
	};
}
