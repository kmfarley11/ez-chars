import { expect, test, type Locator } from '@playwright/test';
import { shadowdarkExamples } from '../src/fixtures/characters-shadowdark';
import { installBrowserErrorGuard, expectNoBrowserErrors } from './browserTestGuards';

const storageKey = 'ez-chars.characters.v1';
const path = (name: string) => '/ez-chars/charsheets/shadowdark?id=char-shadowdark-' + name;
test.beforeEach(({ page }) => installBrowserErrorGuard(page));
test.afterEach(({ page }) => expectNoBrowserErrors(page));

test('the outline and visible panels follow the same order across sheet sizes', async ({
	page
}) => {
	const labels = [
		'Identity & progression',
		'Live state',
		'Abilities',
		'Talents & spells',
		'Carried gear',
		'Journal'
	];
	await page.goto(path('crawler'));
	const sheet = page.getByRole('main', { name: 'Shadowdark character sheet' });
	const outline = page.getByRole('navigation', { name: 'Character sheet navigation' });
	await expect(sheet).toBeVisible();
	await expect(sheet.getByRole('heading', { level: 1, name: 'Vale Flint (Player)' })).toBeVisible();
	await expect(sheet.getByText('Shadowdark', { exact: true })).toBeVisible();
	expect((await outline.boundingBox())!.x).toBe(0);
	const labeledSections = page.getByRole('list', { name: 'Character sections' });
	if (!(await labeledSections.isVisible())) {
		await outline.getByRole('button', { name: 'Show labeled sheet outline' }).click();
	}
	await expect(labeledSections.getByRole('button')).toHaveText(labels);
	const dialog = page.getByRole('dialog', { name: 'Sheet outline' });
	if (await dialog.isVisible())
		await dialog.getByRole('button', { name: 'Return to sheet' }).click();
	const panels = sheet.getByRole('button', { name: /^Collapse / });
	await expect(panels).toHaveCount(labels.length);
	for (const [index, label] of labels.entries()) {
		await expect(panels.nth(index)).toHaveAccessibleName('Collapse ' + label);
	}
});

test('panel subcontainers scale from one to two to three columns as the sheet widens', async ({
	page
}) => {
	await page.goto(path('crawler'));
	const sheet = page.getByRole('main', { name: 'Shadowdark character sheet' });
	const panels = sheet.getByRole('button', { name: /^Collapse / });
	const box = async (index: number) => (await panels.nth(index).boundingBox())!;
	const expectSameRow = (left: { x: number; y: number }, right: { x: number; y: number }) => {
		expect(Math.abs(right.y - left.y)).toBeLessThanOrEqual(2);
		expect(right.x).toBeGreaterThan(left.x);
	};

	await page.setViewportSize({ width: 390, height: 844 });
	await expect(panels).toHaveCount(6);
	expect((await box(1)).y).toBeGreaterThan((await box(0)).y);
	expect((await box(2)).y).toBeGreaterThan((await box(1)).y);

	await page.setViewportSize({ width: 1280, height: 900 });
	const desktopRow1 = [await box(0), await box(1)];
	expectSameRow(desktopRow1[0], desktopRow1[1]);
	expect((await box(2)).y).toBeGreaterThan(desktopRow1[0].y);

	await page.setViewportSize({ width: 1600, height: 900 });
	const wideWidth1600 = (await sheet.boundingBox())!.width;
	const wideRow1 = [await box(0), await box(1), await box(2)];
	expectSameRow(wideRow1[0], wideRow1[1]);
	expectSameRow(wideRow1[1], wideRow1[2]);
	const wideRow2 = [await box(3), await box(4), await box(5)];
	expect(wideRow2[0].y).toBeGreaterThan(wideRow1[0].y);
	expectSameRow(wideRow2[0], wideRow2[1]);
	expectSameRow(wideRow2[1], wideRow2[2]);

	await page.setViewportSize({ width: 1920, height: 1080 });
	const wideWidth1920 = (await sheet.boundingBox())!.width;
	expect(wideWidth1920).toBeGreaterThan(wideWidth1600 + 250);
});

