import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, type Locator, test } from '@playwright/test';
import { type CharacterDocument5e2014 } from '../src/schema';
import { e2eCharacter } from './fixtures/characters';
import { expectNoBrowserErrors, installBrowserErrorGuard } from './browserTestGuards';

const storageKey = 'ez-chars.characters.v1';
const stressBackupPath = resolve(process.cwd(), 'src/fixtures/rehearsal-stress-backup.json');

test.beforeEach(({ page }) => {
	installBrowserErrorGuard(page);
});

test.afterEach(({ page }) => {
	expectNoBrowserErrors(page);
});

async function expectBadgeUnclipped(region: Locator, text: string) {
	const badges = region.getByText(text, { exact: true }).filter({ visible: true });
	const count = await badges.count();
	expect(count, `Expected visible "${text}" badge`).toBeGreaterThan(0);
	for (let index = 0; index < count; index += 1) {
		const badge = badges.nth(index);
		const metrics = await badge.evaluate((el) => {
			const row = el.closest('li');
			const bRect = el.getBoundingClientRect();
			const rowRect = row?.getBoundingClientRect();
			return {
				rects: el.getClientRects().length,
				clippedRight: rowRect ? bRect.right > rowRect.right + 1 : false
			};
		});
		expect(metrics.rects, `"${text}" badge #${index} fragmented across lines`).toBe(1);
		expect(metrics.clippedRight, `"${text}" badge #${index} clipped at row edge`).toBe(false);
	}
}

test('F05 & F07: supporting badges stay unclipped at normal and 150% text, and touch opens modifier breakdown', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	const stressData = JSON.parse(await readFile(stressBackupPath, 'utf8'));

	for (const target of [
		{
			id: 'char-5e-2014-wizard',
			useStress: false,
			checks: [
				{ section: 'Features', badge: 'Wizard · Evocation' },
				{ section: 'Features', badge: 'General feature' },
				{ section: 'Traits', badge: 'Elf' }
			]
		},
		{
			id: 'char-5e-2014-saturated',
			useStress: true,
			checks: [
				{ section: 'Features', badge: 'General feature' },
				{ section: 'Features', badge: 'Wizard' }
			]
		}
	]) {
		await page.goto('/ez-chars/');
		await expect(page.getByRole('button', { name: 'Export Characters' })).toBeVisible();
		await page.evaluate(
			({ key, useStress, chars }) => {
				if (useStress) localStorage.setItem(key, JSON.stringify({ version: 1, characters: chars }));
				else localStorage.removeItem(key);
			},
			{ key: storageKey, useStress: target.useStress, chars: stressData.characters }
		);
		await page.goto(`/ez-chars/charsheets/5e?id=${target.id}`);
		await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await expect(page.getByRole('region', { name: 'Features', exact: true })).toBeVisible();

		for (const rootPx of [16, 24]) {
			await page.evaluate((px) => {
				document.documentElement.style.fontSize = `${px}px`;
			}, rootPx);
			const overflowX = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			expect(overflowX, `${target.id} @ ${rootPx}px overflow`).toBeLessThanOrEqual(0);
			for (const check of target.checks) {
				await expectBadgeUnclipped(
					page.getByRole('region', { name: check.section, exact: true }),
					check.badge
				);
			}
		}
	}

	await page.evaluate((key) => {
		document.documentElement.style.fontSize = '';
		localStorage.removeItem(key);
	}, storageKey);

	// F07: touch-accessible modifier explanation via Legend cue and Arcana Detail
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-wizard');
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await page.getByRole('button', { name: 'Legend' }).click();
	await expect(page.getByText('Tap any ability, save or skill name')).toBeVisible();
	await page.getByRole('button', { name: 'View Arcana details', exact: true }).click();
	const arcana = page.getByRole('dialog', { name: 'Arcana' });
	await expect(arcana).toContainText('INT');
	await expect(arcana).toContainText('Proficiency');
	await expect(arcana).toContainText('Other mod');
	await arcana.getByRole('button', { name: 'Close', exact: true }).click();
});

