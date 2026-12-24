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

const playerVale: ShadowdarkSheet = {
	identity: {
		name: 'Vale Flint (Player)',
		ancestry: 'Human',
		background: 'Tunnel Surveyor',
		className: 'Fighter',
		level: 2,
		alignment: 'Neutral',
		xp: 3
	},
	currentHp: 13,
	maxHp: 13,
	ac: 14,
	abilities: {
		Strength: { score: 15 },
		Dexterity: { score: 12 },
		Constitution: { score: 14 },
		Intelligence: { score: 10 },
		Wisdom: { score: 11 },
		Charisma: { score: 9 }
	},
	coins: { gp: 12, sp: 6 },
	gear: {
		capacity: 17,
		entries: [
			{ id: 'vale-longsword', name: 'Longsword', slots: 1 },
			{ id: 'vale-pick', name: 'Climbing pick', slots: 1 },
			{ id: 'vale-shield', name: 'Shield (+2 AC)', slots: 1 },
			{ id: 'vale-leather', name: 'Leather armor', slots: 1 },
			{ id: 'vale-rope', name: 'Knotted line (60 ft)', slots: 1 },
			{ id: 'vale-poles', name: 'Bundle of survey poles', slots: 2 },
			{ id: 'vale-torches', name: 'Torches (3)', slots: 1 },
			{ id: 'vale-rations', name: 'Rations (3)', slots: 1 },
			{ id: 'vale-ribbon', name: 'Trail ribbon', slots: 0 }
		]
	},
	capabilities: [
		{
			id: 'vale-longsword-strike',
			name: 'Longsword strike',
			description:
				'Close · +4 to hit · 1d8+2 damage (one-handed; includes STR +2 and Weapon Mastery +2).'
		},
		{
			id: 'vale-pick-strike',
			name: 'Climbing pick strike',
			description: 'Close · +2 to hit · 1d6 damage; doubles as a pry bar on wedged doors.'
		},
		{
			id: 'vale-brace',
			name: 'Hold the doorway',
			description:
				'Plant shield in a narrow passage to block enemies (use Grit for advantage on STR checks).'
		}
	],
	talents: [
		{
			id: 'vale-mastery',
			name: 'Weapon Mastery (Longsword)',
			description: '+2 to attack and damage rolls with longswords (1 + half Fighter level).'
		},
		{
			id: 'vale-hauler',
			name: 'Hauler (Fighter)',
			description: 'Add your positive CON modifier (+2) to gear slots (17 slots total).'
		},
		{
			id: 'vale-grit',
			name: 'Grit: Strength (Fighter)',
			description: 'Advantage on STR checks to overcome an opposing force.'
		},
		{
			id: 'vale-ambitious',
			name: 'Ambitious (Human)',
			description: 'Extra 1st-level talent roll (already reflected in Vale’s STR 15).'
		}
	],
	spells: [],
	notes: [
		{
			id: 'vale-ledge',
			text: 'The ledge above the cistern is dry, and fresh boot scrapes lead toward the iron sluice.'
		}
	]
};

const playerThief: ShadowdarkSheet = {
	identity: {
		name: 'Kestrel Moss (Player)',
		ancestry: 'Halfling',
		background: 'Dock Runner',
		className: 'Thief',
		level: 2,
		alignment: 'Chaotic',
		xp: 2
	},
	currentHp: 9,
	maxHp: 9,
	ac: 13,
	abilities: {
		Strength: { score: 9 },
		Dexterity: { score: 15 },
		Constitution: { score: 12 },
		Intelligence: { score: 11 },
		Wisdom: { score: 12 },
		Charisma: { score: 13 }
	},
	coins: { gp: 15, sp: 4 },
	gear: {
		capacity: 10,
		entries: [
			{ id: 'kestrel-dagger', name: 'Dagger', slots: 1 },
			{ id: 'kestrel-shortbow', name: 'Shortbow', slots: 1 },
			{ id: 'kestrel-arrows', name: 'Quiver of arrows (20)', slots: 1 },
			{ id: 'kestrel-leather', name: 'Leather armor', slots: 1 },
			{ id: 'kestrel-tools', name: "Thieves' tools", slots: 0 },
			{ id: 'kestrel-hook', name: 'Grappling hook & rope', slots: 2 },
			{ id: 'kestrel-torches', name: 'Torches (2)', slots: 1 },
			{ id: 'kestrel-rations', name: 'Rations (2)', slots: 1 }
		]
	},
	capabilities: [
		{
			id: 'kestrel-dagger-strike',
			name: 'Dagger / backstab',
			description:
				'Close or Near (thrown) · +2 to hit (DEX finesse) · 1d4 damage (+2 extra weapon dice vs unaware target).'
		},
		{
			id: 'kestrel-bow-shot',
			name: 'Shortbow shot',
			description: 'Far · +2 to hit · 1d4 damage (+2 extra weapon dice vs unaware target).'
		},
		{
			id: 'kestrel-locks',
			name: 'Scout & pick locks',
			description:
				'Advantage on sneaking, hiding, climbing, disguises, and disabling traps or locks (Thievery).'
		},
		{
			id: 'kestrel-stealthy-action',
			name: 'Stealthy (1/day)',
			description: 'Turn invisible for 3 rounds once per day (Halfling ancestry).'
		}
	],
	talents: [
		{
			id: 'kestrel-stealth',
			name: 'Stealthy (Halfling)',
			description: 'Once per day, turn invisible for 3 rounds.'
		},
		{
			id: 'kestrel-thievery',
			name: 'Thievery (Thief)',
			description:
				'Advantage on climbing, sneaking, hiding, disguises, and finding or disabling traps and locks.'
		},
		{
			id: 'kestrel-backstab',
			name: 'Backstab (Thief)',
			description:
				'Deal +2 extra weapon damage dice (1 + half Thief level) when hitting an unaware creature.'
		}
	],
	spells: [],
	notes: [
		{
			id: 'kestrel-grate',
			text: 'A rusted padlock hangs half-open on the eastern grate — someone slipped through ahead of us.'
		}
	]
};

