import { expect, test, type Locator, type Page } from '@playwright/test';
import {
	representativeCharacter5e2024,
	sparseCharacter5e2024
} from '../src/fixtures/characters-5e2024';
import { shadowdarkExamples } from '../src/fixtures/characters-shadowdark';
import { e2eCharacter } from './fixtures/characters';
import {
	collectOverlapFailures,
	collectTouchTargetFailures,
	getHomeFilterControls
} from './fixtures/homeFilters';
import { expectNoBrowserErrors, installBrowserErrorGuard } from './browserTestGuards';

const storageKey = 'ez-chars.characters.v1';

const make2014Character = (
	id: string,
	name: string,
	classes: Array<{ name: string; level: number }>
) => ({
	...structuredClone(e2eCharacter),
	meta: {
		...e2eCharacter.meta,
		id
	},
	systemData: {
		...structuredClone(e2eCharacter.systemData),
		identity: { name },
		classes
	}
});

const homeFixtureCharacters = [
	make2014Character('home-2014-bryltin', 'Bryltin Brewhammer', [{ name: 'Warrior', level: 8 }]),
	make2014Character('home-2014-zindra', 'Zindra Winterbow', [{ name: 'Expert', level: 8 }]),
	make2014Character('home-2014-theren', 'Theren Vael', [
		{ name: 'Fighter', level: 1 },
		{ name: 'Wizard', level: 1 }
	]),
	representativeCharacter5e2024,
	sparseCharacter5e2024,
	...shadowdarkExamples
];

const seedCollection = async (page: Page, characters: ReadonlyArray<unknown>) => {
	await page.addInitScript(
		({ key, value }) => {
			if (localStorage.getItem(key) === null) {
				localStorage.setItem(key, JSON.stringify({ version: 1, characters: value }));
			}
		},
		{ key: storageKey, value: characters }
	);
};

const visibleOpenNames = async (container: Locator): Promise<string[]> =>
	container
		.getByRole('button', { name: /^Open / })
		.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label') ?? ''));

test.beforeEach(({ page }) => {
	installBrowserErrorGuard(page);
});

test.afterEach(({ page }) => {
	expectNoBrowserErrors(page);
});

test('Home filters support pressed states, independent resets, zero matches, keyboard and viewport switches', async ({
	page
}) => {
	await seedCollection(page, homeFixtureCharacters);
	await page.setViewportSize({ width: 1024, height: 768 });
	await page.goto('/ez-chars/');

	const { search, clearSearch, dnd2014, dnd2024, shadowdark, resetSystems } =
		getHomeFilterControls(page);
	const table = page.getByRole('table', { name: 'Characters', exact: true });
	const cardList = page.getByRole('list', { name: 'Characters list', exact: true });

	await expect(search).toHaveValue('');
	await expect(clearSearch).toBeDisabled();
	await expect(resetSystems).toBeDisabled();
	await expect(dnd2014).toHaveAttribute('aria-pressed', 'false');
	await expect(dnd2024).toHaveAttribute('aria-pressed', 'false');
	await expect(shadowdark).toHaveAttribute('aria-pressed', 'false');

	// Keyboard activation and pressed states
	await dnd2014.focus();
	await dnd2014.press('Space');
	await expect(dnd2014).toHaveAttribute('aria-pressed', 'true');
	await expect(resetSystems).toBeEnabled();

	await shadowdark.focus();
	await shadowdark.press('Enter');
	await expect(shadowdark).toHaveAttribute('aria-pressed', 'true');

	// Trimmed case-insensitive query across selected systems
	await search.focus();
	await search.fill('  WiZ  ');
	await expect(clearSearch).toBeEnabled();
	expect(await visibleOpenNames(table)).toEqual(['Open Theren Vael', 'Open Ira Cairn']);

	// Resetting systems keeps the search query and reveals 2024 match
	await resetSystems.click();
	await expect(dnd2014).toHaveAttribute('aria-pressed', 'false');
	await expect(shadowdark).toHaveAttribute('aria-pressed', 'false');
	await expect(resetSystems).toBeDisabled();
	await expect(search).toHaveValue('  WiZ  ');
	expect(await visibleOpenNames(table)).toEqual([
		'Open Theren Vael',
		'Open Mira — 2024 Representative',
		'Open Ira Cairn'
	]);

	// Sparse character match and zero-match recovery
	await shadowdark.click();
	await search.fill('NELL');
	expect(await visibleOpenNames(table)).toEqual(['Open Nell Reed']);

	await search.fill('zz-no-match');
	await expect(
		page
			.getByRole('status')
			.filter({ hasText: 'No characters match. Clear search or reset systems.' })
	).toBeVisible();
	await expect(table).toHaveCount(0);
	await expect(cardList).toHaveCount(0);
	await expect(search).toBeVisible();
	await expect(shadowdark).toHaveAttribute('aria-pressed', 'true');

	// Clearing search keeps selected systems active
	await clearSearch.click();
	await expect(search).toHaveValue('');
	await expect(clearSearch).toBeDisabled();
	await expect(shadowdark).toHaveAttribute('aria-pressed', 'true');
	expect(await visibleOpenNames(table)).toEqual([
		'Open Vale Flint',
		'Open Nell Reed',
		'Open Ira Cairn'
	]);

	// Whitespace-only query behaves like cleared search
	await search.fill('   ');
	expect(await visibleOpenNames(table)).toEqual([
		'Open Vale Flint',
		'Open Nell Reed',
		'Open Ira Cairn'
	]);

	// Switch between desktop table and phone cards without losing state or order
	await dnd2014.click();
	await search.fill(' FiGh ');
	const desktopMatches = await visibleOpenNames(table);
	expect(desktopMatches).toEqual(['Open Theren Vael', 'Open Vale Flint']);

	await page.setViewportSize({ width: 360, height: 800 });
	await expect(table).toBeHidden();
	await expect(cardList).toBeVisible();
	await expect(search).toHaveValue(' FiGh ');
	await expect(dnd2014).toHaveAttribute('aria-pressed', 'true');
	await expect(shadowdark).toHaveAttribute('aria-pressed', 'true');
	expect(await visibleOpenNames(cardList)).toEqual(desktopMatches);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
		true
	);
});