test('F08 & F09: 2014 action card activates across body while keeping Pin, Source, View source, Browse focus and section jump independent', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-wizard');

	const actions = page.getByRole('region', { name: 'Runtime actions', exact: true });
	const search = actions.getByRole('searchbox', { name: 'Search Runtime actions', exact: true });
	await search.fill('Fire Bolt');
	const card = actions
		.locator('li[data-row-key]')
		.filter({ hasText: 'Fire Bolt', visible: true })
		.first();

	// F08: tapping description opens action Detail; Close restores focus and keeps filter
	await card.getByText(/\+5 spell attack/).click();
	const actionDetail = page.getByRole('dialog', { name: 'Fire Bolt', exact: true });
	await expect(actionDetail).toBeVisible();
	// F09 from action Detail: View source opens exact linked spell; Back returns to action Detail
	await actionDetail.getByRole('button', { name: 'View source', exact: true }).click();
	await expect(actionDetail.getByText('Cantrip', { exact: true })).toBeVisible();
	await actionDetail.getByRole('button', { name: 'Back', exact: true }).click();
	await expect(
		actionDetail.getByRole('button', { name: 'View source', exact: true })
	).toBeVisible();
	await actionDetail.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(search).toHaveValue('Fire Bolt');
	await expect(card.getByRole('button', { name: 'Open Fire Bolt', exact: true })).toBeFocused();

	// F08: dragging to select description text actually selects text and does NOT open Detail
	const desc = card.getByText(/\+5 spell attack/);
	const descBox = (await desc.boundingBox())!;
	await page.mouse.move(descBox.x + 4, descBox.y + 8);
	await page.mouse.down();
	await page.mouse.move(descBox.x + 80, descBox.y + 8, { steps: 5 });
	await page.mouse.up();
	const selectedText = await page.evaluate(() => window.getSelection()?.toString().trim() ?? '');
	expect(selectedText.length).toBeGreaterThan(0);
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await page.evaluate(() => window.getSelection()?.removeAllRanges());

	// F08: Pin stays independent and does not open Detail
	const pin = card.getByRole('button', { name: /^(Unpin|Pin) Fire Bolt$/ });
	const beforePressed = await pin.getAttribute('aria-pressed');
	await pin.click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect(card.getByRole('button', { name: /^(Unpin|Pin) Fire Bolt$/ })).not.toHaveAttribute(
		'aria-pressed',
		beforePressed!
	);

	// F09 from inline card menu: View source opens exact linked Spell Detail without resyncing
	const sourceBtn = card.getByRole('button', { name: 'Source actions for Fire Bolt' });
	await sourceBtn.click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await card.getByRole('button', { name: 'View source: Spell · Fire Bolt' }).click();
	const spellDetail = page.getByRole('dialog', { name: 'Fire Bolt', exact: true });
	await expect(spellDetail).toBeVisible();
	await expect(spellDetail.getByText('Cantrip', { exact: true })).toBeVisible();
	await spellDetail.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(search).toHaveValue('Fire Bolt');
	await expect(sourceBtn).toBeFocused();

	// F09 from Browse dialog: Source -> View source restores Browse filter AND Source button focus
	await actions.getByRole('button', { name: 'Browse 1 matching items', exact: true }).click();
	const browseDialog = page.getByRole('dialog', { name: 'Runtime actions', exact: true });
	await expect(browseDialog).toBeVisible();
	const browseSourceBtn = browseDialog.getByRole('button', {
		name: 'Source actions for Fire Bolt'
	});
	await browseSourceBtn.click();
	await browseDialog.getByRole('button', { name: 'View source: Spell · Fire Bolt' }).click();
	const browseSpellDetail = page.getByRole('dialog', { name: 'Fire Bolt', exact: true });
	await expect(browseSpellDetail.getByText('Cantrip', { exact: true })).toBeVisible();
	await browseSpellDetail.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(browseDialog).toBeVisible();
	await expect(
		browseDialog.getByRole('searchbox', { name: 'Search Runtime actions', exact: true })
	).toHaveValue('Fire Bolt');
	await expect(browseSourceBtn).toBeFocused();
	await browseDialog.getByRole('button', { name: 'Close Runtime actions', exact: true }).click();

	// F09: labeled section jump focuses Spells without resyncing
	await sourceBtn.click();
	await card.getByRole('button', { name: 'Go to Spells section' }).click();
	await expect(page.getByRole('region', { name: 'Spellcasting section' })).toBeFocused();

	// F09 on Doran (inventory weapon source)
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-barbarian');
	const doranActions = page.getByRole('region', { name: 'Runtime actions', exact: true });
	const greataxeCard = doranActions
		.locator('li[data-row-key]')
		.filter({ hasText: 'Greataxe', visible: true })
		.first();
	await greataxeCard.getByRole('button', { name: 'Source actions for Greataxe' }).click();
	await greataxeCard.getByRole('button', { name: 'View source: Inventory · Greataxe' }).click();
	const weaponDetail = page.getByRole('dialog', { name: 'Greataxe', exact: true });
	await expect(weaponDetail).toBeVisible();
	await expect(weaponDetail.getByText('Weapons', { exact: true })).toBeVisible();
	await weaponDetail.getByRole('button', { name: 'Close', exact: true }).click();
});

