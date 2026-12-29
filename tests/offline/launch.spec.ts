import { expect, type Locator, type Page } from '@playwright/test';
import { test } from './site';

async function preparation(page: Page) {
	await page.getByRole('button', { name: 'More options', exact: true }).click();
	await page.getByRole('button', { name: 'Offline & Install' }).click();
	return page.getByRole('dialog', { name: 'Offline & Install' });
}

test('the retired proof worker leaves the main installation usable offline', async ({
	page,
	site,
	context
}) => {
	await page.goto(site.home);
	await expect((await preparation(page)).getByText('All ready offline')).toBeVisible();

	const proof = new URL('dl-proof/', site.home).href;
	const prefix = 'ez-chars:' + new URL(proof).pathname;
	const names = ['app:old', 'app:older', 'rules', 'unrelated'].map((key) => prefix + key);
	await page.evaluate(
		async ({ scope, names }) => {
			for (const name of names) await caches.open(name);
			await navigator.serviceWorker.register(scope + 'service-worker.js', {
				scope,
				type: 'module'
			});
		},
		{ scope: proof, names }
	);
	// A self-unregistering worker can already be redundant when activation is observed.
	await expect
		.poll(() =>
			page.evaluate(async (names) => {
				const keys = await caches.keys();
				const registrations = await navigator.serviceWorker.getRegistrations();
				return {
					remaining: names.filter((name) => keys.includes(name)),
					scopes: registrations.map((r) => r.scope)
				};
			}, names)
		)
		.toEqual({ remaining: [prefix + 'unrelated'], scopes: [site.home] });
	await context.setOffline(true);
	await page.reload();
	await expect((await preparation(page)).getByText('All ready offline')).toBeVisible();
});

// Real clocks and worker fetches. Keep the ordinary cold-launch suite fast.
if (process.env.OFFLINE_SLOW_TESTS === '1') {
	for (const kbps of [512, 192]) {
		test(`slow link at ${kbps} kbps finishes without retry`, async ({ page, site }) => {
			test.setTimeout(200_000);
			site.network.pdfKbps = kbps;
			await page.goto(site.home);
			const dialog = await preparation(page);
			await expect(dialog.getByText('App ready offline')).toBeVisible();
			const ready = dialog.getByText('All ready offline');
			const retry = dialog.getByRole('button', { name: 'Finish download' });
			await expect(ready.or(retry)).toBeVisible({ timeout: 185_000 });
			await expect(ready).toBeVisible();
			expect(site.transfers.filter(({ file }) => file.endsWith('.pdf'))).toHaveLength(2);
		});
	}

	test('slow link that stalls mid-book can retry only the PDF', async ({ page, site }) => {
		site.network.stallPdf = true;
		await page.goto(site.home);
		const dialog = await preparation(page);
		const retry = dialog.getByRole('button', { name: 'Finish download' });
		await expect(retry).toBeVisible({ timeout: 65_000 });
		await expect(dialog.getByText('App ready offline')).toBeVisible();
		await expect(dialog.getByText('SRD 5.1 not ready offline')).toBeVisible();
		const before = site.transfers.length;
		site.network.stallPdf = false;
		await retry.click();
		await expect(dialog.getByText('SRD 5.1 ready offline')).toBeVisible();
		expect(site.transfers.slice(before).map(({ file }) => file)).toEqual([
			expect.stringMatching(/\.pdf$/)
		]);
	});
}

test('an interrupted first install stays unready and can be retried', async ({ page, site }) => {
	site.failures.add('charsheets/shadowdark.html');
	await page.goto(site.home);
	const dialog = await preparation(page);
	await expect(dialog.getByRole('button', { name: 'Finish download' })).toBeVisible();
	await expect(dialog.getByText('App not ready offline')).toBeVisible();
	site.failures.clear();
	await dialog.getByRole('button', { name: 'Finish download' }).click();
	await expect(dialog.getByText('App ready offline')).toBeVisible();
});

test('offline links retain ID selection and system guards', async ({ page, context, site }) => {
	await page.goto(site.home);
	await expect(
		page.getByRole('button', { name: 'Open Tamsin Fen (Player)' }).first()
	).toBeVisible();
	await expect((await preparation(page)).getByText('App ready offline')).toBeVisible();
	site.network.disconnected = true;
	await context.setOffline(true);
	for (const [id, name] of [
		['char-5e-2014-wizard', 'Tamsin Fen (Player)'],
		['char-bryltin', 'Bryltin Brewhammer (NPC)']
	]) {
		await page.goto(site.home + 'charsheets/5e?id=' + id);
		await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
	}
	await page.goto(site.home + 'charsheets/5e2024?id=char-5e-2014-wizard');
	await expect(page.getByRole('heading', { name: 'Different character system.' })).toBeVisible();
	await page.goto(site.home + 'charsheets/shadowdark?id=missing');
	await expect(page.getByRole('heading', { name: 'Character not found.' })).toBeVisible();
});

