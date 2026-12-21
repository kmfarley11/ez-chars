import { expect, test, type Locator, type Page } from '@playwright/test';

const example = (story: string) =>
	`/iframe.html?id=systems-d-d-2024-character-sheet--${story}&viewMode=story`;
const row = (page: Page, name: string) => page.getByRole('group', { name, exact: true });
const button = (scope: Page | Locator, name: string) =>
	scope.getByRole('button', { name, exact: true });
async function skillRowGap(page: Page) {
	const arcana = (await button(page, 'View Arcana details').boundingBox())!;
	const history = (await button(page, 'View History details').boundingBox())!;
	return history.y - (arcana.y + arcana.height);
}

async function captureSheet(page: Page, character: string) {
	if (!process.env.MODIFIER_SCREENSHOTS) return;
	const original = page.viewportSize()!;
	for (const [name, width, height] of [
		['desktop', 1280, 720],
		['phone', 375, 600]
	] as const) {
		await page.setViewportSize({ width, height });
		await button(page, 'View Prof. Bonus details').evaluate((el) =>
			el.scrollIntoView({ block: 'center' })
		);
		await page.screenshot({ path: test.info().outputPath(`${character}-key-${name}.png`) });
		await button(page, 'View INT details').evaluate((el) => el.scrollIntoView({ block: 'center' }));
		await page.screenshot({ path: test.info().outputPath(`${character}-${name}.png`) });
	}
	await page.setViewportSize(original);
}
const edit = async (page: Page, label: string, raw: string) => {
	await button(page, 'Edit ' + label).click();
	await page.getByRole('spinbutton', { name: label, exact: true }).fill(raw);
	await button(page, 'Save ' + label).click();
};

