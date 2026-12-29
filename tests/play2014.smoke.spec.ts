import { readFile } from 'node:fs/promises';
import { npcBryltin5e2014 } from '../src/fixtures/characters-5e2014';
import { expect, test } from '@playwright/test';

const wizard = '/ez-chars/charsheets/5e?id=char-5e-2014-wizard';
const npc = '/ez-chars/charsheets/5e?id=char-bryltin';
test.describe('2014 Play', () => {
	test('fresh Play opens only Runtime and restores moved headings through history', async ({
		page
	}) => {
		await page.goto(wizard);
		const main = page.getByRole('main');
		await expect(main.getByRole('button', { name: 'Play', exact: true })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
		for (const label of ['Overview', 'Runtime', 'Character details']) {
			await expect(main.getByRole('button', { name: label, exact: true })).toHaveAttribute(
				'aria-expanded',
				String(label === 'Runtime')
			);
		}
		await main.getByRole('button', { name: 'Edit identity →' }).click();
		await expect(main.getByRole('button', { name: /Collapse Meta/ })).toBeFocused();
		await expect(page).toHaveURL(wizard);
		await page.goto(wizard + '#sheet-spells-heading');
		await page.reload();
		const spells = main.getByRole('button', { name: 'Collapse Spells' });
		await expect(spells).toBeFocused();
		await page
			.getByRole('navigation', { name: 'Character sheet navigation' })
			.getByRole('button', { name: 'Features & Traits', exact: true })
			.click();
		await expect(main.getByRole('button', { name: 'Collapse Features & Traits' })).toBeFocused();
		await page.goBack();
		await expect(spells).toBeFocused();
		await page.goForward();
		await expect(main.getByRole('button', { name: 'Collapse Features & Traits' })).toBeFocused();
	});
	test('Play and Full sheet expose the same destinations under the correct parents', async ({
		page
	}) => {
		await page.goto(wizard);
		const main = page.getByRole('main');
		const navigation = page.getByRole('navigation', { name: 'Character sheet navigation' });
		const modes = page.getByRole('group', { name: 'Sheet layout mode' });
		const stats = ['Abilities & Proficiencies', 'Features & Traits', 'Spells'];
		const runtime = ['Quick Reference', 'Actions / Runtime Summary'];
		const other = ['Inventory / Equipment', 'Background, Roleplay, & Notes'];
		for (const width of [360, 1280]) {
			await page.setViewportSize({ width, height: 800 });
			for (const play of [true, false]) {
				await modes
					.getByRole('button', { name: play ? 'Play' : 'Full sheet', exact: true })
					.click();
				const third = play ? 'Character details' : 'Organizational';
				const outline =
					width === 360 ? page.getByRole('dialog', { name: 'Sheet outline' }) : navigation;
				if (width === 360)
					await navigation.getByRole('button', { name: 'Show labeled sheet outline' }).click();
				for (const [label, children] of [
					['Runtime', play ? runtime : [...runtime, ...stats]],
					[third, play ? [...stats, ...other] : other]
				] as const) {
					await expect(
						outline.getByRole('list', { name: label + ' sections' }).getByRole('button')
					).toHaveText(children);
				}
				await outline.getByRole('button', { name: 'Spells', exact: true }).click();
				const parent = main.getByRole('region', { name: play ? third : 'Runtime', exact: true });
				await expect(parent.getByRole('button', { name: /^Collapse Spells$/ })).toBeFocused();
				await expect(parent.getByRole('region', { name: 'Spellcasting section' })).toBeVisible();
				await expect(
					main
						.getByRole('region', { name: 'Runtime', exact: true })
						.getByRole('button', { name: /^(Expand|Collapse) Abilities & Proficiencies$/ })
				).toHaveCount(play ? 0 : 1);
				if (play) {
					await main.getByRole('button', { name: 'Abilities →' }).click();
					await expect(
						parent.getByRole('button', { name: /Back to Quick Reference/ })
					).toBeVisible();
					await navigation.getByRole('button', { name: 'Spells', exact: true }).click();
					await expect(main.getByRole('button', { name: /Back to Quick Reference/ })).toHaveCount(
						0
					);
				}
			}
		}
	});

	test('Navigation re-tucks empty sections on leaving and expands Runtime for Quick Notes jump', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(npc);
		const emptySummary = page.getByRole('region', { name: 'Empty sections toggle', exact: true });
		await expect(emptySummary).toContainText('Spells & Slots');

		await page.getByRole('button', { name: 'Show labeled sheet outline', exact: true }).click();
		await page
			.getByRole('dialog', { name: 'Sheet outline', exact: true })
			.getByRole('button', { name: 'Spells', exact: true })
			.click();
		await expect(page.locator('#sheet-spells-heading')).toBeVisible();
		await expect(emptySummary).not.toContainText('Spells & Slots');

		await page.getByRole('button', { name: 'Show labeled sheet outline', exact: true }).click();
		await page
			.getByRole('dialog', { name: 'Sheet outline', exact: true })
			.getByRole('button', { name: 'Quick Reference', exact: true })
			.click();
		await expect(page.locator('#sheet-spells-heading')).toBeHidden();
		await expect(emptySummary).toContainText('Spells & Slots');

		// Collapse Runtime, navigate to Notes, then Jump to Quick Notes -> Runtime expands and focuses notes.
		await page.locator('#sheet-runtime-heading').click();
		await expect(page.locator('#sheet-runtime-heading')).toHaveAttribute('aria-expanded', 'false');
		await page.getByRole('button', { name: 'Show labeled sheet outline', exact: true }).click();
		await page
			.getByRole('dialog', { name: 'Sheet outline', exact: true })
			.getByRole('button', { name: 'Background, Roleplay, & Notes', exact: true })
			.click();
		await page.getByRole('button', { name: 'Jump to Quick Notes →', exact: true }).click();
		await expect(page.locator('#sheet-runtime-heading')).toHaveAttribute('aria-expanded', 'true');
		const quickNotes = page.getByRole('region', { name: 'Compact quick notes', exact: true });
		await expect(quickNotes).toBeVisible();
		await expect(quickNotes).toBeFocused();
	});

	test('Source section jumps reveal collapsed spell and weapon destinations', async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(wizard);
		await page.getByRole('button', { name: 'Source actions for Fire Bolt' }).click();
		await page.getByRole('button', { name: 'Go to Spells section' }).click();
		await expect(page.getByRole('region', { name: 'Spellcasting section' })).toBeFocused();
		await page.goto('/ez-chars/charsheets/5e?id=char-5e-2014-barbarian');
		await page.getByRole('button', { name: 'Source actions for Greataxe' }).click();
		await page.getByRole('button', { name: 'Go to Weapons section' }).click();
		await expect(page.getByRole('region', { name: 'Weapons inventory' })).toBeFocused();
	});
	test('a rejected value and a separate live draft survive both views', async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(wizard);
		const live = page.getByRole('region', { name: 'Live state', exact: true });
		await live.getByRole('button', { name: /^Edit Hit dice / }).click();
		const dice = live.getByRole('textbox', { name: 'Hit Dice Remaining' });
		await dice.fill('1d6');
		await live.getByRole('checkbox', { name: 'Inspiration' }).check();
		await live.getByRole('button', { name: /^Edit Death save ✓/ }).click();
		const saves = live.getByRole('spinbutton', { name: 'Death Saves OK' });
		await saves.fill('4');
		await live.getByRole('button', { name: 'Confirm Death Saves OK' }).click();
		const error = live.getByRole('alert');
		await expect(error).toBeVisible();
		const message = await error.innerText();
		for (const name of ['Full sheet', 'Play']) {
			await page.getByRole('button', { name, exact: true }).click();
			await expect(saves).toHaveValue('4');
			await expect(error).toHaveText(message);
			await expect(dice).toHaveValue('1d6');
			await expect(live.getByRole('checkbox', { name: 'Inspiration' })).toBeChecked();
		}
		await saves.click();
		await saves.fill('2');
		await live.getByRole('button', { name: 'Confirm Death Saves OK' }).click();
		await expect(error).toBeHidden();
		await dice.press('Escape');
		await expect(live.getByRole('button', { name: /Edit Hit dice 3d6/ })).toBeVisible();
		await expect(live.getByRole('button', { name: /Edit Death save ✓ 2/ })).toBeVisible();
	});

	test('spell filters follow the moved section and never count as a draft', async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(wizard);
		await page.getByRole('button', { name: /^1st slots:/ }).click();
		const search = page.getByRole('searchbox', { name: 'Search Spells', exact: true });
		const filters = page.getByRole('group', { name: /Quick filters: Spell level/ });
		const level = filters.getByRole('button', { name: '1', exact: true });
		const prepared = filters.getByRole('button', { name: 'Prepared only' });
		await level.click();
		await prepared.click();
		await search.fill('missile');
		for (const name of ['Full sheet', 'Play']) {
			await page.getByRole('button', { name, exact: true }).click();
			await expect(search).toHaveValue('missile');
			await expect(level).toHaveAttribute('aria-pressed', 'true');
			await expect(prepared).toHaveAttribute('aria-pressed', 'true');
			await expect(page.getByRole('button', { name: /Back to Quick Reference/ })).toHaveCount(0);
		}
		await page.goto(npc);
		await expect(page.getByRole('heading', { name: 'Bryltin Brewhammer' })).toBeVisible();
		await page.getByRole('button', { name: 'Show empty sections' }).click();
		await expect(page.getByRole('button', { name: /Show all 9 slot levels/ })).toBeVisible();
		await page.goto(wizard);
		await page.getByRole('button', { name: /^1st slots:/ }).click();
		await expect(search).toHaveValue('');
		await expect(level).toHaveAttribute('aria-pressed', 'false');
		await expect(prepared).toHaveAttribute('aria-pressed', 'false');
	});

	test('level 3 sidekicks show combat, support and skill rolls in Play', async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 800 });
		for (const [id, attack, support, skill] of [
			['char-bryltin', 'Warhammer', 'Defender', /Athletics.*\+5/],
			['char-zindra', 'Shortbow', 'Helpful', /Stealth.*\+7/]
		] as const) {
			await page.goto('/ez-chars/charsheets/5e?id=' + id);
			const actions = page.getByRole('region', { name: 'Runtime actions', exact: true });
			for (const label of [attack, support])
				await expect(
					actions.getByRole('button', { name: 'Open ' + label, exact: true })
				).toBeVisible();
			await expect(actions).toContainText('1d20 + 5 to hit');
			const checks = page.getByRole('region', { name: 'Compact checks, skills and resources' });
			await checks.getByRole('button', { name: 'Skills (18)', exact: true }).click();
			await expect(checks.getByRole('button', { name: skill })).toBeVisible();
			expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
				true
			);
		}
	});

	test('a GM can inspect a sparse NPC and change views without changing the backup', async ({
		page
	}, testInfo) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(npc);
		await expect(page.getByRole('button', { name: 'Edit Hit dice 3d8' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Open Warhammer', exact: true })).toBeVisible();
		await page.getByRole('button', { name: 'Gear & coins →' }).click();
		await page.getByRole('button', { name: 'Edit GP', exact: true }).click();
		await expect(page.getByRole('spinbutton', { name: 'GP', exact: true })).toHaveValue('4');
		await page.getByRole('button', { name: 'Cancel editing GP', exact: true }).click();
		await expect(page.getByRole('region', { name: 'Other inventory' })).toContainText(
			'Brass cargo seal'
		);
		await page.getByRole('button', { name: /Back to Quick Reference/ }).click();

		await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await page.goto('/ez-chars/');
		await page.getByRole('button', { name: 'Export Characters' }).click();
		const pending = page.waitForEvent('download');
		await page.getByRole('dialog').getByRole('button', { name: 'Export', exact: true }).click();
		const path = testInfo.outputPath('npc-backup.json');
		await (await pending).saveAs(path);
		const backup = JSON.parse(await readFile(path, 'utf8'));
		expect(
			backup.characters.find(
				(entry: { meta: { id: string } }) => entry.meta.id === npcBryltin5e2014.meta.id
			)
		).toEqual(npcBryltin5e2014);
	});

	test('Abilities protects its focused draft and returns to the moved section', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.goto(wizard);
		await page.getByRole('button', { name: 'Abilities →' }).click();
		const details = page.getByRole('region', { name: 'Character details', exact: true });
		const athletics = details.getByRole('button', { name: 'View Athletics details', exact: true });
		await athletics.click();
		const dialog = page.getByRole('dialog', { name: 'Athletics', exact: true });
		await dialog.getByRole('button', { name: 'Edit Roll modifier' }).click();
		const modifier = dialog.getByRole('spinbutton', { name: 'Roll modifier' });
		await modifier.fill('15');
		await page.keyboard.press('Escape');
		await dialog.getByRole('button', { name: 'Keep editing' }).click();
		await expect(modifier).toHaveValue('15');
		await dialog.getByRole('button', { name: 'Save Roll modifier' }).click();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(athletics).toBeFocused();
		await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await page
			.getByRole('region', { name: 'Runtime', exact: true })
			.getByRole('button', { name: 'View Athletics details' })
			.click();
		await expect(dialog.getByRole('region', { name: 'Roll modifier', exact: true })).toContainText(
			'15'
		);
	});

	test('Tier 1 fields stay prominent, stat tiles open targeted Detail/Edit, and alphabetical skills work cleanly', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(wizard);

		// All existing Tier 1 fields (including Hit Dice Remaining) stay immediately visible in Quick Reference.
		const liveState = page.getByRole('region', { name: 'Live state', exact: true });
		await expect(liveState.getByRole('button', { name: /^Edit Current HP / })).toBeVisible();
		await expect(liveState.getByRole('button', { name: /^Edit Hit dice / })).toBeVisible();
		await expect(
			liveState.getByRole('button', { name: 'Add condition', exact: true })
		).toBeVisible();

		// Tapping AC defense tile opens targeted Armor Class Detail and returns focus on Close.
		const defenses = page.getByRole('region', { name: 'Defenses and speeds', exact: true });
		const details = defenses.getByRole('button', { name: 'More details' });
		await expect(details).toHaveAttribute('aria-expanded', 'false');
		await details.click();
		await expect(defenses.getByRole('separator').first()).toBeVisible();
		const stats = defenses.getByRole('region', { name: 'Reference stats', exact: true });
		await expect(stats).toBeVisible();
		await expect(stats).toContainText('Passive Perception');
		await defenses.getByRole('button', { name: 'Hide details' }).click();
		await expect(stats).toBeHidden();
		const acTile = defenses.getByRole('button', { name: /^AC\s+12$/ });
		await acTile.click();
		const acDialog = page.getByRole('dialog', { name: 'Armor Class', exact: true });
		await expect(acDialog).toBeVisible();
		await expect(
			acDialog.getByRole('button', { name: 'Edit Armor Class', exact: true })
		).toBeVisible();
		await acDialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(acTile).toBeFocused();

		// Tapping INT Save opens targeted INT Save Detail and returns focus on Close.
		const checksCard = page.getByRole('region', {
			name: 'Compact checks, skills and resources',
			exact: true
		});
		await expect(defenses).not.toContainText('Passive');
		await expect(defenses).not.toContainText('Prof.');
		await checksCard.getByRole('button', { name: 'Saves', exact: true }).click();
		const intSaveTile = checksCard.getByRole('button', { name: /INT Save\s+\+5/ });
		await expect(intSaveTile).toContainText('(P)');
		await intSaveTile.click();
		const saveDialog = page.getByRole('dialog', { name: 'INT Save', exact: true });
		await expect(saveDialog).toBeVisible();
		await expect(saveDialog).toContainText('Calculated +5');
		await saveDialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(intSaveTile).toBeFocused();

		// Alphabetical skills: reveal all 18 skills A-Z and open Performance Detail directly.
		await checksCard.getByRole('button', { name: 'Skills (18)', exact: true }).click();
		const perfTile = checksCard.getByRole('button', { name: /Performance\s+\(CHA\)/ });
		await expect(perfTile).toBeVisible();
		await perfTile.click();
		const perfDialog = page.getByRole('dialog', { name: 'Performance', exact: true });
		await expect(perfDialog).toBeVisible();
		await expect(perfDialog).toContainText('Calculated +0');
		await perfDialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(perfTile).toBeFocused();

		// Compact Spellcasting summary Save DC tile opens Spellcasting summary Detail with Save DC editable.
		const saveDcTile = checksCard.getByRole('button', { name: /^Save DC\s+13$/ });
		await saveDcTile.click();
		const dcDialog = page.getByRole('dialog', { name: 'Spellcasting summary', exact: true });
		await expect(dcDialog).toBeVisible();
		await expect(dcDialog.getByRole('button', { name: 'Edit Save DC', exact: true })).toBeVisible();
		await dcDialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(saveDcTile).toBeFocused();
	});

	test.describe('Touch controls', () => {
		test.use({ hasTouch: true });

		test('the expanded outline labels Rules and hands focus back to the book', async ({ page }) => {
			await page.setViewportSize({ width: 360, height: 800 });
			await page.goto(wizard);
			const nav = page.getByRole('navigation', { name: 'Character sheet navigation' });
			const outline = page.getByRole('dialog', { name: 'Sheet outline' });
			const book = nav.getByRole('button', { name: 'Rules', exact: true });
			const reader = page.getByRole('dialog', { name: 'Rules reference' });
			await expect(book).toBeVisible();
			await nav.getByRole('button', { name: 'Show labeled sheet outline' }).tap();
			const openFromOutline = async (container: typeof nav) => {
				const shortcut = container.getByRole('button', { name: 'Rules reference', exact: true });
				await expect(shortcut).toHaveText('Rules reference');
				await shortcut.tap();
				await expect(outline).toBeHidden();
				await expect(reader).toBeVisible();
				await reader.getByRole('button', { name: 'Close rules reference' }).tap();
				await expect(reader).toBeHidden();
			};
			await openFromOutline(outline);
			await expect(book).toBeFocused();
			await page.setViewportSize({ width: 1280, height: 800 });
			await openFromOutline(nav);
			await expect(nav.getByRole('button', { name: 'Rules reference' })).toBeFocused();
		});

		test('Controls stay centered and follow Inspiration when Hit Dice has a draft', async ({
			page
		}) => {
			await page.goto(wizard);
			for (const width of [360, 320, 1280]) {
				await page.setViewportSize({ width, height: 800 });

				const live = page.getByRole('region', { name: 'Live state' });
				await live.getByRole('button', { name: /^Edit Hit dice/ }).click();
				const dice = live.getByRole('textbox', { name: 'Hit Dice Remaining' });
				await dice.fill('1d6');
				const inspiration = live.getByRole('checkbox', { name: 'Inspiration' });
				const before = await inspiration.isChecked();
				await inspiration.tap();
				await expect(inspiration).toBeChecked({ checked: !before });
				await expect(inspiration).toBeFocused();
				await expect(
					live.getByRole('group', { name: 'Actions for Hit Dice Remaining' })
				).toBeHidden();
				const notes = live.getByRole('button', { name: 'Add notes for Inspiration' });
				await notes.click();
				const dialog = page.getByRole('dialog', { name: 'Inspiration', exact: true });
				await dialog.getByRole('button', { name: 'Close', exact: true }).click();
				await expect(notes).toBeFocused();
				await expect(dice).toHaveValue('1d6');
				await dice.click();
				await live.getByRole('button', { name: 'Cancel editing Hit Dice Remaining' }).click();
				await expect(inspiration).toBeChecked({ checked: !before });
				for (const name of [
					/^Edit Current HP /,
					/^Edit Temp HP /,
					/^Edit Death save ✓ /,
					/^Edit Hit dice /
				]) {
					const edit = live.getByRole('button', { name });
					const tile = (await edit.boundingBox())!;
					await edit.tap();
					const commands = live.getByRole('group', { name: /^Actions for / });
					const box = (await commands.boundingBox())!;
					expect(box.x + box.width / 2).toBeCloseTo(tile.x + tile.width / 2, 0);
					expect(box.x).toBeGreaterThanOrEqual(0);
					expect(box.x + box.width).toBeLessThanOrEqual(width);
					await commands.getByRole('button', { name: /^Cancel editing / }).tap();
				}
			}
		});
	});

	test('Quick Reference contains live edits, navigation round trips, checks and notes', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(wizard);
		const live = page.getByRole('region', { name: 'Live state' });
		const edit = live.getByRole('button', { name: /^Edit Current HP / });
		await expect(edit).toBeVisible();
		const fields = live.getByRole('button', {
			name: /^Edit (Current HP|Temp HP|Death save ✓|Death save ✕|Hit dice) /
		});
		const inspiration = live.getByRole('checkbox', { name: 'Inspiration' });
		await expect(fields).toHaveCount(5);
		const countRows = () =>
			fields.evaluateAll(
				(nodes) => new Set(nodes.map((n) => Math.round(n.getBoundingClientRect().top))).size
			);
		expect(await countRows()).toBe(2);
		await expect(live.getByRole('button', { name: 'Field notes' })).toHaveCount(0);
		await inspiration.check();
		await expect(inspiration).toBeChecked();
		await expect(live.getByRole('button', { name: 'Add notes for Inspiration' })).toBeVisible();
		const peerPositions = () =>
			live
				.getByRole('button', { name: /^Edit (Temp HP|Death save|Hit dice)/ })
				.evaluateAll((nodes) =>
					nodes.map((node) => {
						const rect = node.getBoundingClientRect();
						return [rect.left, rect.top, rect.width, rect.height];
					})
				);
		const notes = page.getByRole('heading', { name: 'Notes & Inventory' });
		await expect(notes).toBeVisible();
		const positions = await peerPositions();
		await edit.click();
		const hp = live.getByRole('spinbutton', { name: 'Current HP' });
		await hp.fill('14');
		expect(await peerPositions()).toEqual(positions);
		const commands = live.getByRole('group', { name: 'Actions for Current HP' });
		await expect(commands).toBeVisible();
		const fieldBox = (await hp.boundingBox())!;
		const commandBox = (await commands.boundingBox())!;
		expect(commandBox.y - fieldBox.y - fieldBox.height).toBeGreaterThanOrEqual(0);
		expect(commandBox.y - fieldBox.y - fieldBox.height).toBeLessThan(10);
		expect(commandBox.x + commandBox.width / 2).toBeCloseTo(fieldBox.x + fieldBox.width / 2, 0);
		await notes.click();
		await expect(commands).toBeHidden();
		await expect(hp).toHaveValue('14');
		await hp.click();
		await expect(commands).toBeVisible();
		const noteTrigger = live.getByRole('button', { name: 'Add notes for Current HP' });
		await noteTrigger.click();
		const noteDialog = page.getByRole('dialog', { name: 'Current HP' });
		await expect(noteDialog.getByRole('button', { name: 'Edit Current HP' })).toHaveCount(0);
		await noteDialog.getByRole('button', { name: 'Add note for Current HP' }).click();
		await noteDialog.getByRole('textbox', { name: 'Text (optional)' }).fill('Blessing from Maren');
		await noteDialog.getByRole('button', { name: 'Save note', exact: true }).click();
		await noteDialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(hp).toHaveValue('14');
		await expect(live.getByRole('button', { name: /View notes for Current HP/ })).toBeFocused();
		await live.getByRole('button', { name: 'Confirm Current HP', exact: true }).click();
		await expect(edit).toHaveAccessibleName('Edit Current HP 14');
		await expect(edit).toBeFocused();
		await expect(edit).toHaveAccessibleDescription('1 note');
		await live.getByRole('button', { name: /Edit Hit dice/ }).click();
		await live.getByRole('textbox', { name: 'Hit Dice Remaining' }).fill('2d6');
		const cancelDice = live.getByRole('button', { name: 'Cancel editing Hit Dice Remaining' });
		await cancelDice.focus();
		await cancelDice.press('Escape');
		await expect(live.getByRole('button', { name: /Edit Hit dice 3d6/ })).toBeFocused();

		const saveTile = live.getByRole('button', { name: /Edit Death save ✓/ });
		const edge = (await saveTile.boundingBox())!;
		await saveTile.click();
		const saveTools = live.getByRole('group', { name: 'Actions for Death Saves OK' });
		const toolsBox = (await saveTools.boundingBox())!;
		expect(toolsBox.x + toolsBox.width / 2).toBeCloseTo(edge.x + edge.width / 2, 0);
		await saveTools.getByRole('button', { name: 'Cancel editing Death Saves OK' }).click();
		await expect(saveTile).toBeFocused();
		const checks = page.getByRole('region', { name: 'Compact checks, skills and resources' });
		const bonus = checks.getByRole('button', { name: 'Proficiency +2' });
		await bonus.click();
		const dialog = page.getByRole('dialog');
		await expect(
			dialog.getByRole('button', { name: 'Edit Prof. Bonus', exact: true })
		).toBeVisible();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(bonus).toBeFocused();
		await expect(checks.getByRole('heading', { name: 'Slots remaining' })).toBeVisible();
		const firstLevel = checks.getByRole('button', { name: /^1st slots:/ });
		await expect(firstLevel).toContainText('4/4');
		for (const jump of [checks.getByRole('button', { name: 'Abilities →' }), firstLevel]) {
			await jump.click();
			if (jump === firstLevel) {
				const slots = page.getByRole('region', { name: '1st spell slots', exact: true });
				await slots.getByRole('button', { name: 'View Used details' }).click();
				await dialog.getByRole('button', { name: 'Edit Used', exact: true }).click();
				await dialog.getByRole('spinbutton', { name: 'Used', exact: true }).fill('1');
				await dialog.getByRole('button', { name: 'Save Used', exact: true }).click();
				await dialog.getByRole('button', { name: 'Close', exact: true }).click();
			}
			await page.getByRole('button', { name: /Back to Quick Reference/ }).click();
			await expect(jump).toBeFocused();
			await expect(jump).toBeInViewport();
			await expect(page.getByRole('region', { name: 'Focused section banner' })).toHaveCount(0);
		}

		await expect(firstLevel).toContainText('3/4');
		const quickRef = page.locator('#sheet-quick-reference-heading');
		await quickRef.click();
		await expect(checks).toBeHidden();
		await expect(page.getByRole('button', { name: 'Add quick note' })).toBeHidden();
		await quickRef.click();
		await expect(checks).toBeVisible();
		await expect(page.getByRole('button', { name: 'Add quick note' })).toBeVisible();
		await page.setViewportSize({ width: 1280, height: 800 });
		expect(await countRows()).toBe(1);
	});

	test('Gear & coins reaches existing edits, search and the originating shortcut', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(wizard);
		const jump = page.getByRole('button', { name: 'Gear & coins →' });
		await jump.click();
		await page.getByRole('button', { name: 'Edit GP', exact: true }).click();
		await page.getByRole('spinbutton', { name: 'GP', exact: true }).fill('17');
		await page.getByRole('button', { name: 'Confirm GP' }).click();
		const gear = page.getByRole('region', { name: 'Other inventory', exact: true });
		await gear.getByRole('button', { name: 'Add Other Gear' }).click();
		const add = page.getByRole('dialog', { name: /Add Other Gear/ });
		await expect(add).toBeVisible();
		await add.press('Escape');
		await gear.getByRole('button', { name: /Browse and search all/ }).click();
		const dialog = page.getByRole('dialog', { name: 'Other Gear' });
		await dialog.getByRole('searchbox', { name: 'Search Other Gear' }).fill('brass key');
		await expect(dialog.getByText(/Ferryman.s brass key/).first()).toBeVisible();
		await dialog.getByRole('button', { name: 'Close Other Gear' }).click();
		await page.getByRole('button', { name: /Back to Quick Reference/ }).click();
		await expect(jump).toBeFocused();
		await jump.click();
		await page.getByRole('button', { name: 'Edit GP', exact: true }).click();
		await expect(page.getByRole('spinbutton', { name: 'GP', exact: true })).toHaveValue('17');
	});

	test('Skill labels reflow and removing proficiency restores focus to the filter', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(wizard);
		const checks = page.getByRole('region', { name: 'Compact checks, skills and resources' });
		await checks.getByRole('button', { name: 'Skills (18)', exact: true }).click();
		const skills = checks.getByRole('button', { name: /\((STR|DEX|CON|INT|WIS|CHA)\)/ });
		await expect(skills).toHaveCount(18);
		for (const size of [16, 24]) {
			await page.addStyleTag({ content: `html{font-size:${size}px!important}` });
			const clipped = await skills.evaluateAll((buttons) =>
				buttons
					.filter((button) =>
						[button, ...button.querySelectorAll('span:not([aria-hidden])')].some(
							(node) =>
								node.clientWidth > 1 &&
								(node.scrollWidth > node.clientWidth + 1 ||
									node.scrollHeight > node.clientHeight + 1)
						)
					)
					.map((button) => button.textContent)
			);
			expect(clipped).toEqual([]);
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
				360
			);
		}
		const filter = checks.getByRole('button', { name: /Proficient only/ });
		await filter.click();
		await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await page.getByRole('button', { name: 'Play', exact: true }).click();
		await expect(filter).toHaveAttribute('aria-pressed', 'true');
		const arcana = checks.getByRole('button', { name: /Arcana.*Proficient/ });
		await expect(arcana).not.toContainText('(P)');
		await arcana.click();
		const dialog = page.getByRole('dialog', { name: 'Arcana' });
		await expect(dialog.getByRole('heading', { name: 'Roll modifier', exact: true })).toBeFocused();
		await dialog.getByRole('button', { name: 'Edit Arcana: Proficiency' }).click();
		await dialog.getByRole('combobox', { name: 'Arcana: Proficiency' }).selectOption('false');
		await dialog.getByRole('button', { name: 'Save Arcana: Proficiency' }).click();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(filter).toBeFocused();
		await expect(checks.getByRole('button', { name: /Arcana/ })).toHaveCount(0);
		await filter.click();
		await expect(checks.getByRole('button', { name: /Arcana/ })).toBeVisible();
	});

	test('Play shows configured slots and applicable filters while Full sheet offers all levels', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(wizard);

		const details = page.getByRole('main').getByRole('button', { name: /^Character details/ });
		await details.click();
		// Verify configured slots & all-9 reveal on Tamsin.
		const slotsToggle = page.getByRole('button', {
			name: 'Show all 9 slot levels (7 hidden)',
			exact: true
		});
		await expect(slotsToggle).toBeVisible();
		await expect(page.getByRole('region', { name: '1st spell slots', exact: true })).toBeVisible();
		await expect(page.getByRole('region', { name: '2nd spell slots', exact: true })).toBeVisible();
		await expect(page.getByRole('region', { name: '3rd spell slots', exact: true })).toHaveCount(0);
		await slotsToggle.click();
		await expect(page.getByRole('region', { name: '9th spell slots', exact: true })).toBeVisible();
		await page
			.getByRole('button', { name: 'Show configured slot levels only', exact: true })
			.click();

		// Verify spellbook-derived filters (Cantrip, 1, 2 + Prepared only, no 3..9).
		const spellFilterGroup = page.getByRole('group', {
			name: 'Quick filters: Spell level & preparedness',
			exact: true
		});
		await expect(
			spellFilterGroup.getByRole('button', { name: 'Cantrip', exact: true })
		).toBeVisible();
		await expect(spellFilterGroup.getByRole('button', { name: '1', exact: true })).toBeVisible();
		await expect(spellFilterGroup.getByRole('button', { name: '2', exact: true })).toBeVisible();
		await expect(spellFilterGroup.getByRole('button', { name: '3', exact: true })).toHaveCount(0);
		await expect(
			spellFilterGroup.getByRole('button', { name: 'Prepared only', exact: true })
		).toBeVisible();

		await details.click();

		await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await expect(page.getByRole('region', { name: '9th spell slots', exact: true })).toBeVisible();
		await expect(spellFilterGroup.getByRole('button', { name: '9', exact: true })).toBeVisible();
	});
});