test('a missing reader file and then a captive portal leave the app usable', async ({
	page,
	site
}) => {
	site.failures.add('pdfjs/wasm/openjpeg.wasm');
	site.network.captivePortal = true;
	await page.goto(site.home);
	const dialog = await preparation(page);
	const finish = dialog.getByRole('button', { name: 'Finish download' });
	await expect(finish).toBeVisible();
	await expect(dialog.getByText('App ready offline')).toBeVisible();
	await expect(dialog.getByText('SRD 5.1 not ready offline')).toBeVisible();
	expect(site.transfers.some(({ file }) => file.endsWith('.pdf'))).toBe(false);

	site.failures.clear();
	await finish.click();
	await expect.poll(() => site.transfers.some(({ file }) => file.endsWith('.pdf'))).toBe(true);
	await expect(finish).toBeVisible();
	await expect(dialog.getByText('SRD 5.1 not ready offline')).toBeVisible();
	await expect(dialog.getByText('SRD 5.2.1 ready offline')).toBeVisible();
	const downloaded = site.transfers.length;
	site.network.captivePortal = false;
	await finish.click();
	await expect(dialog.getByText('SRD 5.1 ready offline')).toBeVisible();
	await expect(finish).toHaveCount(0);
	expect(site.transfers.slice(downloaded).map(({ file }) => file)).toEqual([
		expect.stringMatching(/\.pdf$/)
	]);
});

test('first dice rolls on Home and every sheet work after a Home-only offline restart', async ({
	page,
	context,
	site
}) => {
	// Leave both books unavailable and never touch the dice or sheet routes online.
	site.failures.add('pdfjs/wasm/openjpeg.wasm');
	await page.goto(site.home);
	await expect((await preparation(page)).getByText('App ready offline')).toBeVisible();
	expect(site.transfers.some(({ file }) => file.endsWith('.pdf'))).toBe(false);
	site.network.disconnected = true;
	await context.setOffline(true);
	await page.close();
	const cold = await context.newPage();
	for (const route of [
		'',
		'charsheets/5e?id=char-5e-2014-wizard',
		'charsheets/5e2024?id=char-5e-2024-representative',
		'charsheets/shadowdark?id=char-shadowdark-crawler'
	]) {
		await cold.goto(site.home + route);
		const dice = cold.getByRole('button', { name: 'Dice', exact: true });
		await expect(dice).toHaveText('');
		await dice.click();
		const tray = cold.getByRole('group', { name: 'Dice tray' });
		await tray.getByRole('button', { name: 'Roll d20', exact: true }).click();
		await expect(tray.getByRole('button', { name: /^Pin result ([1-9]|1\d|20)$/ })).toBeVisible();
		await tray.getByRole('combobox', { name: 'Dice per roll' }).selectOption({ label: '3×' });
		await tray.getByRole('button', { name: 'Roll 3d6' }).click();
		await expect(tray.getByRole('status')).toContainText('Rolled 3d6');
	}
});

test('Home alone enables a cold offline launch, a saved note and full-book Find', async ({
	page,
	context,
	site
}) => {
	const start = performance.now();
	await page.goto(site.home);
	const dialog = await preparation(page);
	await expect(dialog.getByText('App ready offline')).toBeVisible();
	await expect(dialog.getByText('SRD 5.1 ready offline')).toBeVisible();
	const elapsed = Math.round(performance.now() - start);
	await expect(dialog.getByText('All ready offline')).toBeVisible();
	console.info('Both ready', Math.round(performance.now() - start), 'ms');
	const reader = site.transfers.findIndex(
		({ file }) => /\/pdf\..*\.mjs$/.test(file) || file.startsWith('pdfjs/')
	);
	expect(reader).toBeGreaterThan(0);
	expect(site.transfers.filter(({ file }) => file.endsWith('.pdf'))).toHaveLength(2);
	const bytes = (count: number) =>
		site.transfers.slice(0, count).reduce((total, entry) => total + entry.bytes, 0);
	console.info(
		'First reader response',
		Math.round(site.transfers[reader].at - start),
		'ms, prior bytes',
		bytes(reader),
		'SRD 5.1 ready',
		elapsed,
		'ms, bytes through first book',
		bytes(site.transfers.findIndex((t) => t.file.endsWith('.pdf')) + 1),
		'total bytes',
		bytes(site.transfers.length)
	);

	// Also cut off worker traffic at the origin. No sheet or PDF has been opened.
	site.network.disconnected = true;
	await context.setOffline(true);
	await page.close();
	const cold = await context.newPage();
	await cold.setViewportSize({ width: 390, height: 844 });
	await cold.goto(site.home);
	await cold.getByRole('button', { name: 'Open Tamsin Fen (Player)', exact: true }).click();
	await cold.getByRole('button', { name: 'Full sheet', exact: true }).click();
	await cold.getByRole('button', { name: 'Add notes for Current HP' }).click();
	const notes = cold.getByRole('dialog').filter({ visible: true });
	await notes.getByRole('button', { name: 'Add note for Current HP', exact: true }).click();
	await notes.getByText('Text (optional)').locator('..').getByRole('textbox').fill('Deck 7');
	await notes.getByRole('button', { name: 'Save note', exact: true }).click();
	await expect(notes.getByText('Deck 7')).toBeVisible();
	await notes.getByRole('button', { name: 'Close', exact: true }).click();
	await cold.reload();
	async function verifySavedNote() {
		await cold.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await cold.getByRole('button', { name: /^View notes.*for Current HP/ }).click();
		await expect(notes.getByText('Deck 7')).toBeVisible();
		await notes.getByRole('button', { name: 'Close', exact: true }).click();
	}
	await verifySavedNote();

	await cold.getByRole('button', { name: /^Rules( reference)?$/ }).click();
	const readerDialog = cold.getByRole('dialog', { name: 'Rules reference' });
	await expect(readerDialog.getByLabel('Selectable text for page 1')).toContainText(
		'System Reference'
	);
	await searchBook(readerDialog);
	await readerDialog.getByRole('button', { name: 'Close rules reference' }).click();
	await verifySavedNote();
});