test('identity labels isolate their own field while an ability keeps its score and modifier', async ({
	page
}) => {
	await page.addInitScript(
		({ key, value }) => {
			if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(value));
		},
		{ key: storageKey, value: { version: 1, characters: shadowdarkExamples } }
	);
	await page.goto(path('crawler'));
	for (const label of [
		'Name',
		'Class',
		'Level',
		'Title',
		'Ancestry',
		'Background',
		'Deity',
		'Alignment',
		'XP'
	]) {
		const trigger = page.getByRole('button', { name: 'View ' + label + ' details', exact: true });
		await trigger.click();
		const detail = page.getByRole('dialog', { name: label, exact: true });
		await expect(detail.getByRole('button', { name: 'Edit ' + label, exact: true })).toBeVisible();
		await expect(detail.getByRole('button', { name: /^Edit / })).toHaveCount(1);
		await detail.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(trigger).toBeFocused();
	}

	await expect(page.getByText('+2', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'View Score details', exact: true }).first().click();
	const strength = page.getByRole('dialog', { name: 'Strength', exact: true });
	await expect(strength).toContainText('Manual +2');
	await expect(strength.getByRole('button', { name: 'Edit Score', exact: true })).toBeVisible();
	await expect(strength.getByRole('button', { name: 'Edit Modifier', exact: true })).toBeVisible();
	await strength.getByRole('button', { name: 'Edit Score', exact: true }).click();
	await strength.getByRole('spinbutton', { name: 'Score' }).fill('16');
	await strength.getByRole('button', { name: 'Save Score', exact: true }).click();
	await expect(strength).toContainText('Manual +2');
	await strength.getByRole('button', { name: 'Use calculation' }).click();
	await expect(strength).toContainText('Calculated +3');
	await page.keyboard.press('Escape');
	await expect(
		page.getByRole('button', { name: 'View Score details', exact: true }).first()
	).toBeFocused();
	await page.reload();
	await expect(page.getByText('+3', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'View Modifier details', exact: true }).first().click();
	await strength.getByRole('button', { name: 'Restore manual +2' }).click();
	await expect(strength).toContainText('Manual +2');
});

test('vitals precede capabilities and coins share the first row of carried gear', async ({
	page
}) => {
	await page.goto(path('crawler'));
	const field = (name: string) =>
		page.getByRole('button', { name: 'View ' + name + ' details', exact: true });
	const top = async (locator: Locator) => {
		await expect(locator).toBeVisible();
		return (await locator.boundingBox())!.y;
	};
	const hp = await top(page.getByRole('button', { name: 'Edit Current HP', exact: true }));
	const capabilities = await top(page.getByRole('heading', { name: 'Capabilities', exact: true }));
	for (const label of ['Max HP', 'AC']) {
		const position = await top(field(label));
		expect(position).toBeGreaterThan(hp);
		expect(position).toBeLessThan(capabilities);
	}
	const gold = await top(field('GP'));
	expect(await top(field('SP'))).toBeCloseTo(gold, 0);
	expect(await top(field('CP'))).toBeCloseTo(gold, 0);
	expect(gold).toBeLessThan(await top(page.getByRole('heading', { name: 'Carried slots' })));
});

