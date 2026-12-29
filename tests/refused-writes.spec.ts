import { expect, test, type Page } from '@playwright/test';
import { wizard5e2014 } from '../src/fixtures/characters-5e2014';
import { refuseCharacterWrites, savedBytes, storageKey } from './characterWriteFault';

const home = '/ez-chars/';
const sheet = home + 'charsheets/5e?id=' + wizard5e2014.meta.id;
const button = (page: Page, name: string | RegExp) =>
	page.getByRole('button', { name, exact: true }).filter({ visible: true });
const hp = (page: Page) => button(page, /^Edit Current HP /);
const search = (page: Page) => page.getByRole('searchbox', { name: 'Search Runtime actions' });
const tamsin = (page: Page) => button(page, 'Open Tamsin Fen (Player)');

async function open(
	page: Page,
	url: string,
	original = JSON.stringify({ version: 1, characters: [wizard5e2014] })
) {
	await page.addInitScript(
		({ key, original }) => {
			if (localStorage.getItem(key) === null) localStorage.setItem(key, original);
		},
		{ key: storageKey, original }
	);
	await page.goto(url);
	await expect(url === sheet ? hp(page) : tamsin(page)).toBeVisible();
}

type Journey = {
	name: string;
	url: string;
	attempt: (page: Page) => Promise<void>;
	retry: (page: Page) => Promise<void>;
	changed: (page: Page) => Promise<void>;
};
const journeys: Journey[] = [
	{
		name: 'HP',
		async retry(page) {
			await expect(page.getByRole('spinbutton', { name: 'Current HP', exact: true })).toHaveValue(
				'19'
			);
			await button(page, 'Confirm Current HP').click();
		},
		url: sheet,
		async attempt(page) {
			await hp(page).click();
			await page.getByRole('spinbutton', { name: 'Current HP', exact: true }).fill('19');
			await button(page, 'Confirm Current HP').click();
		},
		async changed(page) {
			await expect(hp(page)).toHaveAccessibleName('Edit Current HP 19');
		}
	},
	{
		name: 'new action',
		async retry(page) {
			const dialog = page.getByRole('dialog', { name: 'Review action' });
			await expect(dialog.getByLabel('Name')).toHaveValue('Signal guard');
			await dialog.getByRole('button', { name: 'Confirm Action' }).click();
		},
		url: sheet,
		async attempt(page) {
			await search(page).fill('Signal guard');
			await button(page, 'Add action').click();
			await button(page, /Create custom action/).click();
			const dialog = page.getByRole('dialog', { name: 'Review action' });
			await dialog.getByLabel('Name').fill('Signal guard');
			await dialog.getByLabel('Timing').selectOption('action');
			await dialog.getByLabel('Category').selectOption('effect');
			await dialog.getByRole('button', { name: 'Confirm Action' }).click();
		},
		async changed(page) {
			await search(page).fill('Signal guard');
			await expect(button(page, 'Open Signal guard')).toBeVisible();
		}
	},
	{
		name: 'resync',
		async retry(page) {
			await expect(page.getByRole('list', { name: 'Runtime actions' })).toContainText(
				'Cantrip (no slot)'
			);
			await this.attempt(page);
		},
		url: sheet,
		async attempt(page) {
			await search(page).fill('Fire Bolt');
			await button(page, 'Source actions for Fire Bolt').click();
			page.once('dialog', (dialog) => dialog.accept());
			await button(page, 'Resync from source').click();
		},
		async changed(page) {
			await search(page).fill('Fire Bolt');
			await expect(page.getByText(/Action · 120 ft · \+5 spell attack/).first()).toBeVisible();
		}
	},
	{
		name: 'create',
		async retry(page) {
			await expect(button(page, 'Create Character')).toBeFocused();
			await expect(tamsin(page)).toBeVisible();
			await this.attempt(page);
		},
		url: home,
		async attempt(page) {
			await button(page, 'Create Character').click();
			await button(page, 'Create New 2014 5e Character').click();
		},
		async changed(page) {
			await expect(page.getByRole('main', { name: '2014 character sheet' })).toBeVisible();
		}
	},
	{
		name: 'delete',
		async retry(page) {
			await expect(page.getByRole('dialog', { name: 'Delete character' })).toBeVisible();
			await button(page, 'Delete').click();
		},
		url: home,
		async attempt(page) {
			await button(page, 'Delete Tamsin Fen (Player)').click();
			await button(page, 'Delete').click();
		},
		async changed(page) {
			await expect(tamsin(page)).toHaveCount(0);
		}
	},
	...(['Merge New', 'Replace All'] as const).map((mode): Journey => ({
		name: mode,
		async retry(page) {
			await expect(
				page.getByRole('dialog', { name: 'Import Characters' }).getByRole('alert')
			).toContainText('Import was not saved');
			await expect(button(page, 'Done')).toHaveCount(0);
			await button(page, mode).click();
		},
		url: home,
		async attempt(page) {
			const backup = structuredClone(wizard5e2014);
			backup.meta.id = 'test-import';
			backup.systemData.identity.name = 'Test import';
			const chooser = page.waitForEvent('filechooser');
			await button(page, 'Import Characters').click();
			await (
				await chooser
			).setFiles({
				name: 'test.json',
				mimeType: 'application/json',
				buffer: Buffer.from(
					JSON.stringify({
						version: 1,
						kind: 'ez-chars.character-export',
						exportedAt: '2026-12-27T00:00:00.000Z',
						characters: [backup]
					})
				)
			});
			await button(page, mode).click();
		},
		async changed(page) {
			await expect(page.getByRole('dialog', { name: 'Import Characters' })).toContainText(
				mode === 'Merge New'
					? 'Merged 1 new character'
					: 'Replaced local characters with 1 imported character'
			);
			await button(page, 'Done').click();
			await expect(button(page, 'Import Characters')).toBeFocused();
			await expect(tamsin(page)).toHaveCount(mode === 'Merge New' ? 1 : 0);
			await expect(button(page, 'Open Test import')).toBeVisible();
		}
	}))
];