test('F09: duplicate source names, source removal and custom actions resolve accurately', async ({
	page
}) => {
	const duplicateFixture: CharacterDocument5e2014 = structuredClone(
		e2eCharacter
	) as CharacterDocument5e2014;
	duplicateFixture.systemData.inventory = [
		{ category: 'armorShields', id: 'shield-item', name: 'Shield', notes: '+2 AC wooden shield' }
	];
	duplicateFixture.systemData.features = [
		{ id: 'shield-feature', name: 'Shield', summary: 'Duplicate feature named Shield' }
	];
	duplicateFixture.systemData.spellcasting = {
		ability: 'int',
		spells: [
			{
				spellId: 'shield-spell',
				name: 'Shield',
				level: 1,
				prepared: true,
				notes: '+5 AC reaction spell'
			}
		]
	};
	duplicateFixture.systemData.runtimeActions = [
		{
			id: 'act-shield-spell',
			name: 'Shield reaction',
			timing: 'reaction',
			category: 'effect',
			notes: 'Edited action snapshot',
			source: { kind: 'spell', id: 'shield-spell' }
		},
		{
			id: 'act-custom',
			name: 'Improvise',
			timing: 'bonusAction',
			notes: 'Pure custom move'
		}
	];

	await page.addInitScript(
		({ key, character }) => {
			if (!localStorage.getItem(key))
				localStorage.setItem(key, JSON.stringify({ version: 1, characters: [character] }));
		},
		{ key: storageKey, character: duplicateFixture }
	);

	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto(`/ez-chars/charsheets/5e?id=${duplicateFixture.meta.id}`);
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();

	const actions = page.getByRole('region', { name: 'Runtime actions', exact: true });
	const spellCard = actions
		.locator('li[data-row-key="act-shield-spell"]')
		.filter({ visible: true });
	await spellCard.getByRole('button', { name: 'Source actions for Shield reaction' }).click();
	await spellCard.getByRole('button', { name: 'View source: Spell · Shield' }).click();
	const dialog = page.getByRole('dialog', { name: 'Shield', exact: true });
	await expect(dialog.getByText('Spell level 1', { exact: true })).toBeVisible();
	await expect(dialog.getByText('+5 AC reaction spell')).toBeVisible();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(spellCard).toContainText('Edited action snapshot');

	// Removing the linked spell leaves the action intact and never substitutes the duplicate-named item or feature
	await page
		.getByRole('region', { name: 'Spells collection', exact: true })
		.getByRole('button', { name: /^Open Shield/ })
		.filter({ visible: true })
		.click();
	const spellRemoveDialog = page.getByRole('dialog', { name: 'Shield', exact: true });
	await spellRemoveDialog.getByRole('button', { name: 'Remove spell', exact: true }).click();
	await spellRemoveDialog.getByRole('button', { name: 'Confirm removal', exact: true }).click();
	await expect(spellCard).toContainText('Edited action snapshot');
	await expect(
		spellCard.getByRole('button', { name: 'Source actions for Shield reaction' })
	).toHaveCount(0);

	// Custom action exposes passive Custom badge and no Source menu
	const customCard = actions.locator('li[data-row-key="act-custom"]').filter({ visible: true });
	await expect(customCard.getByText('Custom', { exact: true })).toBeVisible();
	await expect(customCard.getByRole('button', { name: /Source actions/ })).toHaveCount(0);
});

