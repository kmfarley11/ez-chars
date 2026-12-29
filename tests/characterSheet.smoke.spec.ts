import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { representativeCharacter5e2024 } from '../src/fixtures/characters-5e2024';
import { shadowdarkExamples } from '../src/fixtures/characters-shadowdark';
import { expectNoBrowserErrors, installBrowserErrorGuard } from './browserTestGuards';
import {
	e2eCharacter,
	e2eOutdatedStoredCharacters,
	e2eRuntimeActionLinkCharacter,
	e2eRuntimeActionLinkStoredCharacters,
	e2eStoredCharacters
} from './fixtures/characters';

const storageKey = 'ez-chars.characters.v1';

test.beforeEach(async ({ page }) => {
	installBrowserErrorGuard(page);
	await page.addInitScript(
		({ key, value }) => {
			if (localStorage.getItem(key) === null) {
				localStorage.setItem(key, JSON.stringify(value));
			}
		},
		{
			key: storageKey,
			value: e2eStoredCharacters
		}
	);
});

test.afterEach(({ page }) => {
	expectNoBrowserErrors(page);
});

test('resets example characters in an existing browser collection', async ({ page }) => {
	await page.goto('/');
	const reset = page.getByRole('button', { name: 'Reset example characters', exact: true });
	const dialog = page.getByRole('dialog', { name: 'Reset example characters?' });
	await reset.click();
	await dialog.getByRole('button', { name: 'Cancel' }).click();
	await expect(reset).toBeFocused();
	await reset.press('Enter');
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(reset).toBeFocused();
	await expect(page.getByRole('button', { name: 'Open Vale Flint' })).toHaveCount(0);
	await reset.click();
	await dialog.getByRole('button', { name: 'Reset examples', exact: true }).click();
	await expect(reset).toBeFocused();
	await expect(
		page.getByRole('status').filter({ hasText: 'Example characters restored.' })
	).toBeVisible();
	await page.reload();
	for (const name of [
		e2eCharacter.systemData.identity.name,
		'Rowan Hale (Player)',
		'Tamsin Fen (Player)',
		'Bryltin Brewhammer (NPC)',
		'Mira (Player)',
		'Vale Flint (Player)',
		'Nell Reed (NPC)'
	]) {
		await expect(page.getByRole('button', { name: 'Open ' + name, exact: true })).toBeVisible();
	}
	await expect(page.getByRole('button', { name: 'Open Ira Cairn', exact: true })).toHaveCount(0);
	await expect(
		page.getByRole('button', { name: 'Open Saturated Playtest Adventurer', exact: true })
	).toHaveCount(0);
	await page.getByRole('button', { name: 'Open Vale Flint (Player)', exact: true }).click();
	await expect(page).toHaveURL(/shadowdark\?id=char-shadowdark-crawler$/);
});

async function openSeededCharacter(page: Page) {
	await page.goto('/');
	await page
		.getByRole('button', { name: `Open ${e2eCharacter.systemData.identity.name}` })
		.filter({ visible: true })
		.click();
	await expect(page).toHaveURL(/\/charsheets\/5e\?id=e2e-character/);
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await expect(page.getByText('Current HP', { exact: true }).first()).toBeVisible();
}

test('navigates to a seeded character, adjusts viewport, collapses a region, and edits Current HP', async ({
	page
}) => {
	await openSeededCharacter(page);

	await page.setViewportSize({ width: 390, height: 844 });
	const runtimeToggle = page
		.getByRole('main', { name: '2014 character sheet' })
		.getByRole('button', { name: 'Runtime', exact: true });
	await runtimeToggle.click();
	await expect(runtimeToggle).toHaveAttribute('aria-expanded', 'false');
	await runtimeToggle.click();

	await page.getByRole('button', { name: 'Edit Current HP' }).click();
	await page.getByRole('spinbutton', { name: 'Current HP' }).fill('9');
	await page.getByRole('button', { name: 'Confirm Current HP' }).click();
	await expect(page.getByText('Current HP', { exact: true }).locator('..')).toContainText('9');
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				return raw ? JSON.parse(raw).characters[0].systemData.combat.hitPoints.current : undefined;
			}, storageKey)
		)
		.toBe(9);
});