test('Home filter controls meet coarse-pointer touch target sizing without overflow', async ({
	browser
}, testInfo) => {
	test.skip(
		testInfo.project.name === 'firefox',
		'Firefox desktop does not support isMobile context emulation; Chromium and Mobile Chrome cover coarse pointers.'
	);
	const context = await browser.newContext({
		viewport: { width: 360, height: 800 },
		hasTouch: true,
		isMobile: true
	});
	try {
		const page = await context.newPage();
		installBrowserErrorGuard(page);
		await seedCollection(page, homeFixtureCharacters);
		await page.goto('/ez-chars/');

		expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);

		const { search, clearSearch, shadowdark, resetSystems, targets } = getHomeFilterControls(page);
		const failures: string[] = [];
		await collectTouchTargetFailures(targets, failures);
		await collectOverlapFailures(targets, failures);
		expect(failures, `Touch-target failures:\n${failures.join('\n')}`).toEqual([]);

		expect(
			await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
		).toBe(true);

		const cardList = page.getByRole('list', { name: 'Characters list', exact: true });
		await shadowdark.tap();
		await expect(shadowdark).toHaveAttribute('aria-pressed', 'true');
		await search.fill('fight');
		expect(await visibleOpenNames(cardList)).toEqual(['Open Vale Flint']);

		await clearSearch.tap();
		await expect(search).toHaveValue('');
		await expect(shadowdark).toHaveAttribute('aria-pressed', 'true');
		expect(await visibleOpenNames(cardList)).toEqual([
			'Open Vale Flint',
			'Open Nell Reed',
			'Open Ira Cairn'
		]);

		await resetSystems.tap();
		await expect(shadowdark).toHaveAttribute('aria-pressed', 'false');
		expect(await cardList.getByRole('button', { name: /^Open / }).count()).toBe(
			homeFixtureCharacters.length
		);

		expectNoBrowserErrors(page);
	} finally {
		await context.close();
	}
});