test('F11: Other Gear Browse keeps search pinned and reveals full result button on short visual and layout viewports', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-wizard');
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();

	const otherGear = page.getByRole('region', { name: 'Other inventory', exact: true });
	const browseBtn = otherGear.getByRole('button', {
		name: 'Browse and search all 14 items',
		exact: true
	});
	const previewList = otherGear.getByRole('list', { name: 'Other Gear preview', exact: true });
	await expect(browseBtn).toBeVisible();
	await expect(previewList.locator('li[data-row-key]')).toHaveCount(3);
	const browseBeforePreview = await browseBtn.evaluate(
		(btn, list) => !!(btn.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING),
		await previewList.elementHandle()
	);
	expect(browseBeforePreview, 'Other Gear Browse-and-search precedes preview in DOM').toBe(true);
	expect((await browseBtn.boundingBox())!.y).toBeLessThan((await previewList.boundingBox())!.y);
	await browseBtn.click();
	const dialog = page.getByRole('dialog', { name: 'Other Gear', exact: true });
	await expect(dialog).toBeVisible();

	const scrollViewport = dialog.locator('[data-scroll-viewport="dialog-content"]');
	await expect(scrollViewport).toHaveCount(1);
	const search = dialog.getByRole('searchbox', { name: 'Search Other Gear', exact: true });

	const assertStickySearchResultVisible = async (label: string, minResultsHeight: number) => {
		await scrollViewport.evaluate((el) => {
			el.scrollTop = el.scrollHeight;
		});
		await expect(search, label).toBeInViewport();
		await search.fill('brass key');
		// Filtering resets scroll to reveal the first matching result immediately.
		await expect.poll(() => scrollViewport.evaluate((el) => el.scrollTop)).toBe(0);

		const resultsBox = (await scrollViewport.boundingBox())!;
		expect(resultsBox.height, `${label} results viewport height`).toBeGreaterThanOrEqual(
			minResultsHeight
		);
		const searchBox = (await search.boundingBox())!;
		expect(searchBox.height, `${label} search target`).toBeGreaterThanOrEqual(44);
		const clearBtn = dialog.getByRole('button', { name: 'Clear search', exact: true });
		const clearBox = (await clearBtn.boundingBox())!;
		expect(
			Math.min(clearBox.width, clearBox.height),
			`${label} clear target`
		).toBeGreaterThanOrEqual(44);

		const match = dialog.getByRole('button', { name: /^Open .*brass key/i });
		await expect(match, label).toBeVisible();
		await expect(match, label).toBeInViewport();
		const matchBox = (await match.boundingBox())!;
		expect(matchBox.y, `${label} match below search`).toBeGreaterThanOrEqual(
			searchBox.y + searchBox.height - 2
		);
		expect(matchBox.y, `${label} match top inside results`).toBeGreaterThanOrEqual(
			resultsBox.y - 1
		);
		expect(
			matchBox.y + matchBox.height,
			`${label} full match button inside results`
		).toBeLessThanOrEqual(resultsBox.y + resultsBox.height + 1);
	};

	// Visual-viewport-only shrink (mobile keyboard keeps layout viewport tall at 800px)
	for (const scenario of [
		{ label: 'visual 360x440 @ 16px', width: 360, height: 440, rootPx: 16, minResultsHeight: 200 },
		{ label: 'visual 320x280 @ 16px', width: 320, height: 280, rootPx: 16, minResultsHeight: 100 },
		{ label: 'visual 360x320 @ 24px', width: 360, height: 320, rootPx: 24, minResultsHeight: 90 },
		{ label: 'visual 360x440 @ 24px', width: 360, height: 440, rootPx: 24, minResultsHeight: 200 },
		{ label: 'visual 360x440 @ 32px', width: 360, height: 440, rootPx: 32, minResultsHeight: 130 }
	]) {
		await search.fill('');
		await page.setViewportSize({ width: scenario.width, height: 800 });
		await page.evaluate(
			({ px, visualHeight }) => {
				document.documentElement.style.fontSize = `${px}px`;
				const vv = window.visualViewport;
				if (vv) {
					Object.defineProperty(vv, 'height', {
						configurable: true,
						get: () => visualHeight
					});
					vv.dispatchEvent(new Event('resize'));
				}
			},
			{ px: scenario.rootPx, visualHeight: scenario.height }
		);
		const layoutIsShort = await page.evaluate(
			() => window.matchMedia('(max-height: 480px)').matches
		);
		expect(layoutIsShort, `${scenario.label} keeps layout viewport tall`).toBe(false);
		await assertStickySearchResultVisible(scenario.label, scenario.minResultsHeight);
	}

	// Restore native visualViewport.height getter, then also verify layout-viewport shrinks
	await page.evaluate(() => {
		const vv = window.visualViewport as unknown as Record<string, unknown> | null;
		if (vv) {
			delete vv.height;
			window.visualViewport?.dispatchEvent(new Event('resize'));
		}
	});

	for (const scenario of [
		{ label: 'layout 360x440 @ 16px', width: 360, height: 440, rootPx: 16, minResultsHeight: 200 },
		{ label: 'layout 320x280 @ 16px', width: 320, height: 280, rootPx: 16, minResultsHeight: 100 },
		{ label: 'layout 360x320 @ 24px', width: 360, height: 320, rootPx: 24, minResultsHeight: 90 }
	]) {
		await search.fill('');
		await page.setViewportSize({ width: scenario.width, height: scenario.height });
		await page.evaluate((px) => {
			document.documentElement.style.fontSize = `${px}px`;
		}, scenario.rootPx);
		await assertStickySearchResultVisible(scenario.label, scenario.minResultsHeight);
	}

	await page.evaluate(() => {
		document.documentElement.style.fontSize = '';
	});
	await dialog.getByRole('button', { name: 'Close Other Gear', exact: true }).click();
	await expect(browseBtn).toBeFocused();
});