test('a new Shadowdark character saves identity and recovers from a wrong or missing sheet', async ({
	page
}) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Create Character', exact: true }).click();
	await page.getByRole('button', { name: 'Create New Shadowdark Character' }).click();
	await expect(page.getByRole('main', { name: 'Shadowdark character sheet' })).toBeVisible();
	const href = page.url();
	const id = new URL(page.url()).searchParams.get('id')!;
	const editHp = page.getByRole('button', { name: 'Edit Current HP', exact: true });
	const hp = page.getByRole('spinbutton', { name: 'Current HP', exact: true });
	for (const [draft, expected] of [
		['', '0'],
		['0', '']
	]) {
		await editHp.click();
		await expect(hp).toHaveValue(draft);
		await hp.fill(expected);
		await page.getByRole('button', { name: 'Confirm Current HP' }).click();
	}
	await page.reload();
	await editHp.click();
	await expect(hp).toHaveValue('');
	await hp.press('Escape');
	await page.getByRole('button', { name: 'View Name details', exact: true }).click();
	const dialog = page.getByRole('dialog');
	await dialog.getByRole('button', { name: 'Edit Name', exact: true }).click();
	await dialog.getByRole('textbox', { name: 'Name', exact: true }).fill('River scout');
	await dialog.getByRole('button', { name: 'Save Name', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await page.reload();
	await expect(page.getByRole('heading', { name: 'River scout', exact: true })).toBeVisible();
	await page.goto('/ez-chars/charsheets/5e2024?id=' + id);
	await expect(page.getByRole('heading', { name: 'Different character system.' })).toBeVisible();
	await page.getByRole('link', { name: 'Open matching sheet' }).click();
	await expect(page).toHaveURL(href);
	await page.goto(path('missing'));
	await expect(page.getByRole('heading', { name: 'Character not found.' })).toBeVisible();
});

test('a hireling keeps ability choices, notes, HP and gear through mixed backup restore', async ({
	page
}, info) => {
	test.setTimeout(30000);
	await page.goto(path('hireling'));
	const button = (name: string) => page.getByRole('button', { name, exact: true });
	const dialog = page.getByRole('dialog').filter({ visible: true });
	const edit = async (label: string, value: string) => {
		await button('Edit ' + label).click();
		await dialog.getByRole('spinbutton', { name: label, exact: true }).fill(value);
		await button('Save ' + label).click();
	};
	const strength = button('View Modifier details').first();
	const dexterity = button('View Modifier details').nth(1);
	await expect(page.getByRole('img', { name: /score missing/ })).toHaveCount(6);
	await strength.click();
	await edit('Score', '16');
	await edit('Modifier', '2');
	await button('Use calculation').click();
	const notes = [
		['Score', 'Rolled at creation'],
		['Modifier', 'Ring effect']
	];
	for (const [field, text] of notes) {
		await button('Add note for ' + field).click();
		await dialog.getByRole('textbox', { name: 'Text (optional)', exact: true }).fill(text);
		await button('Save note').click();
	}
	await button('Close').click();
	await dexterity.click();
	await edit('Modifier', '0');
	await expect(dialog).toContainText('Manual +0');
	await button('Close').click();
	await page.getByRole('button', { name: 'Edit Current HP', exact: true }).click();
	await page.getByRole('spinbutton', { name: 'Current HP', exact: true }).fill('1');
	await page.getByRole('button', { name: 'Confirm Current HP' }).click();
	await page.getByRole('button', { name: 'Add Quick notes', exact: true }).click();
	await page.getByRole('textbox', { name: 'Note', exact: true }).fill('Meet at the ford.');
	await page.getByRole('button', { name: 'Add note', exact: true }).click();
	await page.getByRole('button', { name: 'Add Gear', exact: true }).click();
	await page.getByRole('textbox', { name: 'Item name' }).fill('Ford marker');
	await page.getByRole('button', { name: 'Add item', exact: true }).click();
	await page.goto('/');
	await page.getByRole('button', { name: 'Export Characters' }).click();
	const pending = page.waitForEvent('download');
	await page.getByRole('dialog').getByRole('button', { name: 'Export', exact: true }).click();
	const file = info.outputPath('three-systems.json');
	await (await pending).saveAs(file);
	// Diverge from the backup so a no-op restore cannot pass.
	await page.goto(path('hireling'));
	await strength.click();
	await button('Restore manual +2').click();
	await expect(dialog).toContainText('Manual +2');
	await button('Close').click();
	await page.goto('/');
	const chooser = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	await (await chooser).setFiles(file);
	await page.getByRole('button', { name: 'Replace All' }).click();
	await page.getByRole('button', { name: 'Done', exact: true }).click();
	await expect(
		page.getByRole('button', { name: 'Open Bryltin Brewhammer (NPC)', exact: true })
	).toBeVisible();
	await expect(page.getByRole('button', { name: 'Open Mira (Player)', exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Open Nell Reed (NPC)', exact: true }).click();
	await expect(page.getByText('+3', { exact: true })).toBeVisible();
	await page.reload();
	await expect(page.getByRole('img', { name: /score missing/ })).toHaveCount(5);
	await expect(page.getByRole('img', { name: /Dexterity manual override/ })).toBeVisible();
	await dexterity.click();
	await expect(dialog).toContainText('Manual +0');
	await button('Close').click();
	await strength.click();
	await expect(dialog).toContainText('Calculated +3');
	await expect(button('Restore manual +2')).toBeVisible();
	for (const [field, text] of notes) {
		const region = dialog.getByRole('region', { name: field, exact: true });
		await region.getByRole('button', { name: '1 note', exact: true }).click();
		await expect(region).toContainText(text);
	}
	await button('Close').click();
	await expect(page.getByRole('button', { name: 'Open Meet at the ford.' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Open Ford marker' })).toBeVisible();
	await page.getByRole('button', { name: 'Edit Current HP', exact: true }).click();
	await expect(page.getByRole('spinbutton', { name: 'Current HP', exact: true })).toHaveValue('1');
});

test('a crawler sees the publisher first and keeps the curated outline offline', async ({
	page,
	context
}) => {
	await page.goto(path('crawler'));
	const rules = page.getByRole('button', { name: 'Rules', exact: true });
	const notes = page.getByRole('heading', { name: 'Quick notes', exact: true });
	await notes.scrollIntoViewIfNeeded();
	await expect(rules).toBeInViewport();
	await rules.click();
	const reference = page.getByRole('complementary', { name: 'Rules reference' });
	await expect(
		reference.getByRole('heading', { name: 'Shadowdark RPG Player Quickstart Guide' })
	).toBeVisible();
	const publisher = reference.getByRole('link', { name: 'Open at publisher (external)' });
	const outline = reference.getByText('(External) Document outline', { exact: true });
	const sections = reference.getByRole('list', { name: 'Curated sections' });
	await expect(publisher).toBeVisible();
	await expect(outline).toBeVisible();
	expect((await publisher.boundingBox())!.y).toBeLessThan((await outline.boundingBox())!.y);
	await expect(sections.getByRole('listitem')).toHaveText([
		'Quick reference — page 2',
		'Table of contents — page 6',
		'Characters — page 11',
		'Gear — page 32',
		'Gameplay — page 39',
		'Casting spells — page 52'
	]);
	await outline.click();
	await expect(sections).toBeHidden();
	await expect(publisher).toBeVisible();
	await outline.click();
	await expect(sections).toBeVisible();
	await reference.getByRole('button', { name: 'Close rules reference' }).click();
	await expect(rules).toBeFocused();
	await expect(notes).toBeInViewport();
	for (const [topic, number] of [
		['Gear', 32],
		['Characters', 11],
		['Gameplay', 39]
	]) {
		const trigger = page.getByRole('button', { name: 'References: ' + topic, exact: true });
		await trigger.click();
		const current = sections.getByText(topic + ' — page ' + number, { exact: true });
		await expect(current).toHaveAttribute('aria-current', 'location');
		await expect(page.getByText(/Source not included.*not affiliated/)).toBeVisible();
		await expect(page.getByRole('link', { name: 'Open at publisher (external)' })).toHaveAttribute(
			'href',
			'https://www.thearcanelibrary.com/products/shadowdark-rpg-quickstart-set-pdf'
		);
		if (topic === 'Gear') {
			await context.setOffline(true);
			await expect(page.getByText('Publisher link unavailable offline.')).toBeVisible();
			await expect(current).toBeVisible();
			await context.setOffline(false);
		}
		await page.getByRole('button', { name: 'Close rules reference', exact: true }).click();
		await expect(trigger).toBeFocused();
	}
});

test('a player switches between Quickstart and owned-book citations without losing the topic', async ({
	page,
	context
}) => {
	await page.goto(path('crawler'));
	const trigger = page.getByRole('button', { name: 'References: Gear', exact: true });
	await trigger.click();
	const reference = page.getByRole('complementary', { name: 'Rules reference' });
	const sections = reference.getByRole('list', { name: 'Curated sections' });
	const publisher = reference.getByRole('link', { name: 'Open at publisher (external)' });
	await reference.getByText('Other sources (1)', { exact: true }).click();
	await expect(
		reference.getByText('Reviewed V4-8 copy · Requires your copy', { exact: true })
	).toBeVisible();
	await reference
		.getByRole('button', { name: 'Shadowdark RPG Core Rulebook', exact: true })
		.click();
	await expect(
		reference.getByRole('heading', { name: 'Shadowdark RPG Core Rulebook', exact: true })
	).toBeFocused();
	await expect(publisher).toHaveAttribute(
		'href',
		'https://www.thearcanelibrary.com/products/shadowdark-rpg-pdf'
	);
	await expect(publisher).toHaveAttribute('target', '_blank');
	await expect(reference.getByRole('link', { name: /^Source notices/ })).toHaveAttribute(
		'href',
		/#shadowdark-rpg-core-rulebook$/
	);
	await expect(reference.getByText(/^Requires your copy\. Source not included\./)).toBeVisible();
	await expect(sections.getByRole('listitem')).toHaveText([
		'Quick reference — page 2',
		'Table of contents — page 2 (PDF 6)',
		'Characters — page 11 (PDF 15)',
		'Gear — page 34 (PDF 38)',
		'Casting spells — page 44 (PDF 48)',
		'Gameplay — page 75 (PDF 79)'
	]);
	await expect(sections.getByText('Gear — page 34 (PDF 38)', { exact: true })).toHaveAttribute(
		'aria-current',
		'location'
	);
	await context.setOffline(true);
	await expect(
		reference.getByText('Publisher link unavailable offline.', { exact: true })
	).toBeVisible();
	await expect(sections).toBeVisible();
	await expect(publisher).toHaveCount(0);
	const otherSources = reference.getByText('Other sources (1)', { exact: true });
	await otherSources.click();
	await reference
		.getByRole('button', { name: 'Shadowdark RPG Player Quickstart Guide', exact: true })
		.click();
	await expect(sections.getByText('Gear — page 32', { exact: true })).toHaveAttribute(
		'aria-current',
		'location'
	);
	await context.setOffline(false);
	await expect(reference.getByRole('link', { name: /^Source notices/ })).toHaveAttribute(
		'href',
		/#shadowdark-rpg-player-quickstart-guide$/
	);
	await expect(publisher).toHaveAttribute(
		'href',
		'https://www.thearcanelibrary.com/products/shadowdark-rpg-quickstart-set-pdf'
	);
	await reference.getByRole('button', { name: 'Close rules reference', exact: true }).click();
	await expect(trigger).toBeFocused();
});

test('a dense collection keeps an individual spell note after keyboard edit and reload', async ({
	page
}) => {
	await page.addInitScript(
		({ key, value }) => {
			if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(value));
		},
		{ key: storageKey, value: { version: 1, characters: shadowdarkExamples } }
	);
	await page.goto(path('saturated'));
	const collection = page.getByRole('region', { name: 'Spells', exact: true });
	await expect(collection).toBeVisible();
	const talents = page.getByRole('region', { name: 'Talents', exact: true });
	const talentBox = (await talents.boundingBox())!;
	const spellBox = (await collection.boundingBox())!;
	const width = page.viewportSize()!.width;
	if ((width >= 1280 && width < 1424) || width >= 1680) {
		expect(spellBox.y).toBeCloseTo(talentBox.y, 0);
		expect(spellBox.x).toBeGreaterThan(talentBox.x);
	} else if (width <= 480) {
		expect(spellBox.y).toBeGreaterThan(talentBox.y);
	}
	const browse = collection.getByRole('button', { name: 'Browse all 18 items' });
	if (await browse.isVisible()) await browse.click();
	const search = page.getByRole('searchbox', { name: 'Search Spells', exact: true });
	await search.fill('glyph 17');
	const row = page.getByRole('button', { name: 'Open Survey glyph 17', exact: true });
	await row.press('Enter');
	const dialog = page.getByRole('dialog', { name: 'Survey glyph 17', exact: true });
	await dialog.getByRole('button', { name: 'Add note for Name' }).click();
	await dialog.getByRole('textbox', { name: 'Text (optional)' }).fill('Watch the stair.');
	await dialog.getByRole('button', { name: 'Save note', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(row).toBeFocused();
	await page.reload();
	await expect(collection).toBeVisible();
	if (await browse.isVisible()) await browse.click();
	await search.fill('glyph 17');
	await expect(page.getByRole('listitem').filter({ has: row })).toContainText('1 note');
});
