import { expect, test } from '@playwright/test';

const runtime =
	'/iframe.html?id=design-system-molecules-edit-first-fields-tier-1--annotated&viewMode=story';
const detail =
	'/iframe.html?id=design-system-organisms-read-first-detail--independent-edits&viewMode=story';

test('phone Detail keeps the final word visible and preserves single-line name semantics', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 780 });
	await page.goto(`${detail}&args=longText:true`);
	await page.getByRole('button', { name: 'View Name details' }).click();
	const region = page.getByRole('region', { name: 'Name', exact: true });
	const reading = region.getByText(/^Travel pack with/);
	const original = (await reading.innerText()).trim();
	const readBox = (await reading.boundingBox())!;
	await reading.click();
	const input = region.getByRole('textbox', { name: 'Name' });
	const editBox = (await input.boundingBox())!;
	expect(editBox.width).toBeCloseTo(readBox.width, 0);
	expect(editBox.height).toBeCloseTo(readBox.height, 0);
	expect(editBox.height).toBeGreaterThan(44);
	expect(Math.abs(editBox.y - readBox.y)).toBeLessThanOrEqual(1);
	expect(
		await input.evaluate(
			(el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1
		)
	).toBe(true);
	await input.press('ControlOrMeta+End');
	await input.press('Enter');
	await expect(input).toHaveValue(original);
	await input.fill('Travel pack');
	expect((await input.boundingBox())!.height).toBeLessThan(editBox.height);
	await input.fill(original.repeat(2));
	expect((await input.boundingBox())!.height).toBeGreaterThan(editBox.height);
	await region.getByRole('button', { name: 'Cancel Name edit' }).click();
	await expect(reading).toHaveText(original);
	await reading.click();
	await input.evaluate((el: HTMLTextAreaElement) =>
		el.setSelectionRange(el.value.lastIndexOf('road.'), el.value.length)
	);
	await page.keyboard.insertText('market\nroad.');
	await expect(input).toHaveValue(original.replace('road.', 'market road.'));
	await region.getByRole('button', { name: 'Save Name' }).click();
	await expect(reading).toHaveText(original.replace('road.', 'market road.'));
	await expect(region.getByRole('button', { name: 'Edit Name' })).toBeFocused();
});

test('trailing pencil leaves the value row tappable and Save and Cancel equally sized', async ({
	page
}) => {
	await page.goto(detail);
	for (const width of [1000, 390]) {
		await page.setViewportSize({ width, height: 800 });
		await page.getByRole('button', { name: 'View Name details' }).click();
		const field = page.getByRole('region', { name: 'Name', exact: true });
		const pencil = field.getByRole('button', { name: 'Edit Name', exact: true });
		const box = (await pencil.boundingBox())!;
		const bounds = (await field.boundingBox())!;
		const value = (await field.getByText('Travel pack', { exact: true }).boundingBox())!;
		expect(Math.abs(box.y + box.height / 2 - (value.y + value.height / 2))).toBeLessThanOrEqual(1);
		expect(bounds.x + bounds.width - box.x - box.width).toBeLessThan(16);
		await page.mouse.click(box.x - 12, box.y + box.height / 2);
		await expect(field.getByRole('textbox', { name: 'Name', exact: true })).toBeFocused();
		const save = (await field
			.getByRole('button', { name: 'Save Name', exact: true })
			.boundingBox())!;
		const cancel = field.getByRole('button', { name: 'Cancel Name edit' });
		const cancelBox = (await cancel.boundingBox())!;
		expect([cancelBox.width, cancelBox.height]).toEqual([save.width, save.height]);
		await cancel.click();
		await expect(pencil).toBeFocused();
		await page.getByRole('button', { name: 'Close', exact: true }).click();
	}
});

