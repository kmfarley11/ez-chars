import { expect, test } from '@playwright/test';

const story = (fixture: string) =>
	'/iframe.html?id=systems-shadowdark-character-sheet--' + fixture + '&viewMode=story';

for (const browse of [false, true]) {
	test(
		'filtered Gear handoff to ' + (browse ? 'Browse after resizing' : 'the desktop list'),
		async ({ page }) => {
			await page.setViewportSize({ width: browse ? 360 : 1280, height: 800 });
			await page.goto(story('saturated'));
			if (browse)
				await page
					.getByRole('region', { name: 'Gear', exact: true })
					.getByRole('button', { name: /Browse all/ })
					.click();
			const search = (
				browse ? page.getByRole('dialog', { name: 'Gear', exact: true }) : page
			).getByRole('searchbox', { name: 'Search Gear' });
			await search.fill('supply 17');
			await page.getByRole('button', { name: /^Open Survey supply 17(?:,|$)/ }).click();
			const detail = page.getByRole('dialog', { name: 'Survey supply 17', exact: true });
			await detail.getByRole('button', { name: 'Edit Item name', exact: true }).click();
			if (browse) await page.setViewportSize({ width: 1280, height: 800 });
			await page.getByRole('textbox', { name: 'Item name', exact: true }).fill('Blue chalk');
			await page.getByRole('button', { name: 'Save Item name', exact: true }).click();
			await page.getByRole('button', { name: 'Close', exact: true }).click();
			await expect(search).toHaveValue('supply 17');
			await expect(page.getByRole('button', { name: /^Open Survey supply 17(?:,|$)/ })).toHaveCount(
				0
			);
			const host = browse
				? page.getByRole('dialog', { name: 'Gear' })
				: page.getByRole('region', { name: 'Gear', exact: true });
			await expect(host.getByRole('heading', { name: 'Gear', exact: true })).toBeFocused();
		}
	);
}

test('item Detail fills a narrow viewport and stays centered on desktop', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 600 });
	await page.goto(story('crawler'));
	const label = page.getByRole('button', { name: 'Open Trail ribbon' });
	await label.click();
	const dialog = page.getByRole('dialog');
	await expect.poll(() => dialog.boundingBox()).toEqual({ x: 0, y: 0, width: 375, height: 600 });
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(label).toBeFocused();
	await page.setViewportSize({ width: 1024, height: 768 });
	await label.click();
	const box = await dialog.boundingBox();
	expect(box!.x).toBeGreaterThan(0);
	expect(box!.y).toBeGreaterThan(0);
	expect(Math.abs(box!.x * 2 + box!.width - 1024)).toBeLessThanOrEqual(1);
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(label).toBeFocused();
});

test('gear row padding and metadata open Detail and restore focus to its label', async ({
	page
}) => {
	await page.goto(story('crawler'));
	const label = page.getByRole('button', { name: 'Open Trail ribbon' });
	const row = page.getByRole('listitem').filter({ has: label });
	const dialog = page.getByRole('dialog');
	await row.click({ position: { x: 3, y: 3 } });
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(label).toBeFocused();
	await row.getByText('Free', { exact: true }).click();
	await expect(dialog.getByRole('button', { name: 'Edit Slot cost' })).toBeVisible();
});

test('pinning and dragging across card text leave the collection open', async ({ page }) => {
	await page.goto('/iframe.html?id=design-system-organisms-gridcontentlist--sparse&viewMode=story');
	const row = page.getByRole('listitem').filter({ hasText: 'Supply 2' });
	await row.getByRole('button', { name: /^Pin / }).click();
	await expect(row.getByRole('button', { name: /^Unpin / })).toBeVisible();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	const badge = await row.getByText('Reusable', { exact: true }).boundingBox();
	expect(badge).toBeTruthy();
	const y = badge!.y + badge!.height / 2;
	await page.mouse.move(badge!.x + 4, y);
	await page.mouse.down();
	await page.mouse.move(badge!.x + badge!.width - 4, y, { steps: 8 });
	await page.mouse.up();
	expect(await page.evaluate(() => window.getSelection()?.toString())).toMatch(/eus/i);
	await expect(page.getByRole('dialog')).toHaveCount(0);
});

