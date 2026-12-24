import {
	type CharacterWithSystemData,
	type CharacterDocument5e2014,
	create5e2014Character
} from '../schema';
import { saturatedCharacter5e2014 } from './saturatedCharacter.5e2014';
import { shadowdarkExamples } from './characters-shadowdark';
import {
	representativeCharacter5e2024,
	sparseCharacter5e2024,
	saturatedCharacter5e2024
} from './characters-5e2024';

// These two existing examples previously inherited these recorded values from the factory.
const originalAbilities = () => ({
	str: { score: 10, mod: 0 },
	dex: { score: 10, mod: 0 },
	con: { score: 10, mod: 0 },
	int: { score: 10, mod: 0 },
	wis: { score: 10, mod: 0 },
	cha: { score: 10, mod: 0 }
});

export const historicalBryltin: CharacterDocument5e2014 = create5e2014Character({
	name: 'Bryltin Brewhammer',
	meta: {
		id: 'char-bryltin'
	},

	systemData: {
		identity: {
			alignment: 'LG',
			ancestryLineage: 'hill dwarf'
		},
		level: 8,
		abilities: originalAbilities(),
		proficiencyBonus: 2,
		race: { name: 'hill dwarf' },
		classes: [
			{
				name: 'warrior',
				level: 8
			}
		]
	}
});

export const historicalZindra: CharacterDocument5e2014 = create5e2014Character({
	name: 'Zindra Winterbow',
	meta: {
		id: 'char-zindra'
	},

	systemData: {
		identity: {
			alignment: 'NG',
			ancestryLineage: 'wood elf'
		},
		level: 8,
		abilities: originalAbilities(),
		proficiencyBonus: 2,
		race: { name: 'wood elf' },
		classes: [
			{
				name: 'expert',
				level: 8
			}
		]
	}
});

export const historicalTheren: CharacterDocument5e2014 = create5e2014Character({
	meta: {
		id: 'char-001',
		createdAt: '2026-02-27T16:00:00Z',
		updatedAt: '2026-02-27T16:00:00Z'
	},

	systemData: {
		identity: {
			name: 'Theren Vael',
			playerName: 'Kevin',
			ancestryLineage: 'Elf',
			alignment: 'Chaotic Good',
			description: 'Studious elven duelist blending steel and spell.'
		},
		features: [],
		inventory: [
			{
				category: 'weapons',
				id: 'item-1',
				name: 'Longsword',
				notes: '+5 to hit; 1d8+2 slashing.',
				equipped: true
			},
			{ category: 'other', id: 'item-2', name: 'Spellbook' }
		],
		notes: [
			{
				id: 'note-1',
				title: 'Tactics',
				body: 'Open with Shield if pressured. Stay midline.',
				kind: 'quick'
			}
		],
		level: 2,
		proficiencyBonus: 2,

		abilities: {
			str: { score: 14, mod: 2 },
			dex: { score: 16, mod: 3 },
			con: { score: 13, mod: 1 },
			int: { score: 15, mod: 2 },
			wis: { score: 10, mod: 0 },
			cha: { score: 8, mod: -1 }
		},

		saves: {
			str: { proficient: true, bonus: 4 },
			con: { proficient: true, bonus: 3 },
			int: { proficient: true, bonus: 4 },
			wis: { proficient: true, bonus: 2 }
		},

		skills: {
			Athletics: { proficient: true, bonus: 4 },
			Arcana: { proficient: true, bonus: 4 },
			Perception: { proficient: true, bonus: 2 }
		},

		combat: {
			armorClass: 17,
			initiative: 3,
			speed: 30,
			hitPoints: {
				max: 17,
				current: 17
			},
			hitDice: {
				total: '1d10 + 1d6',
				remaining: '1d10 + 1d6'
			},
			senses: {
				passivePerception: 12,
				darkvision: 60
			}
		},

		race: {
			name: 'Elf',
			subrace: 'High Elf',
			size: 'Medium',
			speed: 30,
			traits: [
				{ featureId: 'trait-darkvision', name: 'Darkvision' },
				{ featureId: 'trait-fey-ancestry', name: 'Fey Ancestry' },
				{ featureId: 'trait-trance', name: 'Trance' }
			]
		},

		background: {
			name: 'Sage',
			proficiencies: {
				skills: ['Arcana', 'History']
			}
		},

		classes: [
			{
				name: 'Fighter',
				level: 1,
				hitDie: 'd10',
				features: [
					{ featureId: 'fighter-defense', name: 'Fighting Style (Defense)' },
					{ featureId: 'fighter-second-wind', name: 'Second Wind' }
				]
			},
			{
				name: 'Wizard',
				level: 1,
				hitDie: 'd6',
				subclass: 'Evocation',
				features: [
					{ featureId: 'wizard-spellcasting', name: 'Spellcasting' },
					{ featureId: 'wizard-arcane-recovery', name: 'Arcane Recovery' }
				],
				spellcasting: {
					ability: 'int'
				}
			}
		],

		proficiencies: {
			languages: [
				{ id: 'char-001-language-common', name: 'Common', source: { kind: 'ancestry' } },
				{ id: 'char-001-language-elvish', name: 'Elvish', source: { kind: 'ancestry' } }
			],
			tools: []
		},

		runtimeActions: [
			{
				id: 'atk-1',
				name: 'Longsword',
				timing: 'action',
				category: 'attack',
				target: 'one creature within 5 ft',
				notes: '+5 to hit; 1d8+2 slashing.',
				source: { kind: 'item', id: 'item-1' }
			},
			{
				id: 'act-1',
				name: 'Second Wind',
				timing: 'bonusAction',
				category: 'effect',
				target: 'self',
				notes: 'Regain hit points once per short rest.'
			}
		],

		spellcasting: {
			ability: 'int',
			spellSaveDC: 12,
			spellAttackBonus: 4,
			slots: {
				'1': { max: 2, used: 0 }
			},
			spells: [
				{ spellId: 'spell-magic-missile', name: 'Magic Missile', level: 1, prepared: true },
				{ spellId: 'spell-shield', name: 'Shield', level: 1, prepared: true },
				{ spellId: 'spell-fire-bolt', name: 'Fire Bolt', level: 0 }
			]
		}
	}
});

