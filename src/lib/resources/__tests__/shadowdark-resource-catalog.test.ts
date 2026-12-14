import { describe, expect, it } from 'vitest';
import {
	corebookLocator,
	quickstartLocator,
	shadowdarkCatalog
} from '../shadowdark-resource-catalog';
import {
	createResourceCatalog,
	formatResourcePage,
	resolveResourceLocator,
	resolveTopicSources
} from '../resourceCatalog';
describe('reviewed Shadowdark citations', () => {
	it('lists the six curated printed pages in book order for the link-only guide', () => {
		expect(shadowdarkCatalog.resources).toHaveLength(2);
		expect(
			shadowdarkCatalog.locators
				.filter((l) => l.resourceId === 'shadowdark.player-quickstart')
				.map((l) => [l.label, l.page])
		).toEqual([
			['Quick reference', 2],
			['Table of contents', 6],
			['Characters', 11],
			['Gear', 32],
			['Gameplay', 39],
			['Casting spells', 52]
		]);
		for (const locator of shadowdarkCatalog.locators) {
			const resolved = resolveResourceLocator(shadowdarkCatalog, locator.id);
			expect(resolved).toMatchObject({
				kind: 'external',
				resource: { systemId: 'shadowdark', delivery: 'link-only' }
			});
			expect(resolved?.resource.localAssetPath).toBeUndefined();
		}
	});
	it('keeps independent book destinations and preserves the free default for each shared topic', () => {
		const bookLocators = shadowdarkCatalog.locators.filter(
			(l) => l.resourceId === 'shadowdark.core.v4-8'
		);
		expect(bookLocators.map((l) => [l.label, l.page, l.printedPage])).toEqual([
			['Quick reference', 2, undefined],
			['Table of contents', 6, 2],
			['Characters', 15, 11],
			['Gear', 38, 34],
			['Casting spells', 48, 44],
			['Gameplay', 79, 75]
		]);
		for (const locator of bookLocators) {
			const sources = resolveTopicSources(shadowdarkCatalog, locator.topicId)!;
			expect(sources.preferred.resource.access).toBe('free-external');
			expect(sources.alternates.map((source) => source.locator.id)).toEqual([locator.id]);
			expect(resolveResourceLocator(shadowdarkCatalog, locator.id)).toMatchObject({
				kind: 'external',
				isPreferred: false,
				resource: {
					access: 'ownership-required',
					authoritativeHref: 'https://www.thearcanelibrary.com/products/shadowdark-rpg-pdf'
				}
			});
		}
	});
	it('distinguishes printed and PDF numbers without changing the jump position', () => {
		const gear = resolveResourceLocator(shadowdarkCatalog, corebookLocator('Gear'))!;
		expect(gear.locator.page).toBe(38);
		expect(formatResourcePage(gear.locator)).toBe('page 34 (PDF 38)');
		expect(formatResourcePage({ page: 32 })).toBe('page 32');
		expect(formatResourcePage({ page: 2, printedPage: 2 })).toBe('page 2');
		expect(formatResourcePage({})).toBeUndefined();
		const catalog = structuredClone(shadowdarkCatalog);
		delete catalog.locators.find((l) => l.id === gear.locator.id)!.page;
		expect(() => createResourceCatalog(catalog)).toThrow(
			/A printed page requires a one-based PDF position/
		);
		const aligned = structuredClone(shadowdarkCatalog);
		aligned.resources.find((resource) => resource.id === gear.resource.id)!.pageBasis =
			'pdf-and-printed-one-based';
		expect(() => createResourceCatalog(aligned)).toThrow(
			/Printed numbering must match the declared aligned page basis/
		);
	});
	it('retains the source while withholding an unavailable destination or stale exact location', () => {
		const id = quickstartLocator('Gear');
		const catalog = structuredClone(shadowdarkCatalog);
		catalog.locators.find((l) => l.id === id)!.health = 'stale';
		expect(resolveResourceLocator(catalog, id)).toMatchObject({
			kind: 'stale',
			safeOpenKind: 'external'
		});
		expect(
			resolveResourceLocator(catalog, id, { runtimeAvailability: 'unavailable' })
		).toMatchObject({ kind: 'unavailable' });
		expect(resolveResourceLocator(catalog, 'dnd5e-2014.general')).toBeUndefined();
	});
});
