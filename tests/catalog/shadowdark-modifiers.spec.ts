import { expect, test, type Page } from '@playwright/test';

const story = (fixture: string) =>
	'/iframe.html?id=systems-shadowdark-character-sheet--' + fixture + '&viewMode=story';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

async function capture(page: Page, name: string) {
	if (!process.env.MODIFIER_SCREENSHOTS) return;
	await page.screenshot({ path: test.info().outputPath(name + '.png') });
}

async function captureAbilities(page: Page, name: string) {
	if (!process.env.MODIFIER_SCREENSHOTS) return;
	const initial = page.viewportSize()!;
	for (const [width, height] of [
		[1280, 720],
		[375, 600]
	]) {
		await page.setViewportSize({ width, height });
		await page
			.getByRole('heading', { name: 'Strength', exact: true })
			.evaluate((el) => el.scrollIntoView({ block: 'start' }));
		await capture(page, name + '-' + width);
	}
	await page.setViewportSize(initial);
}

test('stacked Strength values keep the same spacing across viewport widths', async ({ page }) => {
	await page.goto(story('crawler'));
	const score = page.getByText('14', { exact: true });
	const modifier = page.getByText('+2', { exact: true });
	await expect(score).toBeVisible();
	let wideSpacing: number | undefined;
	for (const width of [1920, 1280, 768, 767, 375, 320]) {
		await page.setViewportSize({ width, height: 720 });
		const spacing = (await modifier.boundingBox())!.y - (await score.boundingBox())!.y;
		wideSpacing ??= spacing;
		expect(spacing, `width ${width}`).toBeCloseTo(wideSpacing, 0);
	}
});

const manual = (page: Page) => page.getByRole('img', { name: /Strength manual override/ });
const warnings = (page: Page) => page.getByRole('img', { name: /score missing/ });

test('Strength uses only the selected source and protects a score draft when switching sources', async ({
	page
}) => {
	await page.goto(story('crawler'));
	const trigger = button(page, 'View Score details').first();
	await expect(warnings(page)).toHaveCount(5);
	await expect(manual(page)).toBeVisible();
	await captureAbilities(page, 'vale');
	await page.getByText('+2', { exact: true }).hover();
	await expect(page.getByRole('tooltip')).toHaveText(
		'Manual +2\nThe score isn’t used for this modifier.'
	);
	await manual(page).hover();
	await expect(page.getByRole('tooltip')).toContainText('This value replaces the calculation');
	await trigger.press('Enter');
	const dialog = page.getByRole('dialog', { name: 'Strength' });
	await expect(dialog).toContainText('Manual +2');
	await button(page, 'Use calculation').click();
	await expect(dialog).toContainText('Calculated +2');
	await button(page, 'Restore manual +2').click();
	await button(page, 'Edit Score').click();
	const draft = dialog.getByRole('spinbutton', { name: 'Score', exact: true });
	await draft.fill('16');
	await button(page, 'Use calculation').click();
	await button(page, 'Keep editing').click();
	await expect(draft).toHaveValue('16');
	await button(page, 'Save Score').click();
	await expect(dialog).toContainText('Manual +2');
	await expect(dialog).toContainText('The score isn’t used for this modifier.');
	await expect(dialog).not.toContainText('gives +3');
	await button(page, 'Use calculation').click();
	await expect(dialog).toContainText('Calculated +3');
	await expect(button(page, 'Restore manual +2')).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(trigger).toBeFocused();
	await expect(manual(page)).toHaveCount(0);
	await page.getByText('+3', { exact: true }).hover();
	await expect(page.getByRole('tooltip')).toHaveText('Calculated +3\nScore 16 gives +3.');
	await trigger.click();
	await button(page, 'Edit Score').click();
	await draft.fill('20');
	await button(page, 'Save Score').click();
	const cap = 'Scores of 18 or higher give +4, the maximum calculated modifier in Shadowdark.';
	await expect(dialog).toContainText(cap);
	await button(page, 'Close').click();
	await page.getByText('+4', { exact: true }).hover();
	await expect(page.getByRole('tooltip')).toHaveText('Calculated +4\n' + cap);
	await capture(page, 'limit');
});

test.describe('sparse character', () => {
	test.use({ viewport: { width: 375, height: 600 }, hasTouch: true });
	test('six warnings, manual zero and a retained override', async ({ page }) => {
		await page.goto(story('hireling'));
		const trigger = button(page, 'View Modifier details').first();
		await expect(warnings(page)).toHaveCount(6);
		await expect(page.getByText('+0', { exact: true })).toHaveCount(6);
		await captureAbilities(page, 'nell');
		const score = (await button(page, 'View Score details').first().boundingBox())!;
		const modifier = (await trigger.boundingBox())!;
		expect(
			Math.min(score.width, score.height, modifier.width, modifier.height)
		).toBeGreaterThanOrEqual(44);
		expect(modifier.y - score.y - score.height).toBeGreaterThanOrEqual(0);
		expect(modifier.y - score.y - score.height).toBeLessThan(1);
		await page.getByText('+0', { exact: true }).first().hover();
		await expect(page.getByRole('tooltip')).toContainText('Provisional +0');
		await warnings(page).first().hover();
		await expect(page.getByRole('tooltip')).toContainText('Calculations assume 10');
		await trigger.tap();
		const dialog = page.getByRole('dialog', { name: 'Strength' });
		await expect(dialog).toContainText('Provisional +0');
		await button(page, 'Edit Modifier').tap();
		const draft = dialog.getByRole('spinbutton', { name: 'Modifier', exact: true });
		await expect(draft).toHaveValue('');
		await draft.fill('1.5');
		await button(page, 'Save Modifier').tap();
		await expect(draft).toHaveValue('1.5');
		await draft.fill('0');
		await button(page, 'Save Modifier').tap();
		await expect(dialog).toContainText('Manual +0');
		await expect(dialog).toContainText('The score isn’t used for this modifier.');
		await expect(dialog).not.toContainText('Assuming 10');
		await capture(page, 'zero');
		await button(page, 'Close').tap();
		await expect(warnings(page)).toHaveCount(6);
		await expect(manual(page)).toBeVisible();
		await page.getByText('+0', { exact: true }).first().hover();
		await expect(page.getByRole('tooltip')).toHaveText(
			'Manual +0\nThe score isn’t used for this modifier.'
		);
		await trigger.tap();
		await button(page, 'Use calculation').tap();
		await expect(dialog).toContainText('Provisional +0');
		await button(page, 'Add note for Modifier').tap();
		await dialog
			.getByRole('textbox', { name: 'Text (optional)', exact: true })
			.fill('Bridge watch');
		await button(page, 'Restore manual +0').tap();
		await button(page, 'Save and continue').tap();
		await expect(dialog).toContainText('Bridge watch');
		await expect(dialog).toContainText('Manual +0');
		await button(page, 'Edit Modifier').tap();
		await draft.fill('');
		await button(page, 'Save Modifier').tap();
		await expect(dialog).toContainText('Provisional +0');
		await expect(button(page, 'Restore manual +0')).toHaveCount(0);
		await expect(dialog).toContainText('Bridge watch');
		await button(page, 'Close').tap();
		await expect(manual(page)).toHaveCount(0);
	});
});