test('scalar field editing preserves focus restoration, Escape cancellation, and unchanged saves', async ({
	page
}) => {
	await openSeededCharacter(page);

	const editHpButton = page.getByRole('button', { name: 'Edit Current HP' });
	const hpInput = page.locator('input[aria-label="Current HP"]');

	// 1. Enter edit mode and test Escape cancellation with focus restoration
	await editHpButton.click();
	await expect(hpInput).toBeFocused();
	await hpInput.fill('99');
	await page.keyboard.press('Escape');
	// Value should revert to original (17) and edit mode should close
	await expect(page.getByText('Current HP', { exact: true }).locator('..')).toContainText('17');
	await expect(editHpButton).toBeFocused();

	// 2. Enter edit mode and test unchanged save with focus restoration
	await editHpButton.click();
	await expect(hpInput).toBeFocused();
	await page.getByRole('button', { name: 'Confirm Current HP' }).click();
	await expect(page.getByText('Current HP', { exact: true }).locator('..')).toContainText('17');
	await expect(editHpButton).toBeFocused();

	// 3. Enter edit mode and test invalid numeric input error alert
	await editHpButton.click();
	await expect(hpInput).toBeFocused();
	// Temporarily relax type to text to exercise defensive validation branch
	await hpInput.evaluate((el: HTMLInputElement) => {
		el.type = 'text';
	});
	await hpInput.fill('not-a-number');
	await page.getByRole('button', { name: 'Confirm Current HP' }).click();
	await expect(
		page.getByRole('alert').filter({ hasText: 'Expected a finite number.' })
	).toBeVisible();
	// Cancel the invalid edit
	await page.getByRole('button', { name: 'Cancel editing Current HP' }).click();
	await expect(editHpButton).toBeFocused();
});

test('opens each bounded non-runtime field group through one focused Detail and Edit path', async ({
	page
}) => {
	await openSeededCharacter(page);

	for (const group of [
		{ title: 'Ancestry and background', field: 'Ancestry' },
		{ title: 'Alignment and appearance', field: 'Alignment' },
		{ title: 'Background details', field: 'Background' },
		{ title: 'Roleplay', field: 'Motives' },
		{ title: 'Additional character notes', field: 'Other Background/History' }
	]) {
		await expect(
			page
				.getByRole('button', { name: `View ${group.title}`, exact: true })
				.and(page.getByTitle(`View ${group.title}`, { exact: true }))
		).toHaveCount(0);
		const detail = page
			.getByRole('button', { name: `View ${group.field} details`, exact: true })
			.last();
		await detail.click();
		const dialog = page.getByRole('dialog', { name: group.field, exact: true });
		await dialog.getByRole('button', { name: `Edit ${group.field}`, exact: true }).click();
		await expect(dialog.getByRole('textbox', { name: group.field, exact: true })).toBeVisible();
		await dialog.getByRole('button', { name: `Cancel ${group.field} edit`, exact: true }).click();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(detail).toBeFocused();
	}

	await expect(page.getByRole('button', { name: 'View Treasure' })).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Edit GP' })).toBeVisible();
	await expect(
		page.getByRole('button', { name: 'View Prof. Bonus details', exact: true })
	).toHaveCount(1);
	await expect(
		page.getByRole('button', { name: 'View Prof. Bonus details', exact: true })
	).toBeVisible();
	await expect(page.getByRole('region', { name: 'Reference stats' })).toContainText('Speeds');
});

test('starts an empty Spells section expanded and adds a previously absent spell-slot level', async ({
	page
}) => {
	await openSeededCharacter(page);

	const spellsToggle = page.getByRole('button', { name: 'Collapse Spells' });
	await expect(spellsToggle).toHaveAttribute('aria-expanded', 'true');

	await expect(page.getByRole('region', { name: 'Spellcasting summary' })).toBeVisible();
	const slots = page.getByRole('region', { name: 'Spell slots', exact: true });
	await expect(slots.getByRole('button', { name: 'View Used details', exact: true })).toHaveCount(
		9
	);
	await expect(
		slots.getByRole('button', { name: 'View Max details', exact: true }).last()
	).toBeVisible();
	await expect(slots.getByRole('button', { name: 'View Spell slots' })).toHaveCount(0);
	await slots.getByRole('button', { name: 'View Max details', exact: true }).nth(2).click();
	const dialog = page.getByRole('dialog').filter({ visible: true });
	await dialog.getByRole('button', { name: 'Edit Max', exact: true }).click();
	await expect(dialog.getByRole('spinbutton', { name: 'Used', exact: true })).toHaveCount(0);
	await dialog.getByRole('spinbutton', { name: 'Max', exact: true }).fill('2');
	await dialog.getByRole('button', { name: 'Save Max', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(slots).toContainText('2 Max');

	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				const spellcasting = raw
					? JSON.parse(raw).characters[0].systemData.spellcasting
					: undefined;
				return spellcasting
					? { ability: spellcasting.ability, slots: spellcasting.slots }
					: undefined;
			}, storageKey)
		)
		.toEqual({ ability: 'int', slots: { '3': { used: 0, max: 2 } } });

	await page.reload();
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await expect(page.getByRole('button', { name: 'Collapse Spells' })).toHaveAttribute(
		'aria-expanded',
		'true'
	);
});