test('F16: 2014 field labels align in columns and keep their spacing when stacked', async ({
	page,
	hasTouch
}) => {
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-wizard');
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	const overview = page.getByRole('region', { name: 'Overview' });
	const labelTop = (button: Locator) =>
		button.evaluate((element) => {
			const range = document.createRange();
			range.selectNodeContents(element);
			return range.getBoundingClientRect().top;
		});
	const ancestry = overview.getByRole('button', { name: 'View Ancestry details', exact: true });
	const background = overview.getByRole('button', { name: 'View Background details', exact: true });
	await page.setViewportSize({ width: 540, height: 800 });
	await expect(ancestry).toBeVisible();
	expect(Math.abs((await labelTop(ancestry)) - (await labelTop(background)))).toBeLessThanOrEqual(
		1
	);
	await page.setViewportSize({ width: 360, height: 800 });
	expect((await labelTop(background)) - (await labelTop(ancestry))).toBeCloseTo(35, 0);

	const skill = (name: string) =>
		page.getByRole('button', { name: `View ${name} details`, exact: true });
	const intimidation = skill('Intimidation');
	const performance = skill('Performance');
	const pitch = (await labelTop(performance)) - (await labelTop(intimidation));
	expect(pitch).toBeCloseTo(37.5, 0);
	const first = (await intimidation.boundingBox())!;
	const second = (await performance.boundingBox())!;
	expect(Math.min(first.width, second.width)).toBeGreaterThanOrEqual(44);
	expect(Math.min(first.height, second.height)).toBeGreaterThanOrEqual(37.5);
	expect(first.y + first.height).toBeLessThanOrEqual(second.y);
	for (const width of [800, 1280]) {
		await page.setViewportSize({ width, height: 800 });
		if (await page.evaluate(() => matchMedia('(pointer: coarse)').matches)) {
			expect((await performance.boundingBox())!.height).toBeGreaterThanOrEqual(44);
		} else {
			const desktopPitch = (await labelTop(performance)) - (await labelTop(intimidation));
			expect(Math.abs(desktopPitch - pitch)).toBeLessThanOrEqual(1);
		}
	}
	await page.setViewportSize({ width: 360, height: 800 });
	for (const name of ['Intimidation', 'Performance']) {
		const trigger = skill(name);
		if (hasTouch) await trigger.tap();
		else await trigger.click();
		const dialog = page.getByRole('dialog').filter({ visible: true });
		await expect(
			dialog.getByRole('region', { name: `${name}: Proficiency`, exact: true })
		).toHaveAttribute('aria-current', 'location');
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(trigger).toBeFocused();
	}
	await page.evaluate(() => {
		document.documentElement.style.fontSize = '24px';
	});
	const enlarged = (await intimidation.boundingBox())!;
	expect(enlarged.y + enlarged.height).toBeLessThanOrEqual((await performance.boundingBox())!.y);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('F10, F15-F16, F26, F27 & F28: ordinary 2014 route uses 3-row dense previews, compact spacing, slim filter pills and first scratchpad', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 800 });

	// Ordinary 2014 route on Tamsin (no experimental URL parameter)
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-wizard');
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	const actions = page.getByRole('region', { name: 'Runtime actions', exact: true });
	const preview = actions.getByRole('list', { name: 'Runtime actions preview' });
	await expect(preview.locator('li[data-row-key]')).toHaveCount(3);
	await expect(actions.getByText('Showing 3 of 16 actions.')).toBeVisible();
	const cardBox = (await preview.locator('li[data-row-key]').first().boundingBox())!;
	expect(cardBox.width).toBeGreaterThanOrEqual(250);
	const pinBox = (await preview
		.locator('li[data-row-key]')
		.first()
		.getByRole('button', { name: /Pin Fire Bolt|Unpin Fire Bolt/ })
		.boundingBox())!;
	const sourceBox = (await preview
		.locator('li[data-row-key]')
		.first()
		.getByRole('button', { name: 'Source actions for Fire Bolt' })
		.boundingBox())!;
	expect(
		Math.min(pinBox.width, pinBox.height, sourceBox.width, sourceBox.height)
	).toBeGreaterThanOrEqual(44);
	expect(pinBox.x + pinBox.width).toBeLessThanOrEqual(sourceBox.x);

	// F16: Metadata keeps full targets. Only audited Detail labels get the shorter target.
	const overview = page.getByRole('region', { name: 'Overview' });
	const ancestryBtn = overview.getByRole('button', { name: 'View Ancestry details', exact: true });
	const backgroundBtn = overview.getByRole('button', {
		name: 'View Background details',
		exact: true
	});
	expect((await backgroundBtn.boundingBox())!.y - (await ancestryBtn.boundingBox())!.y).toBe(44);
	const passiveBtn = page.getByRole('button', {
		name: 'View Passive Perception details',
		exact: true
	});
	const maxHpBtn = page.getByRole('button', { name: 'View Maximum HP details', exact: true });
	const passive = (await passiveBtn.boundingBox())!;
	const maxHp = (await maxHpBtn.boundingBox())!;
	expect(maxHp.y - passive.y).toBe(35);
	expect(Math.min(passive.width, maxHp.width)).toBeGreaterThanOrEqual(44);
	expect(Math.min(passive.height, maxHp.height)).toBeGreaterThanOrEqual(35);
	expect(passive.y + passive.height).toBeLessThanOrEqual(maxHp.y);

	// F26: slim visual pills inside full >= 44x44 non-overlapping touch targets (including edge taps)
	for (const groupName of ['Quick filters: Timing', 'Quick filters: Spell level & preparedness']) {
		const group = page
			.getByRole('group', { name: groupName, exact: true })
			.filter({ visible: true });
		const chips = group.getByRole('button');
		const chipCount = await chips.count();
		const rects: Array<{ x: number; y: number; width: number; height: number }> = [];
		for (let i = 0; i < chipCount; i += 1) {
			const chip = chips.nth(i);
			const box = (await chip.boundingBox())!;
			expect(
				Math.min(box.width, box.height),
				`${groupName} chip #${i} target`
			).toBeGreaterThanOrEqual(44);
			const pillBox = (await chip.locator('[data-chip-pill]').boundingBox())!;
			expect(pillBox.height, `${groupName} chip #${i} slim visual pill`).toBeLessThan(36);
			rects.push(box);
		}
		for (let i = 0; i < rects.length; i += 1) {
			for (let j = i + 1; j < rects.length; j += 1) {
				const a = rects[i];
				const b = rects[j];
				const overlaps =
					a.x < b.x + b.width - 0.5 &&
					a.x + a.width > b.x + 0.5 &&
					a.y < b.y + b.height - 0.5 &&
					a.y + a.height > b.y + 0.5;
				expect(overlaps, `${groupName} chips #${i} and #${j} overlap`).toBe(false);
			}
		}
	}
	// Clicking the transparent outer top edge of a slim filter target still activates the filter
	const reactionChip = actions.getByRole('button', { name: 'Reaction', exact: true });
	await reactionChip.click({ position: { x: 12, y: 2 } });
	await expect(reactionChip).toHaveAttribute('aria-pressed', 'true');
	await actions.getByRole('button', { name: 'Reset timing', exact: true }).click();
	await expect(reactionChip).toHaveAttribute('aria-pressed', 'false');

	// Spells also use 3-row phone previews when dense
	const spells = page.getByRole('region', { name: 'Spells collection', exact: true });
	await expect(
		spells.getByRole('list', { name: 'Spells preview' }).locator('li[data-row-key]')
	).toHaveCount(3);
	await expect(
		spells.getByRole('button', { name: 'Browse all 16 items', exact: true })
	).toBeVisible();

	// Maren on ordinary route: 3-card preview, pinned overflow (>3 pins), Browse, unpinned Lesser Restoration
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-cleric');
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await expect(preview.locator('li[data-row-key]')).toHaveCount(3);
	await actions.getByRole('button', { name: 'Browse all 16 items', exact: true }).click();
	const browse = page.getByRole('dialog', { name: 'Runtime actions', exact: true });
	await expect(browse.locator('li[data-row-key]')).toHaveCount(16);
	await expect(browse.getByRole('button', { name: 'Open Lesser Restoration' })).toBeVisible();
	await browse.getByRole('button', { name: 'Pin Bless', exact: true }).click();
	await browse.getByRole('button', { name: 'Close Runtime actions', exact: true }).click();
	await expect(preview.locator('li[data-row-key]')).toHaveCount(3);
	await expect(preview.getByRole('button', { name: 'Open Bless', exact: true })).toBeVisible();
	await expect(preview.getByRole('button', { name: 'Open Spiritual Weapon' })).toHaveCount(0);
	await actions.getByRole('button', { name: 'Browse all 16 items', exact: true }).click();
	await expect(browse.getByRole('button', { name: 'Open Spiritual Weapon' })).toBeVisible();
	await browse.getByRole('button', { name: 'Close Runtime actions', exact: true }).click();
	await actions
		.getByRole('searchbox', { name: 'Search Runtime actions', exact: true })
		.fill('lesser restoration');
	await expect(preview.getByRole('button', { name: 'Open Lesser Restoration' })).toBeVisible();

	// F28 on populated Maren: scratchpad & Add quick note precede Background/Roleplay; Cancel & 2-step Save survive reload
	const organizational = page.getByRole('region', { name: 'Organizational' });
	const addQuickNote = organizational.getByRole('button', { name: 'Add quick note', exact: true });
	const backgroundField = organizational.getByRole('button', {
		name: 'View Background details',
		exact: true
	});
	const scratchFirst = await addQuickNote.evaluate(
		(btn, bg) => !!(btn.compareDocumentPosition(bg) & Node.DOCUMENT_POSITION_FOLLOWING),
		await backgroundField.elementHandle()
	);
	expect(scratchFirst, 'Add quick note precedes Background details in DOM').toBe(true);
	expect((await addQuickNote.boundingBox())!.y).toBeLessThan(
		(await backgroundField.boundingBox())!.y
	);
	await addQuickNote.click();
	const quickNoteDialog = page.getByRole('dialog', { name: 'Add quick note', exact: true });
	await quickNoteDialog.getByRole('button', { name: 'Cancel', exact: true }).click();
	await expect(addQuickNote).toBeFocused();
	await addQuickNote.click();
	await quickNoteDialog
		.getByRole('textbox', { name: 'Note', exact: true })
		.fill('Look under the bridge.');
	await quickNoteDialog.getByRole('button', { name: 'Save', exact: true }).click();
	await expect(page.getByText('Look under the bridge.', { exact: true })).toBeVisible();
	await page.reload();
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await expect(page.getByText('Look under the bridge.', { exact: true })).toBeVisible();

	// Doran (4 actions <= 5) remains inline with no Browse button
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-barbarian');
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await expect(actions.locator('li[data-row-key]').filter({ visible: true })).toHaveCount(4);
	await expect(actions.getByRole('button', { name: /Browse/ })).toHaveCount(0);
});