for (const viewport of [
	{ width: 1024, height: 768 },
	{ width: 375, height: 320 }
]) {
	test(`gear and note footers accept pointer clicks at ${viewport.width}×${viewport.height}`, async ({
		page
	}) => {
		await page.setViewportSize(viewport);
		await page.goto(story('crawler'));
		for (const action of [
			{ open: 'Add Gear', label: 'Item name', value: 'Chalk pouch', save: 'Add item' },
			{ open: 'Add Quick notes', label: 'Note', value: 'Mark the fork.', save: 'Add note' }
		]) {
			const trigger = page.getByRole('button', { name: action.open, exact: true });
			const dialog = page.getByRole('dialog');
			await trigger.click();
			await dialog.getByRole('button', { name: 'Cancel' }).click({ timeout: 3000 });
			await expect(trigger).toBeFocused();
			await trigger.click();
			await dialog.getByRole('textbox', { name: action.label }).fill(action.value);
			if (action.open === 'Add Gear') {
				await expect(dialog.getByRole('spinbutton', { name: 'Slot cost' })).toHaveValue('1');
			}
			await dialog.getByRole('button', { name: action.save, exact: true }).click({ timeout: 3000 });
			await expect(trigger).toBeFocused();
			await expect(page.getByRole('listitem').filter({ hasText: action.value })).toBeVisible();
		}
	});
}