test('adds a D&D Beyond note annotation and exposes its reference link', async ({ page }) => {
	await openSeededCharacter(page);

	await page.getByRole('button', { name: 'Add notes for Current HP' }).click();
	const dialog = page.getByRole('dialog');
	await dialog.getByRole('button', { name: 'Add note for Current HP', exact: true }).click();
	await dialog.locator('input[data-annotation-name-input]').fill('HP rule');
	await dialog.locator('textarea').fill('Use the current value during play.');
	await dialog.getByLabel('D&D Beyond Basic Rules (2014)').check();
	await dialog.getByRole('button', { name: 'Save note', exact: true }).click();

	const reference = dialog.getByRole('link', { name: /dndbeyond-basic-rules-2014/ });
	await expect(reference).toHaveAttribute('href', /dndbeyond\.com/);
});

test('adds a structured runtime action and preserves it after reload', async ({ page }) => {
	await openSeededCharacter(page);

	const runtimeActionList = page.getByRole('list', { name: 'Runtime actions' });
	await expect(runtimeActionList.getByText('Longsword attack', { exact: true })).toBeVisible();
	await expect(runtimeActionList.getByText('Improvise', { exact: true })).toBeVisible();
	await expect(
		runtimeActionList.getByRole('button', { name: 'Source actions for Longsword attack' })
	).toBeVisible();
	await expect(
		runtimeActionList.getByRole('button', { name: 'Source actions for Improvise' })
	).toHaveCount(0);

	const addAction = page.getByRole('button', { name: 'Add action' });
	await addAction.click();
	const picker = page.getByRole('dialog', { name: 'Add action' });
	await picker.getByRole('button', { name: /Create custom action/ }).click();
	const review = page.getByRole('dialog', { name: 'Review action' });
	await review.getByLabel('Name').fill('Dash');
	await review.getByLabel('Timing').selectOption('action');
	await review.getByLabel('Category').selectOption('effect');
	await review.getByRole('button', { name: 'Confirm Action' }).click();
	await expect(addAction).toBeFocused();

	await expect(runtimeActionList.getByText('Dash', { exact: true })).toBeVisible();
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				const actions = raw ? JSON.parse(raw).characters[0].systemData.runtimeActions : [];
				return actions.find((action: { name: string }) => action.name === 'Dash');
			}, storageKey)
		)
		.toMatchObject({ name: 'Dash' });

	await page.reload();
	await expect(runtimeActionList.getByText('Dash', { exact: true })).toBeVisible();
});