const playerPriest: ShadowdarkSheet = {
	identity: {
		name: 'Brother Orin (Player)',
		ancestry: 'Dwarf',
		background: 'Crypt Keeper',
		className: 'Priest',
		level: 2,
		alignment: 'Lawful',
		xp: 3
	},
	currentHp: 12,
	maxHp: 12,
	ac: 15,
	abilities: {
		Strength: { score: 13 },
		Dexterity: { score: 10 },
		Constitution: { score: 14 },
		Intelligence: { score: 10 },
		Wisdom: { score: 15 },
		Charisma: { score: 11 }
	},
	coins: { gp: 9, sp: 12 },
	gear: {
		capacity: 13,
		entries: [
			{ id: 'orin-mace', name: 'Mace', slots: 1 },
			{ id: 'orin-chainmail', name: 'Chainmail', slots: 2 },
			{ id: 'orin-shield', name: 'Shield (+2 AC)', slots: 1 },
			{ id: 'orin-symbol', name: 'Iron holy symbol', slots: 0 },
			{ id: 'orin-lantern', name: 'Lantern & oil flask', slots: 2 },
			{ id: 'orin-rations', name: 'Rations (3)', slots: 1 }
		]
	},
	capabilities: [
		{
			id: 'orin-mace-strike',
			name: 'Mace strike',
			description: 'Close · +1 to hit · 1d6 damage.'
		},
		{
			id: 'orin-cast-cure',
			name: 'Pray: Cure Wounds',
			description:
				'Close · Spellcasting check (WIS +2, DC 11) · Restore 2d6 HP to a touched creature (level 2 scaling).'
		},
		{
			id: 'orin-cast-turn',
			name: 'Pray: Turn Undead',
			description:
				'Near · Spellcasting check (WIS +2, DC 11) · Undead make CHA check vs your roll or flee 5 rounds (destroyed if they fail by 10+ and are your level or lower).'
		},
		{
			id: 'orin-cast-light',
			name: 'Pray: Light',
			description:
				'Close · Spellcasting check (WIS +2, DC 11) · One touched object sheds bright light (near radius) for 1 hr.'
		}
	],
	talents: [
		{
			id: 'orin-stout',
			name: 'Stout (Dwarf)',
			description:
				'Start with +2 HP (included in 12 max HP) and roll hit point gains per level with advantage.'
		},
		{
			id: 'orin-turn-undead',
			name: 'Turn Undead (Priest)',
			description:
				'Always known in addition to priest spells; requires presenting your holy symbol.'
		}
	],
	spells: [
		{
			id: 'orin-spell-cure',
			name: 'Cure Wounds',
			tier: 1,
			description: 'Touch · DC 11 (WIS +2) · Restore 2d6 HP (level 2 scaling).'
		},
		{
			id: 'orin-spell-light',
			name: 'Light',
			tier: 1,
			description:
				'Touch · DC 11 (WIS +2) · Touched object sheds bright light (near radius) for 1 hr.'
		},
		{
			id: 'orin-spell-turn',
			name: 'Turn Undead',
			tier: 1,
			description:
				'Near · DC 11 (WIS +2) · Undead make CHA check vs your roll or flee 5 rounds (destroyed if they fail by 10+ and are your level or lower).'
		}
	],
	notes: [
		{
			id: 'orin-crypt',
			text: 'The lantern wick flickers blue near the collapsed crypt door — old consecrated wards still linger inside.'
		}
	]
};

