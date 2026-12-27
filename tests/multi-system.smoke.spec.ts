// Real-route evidence complements the isolated production-backed catalog examples.
import { createShadowdarkCharacter } from '../src/schema/system-shadowdark';
import { create5e2024Character } from '../src/schema/system-5e2024';
import { expect } from '@playwright/test';
import { test, saturatedTest } from './fixtures/sheet-test';
import { e2eCharacter } from './fixtures/characters';
import {
	representativeCharacter5e2024,
	sparseCharacter5e2024,
	saturatedCharacter5e2024
} from '../src/fixtures/characters-5e2024';
import { installBrowserErrorGuard, expectNoBrowserErrors } from './browserTestGuards';

test.beforeEach(async ({ page, saturated }) => {
	installBrowserErrorGuard(page);
	await page.addInitScript(
		(characters) => {
			if (localStorage.getItem('ez-chars.characters.v1') === null)
				localStorage.setItem('ez-chars.characters.v1', JSON.stringify({ version: 1, characters }));
		},
		saturated
			? [saturatedCharacter5e2024]
			: [e2eCharacter, representativeCharacter5e2024, sparseCharacter5e2024]
	);
});
test.afterEach(({ page }) => expectNoBrowserErrors(page));

for (const { route, character, sheetName, characterName } of [
	{
		route: '5e',
		character: e2eCharacter,
		sheetName: '2014 character sheet',
		characterName: 'E2E Test Adventurer'
	},
	{
		route: '5e2024',
		character: representativeCharacter5e2024,
		sheetName: '2024 character sheet',
		characterName: 'Mira — 2024 Representative'
	}
]) {
	test(`direct sheet load and refresh preserves ${route} character selection`, async ({ page }) => {
		const path = `/ez-chars/charsheets/${route}?id=${character.meta.id}`;
		await page.goto(path);
		const sheet = page.getByRole('main', { name: sheetName, exact: true });
		await expect(sheet).toBeVisible();
		const heading = sheet.getByRole('heading', { level: 1, name: characterName, exact: true });
		await expect(heading).toBeVisible();
		await expect(
			sheet.getByText(route === '5e' ? 'D&D 5e (2014)' : 'D&D 5e (2024)', { exact: true })
		).toBeVisible();
		await page.reload();
		await expect(page).toHaveURL(new RegExp(`${path.replace('?', '\\?')}$`));
		await expect(sheet).toBeVisible();
		await expect(heading).toBeVisible();
	});
}

test('mixed backup restores the active total, inactive override, adjustment and notes on both sheets', async ({
	page
}) => {
	const old = structuredClone(e2eCharacter);
	const modern = create5e2024Character({ name: 'Saved 2024' });
	const other = createShadowdarkCharacter();
	const note = {
		id: 'save-note',
		kind: 'note',
		origin: 'user',
		text: 'Shield adjustment'
	} as const;
	Object.assign(old.systemData, {
		abilities: {
			...old.systemData.abilities,
			int: { score: 18, mod: 0, modifierSource: 'calculated' }
		},
		skills: { Arcana: { bonus: 0, modifierSource: 'manual' } },
		saves: { int: { additionalModifier: -2 } },
		annotations: { saves: { int: { additionalModifier: { _annotations: { [note.id]: note } } } } }
	});
	modern.systemData.abilities = { int: { score: 18, modifier: 0, modifierSource: 'calculated' } };
	modern.systemData.skills = { arcana: { bonus: 0, modifierSource: 'manual' } };
	modern.systemData.saves = { int: { additionalModifier: -2 } };
	modern.systemData.fieldNotes = { '/systemData/saves/int/additionalModifier': [note] };
	const backup = {
		kind: 'ez-chars.character-export',
		version: 1,
		exportedAt: '2026-12-20T00:00:00.000Z',
		characters: [old, modern, other]
	};
	await page.goto('/ez-chars/');
	const choose = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	await (
		await choose
	).setFiles({
		name: 'mixed.json',
		mimeType: 'application/json',
		buffer: Buffer.from(JSON.stringify(backup))
	});
	const dialog = page.getByRole('dialog').filter({ visible: true });
	await dialog.getByRole('button', { name: 'Replace All' }).click();
	await expect(dialog).toContainText('Replaced local characters with 3 imported');
	for (const [route, id, save] of [
		['5e', old.meta.id, 'INT Save'],
		['5e2024', modern.meta.id, 'Intelligence Save']
	]) {
		await page.goto(`/ez-chars/charsheets/${route}?id=${id}`);
		if (route === '5e') await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		const row = (name: string) => page.getByRole('group', { name, exact: true });
		await expect(row('Intelligence')).toContainText('+4');
		await expect(row('Arcana')).toContainText('+0 mod');
		await expect(row(save)).toContainText('+2 mod');
		await row(save)
			.getByRole('button', { name: /View .*Save details/ })
			.click();
		await dialog
			.getByRole('region', { name: 'Additional modifier', exact: true })
			.getByRole('button', { name: '1 note', exact: true })
			.click();
		await expect(dialog).toContainText('Shield adjustment');
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await row('Intelligence').getByRole('button', { name: 'View Modifier details' }).click();
		await dialog.getByRole('button', { name: 'Restore manual +0' }).click();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(row(save)).toContainText('-2 mod');
	}
});

