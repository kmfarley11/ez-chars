import { createResourceCatalog } from './resourceCatalog';
import { SHADOWDARK_ID } from '../../schema/system-shadowdark';
const sourceId = 'shadowdark.player-quickstart';
const coreSourceId = 'shadowdark.core.v4-8';
const topics = [
	{
		heading: 'Quick reference',
		page: 2,
		corePage: 2,
		corePrintedPage: undefined,
		description: 'Check the quick reference during play.'
	},
	{
		heading: 'Table of contents',
		page: 6,
		corePage: 6,
		corePrintedPage: 2,
		description: 'Locate another topic in your copy.'
	},
	{
		heading: 'Characters',
		page: 11,
		corePage: 15,
		corePrintedPage: 11,
		description: 'Start creating or reviewing a character.'
	},
	{
		heading: 'Gear',
		page: 32,
		corePage: 38,
		corePrintedPage: 34,
		description: 'Find the general equipment listing.'
	},
	{
		heading: 'Gameplay',
		page: 39,
		corePage: 79,
		corePrintedPage: 75,
		description: 'Begin reviewing the rules used during play.'
	},
	{
		heading: 'Casting spells',
		page: 52,
		corePage: 48,
		corePrintedPage: 44,
		description: 'Look up casting while reviewing spells.'
	}
] as const;
type Heading = (typeof topics)[number]['heading'];
const topicKey = (heading: Heading) => heading.toLowerCase().replaceAll(' ', '-');
export function quickstartLocator(heading: Heading) {
	return sourceId + '.' + topicKey(heading);
}
export function corebookLocator(heading: Heading) {
	return coreSourceId + '.' + topicKey(heading);
}
export const shadowdarkCatalog = createResourceCatalog({
	version: 1,
	resources: [
		{
			id: sourceId,
			systemId: SHADOWDARK_ID,
			title: 'Shadowdark RPG Player Quickstart Guide',
			publisher: 'The Arcane Library',
			rulesVersion: 'Player Quickstart Guide',
			delivery: 'link-only',
			access: 'free-external',
			authoritativeHref:
				'https://www.thearcanelibrary.com/products/shadowdark-rpg-quickstart-set-pdf',
			accessGuidance: 'Source not included. Unofficial; not affiliated with The Arcane Library.',
			attributionReference: 'THIRD_PARTY_NOTICES.md#shadowdark-rpg-player-quickstart-guide',
			pageBasis: 'pdf-and-printed-one-based'
		},
		{
			id: coreSourceId,
			systemId: SHADOWDARK_ID,
			title: 'Shadowdark RPG Core Rulebook',
			publisher: 'The Arcane Library',
			rulesVersion: 'Reviewed V4-8 copy',
			delivery: 'link-only',
			access: 'ownership-required',
			authoritativeHref: 'https://www.thearcanelibrary.com/products/shadowdark-rpg-pdf',
			accessGuidance:
				'Requires your copy. Source not included. Unofficial; not affiliated with The Arcane Library.',
			attributionReference: 'THIRD_PARTY_NOTICES.md#shadowdark-rpg-core-rulebook'
		}
	],
	topics: topics.map(({ heading, description }) => ({
		id: 'shadowdark.' + topicKey(heading),
		systemId: SHADOWDARK_ID,
		label: heading,
		description,
		preferredLocatorId: quickstartLocator(heading)
	})),
	locators: [
		...topics.map(({ heading, page, description }) => ({
			id: quickstartLocator(heading),
			resourceId: sourceId,
			topicId: 'shadowdark.' + topicKey(heading),
			label: heading,
			page,
			description,
			kind: 'external-url'
		})),
		...topics
			.map(({ heading, corePage, corePrintedPage, description }) => ({
				id: corebookLocator(heading),
				resourceId: coreSourceId,
				topicId: 'shadowdark.' + topicKey(heading),
				label: heading,
				page: corePage,
				printedPage: corePrintedPage,
				description,
				kind: 'external-url'
			}))
			.sort((left, right) => left.page - right.page)
	]
});