const playerWizard: ShadowdarkSheet = {
	identity: {
		name: 'Vesper Ash (Player)',
		ancestry: 'Elf',
		background: 'Archive Scribe',
		className: 'Wizard',
		level: 2,
		alignment: 'Neutral',
		xp: 2
	},
	currentHp: 7,
	maxHp: 7,
	ac: 11,
	abilities: {
		Strength: { score: 8 },
		Dexterity: { score: 13 },
		Constitution: { score: 10 },
		Intelligence: { score: 16 },
		Wisdom: { score: 12 },
		Charisma: { score: 11 }
	},
	coins: { gp: 14, sp: 5 },
	gear: {
		capacity: 10,
		entries: [
			{ id: 'vesper-staff', name: 'Quarterstaff', slots: 1 },
			{ id: 'vesper-dagger', name: 'Dagger', slots: 1 },
			{ id: 'vesper-notes', name: 'Spell ledger & ink', slots: 1 },
			{ id: 'vesper-torches', name: 'Torches (2)', slots: 1 },
			{ id: 'vesper-chalk', name: 'Chalk & twine', slots: 1 },
			{ id: 'vesper-rations', name: 'Rations (2)', slots: 1 }
		]
	},
	capabilities: [
		{
			id: 'vesper-cast-missile',
			name: 'Cast Magic Missile',
			description:
				'Far · Spellcasting check (INT +4 with advantage, DC 11) · Deal 1d4 force damage with no miss chance.'
		},
		{
			id: 'vesper-cast-sleep',
			name: 'Cast Sleep',
			description:
				'Near (near-sized cube) · Spellcasting check (INT +4, DC 11) · Living creatures of LV 2 or less fall asleep; injury or vigorous shaking wakes them.'
		},
		{
			id: 'vesper-cast-light',
			name: 'Cast Light',
			description:
				'Close · Spellcasting check (INT +4, DC 11) · One touched object sheds bright light (near radius) for 1 hr.'
		},
		{
			id: 'vesper-cast-detect',
			name: 'Cast Detect Magic',
			description:
				'Near · Spellcasting check (INT +4, DC 11) · Sense enchanted objects or wards while focusing.'
		},
		{
			id: 'vesper-staff-jab',
			name: 'Quarterstaff jab',
			description: 'Close · -1 to hit · 1d4 damage (backup reach only).'
		},
		{
			id: 'vesper-dagger-throw',
			name: 'Dagger throw',
			description: 'Close or Near · +1 to hit (DEX) · 1d4 damage.'
		}
	],
	talents: [
		{
			id: 'vesper-farsight',
			name: 'Farsight (Elf)',
			description: '+1 bonus to spellcasting checks (included in Vesper’s +4 spellcasting bonus).'
		},
		{
			id: 'vesper-learning',
			name: 'Learning Spells (Wizard)',
			description:
				'Study a spell scroll for a day and pass a DC 15 INT check to learn it permanently (scroll is consumed either way).'
		}
	],
	spells: [
		{
			id: 'vesper-spell-missile',
			name: 'Magic Missile',
			tier: 1,
			description:
				'Far · DC 11 (INT +4 with advantage) · Bolt deals 1d4 force damage automatically.'
		},
		{
			id: 'vesper-spell-sleep',
			name: 'Sleep',
			tier: 1,
			description:
				'Near (near-sized cube) · DC 11 (INT +4) · Living creatures of LV 2 or less fall asleep; injury or vigorous shaking wakes them.'
		},
		{
			id: 'vesper-spell-light',
			name: 'Light',
			tier: 1,
			description:
				'Close · DC 11 (INT +4) · Touched object sheds bright light (near radius) for 1 hr.'
		},
		{
			id: 'vesper-spell-detect',
			name: 'Detect Magic',
			tier: 1,
			description: 'Near · DC 11 (INT +4) · Reveal magical auras within near range.'
		}
	],
	notes: [
		{
			id: 'vesper-archway',
			text: 'Chalk sigils on the archway warn: "Do not extinguish the brazier before the third chime."'
		}
	]
};

const playerHireling: ShadowdarkSheet = {
	identity: { name: 'Nell Reed (NPC)' },
	talents: [],
	spells: [],
	currentHp: 3,
	gear: { entries: [] },
	capabilities: [
		{
			id: 'nell-signal',
			name: 'Signal whistle',
			description: 'Two short blasts recall the scouts; one long blast warns of danger.'
		}
	],
	notes: [{ id: 'nell-bridge', text: 'Wait by the lower bridge and watch the rope line.' }]
};

const shadowdarkPlayerTimestamp = '2026-12-22T00:00:00.000Z';

export const playerRosterShadowdark = [
	['char-shadowdark-crawler', playerVale],
	['char-shadowdark-thief', playerThief],
	['char-shadowdark-priest', playerPriest],
	['char-shadowdark-wizard', playerWizard],
	['char-shadowdark-hireling', playerHireling]
].map(([id, data]) =>
	createShadowdarkCharacter(data as ShadowdarkSheet, {
		createId: () => id as string,
		nowIso: () => shadowdarkPlayerTimestamp
	})
);