test('F10, F27 & F28: 5 vs 6 threshold, filtered 4/1/0 matches, and empty-notes first scratchpad', async ({
	page
}) => {
	const makeBoundaryFixture = (id: string, count: number): CharacterDocument5e2014 => {
		const fixture: CharacterDocument5e2014 = structuredClone(
			e2eCharacter
		) as CharacterDocument5e2014;
		fixture.meta.id = id;
		fixture.systemData.notes = [];
		fixture.systemData.runtimeActions = Array.from({ length: count }, (_, idx) => ({
			id: `act-${idx + 1}`,
			name: idx < 4 ? `Strike ${idx + 1}` : `Utility ${idx + 1}`,
			timing: idx < 4 ? ('action' as const) : ('other' as const),
			notes: `Action detail ${idx + 1}`
		}));
		fixture.systemData.spellcasting = {
			ability: 'int',
			spells: Array.from({ length: count }, (_, idx) => ({
				spellId: `sp-${idx + 1}`,
				name: `Spell ${idx + 1}`,
				level: 1,
				prepared: true
			}))
		};
		fixture.systemData.inventory = Array.from({ length: count }, (_, idx) => ({
			category: 'other' as const,
			id: `gear-${idx + 1}`,
			name: `Gear ${idx + 1}`
		}));
		return fixture;
	};

	const fiveChar = makeBoundaryFixture('char-boundary-5', 5);
	const sixChar = makeBoundaryFixture('char-boundary-6', 6);
	await page.addInitScript(
		({ key, characters }) => {
			if (!localStorage.getItem(key))
				localStorage.setItem(key, JSON.stringify({ version: 1, characters }));
		},
		{ key: storageKey, characters: [fiveChar, sixChar] }
	);
	await page.setViewportSize({ width: 360, height: 800 });

	// 5 total records: all 5 inline, no Browse button in Actions, Spells, or Other Gear
	await page.goto('/ez-chars/charsheets/5e?id=char-boundary-5');
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	const actions = page.getByRole('region', { name: 'Runtime actions', exact: true });
	await expect(actions.locator('li[data-row-key]').filter({ visible: true })).toHaveCount(5);
	await expect(actions.getByRole('button', { name: /Browse/ })).toHaveCount(0);
	const spells = page.getByRole('region', { name: 'Spells collection', exact: true });
	await expect(spells.locator('li[data-row-key]').filter({ visible: true })).toHaveCount(5);
	await expect(spells.getByRole('button', { name: /Browse/ })).toHaveCount(0);
	const otherGear = page.getByRole('region', { name: 'Other inventory', exact: true });
	await expect(otherGear.locator('li[data-row-key]').filter({ visible: true })).toHaveCount(5);
	await expect(otherGear.getByRole('button', { name: /Browse/ })).toHaveCount(0);

	// F28 on empty notes: Add quick note precedes Background details and saves in two activations
	const organizational = page.getByRole('region', { name: 'Organizational' });
	const addQuickNote = organizational.getByRole('button', { name: 'Add quick note', exact: true });
	const backgroundField = organizational.getByRole('button', {
		name: 'View Background details',
		exact: true
	});
	expect((await addQuickNote.boundingBox())!.y).toBeLessThan(
		(await backgroundField.boundingBox())!.y
	);
	await addQuickNote.click();
	const dlg = page.getByRole('dialog', { name: 'Add quick note', exact: true });
	await dlg.getByRole('textbox', { name: 'Note', exact: true }).fill('Look under the bridge.');
	await dlg.getByRole('button', { name: 'Save', exact: true }).click();
	await expect(page.getByText('Look under the bridge.', { exact: true })).toBeVisible();

	// 6 total records: 3 preview + counted Browse; filtered 4, 1, 0 matches & Clear
	await page.goto('/ez-chars/charsheets/5e?id=char-boundary-6');
	await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
	const preview = actions.getByRole('list', { name: 'Runtime actions preview' });
	await expect(preview.locator('li[data-row-key]')).toHaveCount(3);
	await expect(
		actions.getByRole('button', { name: 'Browse all 6 items', exact: true })
	).toBeVisible();
	await expect(
		spells.getByRole('list', { name: 'Spells preview' }).locator('li[data-row-key]')
	).toHaveCount(3);
	await expect(
		spells.getByRole('button', { name: 'Browse all 6 items', exact: true })
	).toBeVisible();
	await expect(
		otherGear.getByRole('button', { name: 'Browse and search all 6 items', exact: true })
	).toBeVisible();
	await expect(
		otherGear.getByRole('list', { name: 'Other Gear preview' }).locator('li[data-row-key]')
	).toHaveCount(3);

	// Narrow 6 actions to 4 matches -> 3 in preview + Browse 4 matching items (all 4 in Browse)
	const search = actions.getByRole('searchbox', { name: 'Search Runtime actions', exact: true });
	await search.fill('Strike');
	await expect(preview.locator('li[data-row-key]')).toHaveCount(3);
	await actions.getByRole('button', { name: 'Browse 4 matching items', exact: true }).click();
	const browseDialog = page.getByRole('dialog', { name: 'Runtime actions', exact: true });
	await expect(browseDialog.locator('li[data-row-key]')).toHaveCount(4);
	await browseDialog.getByRole('button', { name: 'Close Runtime actions', exact: true }).click();

	// Narrow to 1 match -> shows that 1 match
	await search.fill('Strike 4');
	await expect(preview.locator('li[data-row-key]')).toHaveCount(1);
	await expect(preview.getByRole('button', { name: 'Open Strike 4', exact: true })).toBeVisible();

	// Narrow to 0 matches -> no-match state with usable Clear all reset
	await search.fill('no-such-action');
	await expect(
		actions
			.getByText('No runtime actions match the current search and filters.')
			.filter({ visible: true })
	).toBeVisible();
	await actions
		.getByRole('button', { name: 'Clear all', exact: true })
		.filter({ visible: true })
		.click();
	await expect(search).toHaveValue('');
	await expect(preview.locator('li[data-row-key]')).toHaveCount(3);
});