test('links an inventory suggestion through resync and source deletion fallback', async ({
	page
}) => {
	test.setTimeout(30_000);
	await page.addInitScript(
		({ characterId, key, value }) => {
			const raw = localStorage.getItem(key);
			const storedCharacterId = raw ? JSON.parse(raw).characters?.[0]?.meta?.id : undefined;
			if (storedCharacterId !== characterId) localStorage.setItem(key, JSON.stringify(value));
		},
		{
			characterId: e2eRuntimeActionLinkCharacter.meta.id,
			key: storageKey,
			value: e2eRuntimeActionLinkStoredCharacters
		}
	);
	await page.goto('/');
	await page
		.getByRole('button', { name: `Open ${e2eRuntimeActionLinkCharacter.systemData.identity.name}` })
		.filter({ visible: true })
		.click();
	await expect(page).toHaveURL(/\/charsheets\/5e\?id=e2e-runtime-action-link/);
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();

	await page.getByRole('button', { name: 'Add action' }).click();
	const dialog = page.getByRole('dialog', { name: 'Add action' });
	await expect(dialog).toBeVisible();

	// Check filtering and back behavior
	await dialog.getByRole('searchbox').fill('Unknown');
	await expect(dialog.getByText('No action sources match these filters.')).toBeVisible();
	await dialog.getByRole('searchbox').clear();

	await dialog.getByRole('button', { name: /Longsword/ }).click();
	await expect(page.getByRole('dialog', { name: 'Review action' })).toBeVisible();

	await page.getByRole('button', { name: 'Back', exact: true }).click();
	await expect(dialog).toBeVisible();

	await dialog.getByRole('button', { name: /Longsword/ }).click();
	await page.getByRole('button', { name: 'Confirm Action' }).click();
	const runtimeActionList = page.getByRole('list', { name: 'Runtime actions' });
	await expect(runtimeActionList.getByText('Original item notes.')).toBeVisible();
	await expect(
		runtimeActionList.getByRole('button', { name: 'Source actions for Longsword' })
	).toBeVisible();
	await expect(page.getByText('Linked to Longsword')).toHaveCount(0);
	await runtimeActionList.getByRole('button', { name: 'Pin Longsword', exact: true }).click();
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				return raw ? JSON.parse(raw).characters[0].systemData.runtimeActions[0] : undefined;
			}, storageKey)
		)
		.toMatchObject({
			name: 'Longsword',
			notes: 'Original item notes.',
			source: { kind: 'item', id: 'e2e-longsword' }
		});

	const actionDetail = runtimeActionList.getByRole('button', {
		name: 'Open Longsword'
	});
	await actionDetail.click();
	const actionDetailDialog = page.getByRole('dialog', { name: 'Longsword' });
	await expect(
		actionDetailDialog.getByRole('button', { name: 'Add note for Name', exact: true })
	).toBeVisible();
	await actionDetailDialog.getByRole('button', { name: 'Close' }).click();
	await expect(actionDetail).toBeFocused();

	await page.reload();
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await expect(runtimeActionList.getByText('Original item notes.')).toBeVisible();
	const weaponsRegion = page.getByRole('region', { name: 'Weapons inventory' });
	await runtimeActionList.getByRole('button', { name: 'Source actions for Longsword' }).click();
	await runtimeActionList.getByRole('button', { name: 'Go to Weapons section' }).click();
	await expect(weaponsRegion).toBeFocused();

	const longswordRow = weaponsRegion.locator('[data-row-key="item:e2e-longsword"]');
	const longswordDetail = longswordRow.getByRole('button', { name: /^Open Longsword.*$/ });
	await longswordDetail.click();
	let inventoryDialog = page.getByRole('dialog', { name: 'Longsword' });
	await inventoryDialog.getByRole('button', { name: 'Edit Detail', exact: true }).click();
	await inventoryDialog
		.getByRole('textbox', { name: 'Detail', exact: true })
		.fill('Updated item notes.');
	await inventoryDialog.getByRole('button', { name: 'Save Detail', exact: true }).click();
	await inventoryDialog.getByRole('button', { name: 'Close' }).click();
	await expect(longswordDetail).toBeFocused();
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				if (!raw) return undefined;
				const character = JSON.parse(raw).characters[0];
				return {
					itemNotes: character.systemData.inventory[0].notes,
					actionNotes: character.systemData.runtimeActions[0].notes
				};
			}, storageKey)
		)
		.toEqual({ itemNotes: 'Updated item notes.', actionNotes: 'Original item notes.' });

	await runtimeActionList.getByRole('button', { name: 'Source actions for Longsword' }).click();
	page.once('dialog', async (confirmation) => {
		expect(confirmation.message()).toContain('Source-owned name and detail may overwrite');
		await confirmation.dismiss();
	});
	await runtimeActionList.getByRole('button', { name: 'Resync from source' }).click();
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				return raw ? JSON.parse(raw).characters[0].systemData.runtimeActions[0].notes : undefined;
			}, storageKey)
		)
		.toBe('Original item notes.');

	await runtimeActionList.getByRole('button', { name: 'Source actions for Longsword' }).click();
	page.once('dialog', async (confirmation) => {
		expect(confirmation.message()).toContain('Source-owned name and detail may overwrite');
		await confirmation.accept();
	});
	await runtimeActionList.getByRole('button', { name: 'Resync from source' }).click();
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				return raw ? JSON.parse(raw).characters[0].systemData.runtimeActions[0].notes : undefined;
			}, storageKey)
		)
		.toBe('Updated item notes.');

	await longswordDetail.click();
	inventoryDialog = page.getByRole('dialog', { name: 'Longsword' });
	await inventoryDialog.getByRole('button', { name: 'Remove item' }).click();
	await inventoryDialog.getByRole('button', { name: 'Confirm removal', exact: true }).click();

	await expect(runtimeActionList.getByText('Updated item notes.')).toBeVisible();
	await expect(
		runtimeActionList.getByRole('button', { name: 'Unpin Longsword', exact: true })
	).toBeVisible();
	await expect(page.getByText('Custom action', { exact: true })).toHaveCount(0);
	await expect(
		runtimeActionList.getByRole('button', { name: 'Source actions for Longsword' })
	).toHaveCount(0);
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				if (!raw) return undefined;
				const character = JSON.parse(raw).characters[0];
				return {
					inventoryCount: character.systemData.inventory.length,
					action: character.systemData.runtimeActions[0]
				};
			}, storageKey)
		)
		.toMatchObject({
			inventoryCount: 1,
			action: { name: 'Longsword', notes: 'Updated item notes.' }
		});
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				const action = raw ? JSON.parse(raw).characters[0].systemData.runtimeActions[0] : undefined;
				return action ? 'source' in action : undefined;
			}, storageKey)
		)
		.toBe(false);
});

