import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import SmallEditDialog from '$lib/ui/organisms/small-edit-dialog.svelte';
import FieldGroupView from '$lib/ui/molecules/field-group-view.svelte';
import { createSheetEditSession } from '../editing/sheet-edit-session';
import { projectSheet } from '../sheet-projections';
import {
	representativeCharacter5e2024 as mira,
	sparseCharacter5e2024 as pip
} from '../../../../fixtures/characters-5e2024';

const renderGroup = (character: typeof mira) => {
	const session = createSheetEditSession({
		read: () => character,
		write: () => {
			throw Error('Unexpected write');
		}
	});
	const sheet = projectSheet(session);
	const data = sheet.abilities.find((item) => item.key === 'int')!.data;
	return render(FieldGroupView, {
		props: { interactive: false, data: { ...sheet.proficiency, ...data } }
	}).body;
};

describe('Intelligence display', () => {
	it('gives the adjustment, proficiency and manual total separate notes and shows both sources', () => {
		const session = createSheetEditSession({
			read: () => mira,
			write: () => {
				throw Error('Unexpected write');
			}
		});
		const data = session.project(['skills.arcana.proficient', 'skills.arcana.bonus']);
		const model = session.buildGrid({ title: 'Arcana', data })!;
		const { body } = render(SmallEditDialog, { props: { request: { model }, onClosed: () => {} } });
		expect(body).toContain('Manual +6');
		expect(body).toContain('Calculated +6');
		expect(body).toContain('Use calculation');
		for (const label of ['Roll modifier', 'Additional modifier', 'Arcana: Proficiency']) {
			expect(body).toContain('for ' + label);
		}
	});
	it('keeps proficiency distinct from the source and marks every recorded manual check', () => {
		const original = structuredClone(mira);
		const body = renderGroup(mira);
		expect(body).toContain('aria-label="Arcana: Proficient"');
		expect(body).toContain('aria-label="Arcana: Manual override"');
		expect(body).toContain('aria-label="INT: Manual override"');
		expect(body).toContain('aria-label="Save: Manual override"');
		expect(body).toContain('History: Manual override');
		expect(body.match(/\+6 mod/g)).toHaveLength(3);
		// Only Investigation, Nature and Religion take +4, never the ability label.
		expect(body.match(/\+4 mod/g)).toHaveLength(3);
		expect(mira).toEqual(original);
	});
	it('shows warnings only at missing inputs and displays the active calculation', () => {
		const character = structuredClone(pip);
		const body = renderGroup(character);
		expect(body).toContain('Intelligence score missing');
		expect(body).toContain('Proficiency bonus missing');
		expect(body).not.toContain('Arcana: missing');
		expect(body.match(/\+0 mod/g)).toHaveLength(6);
		expect(body).not.toContain('— mod');
		expect(character.systemData.abilities).toBeUndefined();
		character.systemData.abilities = { int: { modifier: 3 } };
		character.systemData.proficiencyBonus = 0;
		character.systemData.skills = {
			arcana: { proficient: true, bonus: 8, modifierSource: 'calculated', additionalModifier: -1 }
		};
		const updated = renderGroup(character);
		expect(updated).toContain('Intelligence score missing');
		expect(updated).not.toContain('Proficiency bonus missing');
		expect(updated).toContain('INT: Manual override');
		expect(updated).toContain('+2 mod');
		expect(updated).not.toContain('+8');
		expect(updated).not.toContain('Arcana: Manual override');
		expect(pip.systemData.abilities).toBeUndefined();
	});
});