test('Task 1.5: Mira (2024) and Vale (Shadowdark) show inline attack and damage rolls before Detail', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	const isUnclippedInCard = (el: HTMLElement) => {
		const style = getComputedStyle(el);
		const rect = el.getBoundingClientRect();
		const card = el.closest('li')?.getBoundingClientRect();
		const clippedByOverflow =
			(style.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1) ||
			(style.overflowY !== 'visible' && el.scrollHeight > el.clientHeight + 1) ||
			style.textOverflow === 'ellipsis';
		const overflowsCard = card ? rect.right > card.right + 1 : false;
		return !clippedByOverflow && !overflowsCard;
	};

	// Mira (2024): Fire Bolt and Magic Missile wrap full attack/damage text inline on phone
	await page.goto('/ez-chars/charsheets/5e2024?id=char-5e-2024-representative');
	const miraActions = page.getByRole('region', { name: 'Runtime Actions', exact: true });
	const fireBoltRow = miraActions
		.locator('li[data-row-key="runtimeActions:mira-action-fire-bolt"]')
		.filter({ visible: true });
	const fireBoltDetail = fireBoltRow.getByText(/\+5 spell attack · 1d10 fire/);
	await expect(fireBoltDetail).toBeVisible();
	expect(
		await fireBoltDetail.evaluate(isUnclippedInCard),
		'Mira Fire Bolt detail should not clip on phone'
	).toBe(true);
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		)
	).toBeLessThanOrEqual(0);

	// Vale (Shadowdark): Longsword strike exposes +4 to hit and 1d8+2 damage inline before Detail
	await page.goto('/ez-chars/charsheets/shadowdark?id=char-shadowdark-crawler');
	const valeCaps = page.getByRole('region', { name: 'Capabilities', exact: true });
	const longswordDetail = valeCaps
		.locator('li[data-row-key]')
		.filter({ visible: true })
		.getByText(/\+4 to hit · 1d8\+2 damage/);
	await expect(longswordDetail).toBeVisible();
	expect(
		await longswordDetail.evaluate(isUnclippedInCard),
		'Vale Longsword detail should not clip on phone'
	).toBe(true);
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		)
	).toBeLessThanOrEqual(0);
});