test('creates and navigates spell, feature, trait, and custom runtime actions', async ({
	page
}) => {
	test.setTimeout(20_000);
	await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
		key: storageKey,
		value: e2eRuntimeActionLinkStoredCharacters
	});
	await page.goto('/');
	await page
		.getByRole('button', { name: `Open ${e2eRuntimeActionLinkCharacter.systemData.identity.name}` })
		.filter({ visible: true })
		.click();
	await expect(page).toHaveURL(/\/charsheets\/5e\?id=e2e-runtime-action-link/);
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();

	const addLinkedAction = async (
		category: 'Spells' | 'Features' | 'Traits',
		sourceName: string
	) => {
		await page.getByRole('button', { name: 'Add action' }).click();
		const selection = page.getByRole('dialog', { name: 'Add action' });
		await selection.getByRole('button', { name: category, exact: true }).click();
		await selection.getByRole('button', { name: new RegExp(sourceName) }).click();
		const review = page.getByRole('dialog', { name: 'Review action' });
		await expect(review.getByRole('textbox', { name: 'Name' })).toHaveValue(sourceName);
		await review.getByRole('button', { name: 'Confirm Action' }).click();
	};

	await addLinkedAction('Spells', 'Shield');
	await addLinkedAction('Features', 'Arcane Recovery');
	await addLinkedAction('Traits', 'Darkvision');

	await page.getByRole('button', { name: 'Add action' }).click();
	let dialog = page.getByRole('dialog', { name: 'Add action' });
	await dialog.getByRole('button', { name: /Create custom action/ }).click();
	dialog = page.getByRole('dialog', { name: 'Review action' });
	await dialog.getByRole('textbox', { name: 'Name' }).fill('Distract');
	await dialog.getByRole('button', { name: 'Confirm Action' }).click();

	const actions = page.getByRole('list', { name: 'Runtime actions' });
	for (const actionName of ['Shield', 'Arcane Recovery', 'Darkvision', 'Distract']) {
		await expect(actions.getByText(actionName, { exact: true })).toBeVisible();
	}
	await expect(actions.getByRole('button', { name: 'Source actions for Distract' })).toHaveCount(0);
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				return raw
					? JSON.parse(raw).characters[0].systemData.runtimeActions.map(
							(action: { name: string; source?: { kind: string; id: string } }) => ({
								name: action.name,
								source: action.source
							})
						)
					: [];
			}, storageKey)
		)
		.toEqual([
			{ name: 'Shield', source: { kind: 'spell', id: 'e2e-shield-spell' } },
			{
				name: 'Arcane Recovery',
				source: { kind: 'feature', id: 'e2e-arcane-recovery' }
			},
			{ name: 'Darkvision', source: { kind: 'feature', id: 'e2e-darkvision' } },
			{ name: 'Distract' }
		]);

	await actions.getByRole('button', { name: 'Source actions for Shield' }).click();
	await actions.getByRole('button', { name: 'Go to Spells section' }).click();
	await expect(page.getByRole('region', { name: 'Spellcasting section' })).toBeFocused();

	await actions.getByRole('button', { name: 'Source actions for Arcane Recovery' }).click();
	await actions.getByRole('button', { name: 'Go to Features section' }).click();
	await expect(page.getByRole('region', { name: 'Features' })).toBeFocused();

	await actions.getByRole('button', { name: 'Source actions for Darkvision' }).click();
	await actions.getByRole('button', { name: 'Go to Traits section' }).click();
	await expect(page.getByRole('region', { name: 'Traits' })).toBeFocused();
});