async function searchBook(readerDialog: Locator) {
	if (!(await readerDialog.getByRole('searchbox').isVisible())) {
		await readerDialog.getByRole('button', { name: 'Find', exact: true }).click();
	}
	const find = readerDialog.getByRole('region', { name: 'Find tools' });
	await find.getByRole('searchbox').fill('armor');
	await find.getByRole('button', { name: 'Find', exact: true }).click();
	await expect(find.getByText(/^\d+ matches on \d+ pages\.$/)).toBeVisible({ timeout: 30000 });
	const last = find.getByRole('button', { name: /^Page \d+ \(/ }).last();
	const destination = Number((await last.innerText()).match(/^Page (\d+)/)?.[1]);
	expect(destination).toBeGreaterThan(10);
	await last.click();
	await expect(readerDialog.getByLabel(`PDF page ${destination}, current page`)).toBeVisible();
	await expect(
		readerDialog.getByLabel(`Selectable text for page ${destination}`, { exact: true })
	).toContainText(/armor/i);
}

for (const modern of [false, true]) {
	test(`offline ${modern ? '2024' : '2014'} Find returns to an unsaved note`, async ({
		page,
		context,
		site
	}) => {
		await page.goto(site.home);
		const dialog = await preparation(page);
		await expect(dialog.getByText('All ready offline')).toBeVisible();
		site.network.disconnected = true;
		await context.setOffline(true);
		await page.close();
		const sheet = await context.newPage();
		await sheet.setViewportSize({ width: 390, height: 844 });
		await sheet.goto(site.home);
		await sheet
			.getByRole('button', {
				name: modern ? 'Open Mira (Player)' : 'Open Tamsin Fen (Player)',
				exact: true
			})
			.click();
		if (!modern) await sheet.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await sheet
			.getByRole('button', {
				name: modern ? 'View Species details' : 'Add notes for Current HP',
				exact: true
			})
			.click();
		const notes = sheet.getByRole('dialog').filter({ visible: true });
		await notes
			.getByRole('button', {
				name: modern ? 'Add note for Species' : 'Add note for Current HP',
				exact: true
			})
			.click();
		const text = notes.getByText('Text (optional)').locator('..').getByRole('textbox');
		await text.fill('Unsaved at sea');
		const source = notes.getByLabel(
			modern ? 'SRD 5.2.1: Character origins' : 'SRD 5.1 (local PDF)',
			{ exact: modern }
		);
		await source.click();
		if (!modern)
			await notes.getByText('Page (optional)').locator('..').getByRole('spinbutton').fill('8');
		await (modern ? source.locator('../..') : notes)
			.getByRole('button', { name: '(view in app)' })
			.click();
		await expect(
			notes.getByLabel('Selectable text for page ' + (modern ? 83 : 8), { exact: true })
		).not.toBeEmpty();
		await searchBook(notes);
		await notes.getByRole('button', { name: 'Back', exact: true }).click();
		await expect(text).toHaveValue('Unsaved at sea');
	});
}

for (const modern of [false, true]) {
	test(`opening ${modern ? '2024' : '2014'} Rules during download joins one transfer`, async ({
		page,
		site
	}) => {
		const match = (file: string) =>
			file.endsWith('.pdf') && file.includes(modern ? '5e2024' : '5e2014');
		let release!: () => void;
		const held = new Promise<void>((resolve) => (release = resolve));
		site.network.beforeFile = async (file) => {
			if (match(file)) await held;
		};
		await page.goto(site.home);
		await expect.poll(() => site.requests.filter(match).length).toBe(1);
		await page
			.getByRole('button', {
				name: modern ? 'Open Mira (Player)' : 'Open Tamsin Fen (Player)',
				exact: true
			})
			.click();
		await page.getByRole('button', { name: /^Rules( reference)?$/ }).click();
		const reader = page.getByRole('dialog', { name: 'Rules reference' });
		await expect(reader).toBeVisible();
		const start = performance.now();
		release();
		await expect(reader.getByLabel('Selectable text for page 1', { exact: true })).not.toBeEmpty();
		console.info(
			'Full response to readable page',
			Math.round(performance.now() - start),
			'ms',
			site.transfers.filter((t) => match(t.file)).map((t) => t.bytes)
		);
		expect(site.requests.filter(match)).toHaveLength(1);
	});
}

for (const resume of ['button', 'reconnect', 'reopen']) {
	test(`a truncated second book resumes via ${resume} without repeating verified files`, async ({
		page,
		context,
		site
	}) => {
		site.network.truncate = true;
		await page.goto(site.home);
		let dialog = await preparation(page);
		const finish = dialog.getByRole('button', { name: 'Finish download' });
		await expect(finish).toBeVisible();
		await expect(dialog.getByText('App ready offline')).toBeVisible();
		await expect(dialog.getByText('SRD 5.1 ready offline')).toBeVisible();
		await expect(dialog.getByText('SRD 5.2.1 not ready offline')).toBeVisible();
		const count = site.requests.length;
		site.network.truncate = false;
		if (resume === 'button') await finish.dblclick();
		else if (resume === 'reconnect') {
			await context.setOffline(true);
			await context.setOffline(false);
		} else {
			await page.close();
			const next = await context.newPage();
			await next.goto(site.home);
			dialog = await preparation(next);
		}
		await expect(dialog.getByText('All ready offline')).toBeVisible();
		expect(site.requests.slice(count).filter((file) => file !== 'service-worker.js')).toEqual([
			expect.stringMatching(/5e2024.*\.pdf$/)
		]);
	});
}

for (const damage of ['missing', 'digest'] as const) {
	test(`invalid inventory (${damage}) stays retryable`, async ({ page, site }) => {
		site.network.badInventory = damage;
		await page.goto(site.home);
		const dialog = await preparation(page);
		const retry = dialog.getByRole('button', { name: 'Finish download' });
		await expect(retry).toBeVisible();
		await expect(dialog.getByText('App not ready offline')).toBeVisible();
		site.network.badInventory = '';
		await retry.click();
		await expect(dialog.getByText('All ready offline')).toBeVisible();
		expect(site.requests.filter((file) => file.startsWith('offline-'))).toHaveLength(2);
	});
}

if (process.env.OFFLINE_UPGRADE === '1') {
	test('manual update protects another draft and switches offline without quitting', async ({
		page,
		context,
		site
	}) => {
		await page.goto(site.home);
		const initial = await preparation(page);
		await expect(initial.getByText('All ready offline')).toBeVisible();
		await page.reload();
		const dialog = await preparation(page);
		const check = dialog.getByRole('button', { name: 'Check for updates' });
		await expect(dialog.getByText('Your app is up to date.')).toBeVisible();
		const a = await dialog.getByText(/^Release /).innerText();
		await context.setOffline(true);
		await check.click();
		await expect(dialog.getByText(/Update unavailable/)).toBeVisible();
		await context.setOffline(false);
		await check.click();
		await expect(dialog.getByText('Your app is up to date.')).toBeVisible();

		const draft = await context.newPage();
		await draft.goto(site.home + 'charsheets/5e?id=char-5e-2014-wizard');
		await draft.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await draft.getByRole('button', { name: 'Add notes for Current HP' }).click();
		const notes = draft.getByRole('dialog').filter({ visible: true });
		await notes.getByRole('button', { name: 'Add note for Current HP', exact: true }).click();
		const field = notes.getByText('Text (optional)').locator('..').getByRole('textbox');
		await field.fill('Safe in another tab');

		site.network.candidate = true;
		await check.click();
		await expect(dialog.getByText(/^Update ready/)).toBeVisible({ timeout: 20000 });
		const apply = dialog.getByRole('button', { name: 'Update & reload' });
		async function confirmUpdate(accept: boolean) {
			const prompt = page.waitForEvent('dialog');
			const click = apply.click();
			const warning = await prompt;
			const message = warning.message();
			if (accept) await warning.accept();
			else await warning.dismiss();
			await click;
			expect(message).toContain('Unsaved changes');
		}
		await confirmUpdate(false);
		await expect(apply).toBeVisible();
		await confirmUpdate(true);
		await expect(dialog.getByText(/close other ez-chars tabs/)).toBeVisible();
		await expect(dialog.getByText(a)).toBeVisible();
		await expect(field).toHaveValue('Safe in another tab');
		await notes.getByRole('button', { name: 'Save note', exact: true }).click();
		await expect(notes.getByText('Safe in another tab')).toBeVisible();
		await draft.goto('about:blank');
		await draft.close();
		site.network.disconnected = true;
		await context.setOffline(true);
		const switched = page.waitForEvent('domcontentloaded', { timeout: 15000 });
		await confirmUpdate(true);
		await switched;
		const current = await preparation(page);
		await expect(current.getByText('All ready offline')).toBeVisible();
		const b = await current.getByText(/^Release /).innerText();
		expect(b).not.toBe(a);
		await current.getByRole('button', { name: 'Close', exact: true }).click();
		await page.getByRole('button', { name: 'Open Tamsin Fen (Player)', exact: true }).click();
		await page.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await page.getByRole('button', { name: /^View notes.*for Current HP/ }).click();
		await expect(page.getByText('Safe in another tab')).toBeVisible();
		expect(site.requests.filter((file) => file.endsWith('.pdf'))).toHaveLength(2);
	});

	test('a failed update, a waiting release and rollback preserve the active game', async ({
		page,
		context,
		site
	}) => {
		test.setTimeout(120000);
		await page.goto(site.home);
		const initial = await preparation(page);
		await expect(initial.getByText('All ready offline')).toBeVisible();
		const a = await initial.getByText(/^Release /).innerText();
		await page.close();
		const sheetUrl = site.home + 'charsheets/5e?id=char-5e-2014-wizard';
		async function open(url = site.home) {
			const tab = await context.newPage();
			await tab.setViewportSize({ width: 390, height: 844 });
			await tab.goto(url);
			return tab;
		}
		async function draft() {
			const sheet = await open(sheetUrl);
			await sheet.getByRole('button', { name: 'Full sheet', exact: true }).click();
			await sheet.getByRole('button', { name: 'Add notes for Current HP' }).click();
			const dialog = sheet.getByRole('dialog').filter({ visible: true });
			await dialog.getByRole('button', { name: 'Add note for Current HP', exact: true }).click();
			const field = dialog.getByText('Text (optional)').locator('..').getByRole('textbox');
			await field.fill('Across releases');
			return { sheet, dialog, field };
		}
		async function offline() {
			site.network.disconnected = true;
			await context.setOffline(true);
		}
		async function online() {
			site.network.disconnected = false;
			await context.setOffline(false);
		}
		const game = await draft();
		site.network.candidate = true;
		site.failures.add('charsheets/shadowdark.html');
		const count = site.requests.length;
		const failed = await open();
		await expect((await preparation(failed)).getByText(a)).toBeVisible();
		await expect
			.poll(() => site.requests.slice(count).includes('charsheets/shadowdark.html'))
			.toBe(true);
		await failed.close();
		await expect(game.field).toHaveValue('Across releases');
		await game.dialog.getByRole('button', { name: 'Save note' }).click();
		await expect(game.dialog.getByText('Across releases')).toBeVisible();
		await game.sheet.close();
		await offline();
		const fallback = await open();
		const old = await preparation(fallback);
		await expect(old.getByText(a)).toBeVisible();
		await expect(old.getByText('All ready offline')).toBeVisible();
		await fallback.close();
		const sheet = await open(sheetUrl);
		await sheet.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await sheet.getByRole('button', { name: /^View notes.*for Current HP/ }).click();
		const notes = sheet.getByRole('dialog').filter({ visible: true });
		await expect(notes.getByText('Across releases')).toBeVisible();
		await notes.getByRole('button', { name: 'Add note for Current HP', exact: true }).click();
		const text = notes.getByText('Text (optional)').locator('..').getByRole('textbox');
		await text.fill('Saved while waiting');
		site.failures.clear();
		await online();
		async function stage() {
			const tab = await open();
			const dialog = await preparation(tab);
			await expect(dialog.getByText(/^Update ready/)).toBeVisible({ timeout: 20000 });
			await tab.close();
		}
		await stage();
		await expect(text).toHaveValue('Saved while waiting');
		await notes.getByRole('button', { name: 'Save note' }).click();
		await expect(notes.getByText('Saved while waiting')).toBeVisible();
		await sheet.close();
		await offline();
		const next = await open();
		const current = await preparation(next);
		await expect(current.getByText('All ready offline')).toBeVisible();
		const b = await current.getByText(/^Release /).innerText();
		expect(b).not.toBe(a);
		await next.close();
		const check = await open(sheetUrl);
		await check.getByRole('button', { name: /^Rules( reference)?$/ }).click();
		const book = check.getByRole('dialog', { name: 'Rules reference' });
		await searchBook(book);
		await book.getByRole('button', { name: 'Close rules reference' }).click();
		await check.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await check.getByRole('button', { name: /^View notes.*for Current HP/ }).click();
		await expect(check.getByText('Saved while waiting')).toBeVisible();
		site.network.candidate = false;
		await online();
		await stage();
		await check.close();
		await offline();
		const restored = await open();
		const rolled = await preparation(restored);
		await expect(rolled.getByText(a)).toBeVisible();
		await expect(rolled.getByText('All ready offline')).toBeVisible();
		await restored.goto(sheetUrl);
		await restored.getByRole('button', { name: 'Full sheet', exact: true }).click();
		await restored.getByRole('button', { name: /^View notes.*for Current HP/ }).click();
		await expect(restored.getByText('Saved while waiting')).toBeVisible();
		const pdfs = site.requests.filter((file) => file.endsWith('.pdf'));
		console.info('Update and rollback', a, b, a, 'PDF requests', pdfs.length);
		expect(pdfs).toHaveLength(2);
	});
}

test('manifest starts at Home even from a sheet and uses same-scope icons', async ({
	site,
	request
}) => {
	const page = await request.get(site.home + 'charsheets/5e?id=char-5e-2014-wizard');
	expect(await page.text()).toContain('manifest.webmanifest');
	const manifestUrl = site.home + 'manifest.webmanifest';
	const manifest = await (await request.get(manifestUrl)).json();
	expect(new URL(manifest.id, new URL(site.home).origin).href).toBe(site.home);
	for (const url of [manifest.start_url, manifest.scope])
		expect(new URL(url, manifestUrl).href).toBe(site.home);
	expect(manifest.display).toBe('standalone');
	for (const icon of manifest.icons) {
		const url = new URL(icon.src, manifestUrl).href;
		expect(url.startsWith(site.home)).toBe(true);
		expect((await request.get(url)).headers()['content-type']).toBe('image/png');
	}
});

for (const width of [639, 640, 1280]) {
	test(`Home exposes Offline & Install at ${width}px`, async ({ page, site }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto(site.home);
		const dialog = await preparation(page);
		await expect(dialog).toBeVisible();
		await expect(dialog.getByText('App ready offline')).toBeVisible();
	});
}

for (const width of [390, 1100]) {
	test(`the offline menu dismisses and restores focus at ${width}px`, async ({ page, site }) => {
		await page.setViewportSize({ width, height: 760 });
		await page.goto(site.home + 'charsheets/5e?id=char-5e-2014-wizard');
		const trigger = page.getByRole('button', { name: 'More options', exact: true });
		const item = page.getByRole('button', { name: 'Offline & Install', exact: true });
		await trigger.click();
		await expect(item).toBeVisible();
		await page.mouse.click(5, 600);
		await expect(item).toBeHidden();
		await trigger.press('Enter');
		await expect(item).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(trigger).toBeFocused();
		await trigger.press('Enter');
		await item.press('Enter');
		const dialog = page.getByRole('dialog', { name: 'Offline & Install' });
		await expect(dialog.getByRole('status')).toContainText('All ready offline');
		await expect(dialog.getByText(/Ready on your next launch/)).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(trigger).toBeFocused();
		site.network.disconnected = true;
		await page.reload();
		const status = await preparation(page);
		await expect(status.getByText('All ready offline')).toBeVisible();
		await expect(status.getByText(/Ready on your next launch/)).toHaveCount(0);
		await status.getByRole('button', { name: 'Close', exact: true }).click();
		await page.getByRole('button', { name: /^Rules( reference)?$/ }).click();
		await expect(page.getByLabel('Selectable text for page 1', { exact: true })).not.toBeEmpty();
	});
}

test('touch menu and iPhone instructions explain separate downloads and import choices', async ({
	browser,
	site
}) => {
	const page = await browser.newPage({
		hasTouch: true,
		viewport: { width: 390, height: 844 },
		userAgent:
			'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'
	});
	try {
		await page.goto(site.home);
		const trigger = page.getByRole('button', { name: 'More options', exact: true });
		await trigger.tap();
		const item = page.getByRole('button', { name: 'Offline & Install' });
		await expect(item).toBeVisible();
		expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(44);
		await page.touchscreen.tap(5, 600);
		await expect(item).toBeHidden();
		await trigger.tap();
		await item.tap();
		const dialog = page.getByRole('dialog', { name: 'Offline & Install' });
		for (const message of [
			'Share → Add to Home Screen',
			'separate characters and downloads',
			'including edited examples',
			'discards the destination collection'
		])
			await expect(dialog).toContainText(message);
		await expect(dialog.getByRole('button', { name: 'Install app' })).toHaveCount(0);
		const close = dialog.getByRole('button', { name: 'Close', exact: true });
		expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
		await close.tap();
		await expect(dialog).toBeHidden();
	} finally {
		await page.close();
	}
});

test('2014 conditions on sparse Bram survive offline reload and backup restore', async ({
	page,
	context,
	site
}, info) => {
	await page.goto(site.home);
	await expect((await preparation(page)).getByText('App ready offline')).toBeVisible();
	site.network.disconnected = true;
	await context.setOffline(true);
	const sheet = site.home + 'charsheets/5e?id=char-002';
	await page.goto(sheet);
	await expect(page.getByRole('heading', { name: 'Bram (NPC)', exact: true })).toBeVisible();
	const live = page.getByRole('region', { name: 'Live state' });
	const conditions = live.getByRole('region', { name: 'Conditions' });
	const names = conditions.getByRole('listitem');
	await expect(names).toHaveCount(0);
	for (const name of ['Prone', 'Poisoned']) {
		await conditions.getByRole('button', { name: 'Add condition' }).click();
		await conditions.getByRole('textbox', { name: 'Condition name' }).fill(name);
		await conditions.getByRole('button', { name: 'Save condition' }).click();
	}
	await conditions.getByRole('button', { name: 'Remove condition 1, Prone' }).click();
	await live.getByRole('checkbox', { name: 'Inspiration', exact: true }).check();
	await page.reload();
	await expect(names).toHaveText(['Poisoned']);
	await expect(live.getByRole('checkbox', { name: 'Inspiration', exact: true })).toBeChecked();
	await page.goto(site.home);
	await page.getByRole('button', { name: 'Export Characters' }).click();
	const download = page.waitForEvent('download');
	await page.getByRole('dialog').getByRole('button', { name: 'Export', exact: true }).click();
	const file = info.outputPath('conditions.json');
	await (await download).saveAs(file);
	await page.goto(sheet);
	await conditions.getByRole('button', { name: 'Remove condition 1, Poisoned' }).click();
	await page.reload();
	await expect(conditions).toBeVisible();
	await expect(names).toHaveCount(0);
	await page.goto(site.home);
	const choose = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Import Characters' }).click();
	await (await choose).setFiles(file);
	const dialog = page.getByRole('dialog', { name: 'Import Characters' });
	await dialog.getByRole('button', { name: 'Replace All' }).click();
	await expect(dialog.getByText(/Replaced local characters/)).toBeVisible();
	await page.goto(sheet);
	await expect(names).toHaveText(['Poisoned']);
});

test('offline creation, edits, mixed JSON restore and external source limits', async ({
	page,
	context,
	site
}, info) => {
	await page.goto(site.home);
	await expect((await preparation(page)).getByText('All ready offline')).toBeVisible();
	site.network.disconnected = true;
	await context.setOffline(true);
	await page.close();
	const tab = await context.newPage();
	await tab.setViewportSize({ width: 390, height: 844 });
	const hp = tab.getByRole('spinbutton', { name: 'Current HP', exact: true });
	const edit = tab.getByRole('button', { name: /^Edit Current HP\b/ });
	async function change(value: string) {
		await edit.click();
		await hp.fill(value);
		await tab.getByRole('button', { name: 'Confirm Current HP', exact: true }).click();
	}
	const sheets: string[] = [];
	for (const edition of ['2014 5e', '2024 5e', 'Shadowdark']) {
		await tab.goto(site.home);
		await tab.getByRole('button', { name: 'Create Character', exact: true }).click();
		await tab
			.getByRole('button', { name: 'Create New ' + edition + ' Character', exact: true })
			.click();
		if (edition === '2014 5e') {
			await expect(tab.getByRole('button', { name: 'Play', exact: true })).toHaveAttribute(
				'aria-pressed',
				'true'
			);
			await tab.getByRole('button', { name: 'Full sheet', exact: true }).click();
		}
		const value = String(11 + sheets.length);
		await change(value);
		sheets.push(tab.url());
		await tab.reload();
		if (edition === '2014 5e')
			await expect(tab.getByRole('button', { name: 'Play', exact: true })).toHaveAttribute(
				'aria-pressed',
				'true'
			);
		await edit.click();
		await expect(hp).toHaveValue(value);
		await hp.press('Escape');
	}
	await tab.goto(site.home);
	await tab.getByRole('button', { name: 'Export Characters' }).click();
	const download = tab.waitForEvent('download');
	await tab.getByRole('dialog').getByRole('button', { name: 'Export', exact: true }).click();
	const backup = info.outputPath('offline.json');
	await (await download).saveAs(backup);
	for (const url of sheets) {
		await tab.goto(url);
		await change('1');
	}
	await tab.goto(site.home);
	const choose = tab.waitForEvent('filechooser');
	await tab.getByRole('button', { name: 'Import Characters' }).click();
	await (await choose).setFiles(backup);
	const dialog = tab.getByRole('dialog', { name: 'Import Characters' });
	await expect(dialog.getByText(/Destructive/)).toBeVisible();
	await dialog.getByRole('button', { name: 'Replace All' }).click();
	await expect(dialog.getByText(/Replaced local characters/)).toBeVisible();
	await dialog.getByRole('button', { name: 'Done' }).click();
	for (const [index, url] of sheets.entries()) {
		await tab.goto(url);
		await edit.click();
		await expect(hp).toHaveValue(String(11 + index));
		await hp.press('Escape');
	}
	await tab.goto(site.home + 'charsheets/shadowdark?id=char-shadowdark-crawler');
	await tab.getByRole('button', { name: /^Rules( reference)?$/ }).click();
	await expect(tab.getByText('Publisher link unavailable offline.', { exact: true })).toBeVisible();
	await expect(tab.getByRole('link', { name: /^Source notices/ })).toHaveAttribute(
		'href',
		/^https:/
	);
	await expect(tab.getByText('Online only', { exact: true })).toBeVisible();
});

test('prepared Home filters by touch offline and clears filters on return', async ({
	browser,
	site
}, testInfo) => {
	test.skip(
		testInfo.project.name === 'firefox',
		'Firefox desktop does not support isMobile touch context emulation.'
	);
	const context = await browser.newContext({
		viewport: { width: 360, height: 800 },
		hasTouch: true,
		isMobile: true
	});
	try {
		const online = await context.newPage();
		await online.goto(site.home);
		const dialog = await preparation(online);
		await expect(dialog.getByText('App ready offline')).toBeVisible();

		site.network.disconnected = true;
		await context.setOffline(true);
		await online.close();

		const cold = await context.newPage();
		await cold.goto(site.home);

		const search = cold.getByRole('searchbox', { name: 'Search Characters', exact: true });
		const clearSearch = cold.getByRole('button', { name: 'Clear search', exact: true });
		const filterGroup = cold.getByRole('group', { name: 'Quick filters: Systems', exact: true });
		const shadowdark = filterGroup.getByRole('button', { name: 'Shadowdark', exact: true });
		const resetSystems = filterGroup.getByRole('button', { name: 'Reset systems', exact: true });
		const cardList = cold.getByRole('list', { name: 'Characters list', exact: true });

		const expectClearedOfflineHome = async () => {
			await expect(cold).toHaveURL(/\/ez-chars\/$/);
			await expect(search).toHaveValue('');
			await expect(clearSearch).toBeDisabled();
			await expect(resetSystems).toBeDisabled();
			await expect(shadowdark).toHaveAttribute('aria-pressed', 'false');
			await expect(
				cardList.getByRole('button', { name: 'Open Tamsin Fen (Player)', exact: true })
			).toBeVisible();
			await expect(
				cardList.getByRole('button', { name: 'Open Mira (Player)', exact: true })
			).toBeVisible();
			await expect(
				cardList.getByRole('button', { name: 'Open Vale Flint (Player)', exact: true })
			).toBeVisible();
		};

		// Touch filter -> open Vale Flint -> edit HP and confirm persistence offline -> return via explicit Home
		await shadowdark.tap();
		await expect(shadowdark).toHaveAttribute('aria-pressed', 'true');
		await search.fill('fight');
		await expect(
			cardList.getByRole('button', { name: 'Open Vale Flint (Player)', exact: true })
		).toBeVisible();
		await expect(cardList.getByRole('button', { name: /^Open / })).toHaveCount(1);

		await cardList.getByRole('button', { name: 'Open Vale Flint (Player)', exact: true }).tap();
		await expect(cold).toHaveURL(/\/ez-chars\/charsheets\/shadowdark\?id=char-shadowdark-crawler$/);
		await expect(
			cold.getByRole('heading', { level: 1, name: 'Vale Flint (Player)', exact: true })
		).toBeVisible();
		await cold.getByRole('button', { name: 'Edit Current HP', exact: true }).tap();
		await cold.getByRole('spinbutton', { name: 'Current HP', exact: true }).fill('10');
		await cold.getByRole('button', { name: 'Confirm Current HP', exact: true }).tap();
		await cold.reload();
		await cold.getByRole('button', { name: 'Edit Current HP', exact: true }).tap();
		await expect(cold.getByRole('spinbutton', { name: 'Current HP', exact: true })).toHaveValue(
			'10'
		);
		await cold.getByRole('button', { name: 'Cancel editing Current HP', exact: true }).tap();

		await cold.getByRole('button', { name: 'Main menu', exact: true }).tap();
		await cold.getByRole('button', { name: 'Home', exact: true }).tap();
		await expectClearedOfflineHome();

		// Repeat -> return via browser Back while disconnected
		await shadowdark.tap();
		await search.fill('fight');
		await cardList.getByRole('button', { name: 'Open Vale Flint (Player)', exact: true }).tap();
		await expect(cold).toHaveURL(/\/ez-chars\/charsheets\/shadowdark\?id=char-shadowdark-crawler$/);
		await expect(
			cold.getByRole('heading', { level: 1, name: 'Vale Flint (Player)', exact: true })
		).toBeVisible();

		await cold.goBack();
		await expectClearedOfflineHome();
	} finally {
		await context.close();
	}
});