test('Home clears both filters when returning via Home or browser Back', async ({ page }) => {
	await seedCollection(page, homeFixtureCharacters);
	await page.setViewportSize({ width: 1024, height: 768 });
	await page.goto('/ez-chars/');

	const { search, clearSearch, dnd2014, dnd2024, shadowdark, resetSystems } =
		getHomeFilterControls(page);
	const table = page.getByRole('table', { name: 'Characters', exact: true });

	const expectClearedHome = async () => {
		await expect(page).toHaveURL(/\/ez-chars\/$/);
		await expect(search).toHaveValue('');
		await expect(clearSearch).toBeDisabled();
		await expect(resetSystems).toBeDisabled();
		await expect(dnd2014).toHaveAttribute('aria-pressed', 'false');
		await expect(dnd2024).toHaveAttribute('aria-pressed', 'false');
		await expect(shadowdark).toHaveAttribute('aria-pressed', 'false');
		expect(await table.getByRole('button', { name: /^Open / }).count()).toBe(
			homeFixtureCharacters.length
		);
		await expect(
			table.getByRole('button', { name: 'Open Bryltin Brewhammer', exact: true })
		).toBeVisible();
		await expect(
			table.getByRole('button', { name: 'Open Mira — 2024 Representative', exact: true })
		).toBeVisible();
		await expect(table.getByRole('button', { name: 'Open Vale Flint', exact: true })).toBeVisible();
	};

	// Return via explicit Home link
	await dnd2014.click();
	await search.fill('bryl');
	expect(await visibleOpenNames(table)).toEqual(['Open Bryltin Brewhammer']);
	await table.getByRole('button', { name: 'Open Bryltin Brewhammer', exact: true }).click();
	await expect(page).toHaveURL(/\/ez-chars\/charsheets\/5e\?id=home-2014-bryltin$/);
	await expect(page.getByRole('main', { name: '2014 character sheet', exact: true })).toContainText(
		'Bryltin Brewhammer'
	);

	await page.getByRole('link', { name: 'Go to home page', exact: true }).click();
	await expectClearedHome();

	// Return via browser Back
	await dnd2014.click();
	await search.fill('winter');
	expect(await visibleOpenNames(table)).toEqual(['Open Zindra Winterbow']);
	await table.getByRole('button', { name: 'Open Zindra Winterbow', exact: true }).click();
	await expect(page).toHaveURL(/\/ez-chars\/charsheets\/5e\?id=home-2014-zindra$/);
	await expect(page.getByRole('main', { name: '2014 character sheet', exact: true })).toContainText(
		'Zindra Winterbow'
	);

	await page.goBack();
	await expectClearedHome();

	// Persisted pageshow restoration clears active controls and results in agreement
	await shadowdark.click();
	await search.fill('flint');
	expect(await visibleOpenNames(table)).toEqual(['Open Vale Flint']);
	await page.evaluate(() => {
		window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
	});
	await expectClearedHome();
});

test('filtered deletion supports cancel, confirmation, search focus restoration and recovery with hidden characters unchanged', async ({
	page
}) => {
	const disposable2014 = homeFixtureCharacters[0];
	const nellReed = shadowdarkExamples[1];
	await seedCollection(page, [disposable2014, representativeCharacter5e2024, nellReed]);
	await page.setViewportSize({ width: 1024, height: 768 });
	await page.goto('/ez-chars/');

	const { search, clearSearch, shadowdark, resetSystems } = getHomeFilterControls(page);
	const table = page.getByRole('table', { name: 'Characters', exact: true });

	await shadowdark.click();
	await search.fill('nell');
	expect(await visibleOpenNames(table)).toEqual(['Open Nell Reed']);

	// Cancel deletion preserves the character, focus and filters
	const deleteNell = table.getByRole('button', { name: 'Delete Nell Reed', exact: true });
	await deleteNell.focus();
	await deleteNell.press('Enter');
	const dialog = page.getByRole('dialog', { name: 'Delete character', exact: true });
	await expect(dialog).toContainText('Nell Reed');
	await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
	await expect(dialog).toBeHidden();
	await expect(deleteNell).toBeFocused();
	await expect(shadowdark).toHaveAttribute('aria-pressed', 'true');
	await expect(search).toHaveValue('nell');
	expect(await visibleOpenNames(table)).toEqual(['Open Nell Reed']);

	// Confirm deletion of the last visible match via keyboard restores focus to search and keeps hidden characters
	await deleteNell.press('Enter');
	const confirmDelete = dialog.getByRole('button', { name: 'Delete', exact: true });
	await confirmDelete.focus();
	await confirmDelete.press('Enter');
	await expect(dialog).toBeHidden();
	await expect(
		page
			.getByRole('status')
			.filter({ hasText: 'No characters match. Clear search or reset systems.' })
	).toBeVisible();
	await expect(search).toBeFocused();
	await expect(shadowdark).toHaveAttribute('aria-pressed', 'true');
	await expect(search).toHaveValue('nell');

	await clearSearch.click();
	await resetSystems.click();
	expect(await visibleOpenNames(table)).toEqual([
		'Open Bryltin Brewhammer',
		'Open Mira — 2024 Representative'
	]);

	await page.reload();
	await expect(table).toBeVisible();
	expect(await visibleOpenNames(table)).toEqual([
		'Open Bryltin Brewhammer',
		'Open Mira — 2024 Representative'
	]);
});