for (const [route, id] of [
	['5e', e2eCharacter.meta.id],
	['5e2024', sparseCharacter5e2024.meta.id]
]) {
	test(`modifier choices survive score edits, clearing and reload on ${route}`, async ({
		page
	}) => {
		const dialog = page.getByRole('dialog').filter({ visible: true });
		const button = (name: string) => page.getByRole('button', { name, exact: true });
		const number = async (label: string, value: string) => {
			await button('Edit ' + label).click();
			await dialog.getByRole('spinbutton', { name: label, exact: true }).fill(value);
			await button('Save ' + label).click();
		};
		await page.goto(`/ez-chars/charsheets/${route}?id=${id}`);
		if (route === '5e') await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		const strength = page.getByRole('group', { name: 'Strength', exact: true });
		const score = strength.getByRole('button', { name: 'View Score details', exact: true });
		const skill = button('View Athletics details');
		const warning = strength.getByRole('img', { name: /Strength score missing/ });
		await score.click();
		await number('Ability modifier', '3');
		await number('Score', '20');
		await expect(dialog).toContainText('Manual +3');
		await expect(dialog).toContainText('Calculated +5');
		await button('Close').click();
		await expect(score).toBeFocused();
		await skill.click();
		await expect(dialog).toContainText('Calculated +3');
		await number('Roll modifier', '8');
		await button('Close').click();
		await score.click();
		await button('Use calculation').click();
		await button('Close').click();
		await page.reload();
		if (route === '5e') await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await skill.click();
		await expect(dialog).toContainText('Manual +8');
		await expect(dialog).toContainText('Calculated +5');
		await button('Use calculation').click();
		await button('Close').click();
		await score.click();
		await expect(button('Restore manual +3')).toBeVisible();
		await number('Score', '');
		await expect(dialog).toContainText('Provisional +0');
		await button('Close').click();
		await page.reload();
		if (route === '5e') await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await expect(warning).toBeVisible();
		await expect(page.getByRole('group', { name: 'Athletics', exact: true })).toContainText(
			'+0 mod'
		);
		await skill.click();
		await expect(dialog).toContainText('Provisional +0');
		await expect(button('Restore manual +8')).toBeVisible();
		await expect(dialog.getByRole('definition').first()).toHaveText(
			/\+0\s*\(not recorded, using 10\)/
		);
		await button('Close').click();
		await score.click();
		await button('Restore manual +3').click();
		await button('Close').click();
		await expect(warning).toBeVisible();
		await expect(page.getByRole('group', { name: 'Athletics', exact: true })).toContainText(
			'+3 mod'
		);
	});

	test(`field editing scopes Stealth and preserves independent saves on ${route}`, async ({
		page,
		isMobile
	}) => {
		const url = `/ez-chars/charsheets/${route}?id=${id}`;
		const dialog = page.getByRole('dialog').filter({ visible: true });
		await page.goto(url);
		if (route === '5e') await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		const entry = page.getByRole('button', { name: 'View Stealth details', exact: true });
		await entry.scrollIntoViewIfNeeded();
		await entry.focus();
		const sheetY = await page.evaluate(() => window.scrollY);
		await entry.press('Enter');
		await expect(dialog.getByRole('heading', { name: 'Stealth: Proficiency' })).toBeFocused();
		await expect(dialog.getByRole('heading', { name: 'Score', exact: true })).toHaveCount(0);
		const proficiency = dialog.getByRole('region', { name: 'Stealth: Proficiency', exact: true });
		await proficiency.getByText(/^(Yes|No|Not recorded|Proficient|None|Expertise)$/).click();
		await expect(proficiency.getByRole('combobox')).toBeFocused();
		await proficiency.getByRole('button', { name: 'Cancel Stealth: Proficiency edit' }).click();
		await dialog.getByRole('button', { name: 'Edit Roll modifier', exact: true }).click();
		await dialog.getByRole('spinbutton').fill('8');
		await dialog.getByRole('button', { name: 'Save Roll modifier', exact: true }).click();
		const bonus = dialog.getByRole('region', {
			name: 'Roll modifier',
			exact: true
		});
		await expect(bonus.getByRole('term')).toHaveText(['DEX', 'Proficiency', 'Other mod']);
		const terms = await bonus.getByRole('definition').allInnerTexts();
		await bonus.getByText('Manual +8', { exact: true }).click();
		await expect(dialog.getByRole('spinbutton')).toHaveValue('8');
		await dialog.getByRole('spinbutton').fill('9');
		await dialog.getByRole('button', { name: 'Cancel Roll modifier edit' }).click();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(entry).toBeFocused();
		expect(Math.abs((await page.evaluate(() => window.scrollY)) - sheetY)).toBeLessThanOrEqual(2);
		await page.reload();
		if (route === '5e') await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await expect(page.getByRole('note', { name: 'Field editing proof' })).toHaveCount(0);
		if (!isMobile) {
			const summary = page
				.getByRole('group', { name: 'Stealth', exact: true })
				.getByText('+8 mod', { exact: true });
			await summary.hover();
			const tooltip = page.getByRole('tooltip');
			await expect(tooltip).toContainText('Manual +8');
			for (const [index, label] of ['DEX', 'Proficiency', 'Other mod'].entries())
				await expect(tooltip).toContainText(label + ' ' + terms[index].replace(/\s+/g, ' '));
			await expect(dialog).toHaveCount(0);
			await page.keyboard.press('Escape');
		}
		await entry.click();
		await expect(bonus.getByText('Manual +8', { exact: true })).toBeVisible();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await page
			.getByRole('button', {
				name: route === '5e' ? 'View Score details' : 'View DEX details',
				exact: true
			})
			.first()
			.click();
		await expect(dialog.getByRole('region', { name: 'Score', exact: true })).toBeVisible();
		await expect(
			dialog.getByRole('region', { name: 'Ability modifier', exact: true })
		).toBeVisible();
		await expect(dialog.getByRole('region', { name: /Proficiency/ })).toHaveCount(0);
	});
}

test('field editing keeps spell slot drafts and their commands on the value row', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	const slot = page.getByRole('region', { name: 'Level 1 spell slots', exact: true });
	await slot.getByRole('button', { name: 'View Level 1 details', exact: true }).click();
	const dialog = page.getByRole('dialog').filter({ visible: true });
	for (const [label, value] of [
		['Used', '1'],
		['Max', '4']
	]) {
		const field = dialog.getByRole('region', { name: label, exact: true });
		const before = (await field.boundingBox())!;
		await field.getByText(value, { exact: true }).click();
		const input = field.getByRole('spinbutton', { name: label, exact: true });
		await expect(input).toBeFocused();
		const box = (await input.boundingBox())!;
		for (const name of [`Save ${label}`, `Cancel ${label} edit`]) {
			const action = (await field.getByRole('button', { name, exact: true }).boundingBox())!;
			expect(action.x).toBeGreaterThanOrEqual(box.x + box.width);
			expect(Math.abs(action.y + action.height / 2 - box.y - box.height / 2)).toBeLessThanOrEqual(
				1
			);
		}
		expect(Math.abs((await field.boundingBox())!.height - before.height)).toBeLessThanOrEqual(1);
		await field.getByRole('button', { name: `Cancel ${label} edit` }).click();
	}
});