test('dialog interaction behavior: cancellation, filtered selection retention, and focus restoration', async ({
	page
}) => {
	await page.addInitScript(
		({ characterId, key, value }) => {
			const raw = localStorage.getItem(key);
			const storedCharacterId = raw ? JSON.parse(raw).characters?.[0]?.meta?.id : undefined;
			if (storedCharacterId !== characterId) localStorage.setItem(key, JSON.stringify(value));
		},
		{
			characterId: e2eRuntimeActionLinkCharacter.meta.id,
			key: storageKey,
			value: e2eRuntimeActionLinkStoredCharacters
		}
	);
	await page.goto('/');
	await page
		.getByRole('button', { name: `Open ${e2eRuntimeActionLinkCharacter.systemData.identity.name}` })
		.filter({ visible: true })
		.click();
	await expect(page).toHaveURL(/\/charsheets\/5e\?id=e2e-runtime-action-link/);
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();

	const triggerButton = page.getByRole('button', { name: 'Add action' });
	await triggerButton.click();

	// Record scroll position after Playwright scrolls the button into view
	const initialScrollY = await page.evaluate(() => window.scrollY);

	const dialog = page.getByRole('dialog', { name: 'Add action' });
	await expect(dialog).toBeVisible();

	// Assert scroll locking and position preservation
	await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
	await page.mouse.wheel(0, 500); // Attempt to scroll via wheel
	await page.waitForTimeout(100);
	expect(await page.evaluate(() => window.scrollY)).toBe(initialScrollY);

	// Test filtered-selection retention
	const searchInput = dialog.getByRole('searchbox');
	await searchInput.fill('sword');
	await expect(dialog.getByRole('button', { name: /Longsword/ })).toBeVisible();

	await dialog.getByRole('button', { name: /Longsword/ }).click();
	const customizeDialog = page.getByRole('dialog', { name: 'Review action' });
	await expect(customizeDialog).toBeVisible();

	// Assert focus shifted to the heading
	await expect(customizeDialog.getByRole('heading', { name: 'Review action' })).toBeFocused();

	// Go back, change the query so the selected item is filtered out, and retain it.
	await page.getByRole('button', { name: 'Back', exact: true }).click();
	await expect(dialog).toBeVisible();

	// Assert focus shifted back to the heading
	await expect(dialog.getByRole('heading', { name: 'Add action' })).toBeFocused();
	await expect(searchInput).toHaveValue('sword');
	await searchInput.fill('rope');
	await expect(dialog.getByRole('button', { name: /Rope/ })).toBeVisible();
	await expect(dialog.getByText('Selected (filtered)')).toBeVisible();
	await expect(dialog.getByRole('button', { name: /Longsword/ })).toBeVisible();

	// Proceed and cancel to verify no mutation and focus restoration
	await dialog.getByRole('button', { name: /Longsword/ }).click();
	await expect(customizeDialog).toBeVisible();

	// Modify draft slightly before cancelling to ensure it's not saved
	await customizeDialog.getByRole('textbox', { name: 'Target' }).fill('Nothing');

	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(dialog).not.toBeVisible();
	await expect(customizeDialog).not.toBeVisible();

	await expect(triggerButton).toBeFocused();

	// Verify scroll is restored and position is initially preserved
	await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
	expect(await page.evaluate(() => window.scrollY)).toBe(initialScrollY);

	// Verify scrolling is permitted again
	await page.mouse.wheel(0, 500);
	await page.waitForTimeout(100);
	expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(initialScrollY);

	// Verify no action was added
	const runtimeActionList = page.getByRole('list', { name: 'Runtime actions' });
	await expect(runtimeActionList.getByText('Longsword')).toHaveCount(0);
});

