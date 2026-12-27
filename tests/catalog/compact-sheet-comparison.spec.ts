import { expect, test } from '@playwright/test';

const compactStoryUrl =
	'/iframe.html?id=systems-d-d-2014-character-sheet--compact-comparison&viewMode=story';

test.describe('BL-072 Task 1.5.1 compact comparison catalog host', () => {
	test('F14 outline jump stays focused, keeps Notes scratchpad visible, and re-tucks empty sections', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(compactStoryUrl);

		// No permanent section-picker chip bar duplicates the navigation rail.
		await expect(page.getByRole('region', { name: 'Focused section banner' })).toHaveCount(0);

		// Save a clue in promoted Quick Notes.
		const quickNotes = page.getByRole('region', { name: 'Compact quick notes', exact: true });
		await quickNotes.getByRole('button', { name: 'Add quick note', exact: true }).click();
		const noteDialog = page.getByRole('dialog', { name: 'Add quick note', exact: true });
		await noteDialog
			.getByRole('textbox', { name: 'Note', exact: true })
			.fill('Look under the bridge.');
		await noteDialog.getByRole('button', { name: 'Save', exact: true }).click();
		await expect(quickNotes.getByText('Look under the bridge.')).toBeVisible();

		// Jump to Notes via the existing compass outline with F14 enabled.
		await page.getByRole('button', { name: 'Show labeled sheet outline', exact: true }).click();
		await page
			.getByRole('dialog', { name: 'Sheet outline', exact: true })
			.getByRole('button', { name: 'Background, Roleplay, & Notes', exact: true })
			.click();

		// Ancestor expansion must not undo F14 section focus.
		const focusBanner = page.getByRole('region', { name: 'Focused section banner', exact: true });
		await expect(focusBanner).toContainText('Focused on Background, Roleplay, & Notes');
		await expect(page.locator('#sheet-runtime-heading')).toHaveAttribute('aria-expanded', 'false');
		await expect(page.locator('#sheet-background-notes-heading')).toHaveAttribute(
			'aria-expanded',
			'true'
		);

		// Promoted scratchpad and saved notes remain visible when focusing Notes.
		await expect(page.getByRole('button', { name: 'Add quick note', exact: true })).toBeVisible();
		await expect(page.getByText('Look under the bridge.')).toBeVisible();

		// Clear focus and switch to sparse NPC Bryltin (no spells, empty sections tucked).
		await focusBanner.getByRole('button', { name: 'Show all sections', exact: true }).click();
		await expect(focusBanner).toHaveCount(0);
		await page.getByRole('button', { name: 'Bryltin Brewhammer (NPC)', exact: true }).click();
		await expect(page.getByRole('heading', { name: 'Bryltin Brewhammer' })).toBeVisible();

		const emptyToggle = page.getByRole('button', { name: 'Show empty sections', exact: true });
		await expect(emptyToggle).toHaveAttribute('aria-pressed', 'false');
		await expect(page.locator('#sheet-spells-heading')).toBeHidden();

		// Focus tucked Spells via outline jump -> visible while focused.
		await page.getByRole('button', { name: 'Show labeled sheet outline', exact: true }).click();
		await page
			.getByRole('dialog', { name: 'Sheet outline', exact: true })
			.getByRole('button', { name: 'Spells', exact: true })
			.click();
		await expect(page.getByRole('region', { name: 'Focused section banner' })).toContainText(
			'Focused on Spells & Slots'
		);
		await expect(page.locator('#sheet-spells-heading')).toBeVisible();

		// Exiting focus restores tucked empty sections without mutating showEmptySections.
		await page.getByRole('button', { name: 'Show all sections', exact: true }).click();
		await expect(page.locator('#sheet-spells-heading')).toBeHidden();
		await expect(emptyToggle).toHaveAttribute('aria-pressed', 'false');
	});

	test('F14-disabled navigation re-tucks empty sections on leaving and expands Runtime for Quick Notes jump', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(compactStoryUrl);
		await page.getByRole('checkbox', { name: 'F14: Focus on outline jump' }).uncheck();

		// On Bryltin, navigating to Spells reveals it temporarily, and navigating away re-tucks it.
		await page.getByRole('button', { name: 'Bryltin Brewhammer (NPC)', exact: true }).click();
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

	test('Source section jump moves keyboard focus cleanly across focused and collapsed sections', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(compactStoryUrl);

		// Focus Actions via outline rail so Spells & Inventory are collapsed.
		await page.getByRole('button', { name: 'Show labeled sheet outline', exact: true }).click();
		await page
			.getByRole('dialog', { name: 'Sheet outline', exact: true })
			.getByRole('button', { name: 'Actions / Runtime Summary', exact: true })
			.click();
		await expect(page.getByRole('region', { name: 'Focused section banner' })).toContainText(
			'Focused on Actions'
		);

		// Source -> Go to Spells switches focus and lands keyboard focus on target.
		await page.getByRole('button', { name: 'Source actions for Fire Bolt', exact: true }).click();
		await page.getByRole('button', { name: 'Go to Spells section', exact: true }).click();
		await expect(page.getByRole('region', { name: 'Focused section banner' })).toContainText(
			'Focused on Spells & Slots'
		);
		const spellSection = page.getByRole('region', { name: 'Spellcasting section', exact: true });
		await expect(spellSection).toBeVisible();
		await expect(spellSection).toBeFocused();

		// Also verify jumping from a weapon action to collapsed Organizational -> Weapons with F14 off.
		await page.getByRole('button', { name: 'Show all sections', exact: true }).click();
		await page.getByRole('checkbox', { name: 'F14: Focus on outline jump' }).uncheck();
		await page.getByRole('button', { name: 'Doran Crag (Martial)', exact: true }).click();
		await expect(page.locator('#sheet-organizational-heading')).toHaveAttribute(
			'aria-expanded',
			'false'
		);
		await page.getByRole('button', { name: 'Source actions for Greataxe', exact: true }).click();
		await page.getByRole('button', { name: 'Go to Weapons section', exact: true }).click();
		const weaponsSection = page.getByRole('region', { name: 'Weapons inventory', exact: true });
		await expect(weaponsSection).toBeVisible();
		await expect(weaponsSection).toBeFocused();
	});

	test('Drafts survive Compact-to-Full return and hidden or visible drafts warn before switch or reset', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(compactStoryUrl);

		// Save a quick note and start an unsaved Condition draft.
		await page.getByRole('button', { name: 'Add quick note', exact: true }).click();
		const noteDialog = page.getByRole('dialog', { name: 'Add quick note', exact: true });
		await noteDialog
			.getByRole('textbox', { name: 'Note', exact: true })
			.fill('Look under the bridge.');
		await noteDialog.getByRole('button', { name: 'Save', exact: true }).click();

		await page.getByRole('button', { name: 'Add condition', exact: true }).click();
		const conditionInput = page.getByRole('textbox', { name: 'Condition name', exact: true });
		await conditionInput.fill('Unsaved bridge');

		// Focus Actions so Quick Reference (and the Condition draft) becomes hidden.
		await page.getByRole('button', { name: 'Show labeled sheet outline', exact: true }).click();
		await page
			.getByRole('dialog', { name: 'Sheet outline', exact: true })
			.getByRole('button', { name: 'Actions / Runtime Summary', exact: true })
			.click();
		await expect(conditionInput).toBeHidden();

		// Switching character while the Condition draft is hidden MUST warn and protect it.
		await page.getByRole('button', { name: 'Doran Crag (Martial)', exact: true }).click();
		const warning = page.getByRole('alert');
		await expect(warning).toContainText('Unsaved edit on Tamsin Fen');
		await expect(page.getByRole('heading', { name: 'Tamsin Fen' })).toBeVisible();

		// Keep editing reveals the hidden draft and focuses it cleanly.
		await warning.getByRole('button', { name: 'Keep editing', exact: true }).click();
		await expect(warning).toHaveCount(0);
		await expect(conditionInput).toBeVisible();
		await expect(conditionInput).toHaveValue('Unsaved bridge');
		await expect(conditionInput).toBeFocused();

		// Returning to the full sheet preserves both the saved clue and the unsaved draft.
		await page.getByRole('button', { name: 'Return to full sheet', exact: true }).click();
		await expect(
			page.getByRole('status').filter({ hasText: 'Trips to full sheet: 1' })
		).toBeVisible();
		await expect(page.getByRole('textbox', { name: 'Condition name', exact: true })).toHaveValue(
			'Unsaved bridge'
		);
		await expect(page.getByText('Look under the bridge.')).toBeVisible();

		// Cancel condition edit, start a Current HP draft, hide it behind Spells focus, then click Reset.
		await page.getByRole('button', { name: 'Cancel condition edit', exact: true }).click();
		await page.getByRole('button', { name: 'Compact proof', exact: true }).click();
		await page.getByRole('button', { name: /^Edit Current HP / }).click();
		const hpInput = page.getByRole('spinbutton', { name: 'Current HP', exact: true });
		await hpInput.fill('15');
		await page.getByRole('button', { name: 'Show labeled sheet outline', exact: true }).click();
		await page
			.getByRole('dialog', { name: 'Sheet outline', exact: true })
			.getByRole('button', { name: 'Spells', exact: true })
			.click();
		await expect(hpInput).toBeHidden();

		await page.getByRole('button', { name: 'Reset', exact: true }).click();
		await expect(page.getByRole('alert')).toContainText(
			'Resetting will discard this unsaved draft'
		);
		await page.getByRole('button', { name: 'Keep editing', exact: true }).click();
		await expect(hpInput).toBeVisible();
		await expect(hpInput).toHaveValue('15');
		await expect(hpInput).toBeFocused();

		// Confirming discard switches cleanly to Doran Crag.
		await page.getByRole('button', { name: 'Doran Crag (Martial)', exact: true }).click();
		await page.getByRole('button', { name: 'Discard draft & switch', exact: true }).click();
		await expect(page.getByRole('heading', { name: 'Doran Crag' })).toBeVisible();
	});

	test('Tier 1 fields stay prominent, stat tiles open targeted Detail/Edit, and alphabetical skills work cleanly', async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(compactStoryUrl);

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
			await page.goto(compactStoryUrl);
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
			for (const width of [360, 320, 1280]) {
				await page.setViewportSize({ width, height: 800 });
				await page.goto(compactStoryUrl);
				const live = page.getByRole('region', { name: 'Live state' });
				await live.getByRole('button', { name: /^Edit Hit dice/ }).click();
				const dice = live.getByRole('textbox', { name: 'Hit Dice Remaining' });
				await dice.fill('1d6');
				const inspiration = live.getByRole('checkbox', { name: 'Inspiration' });
				await inspiration.tap();
				await expect(inspiration).toBeChecked();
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
				await expect(inspiration).toBeChecked();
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
		await page.goto(compactStoryUrl);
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
		await page.goto(compactStoryUrl);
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
		await page.goto(compactStoryUrl);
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
		const arcana = checks.getByRole('button', { name: /Arcana.*Proficient/ });
		await expect(arcana).not.toContainText('(P)');
		await arcana.click();
		const dialog = page.getByRole('dialog', { name: 'Arcana' });
		await dialog.getByRole('button', { name: 'Edit Arcana: Proficiency' }).click();
		await dialog.getByRole('combobox', { name: 'Arcana: Proficiency' }).selectOption('false');
		await dialog.getByRole('button', { name: 'Save Arcana: Proficiency' }).click();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(filter).toBeFocused();
		await expect(checks.getByRole('button', { name: /Arcana/ })).toHaveCount(0);
		await filter.click();
		await expect(checks.getByRole('button', { name: /Arcana/ })).toBeVisible();
	});

	test('F17/F18 filters work independently and compact layout cuts phone height and scroll-to-actions substantially', async ({
		page
	}, testInfo) => {
		await page.setViewportSize({ width: 360, height: 800 });
		await page.goto(compactStoryUrl);

		// Verify F17 configured slots & all-9 reveal on Tamsin.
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

		// Verify F18 spellbook-derived filters (Cantrip, 1, 2 + Prepared only, no 3..9).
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

		// Measure Compact proof vs Full sheet across Tamsin, Doran, and Bryltin at 360x800.
		const measureSheet = async () =>
			page.evaluate(() => {
				const main = document.querySelector('main');
				const actions = document.getElementById('sheet-actions-heading');
				const hp = document.querySelector('button[aria-label^="Edit Current HP"]');
				const quickNotes =
					document.getElementById('compact-quick-notes') ??
					document.getElementById('sheet-background-notes-heading');
				if (!main || !actions || !quickNotes || !hp) {
					throw new Error('Missing main, actions, HP, or notes landmark');
				}
				const mainRect = main.getBoundingClientRect();
				return {
					totalHeight: Math.round(mainRect.height),
					hpTop: Math.round(hp.getBoundingClientRect().top - mainRect.top),
					actionsTop: Math.round(actions.getBoundingClientRect().top - mainRect.top),
					notesTop: Math.round(quickNotes.getBoundingClientRect().top - mainRect.top),
					overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
				};
			});

		for (const label of [
			'Tamsin Fen (Caster)',
			'Doran Crag (Martial)',
			'Bryltin Brewhammer (NPC)'
		]) {
			await page.getByRole('button', { name: label, exact: true }).click();
			await page.getByRole('button', { name: 'Compact proof', exact: true }).click();
			const compact = await measureSheet();
			await page.getByRole('button', { name: 'Full sheet (baseline)', exact: true }).click();
			const full = await measureSheet();
			testInfo.annotations.push({
				type: 'phone-metrics',
				description: `${label}: compact=${JSON.stringify(compact)} full=${JSON.stringify(full)}`
			});

			expect(compact.overflow, `${label} compact overflow`).toBeLessThanOrEqual(0);
			expect(full.overflow, `${label} full overflow`).toBeLessThanOrEqual(0);
			expect(compact.totalHeight, `${label} total height reduction`).toBeLessThan(
				full.totalHeight * 0.55
			);
			expect(compact.actionsTop, `${label} actions distance reduction`).toBeLessThan(
				full.actionsTop * 0.72
			);
		}
	});
});