test('field editing aligns a tall profile field at the start and keeps text selectable', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 640 });
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	const entry = page.getByRole('button', { name: 'View Appearance details', exact: true });
	const dialog = page.getByRole('dialog').filter({ visible: true });
	await entry.click();
	await dialog.getByRole('button', { name: 'Edit Appearance', exact: true }).click();
	const longText = Array.from({ length: 60 }, (_, i) => 'Travel journal line ' + i).join('\n');
	await dialog.getByRole('textbox', { name: 'Appearance' }).fill(longText);
	await dialog.getByRole('button', { name: 'Save Appearance' }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await entry.click();
	const heading = dialog.getByRole('heading', { name: 'Appearance', level: 3 });
	await expect(heading).toBeFocused();
	const field = dialog.getByRole('region', { name: 'Appearance', exact: true });
	const placement = await field.evaluate((el) => {
		let parent = el.parentElement;
		while (parent && !['auto', 'scroll'].includes(getComputedStyle(parent).overflowY))
			parent = parent.parentElement;
		if (!parent) throw Error('Expected a scrollable dialog body');
		return {
			height: el.clientHeight,
			available: parent.clientHeight,
			offset: el.getBoundingClientRect().top - parent.getBoundingClientRect().top
		};
	});
	expect(placement.height).toBeGreaterThan(placement.available);
	expect(Math.abs(placement.offset)).toBeLessThan(3);
	await expect(field.getByRole('button', { name: 'Edit Appearance', exact: true })).toBeInViewport({
		ratio: 1
	});
	const reading = field.getByText(/^Travel journal line 0/);
	const firstLine = await reading.evaluate((el) => {
		const range = document.createRange();
		range.selectNodeContents(el);
		const rect = range.getClientRects()[0];
		return { x: rect.left + 1, y: rect.top + rect.height / 2 };
	});
	await page.mouse.move(firstLine.x, firstLine.y);
	await page.mouse.down();
	await page.mouse.move(firstLine.x + 65, firstLine.y, { steps: 10 });
	await page.mouse.up();
	expect(await page.evaluate(() => getSelection()?.toString().trim().length)).toBeGreaterThan(2);
	await expect(dialog.getByRole('textbox')).toHaveCount(0);
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(entry).toBeFocused();
});

test('field editing keeps live state and source-backed records independently usable', async ({
	page
}) => {
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	const dialog = page.getByRole('dialog').filter({ visible: true });
	await page.getByRole('button', { name: 'Edit Current HP', exact: true }).click();
	await page.getByRole('spinbutton', { name: 'Current HP', exact: true }).fill('19');
	await page.getByRole('button', { name: 'Confirm Current HP', exact: true }).click();
	const inspiration = page.getByRole('checkbox', { name: 'Heroic Inspiration', exact: true });
	const notes = page.getByRole('button', { name: /notes for Heroic Inspiration/i });
	await notes.scrollIntoViewIfNeeded();
	const notesBox = (await notes.boundingBox())!;
	await page.mouse.click(notesBox.x - 3, notesBox.y + notesBox.height / 2);
	await expect(inspiration).not.toBeChecked();
	await notes.click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(inspiration).not.toBeChecked();
	await page.getByRole('button', { name: 'Edit Conditions', exact: true }).click();
	await page.getByRole('textbox', { name: 'Conditions', exact: true }).fill('Slowed');
	await page.getByRole('button', { name: 'Confirm Conditions', exact: true }).click();
	await page
		.getByRole('region', { name: 'Conditions text', exact: true })
		.getByText('Slowed')
		.click();
	await expect(page.getByRole('textbox', { name: 'Conditions', exact: true })).toHaveValue(
		'Slowed'
	);
	await page.getByRole('button', { name: 'Cancel editing Conditions' }).click();
	await page.getByRole('button', { name: 'View Species details', exact: true }).click();
	await dialog.getByRole('button', { name: '1 note', exact: true }).click();
	await expect(dialog.getByText(/Character species/).first()).toBeVisible();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await page
		.getByRole('button', { name: /^Open Quarterstaff strike(?:,|$)/ })
		.filter({ visible: true })
		.click();
	const source = dialog.getByRole('button', { name: 'View source', exact: true });
	await source.click();
	await expect(dialog.getByRole('heading', { name: 'Quarterstaff', exact: true })).toBeVisible();
	await dialog.getByRole('button', { name: 'Back', exact: true }).click();
	await expect(source).toBeFocused();
});

test('field editing opens a note row independently of its field and source', async ({ page }) => {
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	await page.getByRole('button', { name: 'View Species details' }).click();
	const dialog = page.getByRole('dialog').filter({ visible: true });
	const disclosure = dialog.getByRole('button', { name: '1 note', exact: true });
	const note = dialog.getByRole('group', { name: 'Note 1 for Species', exact: true });
	await expect(disclosure).toHaveAttribute('aria-expanded', 'false');
	await disclosure.press('Enter');
	await expect(disclosure).toHaveAttribute('aria-expanded', 'true');
	await expect(note).toBeVisible();
	await disclosure.press('Space');
	await expect(note).toBeHidden();
	await expect(disclosure).toBeFocused();
	await disclosure.click();
	const pencil = note.getByRole('button', { name: 'Edit note Character species' });
	await note.getByText('Character species:', { exact: true }).click();
	await expect(dialog.getByRole('button', { name: 'Save note', exact: true })).toBeVisible();
	await dialog.getByRole('button', { name: 'Cancel note edit' }).click();
	await expect(pencil).toBeFocused();
	await pencil.press('Enter');
	await dialog.getByRole('textbox', { name: 'Text (optional)' }).fill('Check before the session');
	await dialog.getByRole('button', { name: 'Save note', exact: true }).click();
	await expect(pencil).toBeFocused();
	await expect(note).toContainText('Check before the session');
	await note.getByRole('button', { name: /^Open .* in app$/ }).click();
	await expect(dialog.getByRole('button', { name: 'Back', exact: true })).toBeVisible();
	await expect(dialog.getByRole('button', { name: 'Save note', exact: true })).toHaveCount(0);
	await dialog.getByRole('button', { name: 'Back', exact: true }).click();
	await expect(note.getByRole('button', { name: /^Open .* in app$/ })).toBeFocused();
	await expect(dialog.getByRole('button', { name: 'Edit Species', exact: true })).toBeVisible();
});

test('field editing clears optional text on Save and preserves its notes', async ({ page }) => {
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	const dialog = page.getByRole('dialog').filter({ visible: true });
	const species = page.getByRole('button', { name: 'View Species details', exact: true });
	const edit = dialog.getByRole('button', { name: 'Edit Species', exact: true });
	await species.click();
	await edit.click();
	const input = dialog.getByRole('textbox', { name: 'Species', exact: true });
	await input.fill('');
	await expect(dialog.getByRole('button', { name: 'Clear Species' })).toHaveCount(0);
	await dialog.getByRole('button', { name: 'Cancel Species edit' }).click();
	await expect(dialog.getByText('Human', { exact: true })).toBeVisible();
	await edit.click();
	await input.fill('');
	await dialog.getByRole('button', { name: 'Save Species', exact: true }).click();
	await page.reload();
	await species.click();
	await expect(dialog.getByText('—', { exact: true })).toBeVisible();
	await dialog.getByRole('button', { name: '1 note', exact: true }).click();
	await expect(dialog.getByText('Character species:', { exact: true })).toBeVisible();
});

