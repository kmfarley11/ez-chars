import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, type Locator, test } from '@playwright/test';
import { e2eCharacter } from './fixtures/characters';
import { expectNoBrowserErrors, installBrowserErrorGuard } from './browserTestGuards';

const storageKey = 'ez-chars.characters.v1';
const stressRehearsalBackupPath = resolve(
	process.cwd(),
	'src/fixtures/rehearsal-stress-backup.json'
);

const historicalLevel8Npc = (id: string, name: string, className: string) => ({
	...structuredClone(e2eCharacter),
	meta: {
		...e2eCharacter.meta,
		id
	},
	systemData: {
		...structuredClone(e2eCharacter.systemData),
		identity: { name, ancestryLineage: id === 'char-bryltin' ? 'hill dwarf' : 'wood elf' },
		level: 8,
		classes: [{ name: className, level: 8 }],
		notes:
			id === 'char-bryltin'
				? [
						{
							id: 'bryltin-player-edit',
							title: 'Session edit',
							body: 'Pack extra lamp oil for the lower deck.',
							kind: 'quick'
						}
					]
				: []
	}
});

const retiredHistoricalTheren = {
	...structuredClone(e2eCharacter),
	meta: { ...e2eCharacter.meta, id: 'char-001' },
	systemData: {
		...structuredClone(e2eCharacter.systemData),
		identity: { name: 'Theren Vael', ancestryLineage: 'Elf' }
	}
};

const personalCharacter = {
	...structuredClone(e2eCharacter),
	meta: { ...e2eCharacter.meta, id: 'char-personal-local' },
	systemData: {
		...structuredClone(e2eCharacter.systemData),
		identity: { name: 'Personal One-Shot Hero', ancestryLineage: 'Human' }
	}
};

test.beforeEach(({ page }) => {
	installBrowserErrorGuard(page);
});

test.afterEach(({ page }) => {
	expectNoBrowserErrors(page);
});

async function expectUnclipped(text: Locator) {
	await expect(text).toBeVisible();
	// An ellipsis or line clamp can hide the roll even when the text matches.
	expect(
		await text.evaluate(
			(el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight
		),
		`Clipped text in ${text}`
	).toBe(true);
}

test('phone action previews show rolls inline and keep Detail and remaining spells reachable', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-wizard');
	const actions = page.getByRole('region', { name: 'Runtime actions', exact: true });
	const preview = actions.getByRole('list', { name: 'Runtime actions preview' });
	const fireBolt = preview.getByRole('button', { name: 'Open Fire Bolt', exact: true });
	await expectUnclipped(fireBolt);
	await expectUnclipped(preview.getByText('Target: One creature or object within 120 ft'));
	await expectUnclipped(
		preview.getByText('+5 spell attack · 1d10 fire. Ignites unattended flammables.')
	);
	await fireBolt.click();
	const detail = page.getByRole('dialog', { name: 'Fire Bolt', exact: true });
	await expect(detail.getByText('One creature or object within 120 ft')).toBeInViewport();
	await expect(detail.getByText(/\+5 spell attack · 1d10 fire/)).toBeInViewport();
	await detail.getByRole('button', { name: 'Close', exact: true }).click();

	await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-cleric');
	await expect(actions.getByText('Showing 3 of 16 actions.')).toBeVisible();
	await expectUnclipped(
		preview.getByText(/\+5 spell attack · 1d8\+3 force .*Casting turn: only 1-action cantrips/)
	);
	await expect(actions.getByRole('button', { name: /^Open / })).toHaveCount(3);
	await actions.getByRole('button', { name: 'Browse all 16 items' }).click();
	const browse = page.getByRole('dialog', { name: 'Runtime actions', exact: true });
	await expect(browse.getByRole('button', { name: /^Open / })).toHaveCount(16);
	await expect(browse.getByText('Spell', { exact: true })).toHaveCount(13);
	await expect(browse.getByRole('button', { name: 'Open Lesser Restoration' })).toBeVisible();
});

