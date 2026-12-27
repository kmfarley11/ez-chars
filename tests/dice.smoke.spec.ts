import { readFile } from 'node:fs/promises';
import { test, expect, type Locator, type Page } from '@playwright/test';
import { getHomeFilterControls } from './fixtures/homeFilters';
import { installBrowserErrorGuard, expectNoBrowserErrors } from './browserTestGuards';

const home = '/ez-chars/';
const tamsin = home + 'charsheets/5e?id=char-5e-2014-wizard';
const mira = home + 'charsheets/5e2024?id=char-5e-2024-representative';
const vale = home + 'charsheets/shadowdark?id=char-shadowdark-crawler';
const dice = (page: Page) => page.getByRole('button', { name: 'Dice', exact: true });
const tray = (page: Page) => page.getByRole('group', { name: 'Dice tray' });
// Check for occlusion without sending an outside tap that could dismiss the popover.
async function expectReachable(button: Locator) {
	await button.scrollIntoViewIfNeeded();
	await expect
		.poll(() =>
			button.evaluate((element) => {
				const { left, top, width, height } = element.getBoundingClientRect();
				return element.contains(document.elementFromPoint(left + width / 2, top + height / 2));
			})
		)
		.toBe(true);
}
const roll = async (page: Page, sides: number) => {
	const button = tray(page).getByRole('button', { name: `Roll d${sides}`, exact: true });
	await button.click();
	const status = tray(page).getByRole('status');
	await expect(status.getByText(`Rolled d${sides}`, { exact: true })).toBeVisible();
	const value = Number(await status.getByText(/^\d+$/).innerText());
	expect(value).toBeGreaterThanOrEqual(1);
	expect(value).toBeLessThanOrEqual(sides);
};

test.beforeEach(({ page }) => {
	installBrowserErrorGuard(page);
});
test.afterEach(({ page }) => {
	expectNoBrowserErrors(page);
});

test('Home rolls preserve filters and the exported characters', async ({ page }, info) => {
	test.setTimeout(30000);
	await page.goto(home);
	async function backup(file: string) {
		await page.getByRole('button', { name: 'Export Characters', exact: true }).click();
		const download = page.waitForEvent('download');
		await page
			.getByRole('dialog', { name: 'Export Characters' })
			.getByRole('button', { name: 'Export', exact: true })
			.click();
		const path = info.outputPath(file);
		await (await download).saveAs(path);
		return JSON.parse(await readFile(path, 'utf8')).characters;
	}
	const before = await backup('before.json');
	expect(before.length).toBeGreaterThan(0);
	const { search, dnd2014, dnd2024 } = getHomeFilterControls(page);
	await search.fill('Tamsin');
	await dnd2014.click();
	await dnd2024.click();
	await dice(page).press('Enter');
	await roll(page, 20);
	await roll(page, 20);
	await expect(tray(page).getByRole('status')).toContainText('Roll 2.');
	await page.keyboard.press('Escape');
	await expect(dice(page)).toBeFocused();
	await expect(search).toHaveValue('Tamsin');
	await expect(dnd2014).toHaveAttribute('aria-pressed', 'true');
	await expect(dnd2024).toHaveAttribute('aria-pressed', 'true');
	await page.getByRole('button', { name: 'Open Tamsin Fen (Player)', exact: true }).click();
	await expect(page).toHaveURL(tamsin);
	await expect(dice(page)).toHaveText('');
	await dice(page).click();
	await roll(page, 10);
	await page.goto(home + 'charsheets/5e?id=char-bryltin');
	await expect(dice(page)).toHaveText('');
	await expect(tray(page)).toBeHidden();
	await dice(page).click();
	await roll(page, 8);
	await page.goto(mira);
	await expect(dice(page)).toHaveText('');
	await expect(tray(page)).toBeHidden();
	await page.goto(home);
	expect(await backup('after.json')).toEqual(before);
});

test('Dice floats over the wide outline without resizing it or the icon rail', async ({ page }) => {
	await page.setViewportSize({ width: 1366, height: 768 });
	await page.goto(tamsin);
	const nav = page.getByRole('navigation', { name: 'Character sheet navigation' });
	const collapse = nav.getByRole('button', { name: 'Minify sheet outline' });
	await expect(collapse).toBeVisible();

	for (const expanded of [true, false]) {
		const before = await nav.boundingBox();
		await dice(page).click();
		await roll(page, 20);
		expect(await nav.boundingBox()).toEqual(before);
		const panel = (await tray(page).boundingBox())!;
		if (expanded) {
			expect(panel.x).toBeLessThan(before!.x + before!.width);
			await nav.evaluate((el) => el.scrollTo(0, el.scrollHeight));
			const last = nav.getByRole('button').last();
			await expectReachable(last);
			const box = (await last.boundingBox())!;
			expect(box.y + box.height).toBeLessThanOrEqual(panel.y);
		} else {
			expect(panel.x).toBeGreaterThanOrEqual(before!.x + before!.width);
		}
		await page.keyboard.press('Escape');
		await expect(tray(page)).toBeHidden();
		expect(await nav.boundingBox()).toEqual(before);
		if (expanded) await collapse.click();
	}
});