test('manual Intelligence survives a score change and a dirty adjustment guards switching', async ({
	page
}) => {
	await page.goto(example('representative'));
	const dialog = page.getByRole('dialog').filter({ visible: true });
	const int = button(page, 'View INT details');
	await int.scrollIntoViewIfNeeded();
	const manual = page.getByRole('img', { name: 'Arcana: Manual override' });
	const proficient = page.getByRole('img', { name: 'Arcana: Proficient' });
	await expect(manual).toBeVisible();
	await expect(proficient).toBeVisible();
	const legend = button(page, 'Legend');
	await expect(legend).toHaveAttribute('aria-expanded', 'false');
	await expect(page.getByText('Checks', { exact: true })).toBeHidden();
	await legend.press('Enter');
	await expect(page.getByText('Checks', { exact: true })).toBeVisible();
	await expect(page.getByText('Values', { exact: true })).toBeVisible();
	await legend.press('Space');
	await expect(legend).toHaveAttribute('aria-expanded', 'false');
	await captureSheet(page, 'mira');
	const viewport = page.viewportSize()!;
	const wideGap = await skillRowGap(page);
	expect(wideGap).toBeGreaterThanOrEqual(8);
	await page.setViewportSize({ width: 375, height: 600 });
	const phoneGap = await skillRowGap(page);
	expect(phoneGap).toBeGreaterThanOrEqual(0);
	expect(phoneGap).toBeLessThan(1);
	const intBox = (await int.boundingBox())!;
	const nibBox = (await page.getByRole('img', { name: 'INT: Manual override' }).boundingBox())!;
	expect(nibBox.y).toBeGreaterThanOrEqual(intBox.y);
	expect(nibBox.y + nibBox.height).toBeLessThanOrEqual(intBox.y + intBox.height);
	await page.setViewportSize(viewport);
	await proficient.hover();
	await expect(page.getByRole('tooltip')).toContainText('proficiency bonus once');
	await manual.hover();
	await expect(page.getByRole('tooltip')).toContainText(
		'This value replaces the calculation. Select the field name to edit it.'
	);
	// Strength uses the same override controls and survives changes to its score.
	const strength = button(page, 'View STR details');
	await strength.click();
	await edit(page, 'Ability modifier', '5');
	await edit(page, 'Score', '14');
	await expect(dialog).toContainText('Manual +5');
	await expect(dialog).toContainText('Calculated +2');
	await button(page, 'Close').click();
	const strNib = page.getByRole('img', { name: 'STR: Manual override' });
	await expect(strNib).toBeVisible();
	await strength.click();
	await expect(dialog.getByRole('region', { name: 'Ability modifier', exact: true })).toContainText(
		'Manual +5'
	);
	await button(page, 'Use calculation').click();
	await button(page, 'Close').click();
	await expect(strNib).toHaveCount(0);
	await expect(row(page, 'Athletics').getByText('+2 mod', { exact: true })).toBeVisible();
	await int.press('Enter');
	await edit(page, 'Ability modifier', '3');
	await edit(page, 'Score', '20');
	await expect(dialog).toContainText('Manual +3');
	await expect(dialog).toContainText('Calculated +5');
	await page.keyboard.press('Escape');
	await expect(int).toBeFocused();
	const arcana = button(page, 'View Arcana details');
	await arcana.click();
	await expect(dialog).toContainText('Manual +6');
	const editButtons = dialog.getByRole('button', { name: /^Edit (Additional|Roll) modifier$/ });
	await expect(editButtons.nth(0)).toHaveAccessibleName('Edit Additional modifier');
	await expect(editButtons.nth(1)).toHaveAccessibleName('Edit Roll modifier');
	await expect(dialog.getByRole('term')).toHaveText(['INT', 'Proficiency', 'Other mod']);
	await expect(dialog.getByRole('definition')).toHaveText([
		/\+3\s*\(manual\)/,
		/\+2\s*\(proficient\)/,
		/\+0\s*\(not recorded\)/
	]);
	await button(page, 'Edit Additional modifier').click();
	const adjustment = dialog.getByRole('spinbutton', { name: 'Additional modifier' });
	await adjustment.fill('1');
	await button(page, 'Use calculation').click();
	await button(page, 'Keep editing').click();
	await expect(adjustment).toHaveValue('1');
	await button(page, 'Use calculation').click();
	await button(page, 'Discard and continue').click();
	await expect(dialog).toContainText('Calculated +5');
	await expect(button(page, 'Restore manual +6')).toBeFocused();
	await expect(button(page, 'Add note for Additional modifier')).toBeVisible();
	await button(page, 'Close').click();
	await expect(manual).toHaveCount(0);
	await row(page, 'Arcana').getByText('+5 mod', { exact: true }).hover();
	const tooltip = page.getByRole('tooltip');
	await expect(tooltip).toHaveText(
		'Calculated +5\nINT +3 (manual)\nProficiency +2 (proficient)\nOther mod +0 (not recorded)'
	);
	await page.keyboard.press('Escape');
	await expect(tooltip).toHaveCount(0);
	await expect(proficient).toBeVisible();
	await int.click();
	await button(page, 'Use calculation').click();
	await button(page, 'Close').click();
	await arcana.click();
	await expect(dialog).toContainText('Calculated +7');
	await button(page, 'Add note for Additional modifier').click();
	await dialog
		.getByRole('textbox', { name: 'Text (optional)', exact: true })
		.fill('Library training');
	await button(page, 'Restore manual +6').click();
	await button(page, 'Save and continue').click();
	await expect(
		dialog.getByRole('region', { name: 'Additional modifier', exact: true })
	).toContainText('Library training');
	await expect(dialog).toContainText('Manual +6');
	await button(page, 'Close').click();
	await expect(manual).toBeVisible();
	await expect(proficient).toBeVisible();
	await row(page, 'Arcana').getByText('+6 mod', { exact: true }).hover();
	await expect(tooltip).toHaveText(
		'Manual +6 · Calculated +7\nINT +5 (score 20)\nProficiency +2 (proficient)\nOther mod +0 (not recorded)'
	);
	if (process.env.MODIFIER_SCREENSHOTS)
		await page.screenshot({ path: test.info().outputPath('manual-tooltip.png') });
	await button(page, 'Reset example').click();
	await int.click();
	await expect(dialog).toContainText('Manual +4');
	await edit(page, 'Score', '');
	await button(page, 'Close').click();
	await page.getByRole('img', { name: /Intelligence score missing/ }).hover();
	await expect(page.getByRole('tooltip')).toContainText('assume 10 (+0)');
	await arcana.click();
	await button(page, 'Edit Arcana: Proficiency').click();
	await dialog.getByRole('combobox', { name: 'Arcana: Proficiency' }).selectOption('Expertise');
	await button(page, 'Save Arcana: Proficiency').click();
	await button(page, 'Close').click();
	await page.getByRole('img', { name: 'Arcana: Expertise' }).hover();
	await expect(page.getByRole('tooltip')).toContainText('proficiency bonus twice');
});