test('field editing distinguishes absent numbers and flags from zero and false', async ({
	page
}) => {
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	await page
		.getByRole('button', { name: /^Open Quarterstaff(?:,|$)/ })
		.filter({ visible: true })
		.click();
	const dialog = page.getByRole('dialog').filter({ visible: true });
	const quantity = dialog.getByRole('region', { name: 'Quantity', exact: true });
	const flag = dialog.getByRole('region', { name: 'Equipped', exact: true });
	// An incomplete numeric token can also report an empty DOM value.
	await quantity.getByRole('button', { name: 'Edit Quantity' }).click();
	const numeric = quantity.getByRole('spinbutton');
	await numeric.fill('');
	await numeric.press('-');
	await quantity.getByRole('button', { name: 'Save Quantity' }).click();
	await expect(quantity.getByRole('alert')).toContainText('Enter a finite number');
	await quantity.getByRole('button', { name: 'Cancel Quantity edit' }).click();
	await expect(quantity.getByText('1', { exact: true })).toBeVisible();
	for (const value of ['0', '']) {
		await quantity.getByRole('button', { name: 'Edit Quantity' }).click();
		await quantity.getByRole('spinbutton').fill(value);
		await quantity.getByRole('button', { name: 'Save Quantity' }).click();
		await expect(quantity.getByText(value || '—', { exact: true })).toBeVisible();
	}
	for (const label of ['No', 'Not set']) {
		await flag.getByRole('button', { name: 'Edit Equipped' }).click();
		await flag.getByRole('combobox').selectOption({ label });
		await flag.getByRole('button', { name: 'Save Equipped' }).click();
		await expect(flag.getByText(label === 'No' ? label : '—', { exact: true })).toBeVisible();
	}
	await dialog.getByRole('button', { name: 'Edit Category', exact: true }).click();
	await expect(dialog.getByRole('option', { name: 'Not set' })).toHaveCount(0);
});