for (const journey of journeys) {
	test(journey.name + ' survives only a successful write', async ({ page }) => {
		await open(page, journey.url);
		const before = await savedBytes(page);
		expect(before).toBeTruthy();
		await refuseCharacterWrites(page, 'once');
		await journey.attempt(page);
		expect(await savedBytes(page)).toBe(before);
		await expect(
			page.getByRole('alert').filter({ hasText: /could not save|was not saved/i })
		).toBeVisible();
		await journey.retry(page);
		await journey.changed(page);
		await expect(
			page.getByRole('alert').filter({ hasText: /could not save|was not saved/i })
		).toHaveCount(0);
		const after = await savedBytes(page);
		expect(after).toBeTruthy();
		expect(after !== before).toBe(true);
		await page.reload();
		if (journey.url === sheet || journey.name === 'create') await journey.changed(page);
		else await expect(button(page, 'Create Character')).toBeVisible();
		expect((await savedBytes(page)) === after).toBe(true);
	});
}

test('2014 Inspiration reverses a refused tap and a quick note remains editable', async ({
	page
}) => {
	await open(page, sheet);
	const box = page.getByRole('checkbox', { name: 'Inspiration' });
	const before = await savedBytes(page);
	await refuseCharacterWrites(page, 'once');
	await box.click();
	await expect(box).not.toBeChecked();
	await expect(page.getByRole('alert').filter({ hasText: /could not save/i })).toBeVisible();
	expect(await savedBytes(page)).toBe(before);
	await box.click();
	await expect(box).toBeChecked();
	await button(page, 'Add quick note').click();
	const draft = page.getByRole('textbox', { name: 'Note', exact: true });
	await draft.fill('Keep the map.');
	await refuseCharacterWrites(page, 'once');
	await button(page, 'Save').click();
	await expect(page.getByRole('dialog').getByRole('alert')).toContainText('storage');
	await expect(draft).toHaveValue('Keep the map.');
	await button(page, 'Save').click();
	await expect(
		page.getByText('Keep the map.', { exact: true }).filter({ visible: true })
	).toHaveCount(1);
	await page.reload();
	await expect(box).toBeChecked();
	expect((await savedBytes(page))?.split('Keep the map.')).toHaveLength(2);
});

for (const command of ['delete', 'Replace All', 'Merge New']) {
	test('cancel refused ' + command + ' restores focus and original data', async ({ page }) => {
		await open(page, home);
		const original = await savedBytes(page);
		const trigger = button(
			page,
			command === 'delete' ? 'Delete Tamsin Fen (Player)' : 'Import Characters'
		);
		const journey = journeys.find((j) => j.name === command)!;
		await refuseCharacterWrites(page, 'once');
		await journey.attempt(page);
		await expect(page.getByRole('dialog').getByRole('alert')).toBeVisible();
		await button(page, 'Cancel').click();
		await expect(trigger).toBeFocused();
		await page.reload();
		await expect(tamsin(page)).toBeVisible();
		expect(await savedBytes(page)).toBe(original);
	});
}

