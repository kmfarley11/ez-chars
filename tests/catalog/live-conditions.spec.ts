import { expect, test } from '@playwright/test';

const story =
	'/iframe.html?id=systems-d-d-2014-quick-reference--saturated-character&viewMode=story';

test.use({ viewport: { width: 360, height: 780 }, hasTouch: true });

test('2014 grouped class buttons open the right record from badges, padding and keyboard', async ({
	page
}) => {
	await page.goto('/iframe.html?id=systems-d-d-2014-character-sheet--theren&viewMode=story');
	await page.getByRole('button', { name: 'Edit identity →' }).click();
	const classes = page.getByRole('region', { name: 'Classes', exact: true });
	const wizard = classes.getByRole('button', { name: /^Open Wizard\b/ });
	const fighter = classes.getByRole('button', { name: /^Open Fighter\b/ });
	const dialog = page.getByRole('dialog').filter({ visible: true });
	const selected = (number: number) =>
		dialog.getByRole('region', { name: `Class ${number} Name`, exact: true });
	await expect(classes.getByRole('button')).toHaveCount(3);
	await expect(wizard).toHaveAccessibleName(/Wizard.*Level 1.*Evocation/i);
	await wizard.getByText('Evocation').tap();
	await expect(selected(2)).toHaveAttribute('aria-current', 'location');
	await dialog.getByRole('button', { name: 'Add note for Class 2 Level', exact: true }).click();
	await dialog.getByRole('textbox', { name: 'Text (optional)', exact: true }).fill('Check spells');
	await dialog.getByRole('button', { name: 'Save note', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(wizard).toBeFocused();
	await expect(wizard).toHaveAccessibleName(/Evocation.*1 note/i);
	await wizard.getByText('1 note', { exact: true }).tap();
	await expect(selected(2)).toHaveAttribute('aria-current', 'location');
	await page.keyboard.press('Escape');
	await expect(wizard).toBeFocused();
	await fighter.tap({ position: { x: 4, y: 22 } });
	await expect(selected(1)).toHaveAttribute('aria-current', 'location');
	await page.keyboard.press('Escape');
	await expect(fighter).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(wizard).toBeFocused();
	await page.keyboard.press('Space');
	await expect(selected(2)).toHaveAttribute('aria-current', 'location');
	await page.keyboard.press('Escape');
	await expect(wizard).toBeFocused();
	expect((await wizard.boundingBox())!.height).toBeGreaterThanOrEqual(44);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('Gridded Collection keeps two lists and their commands independent', async ({ page }) => {
	await page.goto(
		'/iframe.html?id=design-system-molecules-gridded-collection--independent-lists&viewMode=story'
	);
	const tags = page.getByRole('region', { name: 'Tags' });
	const places = page.getByRole('region', { name: 'Places' });
	await tags.getByRole('button', { name: 'Remove tag 3, Travel' }).tap();
	await places.getByRole('button', { name: 'Add place' }).tap();
	const input = places.getByRole('textbox', { name: 'Place name' });
	await input.fill('Harbor');
	await input.press('Enter');
	await tags.getByRole('button', { name: 'Undo' }).tap();
	await expect(tags.getByRole('button', { name: 'Edit tag 3, Travel' })).toBeFocused();
	await expect(tags.getByText('Unnamed tag')).toBeVisible();
	await expect(places.getByRole('listitem')).toHaveText(['Harbor']);
});

test('2014 Conditions edits one occurrence, wraps and restores keyboard focus', async ({
	page
}) => {
	await page.goto(story);
	const live = page.getByRole('region', { name: 'Live state' });
	const conditions = live.getByRole('region', { name: 'Conditions' });
	const button = (name: string) => conditions.getByRole('button', { name, exact: true });
	const add = button('Add condition');
	const input = conditions.getByRole('textbox', { name: 'Condition name' });
	await expect(live.getByRole('checkbox', { name: 'Inspiration' })).toBeVisible();
	await expect(input).toHaveCount(0);
	for (const name of ['Prone', 'Poisoned', 'Prone']) {
		await add.tap();
		await expect(input).toBeFocused();
		await input.fill(name);
		await input.press('Enter');
		await expect(add).toBeFocused();
	}
	const items = conditions.getByRole('listitem');
	await expect(items).toHaveText(['Prone', 'Poisoned', 'Prone']);
	const edit = button('Edit condition 3, Prone');
	const remove = button('Remove condition 3, Prone');
	const left = (await edit.boundingBox())!;
	const right = (await remove.boundingBox())!;
	expect(Math.min(left.width, left.height, right.width, right.height)).toBeGreaterThanOrEqual(44);
	expect(left.x + left.width).toBeLessThanOrEqual(right.x);
	await remove.tap();
	await expect(items).toHaveText(['Prone', 'Poisoned']);
	await expect(button('Undo')).toBeFocused();
	await button('Undo').press('Enter');
	await expect(items).toHaveText(['Prone', 'Poisoned', 'Prone']);
	await expect(edit).toBeFocused();
	await edit.press('Enter');
	await input.fill('Hidden');
	await input.press('Escape');
	await expect(edit).toBeFocused();
	await items.last().getByText('Prone', { exact: true }).tap();
	await input.fill(' ');
	await button('Save condition').tap();
	await expect(conditions.getByRole('alert')).toContainText('Enter a condition name');
	const long = 'Hidden, ' + 'x'.repeat(90);
	await input.fill(long);
	await button('Save condition').tap();
	await expect(items).toHaveText(['Prone', 'Poisoned', long]);
	await expect(live.getByRole('checkbox', { name: 'Inspiration' })).toBeEnabled();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('a rejected add keeps the draft available and cancel leaves no list', async ({ page }) => {
	await page.goto(story + '&args=rejectMutations:true');
	const add = page.getByRole('button', { name: 'Add condition', exact: true });
	await add.click();
	const input = page.getByRole('textbox', { name: 'Condition name' });
	await input.fill('Poisoned');
	await input.press('Enter');
	await expect(page.getByRole('alert')).toContainText('rejects saves');
	await expect(input).toHaveValue('Poisoned');
	await page.getByRole('button', { name: 'Cancel condition edit' }).click();
	await expect(add).toBeFocused();
	await expect(page.getByRole('region', { name: 'Conditions' }).getByRole('listitem')).toHaveCount(
		0
	);
});