for (const viewport of [
	{ name: 'phone (360x800)', width: 360, height: 800 },
	{ name: 'desktop (1280x800)', width: 1280, height: 800 }
] as const) {
	test(`first-use defaults support fresh hero lookup and the flooded archive scene at ${viewport.name}`, async ({
		page
	}, testInfo) => {
		if (testInfo.project.name === 'Mobile Chrome' && viewport.width > 500) {
			test.skip(true, 'Desktop layout check runs on desktop browser projects.');
		}
		await page.setViewportSize({ width: viewport.width, height: viewport.height });
		await page.goto('/ez-chars/');

		const visibleOpens = page.getByRole('button', { name: /^Open / }).filter({ visible: true });
		await expect(visibleOpens).toHaveCount(14);
		await expect(
			page.getByRole('button', { name: 'Open Saturated Playtest Adventurer', exact: true })
		).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Open Ira Cairn', exact: true })).toHaveCount(0);

		// Find the straightforward Barbarian via D&D 2014 filter + partial name search.
		const filterGroup = page.getByRole('group', { name: 'Quick filters: Systems', exact: true });
		await filterGroup.getByRole('button', { name: 'D&D 5e (2014)', exact: true }).click();
		const search = page.getByRole('searchbox', { name: 'Search Characters', exact: true });
		await search.fill('dor');
		await expect(visibleOpens).toHaveCount(1);
		await visibleOpens.first().click();
		await expect(page).toHaveURL(/\/charsheets\/5e\?id=char-5e-2014-barbarian$/);
		const barbActions = page.getByRole('region', { name: 'Runtime actions', exact: true });
		await expect(barbActions).toContainText('Greataxe');
		await expect(barbActions).toContainText('Rage');

		// Return to Home and run the flooded archive scene on the Wizard directly from fresh defaults.
		await page.goto('/ez-chars/');
		await page
			.getByRole('button', { name: 'Open Tamsin Fen (Player)', exact: true })
			.filter({ visible: true })
			.click();
		await expect(page).toHaveURL(/\/charsheets\/5e\?id=char-5e-2014-wizard$/);
		await expect(page.getByRole('button', { name: /^Edit Current HP / })).toBeVisible();

		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow).toBeLessThanOrEqual(0);

		const actionsPanel = page.getByRole('region', { name: 'Runtime actions', exact: true });
		await expect(actionsPanel).toContainText('16 items');
		await expect(actionsPanel).toContainText('Fire Bolt');
		await expect(actionsPanel).toContainText('Magic Missile');
		await expect(actionsPanel).toContainText('Shield');
		const actionSearch = actionsPanel.getByRole('searchbox', {
			name: 'Search Runtime actions',
			exact: true
		});
		await actionSearch.fill('Bag of Holding');
		await expect(actionsPanel).toContainText('Retrieve item — Bag of Holding');
		await actionSearch.fill('');
		await actionsPanel.getByRole('button', { name: 'Bonus action', exact: true }).click();
		await expect(actionsPanel).toContainText('Misty Step');
		await actionsPanel.getByRole('button', { name: 'Reset timing', exact: true }).click();

		await page.getByRole('button', { name: 'Spells & Slots →' }).click();
		const spellsRegion = page.getByRole('region', { name: 'Spells collection', exact: true });
		await expect(spellsRegion).toContainText('16 of 16 items');
		await spellsRegion.getByRole('button', { name: 'Prepared only', exact: true }).click();
		await expect(spellsRegion).toContainText('6 of 16 items');
		await expect(spellsRegion).not.toContainText('Comprehend Languages');
		await expect(spellsRegion).not.toContainText('Knock');

		await page.getByRole('button', { name: /^Edit Current HP / }).click();
		await page.getByRole('spinbutton', { name: 'Current HP', exact: true }).fill('18');
		await page.getByRole('button', { name: 'Confirm Current HP', exact: true }).click();
		await expect(page.getByRole('button', { name: /^Edit Current HP / })).toContainText('18');
		await expect(page.getByRole('button', { name: /^Max HP/ })).toContainText('20');

		const openOtherGearSearch = async () => {
			await page.getByRole('button', { name: 'Gear & coins →' }).click();
			const otherGear = page.getByRole('region', { name: 'Other inventory', exact: true });
			const browse = otherGear.getByRole('button', {
				name: 'Browse and search all 14 items',
				exact: true
			});
			if (await browse.isVisible()) {
				await browse.click();
				return {
					container: page.getByRole('dialog', { name: 'Other Gear', exact: true }),
					close: async () => {
						await page
							.getByRole('dialog', { name: 'Other Gear', exact: true })
							.getByRole('button', { name: /Close/ })
							.click();
					}
				};
			}
			return { container: otherGear, close: async () => {} };
		};

		const gearSession = await openOtherGearSearch();
		await gearSession.container
			.getByRole('searchbox', { name: 'Search Other Gear', exact: true })
			.fill('brass key');
		await expect(gearSession.container).toContainText('1 of 14 items');
		await gearSession.container.getByRole('button', { name: /^Open Ferryman's brass key/ }).click();
		const keyDialog = page.getByRole('dialog', { name: "Ferryman's brass key", exact: true });
		await keyDialog.getByRole('button', { name: 'Edit Detail', exact: true }).click();
		await keyDialog
			.getByRole('textbox', { name: 'Detail', exact: true })
			.fill(
				"In Bag of Holding. Heavy brass key stamped with an oar; used on the ferryman's locked case."
			);
		await keyDialog.getByRole('button', { name: 'Save Detail', exact: true }).click();
		await keyDialog.getByRole('button', { name: 'Close', exact: true }).click();
		await gearSession.close();
		await page.getByRole('button', { name: /^Notes \(/ }).click();

		await page
			.getByRole('button', { name: 'View Misc. Notes & Scratchpad details', exact: true })
			.click();
		const notesDialog = page.getByRole('dialog').filter({ visible: true });
		await notesDialog.getByRole('button', { name: 'Add Note', exact: true }).click();
		const creation = notesDialog.getByRole('group', { name: 'Add Note', exact: true });
		await creation.getByRole('textbox', { name: 'Title', exact: true }).fill('Locked case mark');
		await creation
			.getByRole('textbox', { name: 'Body', exact: true })
			.fill('Three waves beneath the lock');
		await creation.getByRole('combobox', { name: 'Kind', exact: true }).selectOption('quick');
		await creation.getByRole('button', { name: 'Add Note', exact: true }).click();
		await notesDialog.getByRole('button', { name: 'Close', exact: true }).click();

		await page.reload();
		await expect(page.getByRole('button', { name: /^Edit Current HP / })).toContainText('18');
		const reloadedGear = await openOtherGearSearch();
		await reloadedGear.container
			.getByRole('searchbox', { name: 'Search Other Gear', exact: true })
			.fill('brass key');
		await expect(reloadedGear.container).toContainText("used on the ferryman's locked case.");
		await reloadedGear.close();
		await page.getByRole('button', { name: /^Notes \(/ }).click();
		await page
			.getByRole('button', { name: 'View Misc. Notes & Scratchpad details', exact: true })
			.click();
		await expect(page.getByRole('dialog').filter({ visible: true })).toContainText(
			'Three waves beneath the lock'
		);
		await page
			.getByRole('dialog')
			.filter({ visible: true })
			.getByRole('button', { name: 'Close', exact: true })
			.click();

		// Also verify Shadowdark hero and 2024 Mira open cleanly from Home filters.
		await page.goto('/ez-chars/');
		await filterGroup.getByRole('button', { name: 'D&D 5e (2024)', exact: true }).click();
		await expect(visibleOpens).toHaveCount(1);
		await page
			.getByRole('button', { name: 'Open Mira (Player)', exact: true })
			.filter({ visible: true })
			.click();
		await expect(page).toHaveURL(/\/charsheets\/5e2024\?id=char-5e-2024-representative$/);
		await expect(
			page.getByRole('heading', { level: 1, name: 'Mira (Player)', exact: true })
		).toBeVisible();
	});
}

test('GM desktop switches among sparse Bryltin, Zindra, Bram, and Nell without cross-talk', async ({
	page
}, testInfo) => {
	test.skip(testInfo.project.name === 'Mobile Chrome', 'Desktop GM switching scenario.');
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('/ez-chars/');

	const search = page.getByRole('searchbox', { name: 'Search Characters', exact: true });
	await search.fill('npc');
	await expect(page.getByRole('button', { name: /^Open / }).filter({ visible: true })).toHaveCount(
		4
	);
	await search.fill('bryl');
	await expect(page.getByRole('table', { name: 'Characters', exact: true })).toContainText(
		'Warrior 3'
	);
	await page.getByRole('button', { name: 'Open Bryltin Brewhammer (NPC)', exact: true }).click();
	await expect(page).toHaveURL(/\/charsheets\/5e\?id=char-bryltin$/);
	await page.getByRole('button', { name: /^Edit Current HP / }).click();
	await page.getByRole('spinbutton', { name: 'Current HP', exact: true }).fill('24');
	await page.getByRole('button', { name: 'Confirm Current HP', exact: true }).click();

	await page.goto('/ez-chars/');
	await search.fill('zind');
	await expect(page.getByRole('table', { name: 'Characters', exact: true })).toContainText(
		'Expert 3'
	);
	await page.getByRole('button', { name: 'Open Zindra Winterbow (NPC)', exact: true }).click();
	await expect(page).toHaveURL(/\/charsheets\/5e\?id=char-zindra$/);
	await expect(page.getByRole('region', { name: 'Runtime actions', exact: true })).toContainText(
		'Inspect tampered lock'
	);

	await page.goto('/ez-chars/');
	await page.getByRole('button', { name: 'Open Bram (NPC)', exact: true }).click();
	await expect(page).toHaveURL(/\/charsheets\/5e\?id=char-002$/);
	await page.getByRole('button', { name: /^Notes \(/ }).click();
	await expect(page.getByRole('main', { name: '2014 character sheet' })).toContainText(
		'Delivery manifest'
	);

	await page.goto('/ez-chars/');
	await page.getByRole('button', { name: 'Open Bryltin Brewhammer (NPC)', exact: true }).click();
	await expect(page.getByRole('button', { name: /^Edit Current HP / })).toContainText('24');

	await page.goto('/ez-chars/');
	await page.getByRole('button', { name: 'Open Nell Reed (NPC)', exact: true }).click();
	await expect(page).toHaveURL(/\/charsheets\/shadowdark\?id=char-shadowdark-hireling$/);
	await expect(page.getByRole('main', { name: 'Shadowdark character sheet' })).toContainText(
		'Signal whistle'
	);
});

test('returning profile preserves level 8 edits across upgrade and cancel, then resets to level 3 once while keeping retired and personal characters', async ({
	page
}, testInfo) => {
	const previousRoster = [
		historicalLevel8Npc('char-bryltin', 'Bryltin Brewhammer', 'warrior'),
		historicalLevel8Npc('char-zindra', 'Zindra Winterbow', 'expert'),
		retiredHistoricalTheren,
		personalCharacter
	];
	await page.addInitScript(
		({ key, value }) => {
			if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(value));
		},
		{ key: storageKey, value: { version: 1, characters: previousRoster } }
	);

	await page.goto('/ez-chars/');
	const visibleOpens = page.getByRole('button', { name: /^Open / }).filter({ visible: true });
	await expect(visibleOpens).toHaveCount(4);

	// Cancel reset keeps level 8 Bryltin and his edited note untouched.
	await page.getByRole('button', { name: 'Reset example characters', exact: true }).click();
	const resetDialog = page.getByRole('dialog', { name: 'Reset example characters?' });
	await resetDialog.getByRole('button', { name: 'Cancel', exact: true }).click();
	await expect(visibleOpens).toHaveCount(4);
	await page
		.getByRole('button', { name: 'Open Bryltin Brewhammer', exact: true })
		.filter({ visible: true })
		.click();
	await page.getByRole('button', { name: /^Notes \(/ }).click();
	await expect(page.getByRole('main', { name: '2014 character sheet' })).toContainText(
		'Pack extra lamp oil'
	);

	// Confirm reset restores Bryltin and Zindra as level 3 once, preserves retired + personal, and survives reload + export.
	await page.goto('/ez-chars/');
	await page.getByRole('button', { name: 'Reset example characters', exact: true }).click();
	await resetDialog.getByRole('button', { name: 'Reset examples', exact: true }).click();
	await page.reload();
	await expect(visibleOpens).toHaveCount(16);
	await expect(
		page.getByRole('button', { name: 'Open Theren Vael', exact: true }).filter({ visible: true })
	).toHaveCount(1);
	await expect(
		page
			.getByRole('button', { name: 'Open Personal One-Shot Hero', exact: true })
			.filter({ visible: true })
	).toHaveCount(1);
	await expect(
		page
			.getByRole('button', { name: 'Open Bryltin Brewhammer (NPC)', exact: true })
			.filter({ visible: true })
	).toHaveCount(1);

	await page.getByRole('button', { name: 'Export Characters', exact: true }).click();
	const pendingDownload = page.waitForEvent('download');
	await page.getByRole('dialog').getByRole('button', { name: 'Export', exact: true }).click();
	const exportPath = testInfo.outputPath('post-reset-roster.json');
	await (await pendingDownload).saveAs(exportPath);
	const exported = JSON.parse(await readFile(exportPath, 'utf8'));
	const bryltinEntries = exported.characters.filter(
		(character: { meta: { id: string } }) => character.meta.id === 'char-bryltin'
	);
	const zindraEntries = exported.characters.filter(
		(character: { meta: { id: string } }) => character.meta.id === 'char-zindra'
	);
	expect(bryltinEntries).toHaveLength(1);
	expect(zindraEntries).toHaveLength(1);
	expect(bryltinEntries[0].systemData.level).toBe(3);
	expect(bryltinEntries[0].systemData.classes).toEqual([{ name: 'Warrior', level: 3 }]);
	expect(bryltinEntries[0].systemData.notes[0].body).toContain('sealed cargo hold');
	expect(zindraEntries[0].systemData.level).toBe(3);
	expect(zindraEntries[0].systemData.classes).toEqual([{ name: 'Expert', level: 3 }]);
});

test('separate three-system stress rehearsal backup opens all three stress sheets in production', async ({
	page
}) => {
	await page.goto('/ez-chars/');
	await page
		.getByLabel('Choose character import JSON file', { exact: true })
		.setInputFiles(stressRehearsalBackupPath);
	const importDialog = page.getByRole('dialog', { name: 'Import Characters', exact: true });
	await expect(importDialog).toContainText('Ready to import 3 characters.');
	await importDialog.getByRole('button', { name: 'Replace All', exact: true }).click();
	await importDialog.getByRole('button', { name: 'Done', exact: true }).click();

	for (const [name, urlPattern, expectedText] of [
		[
			'Saturated Playtest Adventurer',
			/\/charsheets\/5e\?id=char-5e-2014-saturated$/,
			'Random rock'
		],
		[
			'2024 Saturated Adventurer',
			/\/charsheets\/5e2024\?id=char-5e-2024-saturated$/,
			'Practice spell'
		],
		['Ira Cairn', /\/charsheets\/shadowdark\?id=char-shadowdark-saturated$/, 'Survey glyph']
	] as const) {
		await page.goto('/ez-chars/');
		await page
			.getByRole('button', { name: `Open ${name}`, exact: true })
			.filter({ visible: true })
			.click();
		await expect(page).toHaveURL(urlPattern);
		if (name === 'Saturated Playtest Adventurer') {
			await page.getByRole('button', { name: 'Gear & coins →' }).click();
			await expect(
				page.getByRole('region', { name: 'Other inventory', exact: true })
			).toContainText(expectedText);
		} else {
			await expect(page.getByRole('main')).toContainText(expectedText);
		}
	}
});