test('an edit started before the opening frame keeps focus', async ({ page }) => {
	await page.goto(detail);
	const entry = page.getByRole('button', { name: 'View Name details', exact: true });
	await entry.evaluate((button: HTMLButtonElement) => {
		// Start the edit as soon as the dialog opens, before its first painted frame.
		const observer = new MutationObserver(() => {
			const edit = document.querySelector<HTMLButtonElement>(
				'dialog[open] button[aria-label="Edit Name"]'
			);
			if (!edit) return;
			observer.disconnect();
			edit.click();
		});
		observer.observe(document.body, { subtree: true, attributes: true, childList: true });
		button.click();
	});
	const name = page.getByRole('textbox', { name: 'Name', exact: true });
	await expect(name).toBeVisible();
	await page.evaluate(
		() =>
			new Promise<void>((resolve) =>
				requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
			)
	);
	await expect(name).toBeFocused();
});

test('targeted Detail centers a lower field within the scrolling dialog body', async ({ page }) => {
	await page.setViewportSize({ width: 650, height: 420 });
	await page.goto(`${detail}&args=longText:true`);
	const entry = page.getByRole('button', { name: 'View Capacity details', exact: true });
	await entry.press('Enter');
	const field = page.getByRole('region', { name: 'Capacity', exact: true });
	await expect(field.getByRole('heading')).toBeFocused();
	const difference = await field.evaluate((el) => {
		let body = el.parentElement;
		while (body && !['auto', 'scroll'].includes(getComputedStyle(body).overflowY))
			body = body.parentElement;
		if (!body || body.scrollTop <= 0 || el.clientHeight >= body.clientHeight)
			throw Error('Expected a fitting field below the initial viewport');
		const offset =
			el.getBoundingClientRect().top - body.getBoundingClientRect().top - body.clientTop;
		const desired =
			body.scrollTop + offset - (body.clientHeight - el.getBoundingClientRect().height) / 2;
		return Math.abs(
			body.scrollTop - Math.max(0, Math.min(body.scrollHeight - body.clientHeight, desired))
		);
	});
	expect(difference).toBeLessThan(2);
	await page.keyboard.press('Escape');
	await expect(entry).toBeFocused();
});

test('adjacent hints distinguish selectable sheet values, paired labels and local editing', async ({
	page
}) => {
	await page.goto(detail);
	const name = page.getByText('Travel pack', { exact: true }).filter({ visible: true });
	const tooltip = page.getByRole('tooltip');
	await name.evaluate((el) =>
		el.addEventListener('pointerenter', () => performance.mark('name-hover'), { once: true })
	);
	await name.hover();
	const elapsed = await page.evaluate(async () => {
		const start = performance.getEntriesByName('name-hover')[0].startTime;
		while (
			!document.querySelector('[role="tooltip"]:popover-open') &&
			performance.now() - start < 500
		) {
			await new Promise(requestAnimationFrame);
		}
		await new Promise(requestAnimationFrame);
		return performance.now() - start;
	});
	expect(elapsed).toBeLessThan(500);
	await expect(tooltip).toHaveText('Select Name to view details', { timeout: 400 });
	test
		.info()
		.annotations.push({ type: 'hover-to-render', description: Math.round(elapsed) + 'ms' });
	await tooltip.hover();
	await expect(tooltip).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(tooltip).toHaveCount(0);
	await expect(name).not.toHaveAttribute('title');
	await name.click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	for (const [label, value] of [
		['Quantity', '3'],
		['Capacity', '8']
	]) {
		const reading = page.getByText(value, { exact: true }).filter({ visible: true }).first();
		await reading.hover();
		await expect(tooltip).toHaveText(`Select ${label} to view details`, { timeout: 450 });
		await reading.click();
		await expect(tooltip).toHaveCount(0);
		await expect(page.getByRole('dialog')).toHaveCount(0);
		const entry = page.getByRole('button', { name: `View ${label} details`, exact: true }).first();
		await entry.press('Enter');
		const dialog = page.getByRole('dialog');
		await expect(dialog.getByRole('heading', { name: label, exact: true })).toBeFocused();
		const field = dialog.getByRole('region', { name: label, exact: true });
		const number = field.getByText(value, { exact: true });
		await number.hover();
		await expect(tooltip).toHaveText(`Edit ${label}`, { timeout: 450 });
		await number.click();
		await expect(field.getByRole('spinbutton')).toBeFocused();
		await field.getByRole('button', { name: `Cancel ${label} edit` }).click();
		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(entry).toBeFocused();
	}
});

