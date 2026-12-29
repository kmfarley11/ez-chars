import { test, expect } from '@playwright/test';

test('the playtest warning stays visible while details start collapsed', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/ez-chars/');
	const banner = page.getByRole('alert', { name: 'Pre-Release Playtest' });
	const warning = banner.getByText('Local data may be lost.');
	const details = banner.getByText(/Known preview issue: Firefox on macOS/);
	await expect(warning).toBeVisible();
	await expect(details).toBeHidden();
	await warning.click();
	await expect(details).toBeVisible();
	await expect(banner.getByText('Older versions may reject new saves')).toBeVisible();
	await banner.locator('summary').press('Enter');
	await expect(details).toBeHidden();
	await expect(warning).toBeVisible();
});

test('serves adopted SRDs locally without exposing local-only sources', async ({ page }) => {
	await page.goto('/ez-chars/');

	const srdLink = page.getByRole('link', { name: 'View SRD 5.1' });
	await expect(srdLink).toHaveAttribute('href', '/ez-chars/docs/ext/5e2014/SRD_CC_v5.1.pdf');

	for (const path of [
		'/ez-chars/docs/ext/5e2014/SRD_CC_v5.1.pdf',
		'/ez-chars/docs/ext/5e2024/SRD_CC_v5.2.1.pdf'
	]) {
		const response = await page.request.get(path);
		expect(response.ok()).toBe(true);
		expect(response.headers()['content-type']).toBe('application/pdf');
		expect((await response.body()).subarray(0, 4).toString()).toBe('%PDF');
	}

	const localOnlyResponse = await page.request.get(
		'/ez-chars/docs/ext/local-only/Shadowdark_Player_Quickstart_-_Digital.pdf'
	);
	expect(localOnlyResponse.headers()['content-type']).not.toBe('application/pdf');
	expect((await localOnlyResponse.body()).subarray(0, 4).toString()).not.toBe('%PDF');
});

test('links third-party notices to the deployed Git revision', async ({ page }, testInfo) => {
	test.skip(
		testInfo.project.name === 'Mobile Chrome',
		'This check covers the desktop About dialog; reference-panel notices have separate coverage.'
	);
	await page.goto('/ez-chars/');

	await page.getByRole('button', { name: 'About ez-chars' }).click();
	await expect(page.getByRole('link', { name: 'THIRD_PARTY_NOTICES.md' })).toHaveAttribute(
		'href',
		/^https:\/\/github\.com\/kmfarley11\/ez-chars\/blob\/[0-9a-f]{7,40}\/THIRD_PARTY_NOTICES\.md$/
	);
});

for (const [system, route, section] of [
	['2014', '5e?id=char-bryltin', 'system-reference-document-51'],
	['2024', '5e2024?id=char-5e-2024-representative', 'system-reference-document-521'],
	['Shadowdark', 'shadowdark?id=char-shadowdark-crawler', 'shadowdark-rpg-player-quickstart-guide']
] as const) {
	test(`${system} reference panel opens source notices without closing the reader`, async ({
		page,
		context
	}, testInfo) => {
		await context.route(
			'https://github.com/kmfarley11/ez-chars/blob/**/THIRD_PARTY_NOTICES.md*',
			(route) => route.fulfill({ contentType: 'text/html', body: '<h1>Source notices</h1>' })
		);
		await page.goto('/ez-chars/charsheets/' + route);
		await page.getByRole('button', { name: /^Rules( reference)?$/ }).click();
		const reference = page.getByRole('complementary', { name: 'Rules reference' });
		const notices = reference.getByRole('link', {
			name: 'Source notices (opens in a new tab)',
			exact: true
		});
		await expect(notices).toBeInViewport();
		await expect(notices).toHaveAttribute(
			'href',
			new RegExp(
				'^https://github\\.com/kmfarley11/ez-chars/blob/[0-9a-f]{7,40}/THIRD_PARTY_NOTICES\\.md#' +
					section +
					'$'
			)
		);
		await expect(notices).toHaveAttribute('rel', /noopener/);
		if (testInfo.project.name === 'Mobile Chrome') {
			const bounds = (await notices.boundingBox())!;
			expect(bounds.width).toBeGreaterThanOrEqual(44);
			expect(bounds.height).toBeGreaterThanOrEqual(44);
		}
		const href = await notices.getAttribute('href');
		const originalUrl = page.url();
		const popupPromise = page.waitForEvent('popup');
		await notices.click();
		const popup = await popupPromise;
		await expect(popup).toHaveURL(href!);
		await popup.close();
		await expect(page).toHaveURL(originalUrl);
		await expect(reference).toBeVisible();
		await reference.getByRole('button', { name: 'Close rules reference', exact: true }).click();
		await expect(page.getByRole('button', { name: /^Rules( reference)?$/ })).toBeFocused();
	});
}

test('serves PDF.js support assets without returning an HTML fallback', async ({ request }) => {
	for (const path of [
		'cmaps/Adobe-Japan1-0.bcmap',
		'iccs/CGATS001Compat-v2-micro.icc',
		'image_decoders/pdf.image_decoders.min.mjs',
		'standard_fonts/LiberationSans-Regular.ttf',
		'wasm/openjpeg.wasm'
	]) {
		const response = await request.get(`/ez-chars/pdfjs/${path}`);
		expect(response.ok(), path).toBe(true);
		expect(response.headers()['content-type'], path).not.toContain('text/html');
		const body = await response.body();
		expect(body.byteLength, path).toBeGreaterThan(0);
		if (path.endsWith('.wasm')) {
			expect(response.headers()['content-type']).toContain('application/wasm');
			expect([...body.subarray(0, 4)]).toEqual([0, 97, 115, 109]);
		}
	}
});

test('native popover escape dismissal and focus restoration', async ({ page }) => {
	await page.goto('/ez-chars/');

	const createButton = page.getByRole('button', { name: 'Create Character' });
	await expect(createButton).toHaveAttribute('aria-expanded', 'false');

	await createButton.click();
	await expect(createButton).toHaveAttribute('aria-expanded', 'true');

	// Wait for the popover to actually render its contents visually.
	const firstMenuItem = page.getByRole('button', { name: 'Create New 2014 5e Character' });
	await expect(firstMenuItem).toBeVisible();

	// Programmatically focus the item to avoid Safari's platform-dependent Tab preference,
	// ensuring the cross-browser test remains focused on native Escape dismissal and trigger-focus restoration.
	await firstMenuItem.focus();
	await expect(firstMenuItem).toBeFocused();

	// Press Escape to natively dismiss the popover.
	await page.keyboard.press('Escape');

	// Verify the popover closed and focus returned to the trigger button.
	await expect(createButton).toHaveAttribute('aria-expanded', 'false');
	await expect(createButton).toBeFocused();
});