export const historicalBram: CharacterDocument5e2014 = create5e2014Character({
	meta: {
		id: 'char-002',
		createdAt: '2026-02-27T16:10:00Z',
		updatedAt: '2026-02-27T16:10:00Z'
	},

	systemData: {
		identity: {
			name: 'Bram',
			playerName: 'DM',
			ancestryLineage: 'Human',
			description: 'Loyal caravan guard.'
		},
		features: [],
		inventory: [
			{
				category: 'weapons',
				id: 'item-1',
				name: 'Spear',
				notes: '+4 to hit; 1d6+2 piercing.',
				equipped: true
			}
		],
		level: 1,
		proficiencyBonus: 2,

		abilities: {
			str: { score: 15, mod: 2 },
			dex: { score: 12, mod: 1 },
			con: { score: 14, mod: 2 },
			int: { score: 8, mod: -1 },
			wis: { score: 10, mod: 0 },
			cha: { score: 9, mod: -1 }
		},

		saves: {},

		skills: {
			Athletics: { proficient: true, bonus: 4 }
		},

		combat: {
			armorClass: 15,
			initiative: 1,
			speed: 30,
			hitPoints: {
				max: 11,
				current: 11
			},
			hitDice: {
				total: '1d8',
				remaining: '1d8'
			}
		},

		race: {
			name: 'Human',
			size: 'Medium',
			speed: 30
		},

		classes: [
			{
				name: 'Warrior (Sidekick)',
				level: 1,
				hitDie: 'd8',
				features: [{ featureId: 'sidekick-second-wind', name: 'Second Wind (Sidekick)' }]
			}
		],

		proficiencies: {
			languages: [{ id: 'char-002-language-common', name: 'Common', source: { kind: 'ancestry' } }],
			tools: []
		},

		runtimeActions: [
			{
				id: 'atk-1',
				name: 'Spear',
				timing: 'action',
				category: 'attack',
				target: 'one creature within 5 ft or 20/60 ft',
				notes: '+4 to hit; 1d6+2 piercing.',
				source: { kind: 'item', id: 'item-1' }
			},
			{
				id: 'act-1',
				name: 'Second Wind',
				timing: 'bonusAction',
				category: 'effect',
				target: 'self',
				notes: 'Regain hit points once per short rest.'
			}
		]
	}
});

export const historical2014Examples: CharacterDocument5e2014[] = [
	historicalBryltin,
	historicalZindra,
	historicalTheren,
	historicalBram,
	saturatedCharacter5e2014
];

export const historicalExamples: CharacterWithSystemData[] = [
	...historical2014Examples,
	representativeCharacter5e2024,
	sparseCharacter5e2024,
	saturatedCharacter5e2024,
	...shadowdarkExamples
];

export const rehearsalStressExamples: CharacterWithSystemData[] = [
	saturatedCharacter5e2014,
	saturatedCharacter5e2024,
	shadowdarkExamples[2]
];
