import { expect, test, type Page } from '@playwright/test';

const story = '/iframe.html?id=application-dice-tray--playground&viewMode=story';
const trigger = (page: Page) => page.getByRole('button', { name: 'Dice', exact: true });
const tray = (page: Page) => page.getByRole('group', { name: 'Dice tray' });
const die = (page: Page, sides: number) =>
	tray(page).getByRole('button', { name: `Roll d${sides}`, exact: true });

test('keyboard rerolls announce distinct results even for the same face', async ({ page }) => {
	await page.goto(story + '&args=repeatResults:true');
	await trigger(page).press('Enter');
	await page.keyboard.press('Tab');
	await expect(die(page, 4)).toBeFocused();
	const status = tray(page).getByRole('status');
	for (const count of [1, 2]) {
		await page.keyboard.press('Space');
		await expect(status).toContainText(`Roll ${count}.`);
		await expect(status.getByText('Rolled d4')).toBeVisible();
		await expect(status.getByText('3', { exact: true })).toBeVisible();
		await expect(die(page, 4)).toBeFocused();
	}
	await page.keyboard.press('Escape');
	await expect(tray(page)).toBeHidden();
	await expect(trigger(page)).toBeFocused();
});

for (const feedback of ['tumble', 'reveal', 'instant']) {
	test(`${feedback} keeps the latest face through interruption and respects reduced motion`, async ({
		page
	}) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto(story + `&args=feedback:${feedback};repeatResults:true`);
		await trigger(page).click();
		const status = tray(page).getByRole('status');
		const pauseFeedback = () =>
			status.evaluate((node) => {
				const effects = node.getAnimations({ subtree: true });
				for (const effect of effects) effect.pause();
				return effects.length;
			});
		await die(page, 20).click();
		expect(await pauseFeedback()).toBe(feedback === 'instant' ? 0 : 1);
		await expect(status.getByText('11', { exact: true })).toBeVisible();
		await die(page, 6).click();
		await status.evaluate((node) => {
			for (const effect of node.getAnimations({ subtree: true })) effect.finish();
		});
		await expect(status.getByText('Rolled d6')).toBeVisible();
		await expect(status.getByText('4', { exact: true })).toBeVisible();
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await die(page, 10).click();
		expect(await pauseFeedback()).toBe(0);
		await expect(status.getByText('6', { exact: true })).toBeVisible();
	});
}

test('the larger result only appears on roomy wide screens by default', async ({ page }) => {
	await page.setViewportSize({ width: 1024, height: 800 });
	await page.goto(story);
	await trigger(page).click();
	await die(page, 8).click();
	const result = tray(page).getByRole('status');
	const compact = (await tray(page).boundingBox())!;
	await page.setViewportSize({ width: 1280, height: 800 });
	const wide = (await tray(page).boundingBox())!;
	expect(wide.width).toBeGreaterThan(compact.width);
	expect(wide.height).toBeGreaterThan(compact.height);
	await page.setViewportSize({ width: 1280, height: 580 });
	expect((await tray(page).boundingBox())!.width).toBe(compact.width);
	await expect(result.getByText('Rolled d8')).toBeVisible();
});