test('exports and imports the seeded character backup with dialogs', async ({ page }, testInfo) => {
	let downloadCount = 0;
	page.on('download', () => {
		downloadCount++;
	});

	await page.addInitScript(() => {
		const originalText = File.prototype.text;
		(window as any).__slowTextResolvers = [];
		File.prototype.text = function () {
			if (this.name === 'slow.json') {
				return new Promise((resolve) =>
					(window as any).__slowTextResolvers.push(() => resolve('not json'))
				);
			}
			return originalText.call(this);
		};
	});

	await page.goto('/');

	// 1. Export Flow: Cancellation
	await page.getByRole('button', { name: 'Export Characters' }).click();
	const exportDialog = page.getByRole('dialog', { name: 'Export Characters' });
	await expect(exportDialog).toBeVisible();
	await exportDialog.getByRole('button', { name: 'Cancel' }).click();
	await expect(exportDialog).not.toBeVisible();
	await expect(page.getByRole('button', { name: 'Export Characters' })).toBeFocused();
	expect(downloadCount).toBe(0);

	// 2. Export Flow: Success
	await page.getByRole('button', { name: 'Export Characters' }).click();
	await expect(exportDialog).toBeVisible();
	const downloadPromise = page.waitForEvent('download');
	await exportDialog.getByRole('button', { name: 'Export' }).click();
	const download = await downloadPromise;
	const backupPath = testInfo.outputPath('ez-chars-backup.json');
	await download.saveAs(backupPath);
	await expect(exportDialog).not.toBeVisible();
	await expect(page.getByRole('button', { name: 'Export Characters' })).toBeFocused();
	expect(downloadCount).toBe(1);

	// 3. Import Flow: Invalid JSON
	let fileChooserPromise = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	let fileChooser = await fileChooserPromise;
	await fileChooser.setFiles({
		name: 'invalid.json',
		mimeType: 'application/json',
		buffer: Buffer.from('not json')
	});
	const importDialog = page.getByRole('dialog', { name: 'Import Characters' });
	await expect(importDialog).toBeVisible();
	await expect(importDialog.getByText('That file is not valid JSON.')).toBeVisible();
	await importDialog.getByRole('button', { name: 'Cancel' }).click();

	// 4. Import Flow: Unsupported data
	fileChooserPromise = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	fileChooser = await fileChooserPromise;
	await fileChooser.setFiles({
		name: 'unsupported.json',
		mimeType: 'application/json',
		buffer: Buffer.from('{"foo":"bar"}')
	});
	await expect(importDialog).toBeVisible();
	await expect(importDialog.getByText('not a supported ez-chars character export')).toBeVisible();
	await importDialog.getByRole('button', { name: 'Cancel' }).click();

	// 5. Import Flow: Merge New with duplicates
	fileChooserPromise = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	fileChooser = await fileChooserPromise;
	await fileChooser.setFiles(backupPath);
	await expect(importDialog).toBeVisible();
	await expect(importDialog.getByText('Ready to import 1 character')).toBeVisible();
	await expect(
		importDialog.getByText('Destructive. Discards your current local list entirely.')
	).toBeVisible();
	await importDialog.getByRole('button', { name: 'Merge New' }).click();
	await expect(
		importDialog.getByText('Merged 0 new characters and skipped 1 duplicate character')
	).toBeVisible();
	await importDialog.getByRole('button', { name: 'Done' }).click();
	await expect(importDialog).not.toBeVisible();

	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				return raw ? JSON.parse(raw).characters.length : undefined;
			}, storageKey)
		)
		.toBe(1);

	// 6. Import Flow: Cancellation explicitly preserving data
	fileChooserPromise = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	fileChooser = await fileChooserPromise;
	await fileChooser.setFiles(backupPath);
	await expect(importDialog).toBeVisible();

	const preCancelStorage = await page.evaluate((key) => localStorage.getItem(key), storageKey);

	// Immediate cancel simulates cancellation while a read remains pending or completes
	await importDialog.getByRole('button', { name: 'Cancel' }).click();
	await expect(importDialog).not.toBeVisible();

	const postCancelStorage = await page.evaluate((key) => localStorage.getItem(key), storageKey);
	expect(postCancelStorage).toBe(preCancelStorage);

	await page.evaluate((key) => localStorage.removeItem(key), storageKey);
	await expect(page.evaluate((key) => localStorage.getItem(key), storageKey)).resolves.toBeNull();

	// 7. Import Flow: Selecting the same file again
	fileChooserPromise = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	fileChooser = await fileChooserPromise;
	await fileChooser.setFiles(backupPath); // Same file!

	await expect(importDialog).toBeVisible();
	await expect(importDialog.getByText('Ready to import 1 character')).toBeVisible();

	// 3. Import Flow: Replace All and Success State
	await importDialog.getByRole('button', { name: 'Replace All' }).click();
	await expect(
		importDialog.getByText('Replaced local characters with 1 imported character')
	).toBeVisible();
	await importDialog.getByRole('button', { name: 'Done' }).click();

	await expect(importDialog).not.toBeVisible();
	await expect(page.getByRole('button', { name: 'Import Characters' })).toBeFocused();

	const seededRow = page
		.locator('tbody tr')
		.filter({ hasText: e2eCharacter.systemData.identity.name });
	await expect(seededRow).toHaveCount(1);
	await expect
		.poll(() =>
			page.evaluate((key) => {
				const raw = localStorage.getItem(key);
				return raw ? JSON.parse(raw).characters[0].meta.schemaVersion : undefined;
			}, storageKey)
		)
		.toBe('dnd5e-2014.schema.v1');

	// 9. Import Flow: Cancellation/reselection while a read remains pending
	fileChooserPromise = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	fileChooser = await fileChooserPromise;
	await fileChooser.setFiles({
		name: 'slow.json',
		mimeType: 'application/json',
		buffer: Buffer.from('')
	});

	await expect(importDialog).toBeVisible();
	await expect(importDialog.getByText('Reading import file...')).toBeVisible();
	await importDialog.getByRole('button', { name: 'Cancel' }).click();
	await expect(importDialog).not.toBeVisible();

	// Proceed to start a new import
	fileChooserPromise = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	fileChooser = await fileChooserPromise;
	await fileChooser.setFiles({
		name: 'unsupported.json',
		mimeType: 'application/json',
		buffer: Buffer.from('{"foo":"bar"}')
	});

	await expect(importDialog).toBeVisible();
	await expect(importDialog.getByText('not a supported ez-chars character export')).toBeVisible();

	// Now resolve the stale read
	await page.evaluate(() => {
		(window as any).__slowTextResolvers.forEach((r: () => void) => r());
	});

	// Verify the dialog hasn't changed its state
	await expect(importDialog.getByText('not a supported ez-chars character export')).toBeVisible();
	await expect(importDialog.getByText('That file is not valid JSON.')).toHaveCount(0);
	await importDialog.getByRole('button', { name: 'Cancel' }).click();
});