test('crawler accounts for a bundle and keeps drafts and resets isolated', async ({ page }) => {
	await page.goto(story('crawler'));
	const summary = page.getByRole('status').filter({ hasText: /slots/ });
	await expect(summary).toHaveText('3 of 4 slots used');
	const savedCharacters = () => page.evaluate(() => localStorage.getItem('ez-chars.characters.v1'));
	const before = await savedCharacters();
	const add = page.getByRole('button', { name: 'Add Gear', exact: true });
	await add.focus();
	await add.press('Enter');
	let dialog = page.getByRole('dialog');
	await dialog.getByRole('textbox', { name: 'Item name' }).fill('Bundle of stakes');
	await dialog.getByRole('spinbutton', { name: 'Slot cost' }).fill('2');
	await dialog.getByRole('button', { name: 'Add item' }).press('Enter');
	await expect(add).toBeFocused();
	await expect(summary).toContainText('5 of 4 slots used · 1 over capacity');
	const bundle = page.getByRole('button', { name: 'Open Bundle of stakes' });
	await bundle.press('Enter');
	dialog = page.getByRole('dialog');
	const edit = dialog.getByRole('button', { name: 'Edit Slot cost', exact: true });
	await edit.press('Enter');
	const cost = dialog.getByRole('spinbutton', { name: 'Slot cost' });
	await cost.fill('0');
	await dialog.getByRole('button', { name: 'Cancel Slot cost edit' }).press('Enter');
	await expect(edit).toBeFocused();
	await edit.press('Enter');
	await expect(cost).toHaveValue('2');
	await cost.fill('');
	await dialog.getByRole('button', { name: 'Save Slot cost' }).press('Enter');
	await dialog.getByRole('button', { name: 'Close', exact: true }).press('Enter');
	await expect(bundle).toBeFocused();
	await expect(summary).toHaveText('3 known slots · 1 item needs a cost');
	await bundle.press('Enter');
	await dialog.getByRole('button', { name: 'Remove', exact: true }).click();
	await dialog.getByRole('button', { name: 'Confirm', exact: true }).click();
	await expect(add).toBeFocused();
	await expect(summary).toHaveText('3 of 4 slots used');
	await page.getByRole('button', { name: 'View Slot capacity details' }).click();
	await dialog.getByRole('button', { name: 'Edit Slot capacity' }).click();
	await dialog.getByRole('spinbutton', { name: 'Slot capacity' }).fill('0');
	await dialog.getByRole('button', { name: 'Save Slot capacity' }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(summary).toContainText('3 over capacity');
	await page.getByRole('button', { name: 'Reset example' }).click();
	await expect(summary).toHaveText('3 of 4 slots used');
	expect(await savedCharacters()).toBe(before);
});

test('reading a free slot cost and editing it keep the number at the same inset', async ({
	page
}) => {
	await page.goto(story('crawler'));
	await page.getByRole('button', { name: 'Open Trail ribbon' }).click();
	const field = page.getByRole('region', { name: 'Slot cost', exact: true });
	const left = await field.getByText('0', { exact: true }).evaluate((el) => {
		const range = document.createRange();
		range.selectNodeContents(el);
		return range.getBoundingClientRect().left;
	});
	await field.getByRole('button', { name: 'Edit Slot cost' }).click();
	const inputLeft = await field.getByRole('spinbutton').evaluate((el) => {
		const style = getComputedStyle(el);
		return (
			el.getBoundingClientRect().left +
			parseFloat(style.borderLeftWidth) +
			parseFloat(style.paddingLeft)
		);
	});
	expect(Math.abs(left - inputLeft)).toBeLessThanOrEqual(1);
});

test('a hireling owns editable capabilities and full quick notes behind their previews', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 600 });
	await page.goto(story('hireling'));
	const dialog = page.getByRole('dialog');
	const add = page.getByRole('button', { name: 'Add Capabilities' });
	const target = await add.boundingBox();
	expect(target?.width).toBeGreaterThanOrEqual(44);
	expect(target?.height).toBeGreaterThanOrEqual(44);
	await add.click();
	await dialog.getByRole('textbox', { name: 'Capability name' }).fill('Track prints');
	await dialog.getByRole('button', { name: 'Add capability', exact: true }).click();
	await page.getByRole('button', { name: 'Open Track prints' }).click();
	await dialog.getByRole('button', { name: 'Edit Description' }).click();
	await dialog.getByRole('textbox', { name: 'Description' }).fill('Follow a trail through gravel.');
	await dialog.getByRole('button', { name: 'Save Description' }).click();
	await expect(dialog.getByText('Follow a trail through gravel.')).toBeVisible();
	const remove = dialog.getByRole('button', { name: 'Remove', exact: true });
	const close = dialog.getByRole('button', { name: 'Close', exact: true });
	const before = await close.boundingBox();
	const action = await remove.boundingBox();
	expect(action!.x).toBeGreaterThan(before!.x + before!.width);
	expect(action!.y).toBe(before!.y);
	await remove.click();
	const keep = dialog.getByRole('button', { name: 'Cancel', exact: true });
	await expect(keep).toBeFocused();
	expect(await close.boundingBox()).toEqual(before);
	const confirm = dialog.getByRole('button', { name: 'Confirm', exact: true });
	const right = await confirm.boundingBox();
	expect(right!.x + right!.width).toBe(action!.x + action!.width);
	await keep.press('Enter');
	await expect(remove).toBeFocused();
	await remove.click();
	await page.mouse.click(action!.x + action!.width / 2, action!.y + action!.height / 2);
	await expect(add).toBeFocused();
	await expect(page.getByRole('button', { name: 'Open Signal whistle' })).toBeVisible();
	const noteAdd = page.getByRole('button', { name: 'Add Quick notes' });
	await noteAdd.click();
	const full =
		'Follow the chalk marks past the stairs and across the bridge.\nThe last lantern marks the safe crossing.';
	await dialog.getByRole('textbox', { name: 'Note', exact: true }).fill(full);
	await dialog.getByRole('button', { name: 'Add note' }).click();
	const firstLine = full.split('\n')[0] + '…';
	const preview = page.getByRole('button', { name: 'Open ' + firstLine, exact: true });
	const row = page.getByRole('listitem').filter({ has: preview });
	const contained = await row.evaluate((item) => {
		const label = item.querySelector('button > span')!;
		const style = getComputedStyle(item);
		const rightEdge = item.getBoundingClientRect().right - parseFloat(style.paddingRight);
		return (
			label.scrollWidth > label.clientWidth &&
			getComputedStyle(label).textOverflow === 'ellipsis' &&
			label.getBoundingClientRect().right <= rightEdge
		);
	});
	expect(contained).toBe(true);
	await preview.click();
	await dialog.getByRole('button', { name: 'Edit Note' }).click();
	const body = dialog.getByRole('textbox', { name: 'Note', exact: true });
	await expect(body).toHaveValue(full);
	await body.fill('Bridge crossed.');
	await dialog.getByRole('button', { name: 'Save Note', exact: true }).click();
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	const updated = page.getByRole('button', { name: 'Open Bridge crossed.' });
	await expect(updated).toBeFocused();
	await updated.click();
	await dialog.getByRole('button', { name: 'Remove', exact: true }).click();
	await dialog.getByRole('button', { name: 'Confirm', exact: true }).click();
	await expect(noteAdd).toBeFocused();
	await expect(page.getByRole('button', { name: 'Open Wait by the lower bridge.' })).toBeVisible();
});