test.describe('touch', () => {
	test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });

	test('unpinning hides the reminder across rolls and reading contexts until pinned again', async ({
		page
	}) => {
		await page.goto(story + '&args=repeatResults:true');
		await trigger(page).tap();
		await die(page, 20).tap();
		const pin = tray(page).getByRole('button', { name: /^Pin result / });
		await expect(pin).toHaveAttribute('aria-pressed', 'true');
		await expect(pin).toHaveAccessibleName('Pin result 11');
		await pin.getByText('11', { exact: true }).tap();
		await expect(pin).toHaveAttribute('aria-pressed', 'false');
		await expect(tray(page).getByRole('status').getByText('11', { exact: true })).toBeVisible();
		await trigger(page).tap();
		await expect(trigger(page)).toHaveText('');
		await trigger(page).tap();
		await die(page, 6).tap();
		await trigger(page).tap();
		await expect(trigger(page)).toHaveText('');
		await page.getByRole('button', { name: 'Read moves' }).tap();
		await trigger(page).tap();
		await die(page, 8).tap();
		await expect(pin).toHaveAttribute('aria-pressed', 'false');
		// The pin badge in the upper-right and the number share the same target.
		await pin.tap({ position: { x: (await pin.boundingBox())!.width - 10, y: 10 } });
		await expect(pin).toHaveAttribute('aria-pressed', 'true');
		await trigger(page).tap();
		await expect(trigger(page)).toHaveText('5');
	});

	test('Clear removes the reminder and keeps the tray, quantity and position', async ({ page }) => {
		await page.goto(story + '&args=repeatResults:true');
		await trigger(page).tap();
		const clear = tray(page).getByRole('button', { name: 'Clear', exact: true });
		const picker = tray(page).getByRole('combobox', { name: 'Dice per roll' });
		const initial = await tray(page).boundingBox();
		await expect(clear).toBeHidden();
		await die(page, 20).tap();
		expect(await tray(page).boundingBox()).toEqual(initial);
		await picker.selectOption({ label: '3×' });
		const d6 = tray(page).getByRole('button', { name: 'Roll 3d6' });
		await d6.tap();
		expect(await tray(page).boundingBox()).toEqual(initial);
		const pill = (await clear.boundingBox())!;
		expect(Math.min(pill.width, pill.height)).toBeGreaterThanOrEqual(44);
		const pin = (await tray(page).getByRole('button', { name: 'Pin result 12' }).boundingBox())!;
		expect(Math.min(pin.width, pin.height)).toBeGreaterThanOrEqual(44);
		expect(pill.x + pill.width).toBeLessThanOrEqual(pin.x);
		await clear.tap();
		await expect(d6).toBeFocused();
		await expect(picker).toHaveValue('3');
		await expect(tray(page).getByRole('status')).toHaveText('Choose a die');
		await expect(clear).toBeHidden();
		expect(await tray(page).boundingBox()).toEqual(initial);
		await trigger(page).tap();
		await expect(trigger(page)).toHaveText('');
	});

	test('quantity, reminder and both ways to close the tray', async ({ page }) => {
		await page.goto(story + '&args=repeatResults:true');
		await trigger(page).tap();
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
		const picker = tray(page).getByRole('combobox', { name: 'Dice per roll' });
		await expect(picker).toHaveValue('1');
		await picker.selectOption({ label: '3×' });
		await expect(tray(page).getByRole('status')).toHaveText('Choose a die');
		await tray(page).getByRole('button', { name: 'Roll 3d6' }).tap();
		const status = tray(page).getByRole('status');
		await expect(status.getByText('Rolled 3d6')).toBeVisible();
		await expect(status.getByText('4 + 4 + 4')).toBeVisible();
		await expect(status.getByText('12', { exact: true })).toBeVisible();
		const close = tray(page).getByRole('button', { name: 'Close dice tray' });
		await close.tap();
		await expect(trigger(page)).toBeFocused();
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
		await expect(trigger(page)).toHaveText('12');
		await trigger(page).tap();
		await expect(picker).toHaveValue('1');
		await die(page, 20).tap();
		await expect(status.getByText('11', { exact: true })).toBeVisible();
		await expect(status.getByText('4 + 4 + 4')).toHaveCount(0);
		await trigger(page).tap();
		await expect(tray(page)).toBeHidden();
		await expect(trigger(page)).toHaveText('11');
	});

	test('the largest quantity fits beside the dice on small touch screens', async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		await page.goto(story + '&args=repeatResults:true');
		await trigger(page).tap();
		const picker = tray(page).getByRole('combobox', { name: 'Dice per roll' });
		for (const viewport of [
			{ width: 320, height: 640 },
			{ width: 576, height: 320 }
		]) {
			await page.setViewportSize(viewport);
			const initial = await tray(page).boundingBox();
			await picker.selectOption({ label: '10×' });
			await tray(page).getByRole('button', { name: 'Roll 10d100' }).tap();
			await expect(tray(page).getByText('510', { exact: true })).toBeVisible();
			const faces = tray(page).getByText('51', { exact: true });
			await expect(faces).toHaveCount(10);
			const close = (await tray(page)
				.getByRole('button', { name: 'Close dice tray' })
				.boundingBox())!;
			const pin = (await tray(page).getByRole('button', { name: 'Pin result 510' }).boundingBox())!;
			expect(pin.x + pin.width).toBeLessThanOrEqual(close.x);
			expect(close.y + close.height).toBeLessThanOrEqual((await faces.first().boundingBox())!.y);
			expect(await tray(page).boundingBox()).toEqual(initial);
			await expect(picker).toBeInViewport({ ratio: 1 });
			const bounds = (await picker.boundingBox())!;
			expect(Math.min(bounds.width, bounds.height)).toBeGreaterThanOrEqual(44);
			await expect(tray(page)).toBeInViewport({ ratio: 1 });
			const outline = page.getByRole('navigation', { name: 'Character sheet navigation' });
			const rail = (await outline.boundingBox())!;
			expect(rail.y + rail.height).toBeLessThan((await trigger(page).boundingBox())!.y);
			await picker.selectOption({ label: '1×' });
			await die(page, 4).tap();
			expect(await tray(page).boundingBox()).toEqual(initial);
		}
	});

	test('roll from Fire Bolt, scroll, switch dice and dismiss outside', async ({ page }) => {
		await page.goto(story);
		await page
			.getByRole('navigation', { name: 'Character sheet navigation' })
			.getByRole('button', { name: 'Actions / Runtime Summary' })
			.tap();
		const attack = page
			.getByText(/\+5 spell attack · 1d10 fire/)
			.filter({ visible: true })
			.first();
		await attack.scrollIntoViewIfNeeded();
		await trigger(page).tap();
		await expect(tray(page)).toBeInViewport({ ratio: 1 });
		const status = tray(page).getByRole('status');
		for (const [i, sides] of [20, 10, 100, 8, 12, 4, 6].entries()) {
			const button = die(page, sides);
			await expect(button).toBeInViewport({ ratio: 1 });
			const bounds = (await button.boundingBox())!;
			expect(Math.min(bounds.width, bounds.height)).toBeGreaterThanOrEqual(44);
			await button.tap();
			await expect(status).toContainText(`Roll ${i + 1}.`);
			await expect(status.getByText(`Rolled d${sides}`, { exact: true })).toBeVisible();
			const face = Number(await status.getByText(/^\d+$/).innerText());
			expect(face).toBeGreaterThanOrEqual(1);
			expect(face).toBeLessThanOrEqual(sides);
		}
		const initial = await page.evaluate(() => scrollY);
		await page.mouse.move(180, 300);
		await page.mouse.wheel(0, 230);
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(initial);
		await expect(tray(page)).toBeVisible();
		await expect(attack).toBeInViewport({ ratio: 1 });
		const text = (await attack.boundingBox())!;
		expect(text.y + text.height).toBeLessThan((await tray(page).boundingBox())!.y);
		const afterScroll = await page.evaluate(() => scrollY);
		await trigger(page).tap();
		await expect(tray(page)).toBeHidden();
		expect(await page.evaluate(() => scrollY)).toBe(afterScroll);
		await page.evaluate(() => window.scrollTo(0, 0));
		await trigger(page).tap();
		await page.getByRole('heading', { name: 'Dice tray playground' }).tap();
		await expect(tray(page)).toBeHidden();
	});

	test('dialog keeps its own reading context through Escape and short landscape', async ({
		page
	}) => {
		await page.goto(story);
		const open = page.getByRole('button', { name: 'Read moves' });
		await open.tap();
		const dialog = page.getByRole('dialog', { name: 'Read moves' });
		const diceButton = dialog.getByRole('button', { name: 'Dice', exact: true });
		await diceButton.tap();
		await tray(page).getByRole('button', { name: 'Close dice tray' }).tap();
		await expect(tray(page)).toBeHidden();
		await expect(diceButton).toBeFocused();
		await diceButton.tap();
		await diceButton.tap();
		await expect(tray(page)).toBeHidden();
		await expect(dialog).toBeVisible();
		await diceButton.tap();
		await die(page, 20).tap();
		const sword = dialog.getByText(/\+4 to hit · 1d8\+2/);
		const close = dialog.getByRole('button', { name: 'Close', exact: true });
		await close.tap({ trial: true, timeout: 3000 });
		await expect(sword).toBeInViewport({ ratio: 1 });
		expect((await sword.boundingBox())!.y + (await sword.boundingBox())!.height).toBeLessThan(
			(await tray(page).boundingBox())!.y
		);
		await page.setViewportSize({ width: 740, height: 360 });
		await expect(tray(page)).toBeInViewport({ ratio: 1 });
		await die(page, 8).tap();
		await close.tap({ trial: true, timeout: 3000 });
		await expect(tray(page).getByRole('status')).toContainText('Rolled d8');
		await page.keyboard.press('Escape');
		await expect(tray(page)).toBeHidden();
		await expect(diceButton).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
		await expect(trigger(page)).toHaveCount(1);
	});

	test('short screens leave the last outline destination and Rules reachable', async ({ page }) => {
		await page.setViewportSize({ width: 740, height: 360 });
		await page.goto(story);
		const outline = page.getByRole('navigation', { name: 'Character sheet navigation' });
		await outline.getByRole('button', { name: 'Actions / Runtime Summary' }).tap();
		await trigger(page).tap();
		await die(page, 20).tap();
		const last = outline.getByRole('button').last();
		await last.tap({ trial: true, timeout: 3000 });
		const destination = (await last.boundingBox())!;
		expect(destination.y + destination.height).toBeLessThan((await trigger(page).boundingBox())!.y);
		await page.getByRole('button', { name: 'Rules', exact: true }).tap({ trial: true });
		await expect(tray(page)).toBeVisible();
	});

	test('Dice leaves the 2014 Conditions draft, Undo and grouped class usable', async ({ page }) => {
		await page.goto(story);
		const live = page.getByRole('region', { name: 'Live state' });
		const draft = live.getByRole('textbox', { name: 'Condition name' });
		const roll = async () => {
			await trigger(page).tap();
			await die(page, 6).tap();
			await page.keyboard.press('Escape');
			await expect(trigger(page)).toBeFocused();
		};
		await live.getByRole('button', { name: 'Add condition' }).tap();
		await draft.fill('Prone');
		await roll();
		await expect(draft).toHaveValue('Prone');
		await live.getByRole('button', { name: 'Save condition' }).tap();
		await live.getByRole('button', { name: /Remove condition .*Prone/ }).tap();
		await roll();
		await live.getByRole('button', { name: 'Undo' }).tap();
		await expect(live.getByRole('button', { name: /Edit condition .*Prone/ })).toBeVisible();
		await page.getByRole('button', { name: 'Edit identity →' }).tap();
		const wizard = page
			.getByRole('region', { name: 'Classes', exact: true })
			.getByRole('button', { name: /^Open Wizard/ });
		await wizard.tap();
		await expect(page.getByRole('dialog').filter({ visible: true })).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(wizard).toBeFocused();
	});
});