test('preserves rejected outdated local data and offers non-destructive recovery', async ({
	page
}) => {
	await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
		key: storageKey,
		value: e2eOutdatedStoredCharacters
	});
	const originalStoredValue = JSON.stringify(e2eOutdatedStoredCharacters);
	await page.goto('/');
	await expect(
		page.getByRole('alert').filter({ hasText: 'Stored character data could not be loaded' })
	).toBeVisible();
	await expect(page.locator('tbody tr').filter({ hasText: 'Tamsin Fen (Player)' })).toHaveCount(1);
	expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(
		originalStoredValue
	);
});

test('exports the entire local collection during partial and zero-match Home filtering', async ({
	page
}, testInfo) => {
	const mixedCharacters = [e2eCharacter, representativeCharacter5e2024, ...shadowdarkExamples];
	await page.addInitScript(
		({ key, characters }) => {
			localStorage.setItem(key, JSON.stringify({ version: 1, characters }));
		},
		{ key: storageKey, characters: mixedCharacters }
	);
	await page.setViewportSize({ width: 1024, height: 768 });
	await page.goto('/ez-chars/');

	const expectedIds = mixedCharacters.map((character) => character.meta.id);
	const search = page.getByRole('searchbox', { name: 'Search Characters', exact: true });
	const shadowdark = page
		.getByRole('group', { name: 'Quick filters: Systems', exact: true })
		.getByRole('button', { name: 'Shadowdark', exact: true });
	const exportButton = page.getByRole('button', { name: 'Export Characters', exact: true });
	const exportDialog = page.getByRole('dialog', { name: 'Export Characters', exact: true });

	const exportAndVerifyIds = async (fileName: string) => {
		await exportButton.click();
		await expect(exportDialog).toBeVisible();
		await expect(exportDialog).toContainText(
			`Are you sure you want to export all ${mixedCharacters.length} characters to a JSON file?`
		);
		const downloadPromise = page.waitForEvent('download');
		await exportDialog.getByRole('button', { name: 'Export', exact: true }).click();
		const download = await downloadPromise;
		const outputPath = testInfo.outputPath(fileName);
		await download.saveAs(outputPath);
		await expect(exportDialog).not.toBeVisible();
		await expect(exportButton).toBeFocused();

		const parsed = JSON.parse(await readFile(outputPath, 'utf8'));
		expect(
			parsed.characters.map((character: { meta: { id: string } }) => character.meta.id)
		).toEqual(expectedIds);
	};

	// Partial match (1 of 5 visible)
	await shadowdark.click();
	await search.fill('nell');
	await expect(page.getByRole('button', { name: 'Open Nell Reed', exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: /^Open / })).toHaveCount(1);
	await exportAndVerifyIds('partial-filter-export.json');

	// Zero matches (0 of 5 visible)
	await search.fill('zz-no-match');
	await expect(
		page
			.getByRole('status')
			.filter({ hasText: 'No characters match. Clear search or reset systems.' })
	).toBeVisible();
	await expect(page.getByRole('button', { name: /^Open / })).toHaveCount(0);
	await exportAndVerifyIds('zero-match-export.json');
});