test('sparse hireling supports HP, capability detail, note and first gear at phone width', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 740 });
	await page.goto(story('hireling'));
	const edit = page.getByRole('button', { name: 'Edit Current HP', exact: true });
	await edit.click();
	await page.getByRole('spinbutton', { name: 'Current HP', exact: true }).fill('2');
	await page.getByRole('button', { name: 'Confirm Current HP' }).click();
	await edit.click();
	await expect(page.getByRole('spinbutton', { name: 'Current HP' })).toHaveValue('2');
	await page.getByRole('button', { name: 'Cancel editing Current HP' }).click();
	const capability = page.getByRole('button', { name: 'Open Signal whistle' });
	await capability.click();
	await expect(page.getByRole('dialog')).toContainText('Two short blasts');
	await page.keyboard.press('Escape');
	await expect(capability).toBeFocused();
	await page.getByRole('button', { name: 'Add Quick notes' }).click();
	await page.getByRole('textbox', { name: 'Note', exact: true }).fill('Found shelter.');
	await page.getByRole('button', { name: 'Add note', exact: true }).click();
	await expect(page.getByRole('listitem').filter({ hasText: 'Found shelter.' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Add Gear' })).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	await page.reload();
	await expect(page.getByRole('button', { name: 'Add Gear' })).toBeVisible();
	await expect(page.getByText('Found shelter.', { exact: true })).toHaveCount(0);
});

test('removing the sixth gear entry keeps keyboard navigation in the phone collection', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 600 });
	await page.goto(story('crawler'));
	const add = page.getByRole('button', { name: 'Add Gear', exact: true });
	for (const name of ['Flask', 'Hook', 'Bell']) {
		await add.click();
		const create = page.getByRole('dialog', { name: 'Add gear', exact: true });
		await create.getByRole('textbox', { name: 'Item name' }).fill(name);
		await create.getByRole('button', { name: 'Add item' }).click();
	}
	await page.getByRole('button', { name: 'Browse all 6 items' }).click();
	const browse = page.getByRole('dialog', { name: 'Gear', exact: true });
	await browse.getByRole('button', { name: 'Open Bell' }).click();
	const detail = page.getByRole('dialog', { name: 'Bell', exact: true });
	await detail.getByRole('button', { name: 'Remove', exact: true }).click();
	await detail.getByRole('button', { name: 'Confirm', exact: true }).click();
	await expect(browse).toBeVisible();
	await expect(browse.getByRole('heading', { name: 'Gear', exact: true })).toBeFocused();
	await browse.getByRole('button', { name: 'Close Gear' }).click();
	await expect(add).toBeFocused();
});