test.describe('narrow sheet', () => {
	test.use({ viewport: { width: 375, height: 600 }, hasTouch: true });
	test('sparse checks explain partial values and distinguish zero from missing', async ({
		page
	}) => {
		await page.goto(example('sparse'));
		const dialog = page.getByRole('dialog').filter({ visible: true });
		const score = page.getByRole('img', { name: /Intelligence score missing/ });
		const bonus = page.getByRole('img', { name: /Proficiency bonus missing/ });
		await expect(page.getByRole('img', { name: /score missing/ })).toHaveCount(6);
		await expect(score).toBeVisible();
		await expect(bonus).toBeVisible();
		const int = button(page, 'View INT details');
		await int.scrollIntoViewIfNeeded();
		await captureSheet(page, 'pip');
		const legend = button(page, 'Legend');
		const legendBox = (await legend.boundingBox())!;
		const bonusBox = (await bonus.boundingBox())!;
		const bonusLabel = (await button(page, 'View Prof. Bonus details').boundingBox())!;
		expect(bonusBox.x).toBeGreaterThanOrEqual(bonusLabel.x + bonusLabel.width);
		expect(bonusBox.y + bonusBox.height / 2).toBeGreaterThan(bonusLabel.y);
		expect(bonusBox.y + bonusBox.height / 2).toBeLessThan(bonusLabel.y + bonusLabel.height);
		expect(bonusBox.x + bonusBox.width).toBeLessThan(legendBox.x);
		const warningBox = (await score.boundingBox())!;
		const intelligence = row(page, 'Intelligence');
		const scoreLabel = (await button(intelligence, 'View Score details').boundingBox())!;
		expect(warningBox.x + warningBox.width).toBeLessThan(scoreLabel.x);
		await legend.tap();
		await expect(page.getByText(/Missing scores count as 10/)).toBeVisible();
		if (process.env.MODIFIER_SCREENSHOTS)
			await page.screenshot({ path: test.info().outputPath('expanded.png') });
		await legend.tap();
		await expect(intelligence.getByText('+0', { exact: true })).toBeVisible();
		await int.tap();
		await expect(dialog).toContainText('Provisional +0');
		await expect(dialog).toContainText('Assuming 10');
		await button(page, 'Close').tap();
		const mod = button(intelligence, 'View Modifier details');
		const first = (await int.boundingBox())!;
		const last = (await mod.boundingBox())!;
		expect(last.width).toBeGreaterThanOrEqual(44);
		expect(last.height).toBeGreaterThanOrEqual(44);
		expect(Math.abs(first.y - last.y)).toBeLessThan(5);
		const arcana = button(page, 'View Arcana details');
		const arcanaBox = (await arcana.boundingBox())!;
		expect(arcanaBox.height).toBeGreaterThanOrEqual(44);
		expect(arcanaBox.width).toBeGreaterThanOrEqual(44);
		expect(await skillRowGap(page)).toBe(0);
		const save = button(row(page, 'Intelligence Save'), 'View Save details');
		const saveBox = (await save.boundingBox())!;
		expect(saveBox.height).toBeGreaterThanOrEqual(44);
		expect(saveBox.width).toBeGreaterThanOrEqual(44);
		expect(saveBox.y + saveBox.height).toBe(arcanaBox.y);
		await expect(row(page, 'Intelligence Save')).toContainText('+0 mod');
		await save.tap();
		await expect(dialog).toContainText('Provisional +0');
		await expect(button(page, 'Edit Intelligence Save: Proficiency')).toBeVisible();
		await button(page, 'Close').tap();
		await arcana.tap();
		await expect(dialog.getByRole('term')).toHaveText(['INT', 'Proficiency', 'Other mod']);
		await expect(dialog.getByRole('definition')).toHaveText([
			/\+0\s*\(not recorded, using 10\)/,
			/\+0\s*\(not recorded\)/,
			/\+0\s*\(not recorded\)/
		]);
		if (process.env.MODIFIER_SCREENSHOTS)
			await page.screenshot({ path: test.info().outputPath('empty-detail.png') });
		await button(page, 'Edit Arcana: Proficiency').tap();
		await dialog.getByRole('combobox', { name: 'Arcana: Proficiency' }).selectOption('Proficient');
		await button(page, 'Save Arcana: Proficiency').tap();
		await expect(dialog).toContainText('Provisional +0');
		await expect(dialog.getByRole('definition').nth(1)).toHaveText(
			/\+0\s*\(proficient, bonus not recorded\)/
		);
		await button(page, 'Close').tap();
		await button(page, 'View Prof. Bonus details').tap();
		await edit(page, 'Prof. Bonus', '2');
		await button(page, 'Close').tap();
		await expect(bonus).toHaveCount(0);
		await button(page, 'View Arcana details').tap();
		await expect(dialog).toContainText('Provisional +2');
		await expect(dialog).toContainText('(not recorded, using 10)');
		if (process.env.MODIFIER_SCREENSHOTS)
			await page.screenshot({ path: test.info().outputPath('detail.png') });
		await button(page, 'Close').tap();
		await int.tap();
		await edit(page, 'Score', '10');
		await expect(dialog).toContainText('Calculated +0');
		await edit(page, 'Score', '9');
		await expect(dialog).toContainText('Calculated -1');
		await button(page, 'Close').tap();
		await expect(score).toHaveCount(0);
		await button(page, 'View Arcana details').tap();
		await expect(dialog).toContainText('Calculated +1');
		await expect(dialog.getByRole('definition').first()).toHaveText(/-1\s*\(score 9\)/);
		await button(page, 'Close').tap();
		await button(page, 'View Prof. Bonus details').tap();
		await edit(page, 'Prof. Bonus', '0');
		await expect(dialog.getByText('+0', { exact: true })).toBeVisible();
		await button(page, 'Close').tap();
		await expect(bonus).toHaveCount(0);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
		).toBe(true);
	});
});
