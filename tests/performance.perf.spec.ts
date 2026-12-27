import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { expectNoBrowserErrors, installBrowserErrorGuard } from './browserTestGuards';
import { e2eCharacter, e2eStoredCharacters } from './fixtures/characters';
import { saturatedStoredCharacters5e2014 } from '../src/fixtures/saturatedCharacter.5e2014';

const storageKey = 'ez-chars.characters.v1';

async function seedSheet(
	page: Page,
	value: typeof saturatedStoredCharacters5e2014 | typeof e2eStoredCharacters
) {
	installBrowserErrorGuard(page);
	await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
		key: storageKey,
		value
	});
}

test.afterEach(({ page }) => {
	expectNoBrowserErrors(page);
});

test('records a scroll-frame baseline for the character sheet', async ({ page }, testInfo) => {
	await seedSheet(page, e2eStoredCharacters);
	await page.goto('/');
	await page
		.locator('tbody tr')
		.filter({ hasText: e2eCharacter.systemData.identity.name })
		.locator('td')
		.first()
		.click();
	await expect(page.getByRole('button', { name: 'Edit Current HP' })).toBeVisible();

	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await measureScroll(page, testInfo, 'scroll-frame-baseline');
});

for (const mode of ['Play', 'Full sheet']) {
	test('saturated 2014 scroll cadence in ' + mode, async ({ page }, testInfo) => {
		await seedSheet(page, saturatedStoredCharacters5e2014);
		await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-saturated');
		const button = page.getByRole('button', { name: mode, exact: true });
		if (mode === 'Full sheet') await button.click();
		await expect(button).toHaveAttribute('aria-pressed', 'true');
		await measureScroll(page, testInfo, 'saturated-' + mode);
	});
}

async function measureScroll(page: Page, testInfo: TestInfo, type: string) {
	const frameStats = await page.evaluate(async () => {
		const scrollTarget = document.scrollingElement;
		if (!scrollTarget) throw new Error('Expected a document scrolling element.');

		const frameTimes: Array<number> = [];
		let previousTime = performance.now();
		let recording = true;
		const recordFrame = (time: number) => {
			if (!recording) return;
			frameTimes.push(time - previousTime);
			previousTime = time;
			requestAnimationFrame(recordFrame);
		};
		requestAnimationFrame(recordFrame);

		const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		const top = scrollTarget.scrollTop;
		const distance = Math.max(0, scrollTarget.scrollHeight - scrollTarget.clientHeight);
		for (const progress of [...Array(30).keys()].map((index) => (index + 1) / 30)) {
			scrollTarget.scrollTop = distance * progress;
			await nextFrame();
		}
		for (const progress of [...Array(30).keys()].map((index) => 1 - (index + 1) / 30)) {
			scrollTarget.scrollTop = distance * progress;
			await nextFrame();
		}
		scrollTarget.scrollTop = top;
		await nextFrame();

		recording = false;
		const intervals = frameTimes.slice(1);
		const averageInterval =
			intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
		const overVsyncBudgetCount = intervals.filter((interval) => interval > 16.7).length;
		const droppedFrameCount = intervals.filter((interval) => interval > 33.3).length;
		return {
			frameCount: intervals.length,
			averageFps: 1000 / averageInterval,
			overVsyncBudgetRate: overVsyncBudgetCount / intervals.length,
			droppedFrameRate: droppedFrameCount / intervals.length
		};
	});

	testInfo.annotations.push({
		type,
		description: JSON.stringify(frameStats)
	});
	expect(frameStats.frameCount).toBeGreaterThanOrEqual(60);

	// Chromium is the stable automated regression gate. Firefox measurements are
	// comparative evidence because its headless cadence does not represent headed
	// macOS paint/compositor behavior closely enough to share Chromium thresholds.
	if (testInfo.project.name === 'chromium') {
		expect(frameStats.averageFps).toBeGreaterThanOrEqual(55);
		expect(frameStats.droppedFrameRate).toBeLessThanOrEqual(0.05);
	}
}