test('a refused pin stays actionable inside Other Gear Browse', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await open(page, sheet);
	await button(page, 'Full sheet').click();
	await button(page, 'Browse and search all 14 items').click();
	const dialog = page.getByRole('dialog', { name: 'Other Gear', exact: true });
	const pin = dialog.getByRole('button', { name: /^Pin Ferryman/ });
	const before = await savedBytes(page);
	await refuseCharacterWrites(page, 'once');
	await pin.click();
	await expect(dialog.getByRole('alert')).toContainText(/save/i);
	await expect(pin).toHaveAttribute('aria-pressed', 'false');
	await expect(pin).toBeFocused();
	expect((await savedBytes(page)) === before).toBe(true);
	await pin.click();
	await expect(dialog.getByRole('alert')).toHaveCount(0);
	await expect(dialog.getByRole('button', { name: /^Unpin Ferryman/ })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
});

test('independent HP and quick notes survive mixed reload and a clean JSON restore', async ({
	page,
	browser
}, testInfo) => {
	test.setTimeout(60000);
	const examples = [
		{ url: sheet, value: '19', add: 'Add quick note', note: 'Wait under the arch.' },
		{
			url: home + 'charsheets/5e2024?id=char-5e-2024-representative',
			value: '18',
			add: 'Add Quick Notes',
			note: 'Scout the ford.'
		},
		{
			url: home + 'charsheets/shadowdark?id=char-shadowdark-crawler',
			value: '5',
			add: 'Add Quick notes',
			note: 'Check the gate.'
		}
	];
	const edit = (p: Page) => button(p, /^Edit Current HP\b/);
	const input = (p: Page) => p.getByRole('spinbutton', { name: 'Current HP', exact: true });
	for (const { url, value, add, note } of examples) {
		await page.goto(url);
		await edit(page).click();
		await input(page).fill(value);
		const confirm = button(page, 'Confirm Current HP');
		const before = await savedBytes(page);
		await refuseCharacterWrites(page, 'once');
		await confirm.click();
		await expect(
			page.getByRole('alert').filter({ hasText: /could not save|was not saved/i })
		).toBeVisible();
		await expect(input(page)).toHaveValue(value);
		expect((await savedBytes(page)) === before).toBe(true);
		await confirm.click();
		await expect(edit(page)).toBeVisible();
		await button(page, add).click();
		const dialog = page.getByRole('dialog').filter({ visible: true });
		const draft = dialog.getByRole('textbox', { name: 'Note', exact: true });
		await draft.fill(note);
		const save = dialog.getByRole('button', { name: /^(Save|Add note)$/ });
		await refuseCharacterWrites(page, 'once');
		await save.click();
		await expect(dialog.getByRole('alert')).toContainText('storage');
		await expect(draft).toHaveValue(note);
		await save.click();
		await expect(dialog).toHaveCount(0);
	}
	const verify = async (p: Page) => {
		for (const { url, value, note } of examples) {
			await p.goto(url);
			if (url === sheet) await button(p, /^Notes \(\d+\)$/).click();
			await expect(
				p.getByText(note, { exact: true }).filter({ visible: true }).first()
			).toBeVisible();
			await edit(p).click();
			await expect(input(p)).toHaveValue(value);
			await p.keyboard.press('Escape');
		}
	};
	await verify(page);
	await page.goto(home);
	await button(page, 'Export Characters').click();
	const pending = page.waitForEvent('download');
	await button(page, 'Export').click();
	const path = testInfo.outputPath('mixed.json');
	await (await pending).saveAs(path);
	const clean = await browser.newPage();
	try {
		await clean.goto(home);
		await expect(button(clean, 'Import Characters')).toBeVisible();
		await clean
			.getByLabel('Choose character import JSON file', { exact: true })
			.setInputFiles(path);
		await button(clean, 'Replace All').click();
		await button(clean, 'Done').click();
		await verify(clean);
	} finally {
		await clean.close();
	}
});

for (const recovery of [false, true]) {
	test(
		(recovery ? 'recovery' : 'examples') + ' reset keeps the dialog open for retry',
		async ({ page }) => {
			await open(page, home, recovery ? ' {"version":1,"characters":[{}]}\n' : undefined);
			await button(page, recovery ? 'Reset stored data' : 'Reset example characters').click();
			const confirm = button(page, recovery ? 'Confirm reset' : 'Reset examples');
			const before = await savedBytes(page);
			await refuseCharacterWrites(page, 'once');
			await confirm.click();
			await expect(page.getByRole('dialog').getByRole('alert')).toContainText(/sav/);
			expect((await savedBytes(page)) === before).toBe(true);
			await confirm.click();
			await expect(button(page, 'Open Vale Flint (Player)')).toBeVisible();
			await page.reload();
			await expect(button(page, 'Open Vale Flint (Player)')).toBeVisible();
		}
	);
}