test(`selection, cancelled gestures, keyboard and notes stay independent`, async ({ page }) => {
	await page.goto(`${runtime}&args=kind:multiline`);
	const value = page.getByRole('region', { name: 'Conditions text' });
	const input = page.getByRole('textbox', { name: 'Conditions', exact: true });
	const edit = page.getByRole('button', { name: 'Edit Conditions', exact: true });
	await expect(value).toBeVisible();
	const box = (await value.boundingBox())!;
	const x = box.x + 10,
		y = box.y + 12;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x + 37, y, { steps: 8 });
	await page.mouse.up();
	expect((await page.evaluate(() => getSelection()?.toString()))?.trim()).toBeTruthy();
	await expect(input).toHaveCount(0);
	await page.mouse.move(x, y);
	await page.mouse.down();
	await value.dispatchEvent('pointercancel');
	await page.mouse.up();
	await expect(input).toHaveCount(0);
	await page.getByRole('button', { name: /View notes for Conditions/i }).click();
	await expect(page.getByRole('dialog')).toBeVisible();
	await expect(input).toHaveCount(0);
	await page.keyboard.press('Escape');
	await value.click();
	await expect(input).toBeFocused();
	await input.press('Escape');
	await expect(edit).toBeFocused();
	await edit.press('Space');
	await expect(input).toBeFocused();
	await input.fill('New condition');
	await page.getByRole('button', { name: 'Confirm Conditions' }).click();
	await expect(edit).toBeFocused();
	await expect(value).toContainText('New condition');
});

test(`Detail opens for reading, resolves dirty switches and restores local focus`, async ({
	page
}) => {
	await page.goto(`${detail}&args=longText:true`);
	const entry = page.getByRole('button', { name: 'View Name details', exact: true });
	await entry.focus();
	await entry.press('Enter');
	const dialog = page.getByRole('dialog');
	const name = dialog.getByRole('region', { name: 'Name', exact: true });
	const quantity = dialog.getByRole('region', { name: 'Quantity', exact: true });
	const nameInput = name.getByRole('textbox');
	await expect(nameInput).toHaveCount(0);
	const text = name.getByText(/^Travel pack with/);
	await text.evaluate((el) => window.getSelection()?.selectAllChildren(el));
	await quantity.getByText('3', { exact: true }).click();
	await expect(quantity.getByRole('spinbutton')).toBeFocused();
	await quantity.getByRole('spinbutton').fill('4');
	await text.click();
	await dialog.getByRole('button', { name: 'Keep editing' }).click();
	await expect(quantity.getByRole('spinbutton')).toHaveValue('4');
	await text.click();
	await dialog.getByRole('button', { name: 'Save and continue' }).click();
	await expect(nameInput).toBeFocused();
	await nameInput.fill('Example');
	await name.getByRole('button', { name: 'Cancel Name edit' }).click();
	const edit = name.getByRole('button', { name: 'Edit Name', exact: true });
	await expect(edit).toBeFocused();
	await edit.press('Enter');
	await nameInput.fill('New pack');
	await name.getByRole('button', { name: 'Save Name' }).click();
	await expect(edit).toBeFocused();
	await expect(quantity.getByText('4', { exact: true })).toBeVisible();
	await expect(dialog.getByRole('button', { name: 'Edit Remaining capacity' })).toHaveCount(0);
	await name.getByRole('button', { name: /Add note/ }).click();
	await expect(name.getByRole('button', { name: 'Cancel note edit' })).toBeVisible();
});