test.describe('phone', () => {
	test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });
	test('the outline and Rules stay clear and scrolling preserves a roll', async ({ page }) => {
		await page.setViewportSize({ width: 740, height: 360 });
		await page.goto(tamsin);
		const nav = page.getByRole('navigation', { name: 'Character sheet navigation' });
		await expect(nav).toBeVisible();
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		await dice(page).tap();
		await roll(page, 20);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
		const last = nav.getByRole('button').last();
		await expectReachable(last);
		const box = (await last.boundingBox())!;
		expect(box.y + box.height).toBeLessThanOrEqual((await dice(page).boundingBox())!.y);
		await expectReachable(page.getByRole('button', { name: 'Rules', exact: true }));
		const bottom = await page.evaluate(() => scrollY);
		await page.evaluate(() => window.scrollBy(0, -200));
		await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(bottom);
		await expect(tray(page).getByRole('status')).toContainText('Rolled d20');
		const position = await page.evaluate(() => scrollY);
		await dice(page).tap();
		expect(await page.evaluate(() => scrollY)).toBe(position);
	});
	test('roll while reading Vale, then close the tray before Detail', async ({ page }) => {
		await page.goto(vale);
		await page.getByRole('button', { name: /Open Longsword strike/i }).tap();
		const dialog = page.getByRole('dialog');
		await expect(dialog.getByText(/\+4 to hit/).first()).toBeVisible();
		await expect(dice(page)).toHaveCount(1);
		await dice(page).tap();
		await roll(page, 8);
		const sword = dialog.getByText(/\+4 to hit/).first();
		const attack = (await sword.boundingBox())!;
		expect(attack.y + attack.height).toBeLessThan((await tray(page).boundingBox())!.y);
		const close = dialog.getByRole('button', { name: 'Close', exact: true });
		await expectReachable(close);
		await page.setViewportSize({ width: 740, height: 360 });
		await sword.scrollIntoViewIfNeeded();
		await expect(sword).toBeInViewport();
		const tools = (await tray(page).boundingBox())!;
		expect(tools.x + tools.width).toBeLessThanOrEqual((await dialog.boundingBox())!.x);
		await expectReachable(close);
		await page.keyboard.press('Escape');
		await expect(tray(page)).toBeHidden();
		await expect(dialog).toBeVisible();
		await expect(dice(page)).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
		await expect(dice(page)).toHaveCount(1);
	});

	for (const [name, url, move] of [
		['2014', tamsin, 'Shatter'],
		['2024', mira, 'Scorching Ray']
	]) {
		test(name + ' Browse retains the action while rolling', async ({ page }) => {
			await page.goto(url);
			const actions = page.getByRole('region', { name: /^Runtime actions$/i });
			await actions.getByRole('button', { name: /Browse all/ }).tap();
			const dialog = page.getByRole('dialog', { name: /Runtime actions/i });
			const text = dialog.getByText(move, { exact: true }).first();
			await text.scrollIntoViewIfNeeded();
			await dice(page).tap();
			await roll(page, 6);
			const moveText = (await text.boundingBox())!;
			expect(moveText.y + moveText.height).toBeLessThan((await tray(page).boundingBox())!.y);
			await dialog.getByRole('heading', { name: /Runtime actions/i }).tap();
			await expect(tray(page)).toBeHidden();
			await expect(text).toBeInViewport();
		});
	}

	test('Dice preserves Conditions drafts, Undo and class focus', async ({ page }) => {
		await page.goto(tamsin);
		const live = page.getByRole('region', { name: 'Live state' });
		const draft = live.getByRole('textbox', { name: 'Condition name' });
		await live.getByRole('button', { name: 'Add condition' }).tap();
		await draft.fill('Prone');
		await dice(page).tap();
		await roll(page, 6);
		await page.keyboard.press('Escape');
		await expect(draft).toHaveValue('Prone');
		await live.getByRole('button', { name: 'Save condition' }).tap();
		await live.getByRole('button', { name: /Remove condition .*Prone/ }).tap();
		await dice(page).tap();
		await roll(page, 4);
		await dice(page).tap();
		await live.getByRole('button', { name: 'Undo' }).tap();
		await expect(live.getByRole('button', { name: /Edit condition .*Prone/ })).toBeVisible();
		await page.getByRole('button', { name: 'Edit identity →' }).tap();
		const wizard = page
			.getByRole('region', { name: 'Classes', exact: true })
			.getByRole('button', { name: /^Open Wizard/ });
		await wizard.tap();
		await page.keyboard.press('Escape');
		await expect(wizard).toBeFocused();
	});
});
