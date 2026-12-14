import { createShadowdarkCharacter, type ShadowdarkSheet } from '../schema/system-shadowdark';

export const crawler: ShadowdarkSheet = {
	identity: { name: 'Vale Flint', ancestry: 'Human', className: 'Fighter', level: 2, xp: 3 },
	maxHp: 9,
	ac: 13,
	abilities: { Strength: { score: 14, modifier: 2 } },
	coins: { gp: 5 },
	talents: [{ id: 'vale-balance', name: 'Ledge walker', description: 'Balance on narrow ledges.' }],
	spells: [],
	currentHp: 7,
	gear: {
		capacity: 4,
		entries: [
			{ id: 'vale-rope', name: 'Knotted line', slots: 1 },
			{ id: 'vale-poles', name: 'Bundle of survey poles', slots: 2 },
			{ id: 'vale-ribbon', name: 'Trail ribbon', slots: 0 }
		]
	},
	capabilities: [
		{ id: 'vale-strike', name: 'Pick strike', description: 'Strike with the climbing pick.' }
	],
	notes: [{ id: 'vale-ledge', text: 'The ledge above the cistern is dry.' }]
};

export const hireling: ShadowdarkSheet = {
	identity: { name: 'Nell Reed' },
	talents: [],
	spells: [],
	currentHp: 3,
	gear: { entries: [] },
	capabilities: [
		{
			id: 'nell-signal',
			name: 'Signal whistle',
			description: 'Two short blasts recall the scouts.'
		}
	],
	notes: [{ id: 'nell-bridge', text: 'Wait by the lower bridge.' }]
};

const samples = (prefix: string, label: string) =>
	Array.from({ length: 18 }, (_, i) => ({
		id: prefix + '-' + i,
		name: label + ' ' + (i + 1),
		description: 'Survey log entry ' + (i + 1)
	}));
export const saturated: ShadowdarkSheet = {
	...crawler,
	identity: { name: 'Ira Cairn', className: 'Wizard', level: 6 },
	gear: {
		capacity: 18,
		entries: samples('supply', 'Survey supply').map(({ id, name }) => ({ id, name, slots: 1 }))
	},
	capabilities: samples('signal', 'Route signal'),
	talents: samples('knack', 'Survey knack'),
	spells: samples('glyph', 'Survey glyph').map((entry, i) => ({ ...entry, tier: 1 + (i % 3) })),
	notes: []
};
export const shadowdarkExamples = [crawler, hireling, saturated].map((data, index) =>
	createShadowdarkCharacter(data, {
		createId: () => 'char-shadowdark-' + ['crawler', 'hireling', 'saturated'][index],
		nowIso: () => '2026-12-13T00:00:00.000Z'
	})
);
