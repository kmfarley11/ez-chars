import type { Page } from '@playwright/test';

export const storageKey = 'ez-chars.characters.v1';
export const savedBytes = (page: Page) =>
	page.evaluate((key) => localStorage.getItem(key), storageKey);

// Arm after hydration. Leave other origin data and session storage alone.
export async function refuseCharacterWrites(page: Page, duration: 'once' | 'until-reload') {
	await page.evaluate(
		({ key, duration }) => {
			const write = Storage.prototype.setItem;
			Storage.prototype.setItem = function (name, value) {
				if (this === localStorage && name === key) {
					if (duration === 'once') Storage.prototype.setItem = write;
					throw new DOMException('Test storage quota', 'QuotaExceededError');
				}
				write.call(this, name, value);
			};
		},
		{ key: storageKey, duration }
	);
}