test('2024 compact classes retain notes and combined feats retain their own records', async ({
	page
}) => {
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	const dialog = page.getByRole('dialog').filter({ visible: true });
	const classes = page.getByRole('region', { name: 'Classes', exact: true });
	await classes
		.getByRole('button', { name: /^Open Wizard(?:,|$)/ })
		.filter({ visible: true })
		.click();
	await dialog.getByRole('button', { name: 'Add note for Level', exact: true }).click();
	await dialog
		.getByRole('textbox', { name: 'Text (optional)', exact: true })
		.fill('Review next level');
	await dialog.getByRole('button', { name: 'Save note', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(
		classes.getByText('1 note', { exact: true }).filter({ visible: true })
	).toBeVisible();
	const features = page.getByRole('region', { name: 'Features & Feats', exact: true });
	await features.getByRole('button', { name: 'Add Features & Feats', exact: true }).click();
	await dialog
		.getByRole('combobox', { name: 'Record type', exact: true })
		.selectOption({ label: 'Feat' });
	await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Remembered feat');
	await dialog.getByRole('button', { name: 'Save', exact: true }).click();
	await features
		.getByRole('button', { name: /^Pin Remembered feat/ })
		.filter({ visible: true })
		.click();
	await page.reload();
	await expect(
		features.getByRole('button', { name: /^Unpin Remembered feat/ }).filter({ visible: true })
	).toBeVisible();
	await classes
		.getByRole('button', { name: /^Open Wizard(?:,|$)/ })
		.filter({ visible: true })
		.click();
	await dialog.getByRole('button', { name: '1 note', exact: true }).click();
	await expect(dialog.getByText('Review next level', { exact: true })).toBeVisible();
});

test('2024 optional regions support focused authorship, spell sources and reload', async ({
	page
}) => {
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-sparse');
	const dialog = page.getByRole('dialog').filter({ visible: true });
	await page.getByRole('button', { name: 'Add Classes', exact: true }).click();
	await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Wizard');
	await dialog.getByRole('spinbutton', { name: 'Level', exact: true }).fill('3');
	await dialog.getByRole('textbox', { name: 'Subclass', exact: true }).fill('Evoker');
	await dialog.getByRole('button', { name: 'Save', exact: true }).click();
	await page.getByRole('button', { name: 'View INT details', exact: true }).click();
	await dialog.getByRole('button', { name: 'Edit Score', exact: true }).click();
	await dialog.getByRole('spinbutton', { name: 'Score', exact: true }).fill('16');
	await dialog.getByRole('button', { name: 'Save Score', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await page.getByRole('button', { name: 'View Arcana details', exact: true }).click();
	await dialog.getByRole('button', { name: 'Edit Arcana: Proficiency', exact: true }).click();
	await dialog
		.getByRole('combobox', { name: 'Arcana: Proficiency', exact: true })
		.selectOption('Expertise');
	await dialog.getByRole('button', { name: 'Save Arcana: Proficiency', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(page.getByRole('img', { name: 'Arcana: Expertise', exact: true })).toBeVisible();
	const legend = page.getByRole('button', { name: 'Legend', exact: true });
	await expect(legend).toHaveAttribute('aria-expanded', 'false');
	await legend.click();
	await expect(page.getByText('Expertise ×2 (skills only)', { exact: false })).toBeVisible();
	await legend.click();
	const slot = page.getByRole('region', { name: 'Level 1 spell slots', exact: true });
	await slot.getByRole('button', { name: 'View Level 1 details', exact: true }).click();
	await dialog.getByRole('button', { name: 'Edit Max', exact: true }).click();
	await dialog.getByRole('spinbutton', { name: 'Max', exact: true }).fill('2');
	await dialog.getByRole('button', { name: 'Save Max', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await page.getByRole('button', { name: 'Add Spells', exact: true }).click();
	await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Test ward');
	await dialog.getByRole('spinbutton', { name: 'Level', exact: true }).fill('1');
	await dialog.getByRole('checkbox', { name: 'Prepared', exact: true }).check();
	await dialog.getByRole('button', { name: 'Save', exact: true }).click();
	await page.getByRole('button', { name: 'Add Runtime Actions', exact: true }).click();
	await dialog.getByRole('button', { name: /^Open Test ward(?:,|$)/ }).click();
	await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Ward response');
	await dialog.getByRole('button', { name: 'Confirm Action', exact: true }).click();
	await page.reload();
	await page
		.getByRole('button', { name: /^Open Ward response(?:,|$)/ })
		.filter({ visible: true })
		.click();
	await dialog.getByRole('button', { name: 'View source', exact: true }).click();
	await dialog.getByRole('button', { name: 'Edit Level', exact: true }).click();
	await expect(dialog.getByRole('spinbutton', { name: 'Level', exact: true })).toHaveValue('1');
	await dialog.getByRole('button', { name: 'Cancel Level edit', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(page.getByText('Evoker', { exact: true }).filter({ visible: true })).toBeVisible();
	await slot.getByRole('button', { name: 'View Max details', exact: true }).click();
	await dialog.getByRole('button', { name: 'Edit Max', exact: true }).click();
	await expect(dialog.getByRole('spinbutton', { name: 'Max', exact: true })).toHaveValue('2');
});

saturatedTest(
	'2024 saturated spells compose level, Prepared and text filters within phone bounds',
	async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-saturated');
		const spells = page.getByRole('region', { name: 'Spells', exact: true });
		await spells
			.getByRole('button', { name: 'Level 2', exact: true })
			.filter({ visible: true })
			.click();
		await spells
			.getByRole('button', { name: 'Prepared only', exact: true })
			.filter({ visible: true })
			.click();
		await spells
			.getByRole('searchbox', { name: 'Search Spells', exact: true })
			.filter({ visible: true })
			.fill('Practice spell 13');
		await expect(
			spells
				.getByRole('button', { name: /^Open Practice spell 13(?:,|$)/ })
				.filter({ visible: true })
		).toBeVisible();
		await expect(
			spells
				.getByRole('button', { name: /^Open Practice spell 28(?:,|$)/ })
				.filter({ visible: true })
		).toHaveCount(0);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
		).toBe(true);
	}
);

for (const example of [
	{
		route: '5e?id=e2e-character',
		action: 'Longsword attack',
		source: 'Longsword',
		detail: 'Detail'
	},
	{
		route: '5e2024?id=char-5e-2024-representative',
		action: 'Quarterstaff strike',
		source: 'Quarterstaff',
		detail: 'Description'
	}
]) {
	test(`source Detail navigation protects edits on ${example.route}`, async ({ page }) => {
		await page.goto(`/ez-chars/charsheets/${example.route}`);
		const dialog = page.getByRole('dialog').filter({ visible: true });
		const entry = page
			.getByRole('button', { name: new RegExp(`^Open ${example.action}(?:,|$)`) })
			.filter({ visible: true });
		await entry.click();
		const source = dialog.getByRole('region', { name: 'Source', exact: true });
		await expect(source).toContainText(example.source);
		await expect(
			source.getByRole('button', { name: 'Refresh from source', exact: true })
		).toBeVisible();
		await dialog.getByRole('button', { name: 'Edit Name', exact: true }).click();
		await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Unsaved action');
		await source.getByRole('button', { name: 'View source', exact: true }).click();
		await dialog.getByRole('button', { name: 'Keep editing', exact: true }).click();
		await expect(dialog.getByRole('textbox', { name: 'Name', exact: true })).toHaveValue(
			'Unsaved action'
		);
		await source.getByRole('button', { name: 'View source', exact: true }).click();
		await dialog.getByRole('button', { name: 'Discard and continue', exact: true }).click();
		await expect(dialog).toHaveCount(1);
		await expect(dialog.getByRole('heading', { name: example.source, exact: true })).toBeVisible();
		await expect(dialog.getByRole('button', { name: /^Remove / })).toHaveCount(0);
		await dialog.getByRole('button', { name: 'Edit Name', exact: true }).click();
		await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('');
		await dialog.getByRole('button', { name: 'Back', exact: true }).click();
		await dialog.getByRole('button', { name: 'Save and continue', exact: true }).click();
		await expect(dialog.getByRole('alert')).toBeVisible();
		await expect(dialog.getByRole('textbox', { name: 'Name', exact: true })).toHaveValue('');
		await dialog.getByRole('button', { name: 'Keep editing', exact: true }).click();
		await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Updated source');
		await dialog.getByRole('button', { name: 'Back', exact: true }).click();
		await dialog.getByRole('button', { name: 'Save and continue', exact: true }).click();
		await expect(dialog.getByRole('heading', { name: example.action, exact: true })).toBeVisible();
		await expect(source).toContainText('Updated source');
		await expect(source.getByRole('button', { name: 'View source', exact: true })).toBeFocused();
		await source.getByRole('button', { name: 'Refresh from source', exact: true }).click();
		await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
		await expect(dialog.getByRole('heading', { name: example.action, exact: true })).toBeVisible();
		await source.getByRole('button', { name: 'Refresh from source', exact: true }).click();
		await dialog.getByRole('button', { name: 'Confirm refresh', exact: true }).click();
		await expect(
			dialog.getByRole('heading', { name: 'Updated source', exact: true })
		).toBeVisible();
		await source.getByRole('button', { name: 'View source', exact: true }).click();
		await dialog.getByRole('button', { name: `Edit ${example.detail}`, exact: true }).click();
		await dialog
			.getByRole('textbox', { name: example.detail, exact: true })
			.fill('Do not save this');
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await dialog.getByRole('button', { name: 'Discard and continue', exact: true }).click();
		await expect(dialog).toHaveCount(0);
		await expect(
			page
				.getByRole('button', { name: /^Open Updated source(?:,|$)/ })
				.filter({ visible: true })
				.first()
		).toBeVisible();
	});
}

test('2024 inventory action snapshots refresh explicitly and survive source deletion', async ({
	page
}) => {
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	const actions = page.getByRole('region', { name: 'Runtime Actions', exact: true });
	const inventory = page.getByRole('region', { name: 'Weapons', exact: true });
	const add = page.getByRole('button', { name: 'Add Runtime Actions', exact: true });
	const dialog = page.getByRole('dialog').filter({ visible: true });
	await add.click();
	await dialog
		.getByRole('searchbox', { name: 'Search Action sources', exact: true })
		.fill('Quarterstaff');
	await dialog.getByRole('button', { name: /^Open Quarterstaff(?:,|$)/ }).click();
	await expect(dialog.getByRole('textbox', { name: 'Name', exact: true })).toHaveValue(
		'Quarterstaff'
	);
	await expect(dialog.getByRole('textbox', { name: 'Description', exact: true })).toHaveValue(
		'Walking stick and reliable backup.'
	);
	await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Staff response');
	await dialog.getByRole('combobox', { name: 'Timing', exact: true }).selectOption('Reaction');
	// Back and selecting the same source preserves the reviewed draft.
	await dialog.getByRole('button', { name: 'Back', exact: true }).click();
	await dialog.getByRole('button', { name: /^Open Quarterstaff(?:,|$)/ }).click();
	await expect(dialog.getByRole('textbox', { name: 'Name', exact: true })).toHaveValue(
		'Staff response'
	);
	await dialog.getByRole('button', { name: 'Confirm Action', exact: true }).click();
	await expect(dialog).toHaveCount(0);
	await expect(add).toBeFocused();
	await actions
		.getByRole('button', { name: /^Pin Staff response/ })
		.filter({ visible: true })
		.click();
	await actions
		.getByRole('button', { name: /^Open Staff response/ })
		.filter({ visible: true })
		.click();
	await dialog.getByRole('button', { name: 'Add note for Name', exact: true }).click();
	await dialog
		.getByRole('textbox', { name: 'Text (optional)', exact: true })
		.fill('Keep my reminder');
	await dialog.getByRole('button', { name: 'Save note', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await inventory
		.getByRole('button', { name: /^Open Quarterstaff(?:,|$)/ })
		.filter({ visible: true })
		.click();
	await dialog.getByRole('button', { name: 'Edit Description', exact: true }).click();
	await dialog
		.getByRole('textbox', { name: 'Description', exact: true })
		.fill('Revised source description');
	await dialog.getByRole('button', { name: 'Save Description', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await actions
		.getByRole('button', { name: /^Open Staff response/ })
		.filter({ visible: true })
		.click();
	await expect(dialog.getByRole('region', { name: 'Description', exact: true })).toContainText(
		'Walking stick and reliable backup.'
	);
	await dialog.getByRole('button', { name: 'Refresh from source', exact: true }).click();
	await expect(dialog.getByText(/overwrites direct edits and clears Description/)).toBeVisible();
	await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
	await expect(dialog.getByRole('region', { name: 'Name', exact: true })).toContainText(
		'Staff response'
	);
	await dialog.getByRole('button', { name: 'Refresh from source', exact: true }).click();
	await dialog.getByRole('button', { name: 'Confirm refresh', exact: true }).click();
	await expect(dialog.getByRole('region', { name: 'Name', exact: true })).toContainText(
		'Quarterstaff'
	);
	await expect(dialog.getByRole('region', { name: 'Description', exact: true })).toContainText(
		'Revised source description'
	);
	await expect(dialog.getByRole('region', { name: 'Timing', exact: true })).toContainText(
		'Reaction'
	);
	await dialog.getByRole('button', { name: '1 note', exact: true }).click();
	await expect(dialog.getByText('Keep my reminder', { exact: true })).toBeVisible();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await inventory
		.getByRole('button', { name: /^Open Quarterstaff(?:,|$)/ })
		.filter({ visible: true })
		.click();
	await dialog.getByRole('button', { name: 'Remove item', exact: true }).click();
	await dialog.getByRole('button', { name: 'Confirm removal', exact: true }).click();
	await page.reload();
	await expect(inventory.getByRole('button', { name: /^Open Quarterstaff(?:,|$)/ })).toHaveCount(0);
	await expect(
		actions.getByRole('button', { name: /^Unpin Quarterstaff/ }).filter({ visible: true })
	).toBeVisible();
	await actions
		.getByRole('button', { name: /^Open Quarterstaff(?:,|$)/ })
		.filter({ visible: true })
		.click();
	await expect(
		dialog.getByRole('button', { name: 'Refresh from source', exact: true })
	).toHaveCount(0);
	await expect(dialog.getByRole('region', { name: 'Description', exact: true })).toContainText(
		'Revised source description'
	);
	await dialog.getByRole('button', { name: '1 note', exact: true }).click();
	await expect(dialog.getByText('Keep my reminder', { exact: true })).toBeVisible();
});

for (const example of [
	{ edition: '2014', route: '5e', id: e2eCharacter.meta.id },
	{ edition: '2024', route: '5e2024', id: 'char-5e-2024-representative' }
]) {
	test(`${example.edition} read-first notes use count badges and field Detail consistently`, async ({
		page
	}) => {
		await page.goto(`/ez-chars/charsheets/${example.route}?id=${example.id}`);
		if (example.route === '5e') await page.getByRole('button', { name: 'Edit identity →' }).click();
		const entry = page
			.getByRole('button', { name: 'View Background details', exact: true })
			.first();
		await expect(entry).toBeVisible();
		const badges = page.getByText('1 note', { exact: true }).filter({ visible: true });
		const initialCount = await badges.count();
		await entry.click();
		const dialog = page.getByRole('dialog').filter({ visible: true });
		await dialog.getByRole('button', { name: 'Add note for Background', exact: true }).click();
		await dialog
			.getByRole('textbox', { name: 'Text (optional)', exact: true })
			.fill('Background reminder');
		await dialog.getByRole('button', { name: 'Save note', exact: true }).click();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(entry).toBeFocused();
		await expect(badges).toHaveCount(initialCount + 1);
		await expect(page.getByRole('button', { name: /^View notes.*for Background$/ })).toHaveCount(0);
		await page.reload();
		if (example.route === '5e') await page.getByRole('button', { name: 'Edit identity →' }).click();
		await expect(entry).toBeVisible();
		await expect(badges).toHaveCount(initialCount + 1);
		await entry.click();
		await dialog
			.getByRole('region', { name: 'Background', exact: true })
			.getByRole('button', { name: '1 note', exact: true })
			.click();
		await expect(dialog.getByText('Background reminder', { exact: true })).toBeVisible();
	});
}

test('2024 sheet keeps read-first notes with their field without obsolete proof notices', async ({
	page
}) => {
	for (const width of [1280, 390]) {
		await page.setViewportSize({ width, height: 844 });
		await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
		const species = page.getByRole('button', { name: 'View Species details', exact: true });
		await expect(species).toBeVisible();
		// Compact read-first groups keep label, value, then count without a second note entry.
		await expect(page.getByRole('button', { name: /^View notes.*for Species$/ })).toHaveCount(0);
		const origin = page.getByRole('region').filter({ has: species });
		await expect(origin.getByText('1 note', { exact: true })).toBeVisible();
		await expect(origin).toContainText(/Species\s*:\s*Human\s*1 note/);
		const labelBox = await species.boundingBox();
		const valueBox = await origin.getByText('Human', { exact: true }).boundingBox();
		expect(labelBox).not.toBeNull();
		expect(valueBox).not.toBeNull();
		expect(valueBox!.x).toBeGreaterThanOrEqual(labelBox!.x + labelBox!.width - 1);
		expect(valueBox!.y).toBeLessThan(labelBox!.y + labelBox!.height);
		await expect(page.getByRole('note', { name: '2024 proof status' })).toHaveCount(0);
		await expect(
			page.getByRole('alert', { name: 'Pre-Release Playtest', exact: true })
		).toBeVisible();
		await expect(
			page.getByRole('button', { name: 'View Max HP details', exact: true })
		).toBeVisible();
		await expect(
			page.getByRole('button', { name: 'View Armor Class details', exact: true })
		).toBeVisible();
		await page.getByRole('button', { name: 'View Species details', exact: true }).click();
		const dialog = page.getByRole('dialog').filter({ visible: true });
		await dialog
			.getByRole('region', { name: 'Species', exact: true })
			.getByRole('button', { name: '1 note', exact: true })
			.click();
		await expect(dialog.getByText('Character species:', { exact: true })).toBeVisible();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(
			page.getByRole('button', { name: 'View Species details', exact: true })
		).toBeFocused();
	}
});

test('mixed list dispatches safely and rejects mismatched or missing characters', async ({
	page
}) => {
	await page.goto('/');
	await page
		.getByRole('button', { name: 'Open Mira — 2024 Representative', exact: true })
		.filter({ visible: true })
		.click();
	await expect(page).toHaveURL(/\/charsheets\/5e2024\?id=char-5e-2024-representative/);
	await expect(page.getByRole('main', { name: '2024 character sheet' })).toBeVisible();
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2024-representative');
	await expect(page.getByRole('heading', { name: 'Different character system.' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Edit Current HP' })).toHaveCount(0);
	await page.getByRole('link', { name: 'Open matching sheet' }).click();
	await expect(page.getByRole('main', { name: '2024 character sheet' })).toBeVisible();
	await page.goto(`/ez-chars/charsheets/5e2024?id=${e2eCharacter.meta.id}`);
	await expect(page.getByRole('heading', { name: 'Different character system.' })).toBeVisible();
	await page.getByRole('link', { name: 'Open matching sheet' }).click();
	await expect(page.getByRole('main', { name: '2014 character sheet' })).toBeVisible();
	await page.goto('/ez-chars/charsheets/5e2024?id=missing');
	await expect(page.getByRole('heading', { name: 'Character not found.' })).toBeVisible();
});

for (const edition of ['2024', '2014']) {
	test(`character creation retains the selected ${edition} edition and shows provisional checks`, async ({
		page,
		isMobile
	}) => {
		await page.goto('/');
		await page.getByRole('button', { name: 'Create Character', exact: true }).click();
		await page
			.getByRole('button', { name: `Create New ${edition} 5e Character`, exact: true })
			.click();
		await expect(page.getByRole('main', { name: `${edition} character sheet` })).toBeVisible();
		await expect(page).toHaveURL(edition === '2024' ? /\/5e2024\?id=/ : /\/5e\?id=/);
		if (edition === '2014') await page.getByRole('button', { name: 'Abilities →' }).click();
		await expect(page.getByText('+0 mod', { exact: true })).toHaveCount(24);
		await expect(page.getByRole('img', { name: /Proficiency bonus missing/ })).toBeVisible();
		if (!isMobile) {
			await page.getByRole('group', { name: 'Arcana', exact: true }).getByText('+0 mod').hover();
			await expect(page.getByRole('tooltip')).toHaveText(
				'Provisional +0\nINT +0 (not recorded, using 10)\nProficiency +0 (not recorded)\nOther mod +0 (not recorded)'
			);
		}
	});
}

test('2024 fields save independently and survive reload without changing a 2014 character', async ({
	page
}) => {
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	await page.getByRole('button', { name: 'Edit Current HP', exact: true }).click();
	await page.getByRole('spinbutton', { name: 'Current HP', exact: true }).fill('-2');
	await page.getByRole('button', { name: 'Confirm Current HP', exact: true }).click();
	await expect(
		page.getByRole('alert').filter({ hasText: 'expected number to be >=0' })
	).toBeVisible();
	await expect(page.getByRole('spinbutton', { name: 'Current HP', exact: true })).toHaveValue('-2');
	await page.getByRole('spinbutton', { name: 'Current HP', exact: true }).fill('19');
	await page.getByRole('button', { name: 'Confirm Current HP', exact: true }).click();
	await page.getByRole('button', { name: 'View Species details', exact: true }).click();
	const dialog = page.getByRole('dialog').filter({ visible: true });
	await expect(dialog.getByRole('region', { name: 'Species', exact: true })).toHaveAttribute(
		'aria-current',
		'location'
	);
	await dialog.getByRole('button', { name: 'Edit Species', exact: true }).click();
	await dialog.getByRole('textbox', { name: 'Species', exact: true }).fill('Elf');
	await dialog.getByRole('button', { name: 'Save Species', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await page.getByRole('button', { name: 'View Background details', exact: true }).click();
	await dialog.getByRole('button', { name: 'Edit Background', exact: true }).click();
	await dialog.getByRole('textbox', { name: 'Background', exact: true }).fill('Do not save');
	await dialog.getByRole('button', { name: 'Cancel Background edit', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await page.reload();
	await expect(page.getByText('Elf', { exact: true }).filter({ visible: true })).toBeVisible();
	await expect(page.getByText('Sage', { exact: true }).filter({ visible: true })).toBeVisible();
	await page.getByRole('button', { name: 'Edit Current HP', exact: true }).click();
	await expect(page.getByRole('spinbutton', { name: 'Current HP', exact: true })).toHaveValue('19');
	await page.goto(`/ez-chars/charsheets/5e?id=${e2eCharacter.meta.id}`);
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await page.getByRole('button', { name: 'Edit Current HP', exact: true }).click();
	await expect(page.getByRole('spinbutton', { name: 'Current HP', exact: true })).toHaveValue(
		String(e2eCharacter.systemData.combat.hitPoints.current)
	);
});

test('2024 collection creation, pinning, timing, category and removal use shared interaction controls', async ({
	page
}) => {
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-sparse');
	await page.getByRole('button', { name: 'Add Other Gear', exact: true }).click();
	let dialog = page.getByRole('dialog').filter({ visible: true });
	await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Sword-shaped keepsake');
	await dialog.getByRole('button', { name: 'Save', exact: true }).click();
	await expect(dialog).toHaveCount(0);
	await page
		.getByRole('button', { name: /^Pin Sword-shaped keepsake/ })
		.filter({ visible: true })
		.click();
	await page
		.getByRole('button', { name: /^Open Sword-shaped keepsake/ })
		.filter({ visible: true })
		.click();
	dialog = page.getByRole('dialog').filter({ visible: true });
	await dialog.getByRole('button', { name: 'Edit Category', exact: true }).click();
	await dialog.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Weapons');
	await dialog.getByRole('button', { name: 'Save Category', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(
		page.getByRole('button', { name: /^Unpin Sword-shaped keepsake/ }).filter({ visible: true })
	).toBeVisible();
	await page.getByRole('button', { name: 'Add Runtime Actions', exact: true }).click();
	dialog = page.getByRole('dialog').filter({ visible: true });
	await dialog.getByRole('button', { name: 'Create custom action', exact: true }).click();
	await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Spear reaction');
	await dialog.getByRole('combobox', { name: 'Timing', exact: true }).selectOption('Reaction');
	await dialog.getByRole('button', { name: 'Confirm Action', exact: true }).click();
	await page
		.getByRole('button', { name: 'Reaction', exact: true })
		.filter({ visible: true })
		.click();
	await page
		.getByRole('searchbox', { name: 'Search Runtime Actions', exact: true })
		.filter({ visible: true })
		.fill('spear');
	await expect(
		page.getByRole('button', { name: /^Open Spear thrust/ }).filter({ visible: true })
	).toHaveCount(0);
	await expect(
		page.getByRole('button', { name: /^Open Spear reaction/ }).filter({ visible: true })
	).toBeVisible();
	await page
		.getByRole('button', { name: /^Open Sword-shaped keepsake/ })
		.filter({ visible: true })
		.click();
	dialog = page.getByRole('dialog').filter({ visible: true });
	await dialog.getByRole('button', { name: 'Remove item', exact: true }).click();
	await dialog.getByRole('button', { name: 'Confirm removal', exact: true }).click();
	await expect(page.getByRole('button', { name: /^Open Sword-shaped keepsake/ })).toHaveCount(0);
	await page.getByRole('button', { name: 'Add Quick Notes', exact: true }).click();
	dialog = page.getByRole('dialog').filter({ visible: true });
	await dialog
		.getByRole('textbox', { name: 'Note', exact: true })
		.fill('Leave a message at the bridge.');
	await dialog.getByRole('button', { name: 'Save', exact: true }).click();
	await expect(
		page.getByText('Leave a message at the bridge.', { exact: true }).filter({ visible: true })
	).toBeVisible();
});

test('2024 reader uses its source and closes without undoing background sheet navigation', async ({
	page
}) => {
	test.setTimeout(30_000);
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	const nav = page.getByRole('navigation', { name: 'Character sheet navigation' });
	await nav.getByRole('button', { name: 'Quick Reference', exact: true }).click();
	await page.getByRole('button', { name: 'Rules', exact: true }).click();
	const reader = page.getByRole('dialog', { name: 'Rules reference', exact: true });
	await expect(
		reader.getByRole('heading', { name: 'System Reference Document 5.2.1', exact: true })
	).toBeVisible();
	await expect(reader.getByLabel('Selectable text for page 1')).not.toBeEmpty();
	await nav.getByRole('button', { name: 'Inventory & Equipment', exact: true }).click();
	await reader.getByRole('button', { name: 'Close rules reference', exact: true }).click();
	await expect(page).toHaveURL(/5e2024\?id=char-5e-2024-representative#sheet-inventory-heading$/);
	await expect(reader).not.toBeVisible();
	await page.getByRole('button', { name: 'References: equipment', exact: true }).click();
	await expect(reader.getByLabel('PDF page 89, current page')).toBeVisible();
	await page.goBack();
	await expect(reader).not.toBeVisible();
});

test('2024 references reject a 2014 locator and preserve a dirty note through the matching in-app source', async ({
	page
}) => {
	test.setTimeout(30_000);
	await page.goto(
		'/ez-chars/charsheets/5e2024?id=char-5e-2024-representative&reference=dnd5e-2014.srd-5-1.equipment'
	);
	const reader = page.getByRole('dialog', { name: 'Rules reference', exact: true });
	await expect(reader.getByText('This reference cannot open in the in-app viewer.')).toBeVisible();
	await reader.getByRole('button', { name: 'Close rules reference', exact: true }).click();
	await page.getByRole('button', { name: 'View Species details', exact: true }).click();
	const dialog = page.getByRole('dialog').filter({ visible: true });
	await dialog.getByRole('button', { name: 'Add note for Species', exact: true }).click();
	const text = dialog.getByText('Text (optional)').locator('..').getByRole('textbox');
	await text.fill('Unsaved 2024 note');
	await dialog.getByLabel('SRD 5.2.1: Character origins', { exact: true }).click();
	await dialog
		.getByLabel('SRD 5.2.1: Character origins', { exact: true })
		.locator('../..')
		.getByRole('button', { name: '(view in app)' })
		.click();
	await expect(dialog.getByLabel('Selectable text for page 83')).not.toBeEmpty();
	await dialog.getByRole('button', { name: 'Back', exact: true }).click();
	await expect(text).toHaveValue('Unsaved 2024 note');
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(dialog.getByRole('group', { name: 'Unsaved changes' })).toBeVisible();
	await dialog.getByRole('button', { name: 'Keep editing', exact: true }).click();
	await expect(text).toHaveValue('Unsaved 2024 note');
});

for (const edition of ['2014', '2024'] as const) {
	test(`${edition} authored notes open the other edition's known PDF without a URL`, async ({
		page
	}) => {
		const other = edition === '2014' ? '2024' : '2014';
		const sourceId = other === '2024' ? 'dnd5e-2024.srd-5-2-1' : 'dnd5e-2014.srd-5-1';
		const note = {
			id: 'cross-edition-reference',
			name: 'Intentional alternate source',
			origin: 'user',
			kind: 'reference',
			ref: { sourceId, kind: 'pdf', locator: { page: 4 } }
		};
		const character =
			edition === '2014'
				? {
						...e2eCharacter,
						systemData: {
							...e2eCharacter.systemData,
							annotations: { identity: { name: { _annotations: { alternate: note } } } }
						}
					}
				: {
						...representativeCharacter5e2024,
						systemData: {
							...representativeCharacter5e2024.systemData,
							fieldNotes: { '/systemData/identity/name': [note] }
						}
					};
		await page.addInitScript((character) => {
			if (!sessionStorage.getItem('cross-edition-seeded')) {
				localStorage.setItem(
					'ez-chars.characters.v1',
					JSON.stringify({ version: 1, characters: [character] })
				);
				sessionStorage.setItem('cross-edition-seeded', 'yes');
			}
		}, character);
		const route = edition === '2014' ? '5e' : '5e2024';
		await page.goto(`/ez-chars/charsheets/${route}?id=${character.meta.id}`);
		if (edition === '2014') await page.getByRole('button', { name: 'Edit identity →' }).click();
		await page.getByRole('button', { name: 'View Name details', exact: true }).click();
		const dialog = page.getByRole('dialog').filter({ visible: true });
		await dialog
			.getByRole('region', { name: 'Name', exact: true })
			.getByRole('button', { name: '1 note', exact: true })
			.click();
		const reference = dialog.getByRole('button', {
			name: `Open ${sourceId} (pdf) - page 4 in app`,
			exact: true
		});
		await reference.click();
		await expect(dialog.getByLabel('Selectable text for page 4')).not.toBeEmpty();
		await expect(
			dialog.getByRole('heading', {
				name: `System Reference Document ${other === '2024' ? '5.2.1' : '5.1'}`,
				exact: true
			})
		).toBeVisible();
		await dialog.getByRole('button', { name: 'Back', exact: true }).click();
		await expect(reference).toBeFocused();
		await expect(dialog.getByText('Intentional alternate source:', { exact: true })).toBeVisible();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		// An explicit alternate reference never replaces this sheet's automatic default.
		await page.getByRole('button', { name: /^Rules( reference)?$/ }).click();
		await expect(
			page.getByRole('dialog', { name: 'Rules reference', exact: true }).getByRole('heading', {
				name: `System Reference Document ${edition === '2024' ? '5.2.1' : '5.1'}`,
				exact: true
			})
		).toBeVisible();
	});
}
