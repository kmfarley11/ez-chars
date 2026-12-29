import type { CharacterDocument5e2014 } from '../schema';
import {
	CHARACTER_DATA_VERSION_5E2014,
	RULES_VERSION_5E2014,
	SYSTEM_ID_5E2014
} from '../schema/versions.5e2014';

export const WIZARD_PROOF_TIMESTAMP = '2026-12-22T00:00:00.000Z';

const baseEnvelope = (id: string) => ({
	meta: {
		id,
		schemaVersion: CHARACTER_DATA_VERSION_5E2014,
		createdAt: WIZARD_PROOF_TIMESTAMP,
		updatedAt: WIZARD_PROOF_TIMESTAMP
	},
	system: {
		id: SYSTEM_ID_5E2014,
		version: RULES_VERSION_5E2014
	}
});

const emptyAbilities = () => ({
	str: {},
	dex: {},
	con: {},
	int: {},
	wis: {},
	cha: {}
});

export const fighter5e2014: CharacterDocument5e2014 = {
	...baseEnvelope('char-5e-2014-fighter'),
	systemData: {
		provenance: { source: 'local' },
		identity: {
			name: 'Rowan Hale (Player)',
			ancestryLineage: 'Human',
			background: 'Soldier',
			alignment: 'Lawful Good',
			appearance: 'Weathered chain mail, clipped brown hair, and a brass dockwatch clasp.',
			description: 'Steady frontline veteran who keeps the exit clear when plans go sideways.'
		},
		level: 3,
		proficiencyBonus: 2,
		abilities: {
			str: { score: 16 },
			dex: { score: 14 },
			con: { score: 15 },
			int: { score: 11 },
			wis: { score: 13 },
			cha: { score: 9 }
		},
		saves: {
			str: { proficient: true },
			con: { proficient: true }
		},
		skills: {
			Athletics: { proficient: true },
			Intimidation: { proficient: true },
			Perception: { proficient: true },
			Survival: { proficient: true }
		},
		combat: {
			armorClass: 18,
			initiative: 2,
			speed: 30,
			hitPoints: { max: 28, current: 28, temp: 0 },
			hitDice: { total: '3d10', remaining: '3d10' },
			deathSaves: { successes: 0, failures: 0 },
			senses: { passivePerception: 13 }
		},
		race: {
			name: 'Human',
			size: 'Medium',
			speed: 30,
			traits: []
		},
		background: {
			name: 'Soldier',
			proficiencies: { skills: ['Athletics', 'Intimidation'] }
		},
		classes: [
			{
				name: 'Fighter',
				level: 3,
				subclass: 'Champion',
				hitDie: 'd10',
				features: []
			}
		],
		features: [
			{
				id: 'rowan-feat-dueling',
				name: 'Fighting Style: Dueling',
				summary:
					'+2 damage with a one-handed melee weapon and no other weapon in hand (included in Longsword and Handaxe).'
			},
			{
				id: 'rowan-feat-second-wind',
				name: 'Second Wind',
				summary: 'Bonus action · Once per short or long rest, regain 1d10 + 3 HP.'
			},
			{
				id: 'rowan-feat-action-surge',
				name: 'Action Surge',
				summary: 'Free on your turn · Once per short or long rest, take one extra action.'
			},
			{
				id: 'rowan-feat-improved-critical',
				name: 'Improved Critical',
				summary: 'Your weapon attacks score a critical hit on a d20 roll of 19 or 20.'
			}
		],
		proficiencies: {
			languages: [
				{ id: 'rowan-lang-common', name: 'Common', source: { kind: 'ancestry' } },
				{ id: 'rowan-lang-dwarvish', name: 'Dwarvish', source: { kind: 'ancestry' } }
			],
			tools: [{ id: 'rowan-tool-dice', name: 'Dice set', source: { kind: 'background' } }]
		},
		currency: { gp: { amount: 18 }, sp: { amount: 10 } },
		inventory: [
			{
				id: 'rowan-item-longsword',
				category: 'weapons',
				name: 'Longsword',
				quantity: 1,
				equipped: true,
				notes: '+5 to hit; 1d8+5 slashing with shield (Dueling; crit on 19–20).'
			},
			{
				id: 'rowan-item-handaxe',
				category: 'weapons',
				name: 'Handaxe',
				quantity: 2,
				equipped: true,
				notes: '+5 to hit; 1d6+5 melee or 1d6+3 thrown (20/60 ft; crit on 19–20).'
			},
			{
				id: 'rowan-item-longbow',
				category: 'weapons',
				name: 'Longbow',
				quantity: 1,
				equipped: true,
				notes: '+4 to hit; 1d8+2 piercing (150/600 ft; two-handed, crit on 19–20).'
			},
			{
				id: 'rowan-item-chain-mail',
				category: 'armorShields',
				name: 'Chain mail',
				quantity: 1,
				equipped: true,
				notes: 'AC 16 (disadvantage on Stealth).'
			},
			{
				id: 'rowan-item-shield',
				category: 'armorShields',
				name: 'Shield',
				quantity: 1,
				equipped: true,
				notes: '+2 AC while equipped (AC 18 with chain mail).'
			},
			{
				id: 'rowan-item-arrows',
				category: 'other',
				name: 'Quiver & arrows',
				quantity: 20,
				notes: 'Standard wooden arrows for the longbow.'
			},
			{
				id: 'rowan-item-healers-kit',
				category: 'other',
				name: "Healer's kit",
				quantity: 10,
				notes: 'Action · Spend 1 use to stabilize a dying creature at 0 HP without a roll.'
			},
			{
				id: 'rowan-item-crowbar',
				category: 'other',
				name: 'Crowbar',
				quantity: 1,
				notes: 'Grants advantage on STR checks where leverage helps.'
			},
			{
				id: 'rowan-item-rope',
				category: 'other',
				name: 'Hemp rope (50 ft)',
				quantity: 1,
				notes: 'Coiled at the top of the pack.'
			},
			{
				id: 'rowan-item-torches',
				category: 'other',
				name: 'Torches',
				quantity: 4,
				notes: 'Burn 1 hour each (20 ft bright / 20 ft dim light).'
			},
			{
				id: 'rowan-item-rations',
				category: 'other',
				name: 'Rations (days)',
				quantity: 4,
				notes: 'Dried beef and travel biscuits.'
			}
		],
		runtimeActions: [
			{
				id: 'rowan-action-longsword',
				name: 'Longsword',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft',
				notes: '+5 to hit; 1d8+5 slashing (Dueling included; crit on 19–20).',
				source: { kind: 'item', id: 'rowan-item-longsword' }
			},
			{
				id: 'rowan-action-handaxe',
				name: 'Handaxe',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft or 20/60 ft',
				notes: '+5 to hit; 1d6+5 melee or 1d6+3 thrown (crit on 19–20).',
				source: { kind: 'item', id: 'rowan-item-handaxe' }
			},
			{
				id: 'rowan-action-longbow',
				name: 'Longbow',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 150/600 ft',
				notes: '+4 to hit; 1d8+2 piercing (two-handed; crit on 19–20).',
				source: { kind: 'item', id: 'rowan-item-longbow' }
			},
			{
				id: 'rowan-action-healers-kit',
				name: "Stabilize — Healer's kit",
				timing: 'action',
				category: 'effect',
				target: 'One dying creature at 0 HP within 5 ft',
				notes: 'Spend 1 use from Other Gear to stabilize the target with no Medicine check.',
				source: { kind: 'item', id: 'rowan-item-healers-kit' }
			},
			{
				id: 'rowan-action-second-wind',
				name: 'Second Wind',
				timing: 'bonusAction',
				category: 'effect',
				target: 'Self',
				notes: 'Once per short or long rest · Regain 1d10 + 3 HP.',
				source: { kind: 'feature', id: 'rowan-feat-second-wind' }
			},
			{
				id: 'rowan-action-action-surge',
				name: 'Action Surge',
				timing: 'free',
				category: 'effect',
				target: 'Self',
				notes: 'Once per short or long rest · Take one additional action on your turn.',
				source: { kind: 'feature', id: 'rowan-feat-action-surge' }
			}
		],
		collectionPins: {
			runtimeActions: ['rowan-action-longsword', 'rowan-action-second-wind'],
			inventory: ['rowan-item-healers-kit']
		},
		roleplay: {
			motives: { body: 'Bring everyone back from the job in one piece.' },
			personalityTraits: { body: 'Counts exits and sightlines before sitting down.' },
			bonds: { body: 'Still answers when an old dockwatch comrade asks for backup.' }
		},
		notes: [
			{
				id: 'rowan-note-clue',
				title: 'Dockwatch patrol log',
				body: 'The harbormaster doubled the guard on Pier Four after a sealed crate arrived without a tax stamp.',
				kind: 'quick'
			}
		]
	}
};

export const rogue5e2014: CharacterDocument5e2014 = {
	...baseEnvelope('char-5e-2014-rogue'),
	systemData: {
		provenance: { source: 'local' },
		identity: {
			name: 'Sera Vance (Player)',
			ancestryLineage: 'Lightfoot Halfling',
			background: 'Urchin',
			alignment: 'Chaotic Good',
			appearance: 'Dark patched coat, soft-soled boots, and chalk dust on her fingertips.',
			description: 'Nimble lockpick and rooftop scout who never leaves a bolted door unchecked.'
		},
		level: 3,
		proficiencyBonus: 2,
		abilities: {
			str: { score: 8 },
			dex: { score: 16 },
			con: { score: 14 },
			int: { score: 12 },
			wis: { score: 13 },
			cha: { score: 11 }
		},
		saves: {
			dex: { proficient: true },
			int: { proficient: true }
		},
		skills: {
			Acrobatics: { proficient: true },
			Deception: { proficient: true },
			Investigation: { proficient: true },
			Perception: { proficient: true, expertise: true },
			'Sleight of Hand': { proficient: true },
			Stealth: { proficient: true, expertise: true }
		},
		combat: {
			armorClass: 14,
			initiative: 3,
			speed: 25,
			hitPoints: { max: 24, current: 24, temp: 0 },
			hitDice: { total: '3d8', remaining: '3d8' },
			deathSaves: { successes: 0, failures: 0 },
			senses: { passivePerception: 15 }
		},
		race: {
			name: 'Halfling',
			subrace: 'Lightfoot',
			size: 'Small',
			speed: 25,
			traits: [
				{ featureId: 'sera-trait-lucky', name: 'Lucky (reroll natural 1s)' },
				{ featureId: 'sera-trait-brave', name: 'Brave (advantage vs frightened)' },
				{ featureId: 'sera-trait-nimbleness', name: 'Halfling Nimbleness' },
				{ featureId: 'sera-trait-stealthy', name: 'Naturally Stealthy' }
			]
		},
		background: {
			name: 'Urchin',
			proficiencies: { skills: ['Sleight of Hand', 'Stealth'] }
		},
		classes: [
			{
				name: 'Rogue',
				level: 3,
				subclass: 'Thief',
				hitDie: 'd8',
				features: []
			}
		],
		features: [
			{
				id: 'sera-feat-sneak-attack',
				name: 'Sneak Attack (2d6)',
				summary:
					'Once per turn on a finesse or ranged hit, add 2d6 damage if you have advantage or an ally is within 5 ft of the target (without disadvantage).'
			},
			{
				id: 'sera-feat-cunning-action',
				name: 'Cunning Action',
				summary: 'Bonus action on your turn: Dash, Disengage, or Hide.'
			},
			{
				id: 'sera-feat-fast-hands',
				name: 'Fast Hands',
				summary:
					"Use your Cunning Action bonus action for Sleight of Hand, Thieves' Tools, or Use an Object."
			},
			{
				id: 'sera-feat-second-story',
				name: 'Second-Story Work',
				summary: 'Climbing costs no extra movement; running jump distance increases by 3 ft.'
			}
		],
		proficiencies: {
			languages: [
				{ id: 'sera-lang-common', name: 'Common', source: { kind: 'ancestry' } },
				{ id: 'sera-lang-halfling', name: 'Halfling', source: { kind: 'ancestry' } },
				{ id: 'sera-lang-cant', name: "Thieves' Cant", source: { kind: 'class' } }
			],
			tools: [
				{ id: 'sera-tool-thieves', name: "Thieves' tools", source: { kind: 'class' } },
				{ id: 'sera-tool-disguise', name: 'Disguise kit', source: { kind: 'background' } }
			]
		},
		currency: { gp: { amount: 22 }, sp: { amount: 14 } },
		inventory: [
			{
				id: 'sera-item-rapier',
				category: 'weapons',
				name: 'Rapier',
				quantity: 1,
				equipped: true,
				notes: '+5 to hit; 1d8+3 piercing (finesse; +2d6 Sneak Attack when eligible).'
			},
			{
				id: 'sera-item-shortbow',
				category: 'weapons',
				name: 'Shortbow',
				quantity: 1,
				equipped: true,
				notes: '+5 to hit; 1d6+3 piercing (80/320 ft; +2d6 Sneak Attack when eligible).'
			},
			{
				id: 'sera-item-dagger',
				category: 'weapons',
				name: 'Dagger',
				quantity: 2,
				equipped: true,
				notes: '+5 to hit; 1d4+3 piercing (finesse, light, thrown 20/60 ft).'
			},
			{
				id: 'sera-item-leather',
				category: 'armorShields',
				name: 'Leather armor',
				quantity: 1,
				equipped: true,
				notes: 'AC 11 + DEX (+3) = 14.'
			},
			{
				id: 'sera-item-thieves-tools',
				category: 'other',
				name: "Thieves' tools",
				quantity: 1,
				equipped: true,
				notes: 'DEX + prof (+5) to pick locks or disarm traps (Action or Fast Hands bonus action).'
			},
			{
				id: 'sera-item-caltrops',
				category: 'other',
				name: 'Caltrops (bag of 20)',
				quantity: 1,
				notes:
					'Action (or Fast Hands) · Cover a 5-ft square; DEX save DC 15 or stop and take 1 piercing.'
			},
			{
				id: 'sera-item-arrows',
				category: 'other',
				name: 'Quiver & arrows',
				quantity: 20,
				notes: 'Fletched with dark feathers.'
			},
			{
				id: 'sera-item-lantern',
				category: 'other',
				name: 'Hooded lantern & oil',
				quantity: 1,
				notes: '30 ft bright / 30 ft dim light; lower hood to 5 ft dim.'
			},
			{
				id: 'sera-item-rope',
				category: 'other',
				name: 'Silk rope (50 ft) & hook',
				quantity: 1,
				notes: 'Quiet grappling line for second-story ledges.'
			},
			{
				id: 'sera-item-rations',
				category: 'other',
				name: 'Rations (days)',
				quantity: 3,
				notes: 'Hard cheese, apples, and salted nuts.'
			}
		],
		runtimeActions: [
			{
				id: 'sera-action-rapier',
				name: 'Rapier',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft',
				notes: '+5 to hit; 1d8+3 piercing (+2d6 Sneak Attack once per turn when eligible).',
				source: { kind: 'item', id: 'sera-item-rapier' }
			},
			{
				id: 'sera-action-shortbow',
				name: 'Shortbow',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 80/320 ft',
				notes: '+5 to hit; 1d6+3 piercing (+2d6 Sneak Attack once per turn when eligible).',
				source: { kind: 'item', id: 'sera-item-shortbow' }
			},
			{
				id: 'sera-action-dagger',
				name: 'Dagger',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft or 20/60 ft',
				notes: '+5 to hit; 1d4+3 piercing (finesse, light; +2d6 Sneak Attack when eligible).',
				source: { kind: 'item', id: 'sera-item-dagger' }
			},
			{
				id: 'sera-action-thieves-tools',
				name: "Pick lock / disarm trap — Thieves' tools",
				timing: 'action',
				category: 'effect',
				target: 'One lock or mechanical trap within 5 ft',
				notes: 'Roll d20 + 5 (also usable as a Bonus action via Fast Hands).',
				source: { kind: 'item', id: 'sera-item-thieves-tools' }
			},
			{
				id: 'sera-action-caltrops',
				name: 'Scatter caltrops',
				timing: 'action',
				category: 'effect',
				target: 'One 5-ft square within 5 ft',
				notes:
					'Creatures entering make DEX save DC 15 or stop and take 1 piercing (speed -10 ft until healed). Usable via Fast Hands.',
				source: { kind: 'item', id: 'sera-item-caltrops' }
			},
			{
				id: 'sera-action-cunning-action',
				name: 'Cunning Action',
				timing: 'bonusAction',
				category: 'effect',
				target: 'Self',
				notes: 'Dash, Disengage, or Hide as a bonus action.',
				source: { kind: 'feature', id: 'sera-feat-cunning-action' }
			},
			{
				id: 'sera-action-fast-hands',
				name: 'Fast Hands',
				timing: 'bonusAction',
				category: 'effect',
				target: 'Object, lock, or trap within 5 ft',
				notes:
					"Use a bonus action for Sleight of Hand (+5), Thieves' Tools (+5), or Use an Object.",
				source: { kind: 'feature', id: 'sera-feat-fast-hands' }
			}
		],
		collectionPins: {
			runtimeActions: ['sera-action-rapier', 'sera-action-shortbow', 'sera-action-cunning-action'],
			inventory: ['sera-item-thieves-tools']
		},
		roleplay: {
			motives: { body: 'Find out who bought off the customs watch before they squeeze the docks.' },
			personalityTraits: { body: 'Quietly checks every latch and window frame on sight.' },
			bonds: { body: 'Looks out for the street runners who pass her tips.' }
		},
		notes: [
			{
				id: 'sera-note-clue',
				title: 'Chalk mark on the alley post',
				body: 'Three tilted diamonds scratched outside the customs house — Thieves’ Cant for "bribed watch, side latch unbolted at midnight."',
				kind: 'quick'
			}
		]
	}
};

export const barbarian5e2014: CharacterDocument5e2014 = {
	...baseEnvelope('char-5e-2014-barbarian'),
	systemData: {
		provenance: { source: 'local' },
		identity: {
			name: 'Doran Crag (Player)',
			ancestryLineage: 'Mountain Dwarf',
			background: 'Outlander',
			alignment: 'Chaotic Good',
			appearance: 'Braided copper beard, fur-lined mantle, and a notched steel greataxe.',
			description: 'Direct, fearless brawler — easy to run with few decisions per turn.'
		},
		level: 3,
		proficiencyBonus: 2,
		abilities: {
			str: { score: 17 },
			dex: { score: 13 },
			con: { score: 16 },
			int: { score: 8 },
			wis: { score: 12 },
			cha: { score: 10 }
		},
		saves: {
			str: { proficient: true },
			con: { proficient: true }
		},
		skills: {
			Athletics: { proficient: true },
			Intimidation: { proficient: true },
			Perception: { proficient: true },
			Survival: { proficient: true }
		},
		combat: {
			armorClass: 14,
			initiative: 1,
			speed: 25,
			hitPoints: { max: 35, current: 35, temp: 0 },
			hitDice: { total: '3d12', remaining: '3d12' },
			deathSaves: { successes: 0, failures: 0 },
			senses: { passivePerception: 13, darkvision: 60 }
		},
		race: {
			name: 'Dwarf',
			subrace: 'Mountain Dwarf',
			size: 'Medium',
			speed: 25,
			traits: [
				{ featureId: 'doran-trait-darkvision', name: 'Darkvision (60 ft)' },
				{
					featureId: 'doran-trait-resilience',
					name: 'Dwarven Resilience (poison resistance & save advantage)'
				}
			]
		},
		background: {
			name: 'Outlander',
			proficiencies: { skills: ['Athletics', 'Survival'] }
		},
		classes: [
			{
				name: 'Barbarian',
				level: 3,
				subclass: 'Berserker',
				hitDie: 'd12',
				features: []
			}
		],
		features: [
			{
				id: 'doran-feat-rage',
				name: 'Rage (3/long rest)',
				summary:
					'Bonus action · Lasts 1 min: +2 melee STR damage, resistance to bludgeoning, piercing, and slashing damage, advantage on STR checks and saves.'
			},
			{
				id: 'doran-feat-reckless',
				name: 'Reckless Attack',
				summary:
					'Choose advantage on your STR melee attacks this turn; attacks against you also have advantage until your next turn.'
			},
			{
				id: 'doran-feat-danger-sense',
				name: 'Danger Sense',
				summary: 'Advantage on DEX saves against traps and spells you can see.'
			},
			{
				id: 'doran-feat-frenzy',
				name: 'Frenzy',
				summary:
					'While raging, optionally take 1 extra Greataxe attack as a bonus action on later turns (gain 1 exhaustion when rage ends).'
			},
			{
				id: 'doran-feat-unarmored',
				name: 'Unarmored Defense',
				summary: 'Without armor, AC = 10 + DEX (+1) + CON (+3) = 14.'
			}
		],
		proficiencies: {
			languages: [
				{ id: 'doran-lang-common', name: 'Common', source: { kind: 'ancestry' } },
				{ id: 'doran-lang-dwarvish', name: 'Dwarvish', source: { kind: 'ancestry' } },
				{ id: 'doran-lang-giant', name: 'Giant', source: { kind: 'background' } }
			],
			tools: [{ id: 'doran-tool-drum', name: 'Hand drum', source: { kind: 'background' } }]
		},
		currency: { gp: { amount: 14 }, sp: { amount: 8 } },
		inventory: [
			{
				id: 'doran-item-greataxe',
				category: 'weapons',
				name: 'Greataxe',
				quantity: 1,
				equipped: true,
				notes: '+5 to hit; 1d12+3 slashing (1d12+5 while raging).'
			},
			{
				id: 'doran-item-javelin',
				category: 'weapons',
				name: 'Javelin',
				quantity: 4,
				equipped: true,
				notes: '+5 to hit; 1d6+3 piercing (5 ft or thrown 30/120 ft; +2 melee damage while raging).'
			},
			{
				id: 'doran-item-rope',
				category: 'other',
				name: 'Hemp rope (50 ft) & pitons',
				quantity: 1,
				notes: 'Iron spikes and sturdy climbing line.'
			},
			{
				id: 'doran-item-tinderbox',
				category: 'other',
				name: 'Flint & torches',
				quantity: 4,
				notes: 'Fast campfires and cave light.'
			},
			{
				id: 'doran-item-rations',
				category: 'other',
				name: 'Rations (days)',
				quantity: 4,
				notes: 'Smoked jerky and oatcakes.'
			},
			{
				id: 'doran-item-tally',
				category: 'other',
				name: 'Carved stone tally',
				quantity: 1,
				notes: 'Found beside the overturned wagon; notched with three ridge marks.'
			}
		],
		runtimeActions: [
			{
				id: 'doran-action-greataxe',
				name: 'Greataxe',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft',
				notes:
					'+5 to hit; 1d12+3 slashing (1d12+5 while raging). Optional Reckless: gain advantage on STR melee attacks this turn, but attacks against you also have advantage until your next turn.',
				source: { kind: 'item', id: 'doran-item-greataxe' }
			},
			{
				id: 'doran-action-javelin',
				name: 'Javelin',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft or 30/120 ft',
				notes: '+5 to hit; 1d6+3 piercing (+2 melee damage while raging).',
				source: { kind: 'item', id: 'doran-item-javelin' }
			},
			{
				id: 'doran-action-rage',
				name: 'Rage',
				timing: 'bonusAction',
				category: 'effect',
				target: 'Self',
				notes:
					'3/long rest · 1 min: +2 melee STR damage, resistance to bludgeoning, piercing, and slashing damage, advantage on STR checks/saves.',
				source: { kind: 'feature', id: 'doran-feat-rage' }
			},
			{
				id: 'doran-action-frenzy',
				name: 'Frenzy strike',
				timing: 'bonusAction',
				category: 'attack',
				target: 'One creature within 5 ft',
				notes:
					'While in a Frenzied Rage (after first turn) · Extra Greataxe attack (+5; 1d12+5 slashing); 1 exhaustion when rage ends.',
				source: { kind: 'feature', id: 'doran-feat-frenzy' }
			}
		],
		collectionPins: {
			runtimeActions: ['doran-action-greataxe', 'doran-action-rage']
		},
		roleplay: {
			motives: { body: 'Stand in front of friends and clear the road ahead.' },
			personalityTraits: { body: 'Speaks plainly and laughs loudest when the odds look rough.' },
			bonds: { body: 'Swore to find the missing driver from the broken wagon at the ford.' }
		},
		notes: [
			{
				id: 'doran-note-clue',
				title: 'Broken axle near the ford',
				body: 'Iron-shod boot prints lead north from the overturned wagon; the driver left a carved stone tally pointing toward the old watchtower.',
				kind: 'quick'
			}
		]
	}
};

export const cleric5e2014: CharacterDocument5e2014 = {
	...baseEnvelope('char-5e-2014-cleric'),
	systemData: {
		provenance: { source: 'local' },
		identity: {
			name: 'Maren Sol (Player)',
			ancestryLineage: 'Hill Dwarf',
			background: 'Acolyte',
			alignment: 'Neutral Good',
			appearance: 'Sun-embossed shield, braided silver hair, and heavy mail under a linen stole.',
			description: 'Armored Life cleric who anchors the frontline and keeps the party standing.'
		},
		level: 3,
		proficiencyBonus: 2,
		abilities: {
			str: { score: 14 },
			dex: { score: 10 },
			con: { score: 15 },
			int: { score: 8 },
			wis: { score: 16 },
			cha: { score: 12 }
		},
		saves: {
			wis: { proficient: true },
			cha: { proficient: true }
		},
		skills: {
			Insight: { proficient: true },
			Medicine: { proficient: true },
			Persuasion: { proficient: true },
			Religion: { proficient: true }
		},
		combat: {
			armorClass: 18,
			initiative: 0,
			speed: 25,
			hitPoints: { max: 27, current: 27, temp: 0 },
			hitDice: { total: '3d8', remaining: '3d8' },
			deathSaves: { successes: 0, failures: 0 },
			senses: { passivePerception: 13, darkvision: 60 }
		},
		race: {
			name: 'Dwarf',
			subrace: 'Hill Dwarf',
			size: 'Medium',
			speed: 25,
			traits: [
				{ featureId: 'maren-trait-darkvision', name: 'Darkvision (60 ft)' },
				{ featureId: 'maren-trait-resilience', name: 'Dwarven Resilience (poison resistance)' },
				{ featureId: 'maren-trait-toughness', name: 'Dwarven Toughness (+1 HP per level)' }
			]
		},
		background: {
			name: 'Acolyte',
			proficiencies: { skills: ['Insight', 'Religion'] }
		},
		classes: [
			{
				name: 'Cleric',
				level: 3,
				subclass: 'Life',
				hitDie: 'd8',
				features: [{ featureId: 'maren-class-spellcasting', name: 'Spellcasting' }],
				spellcasting: { ability: 'wis' }
			}
		],
		features: [
			{
				id: 'maren-feat-disciple-of-life',
				name: 'Disciple of Life',
				summary:
					'Your 1st-level+ healing spells restore an extra 2 + spell level HP (already included in Cure Wounds and Healing Word).'
			},
			{
				id: 'maren-feat-channel-divinity',
				name: 'Channel Divinity (1/short rest)',
				summary:
					'Action · Turn Undead (30 ft, WIS save DC 13 or undead must flee for 1 min; ends if damaged) or Preserve Life (30 ft, split 15 HP among allies up to half max HP).'
			}
		],
		proficiencies: {
			languages: [
				{ id: 'maren-lang-common', name: 'Common', source: { kind: 'ancestry' } },
				{ id: 'maren-lang-dwarvish', name: 'Dwarvish', source: { kind: 'ancestry' } },
				{ id: 'maren-lang-celestial', name: 'Celestial', source: { kind: 'background' } },
				{ id: 'maren-lang-elvish', name: 'Elvish', source: { kind: 'background' } }
			],
			tools: []
		},
		currency: { gp: { amount: 20 }, sp: { amount: 12 } },
		inventory: [
			{
				id: 'maren-item-mace',
				category: 'weapons',
				name: 'Mace',
				quantity: 1,
				equipped: true,
				notes: '+4 to hit; 1d6+2 bludgeoning.'
			},
			{
				id: 'maren-item-crossbow',
				category: 'weapons',
				name: 'Light crossbow',
				quantity: 1,
				equipped: true,
				notes: '+2 to hit; 1d8 piercing (80/320 ft; loading, two-handed).'
			},
			{
				id: 'maren-item-chain-mail',
				category: 'armorShields',
				name: 'Chain mail',
				quantity: 1,
				equipped: true,
				notes: 'AC 16 (heavy armor; no speed penalty for Dwarves; Stealth disadvantage).'
			},
			{
				id: 'maren-item-shield',
				category: 'armorShields',
				name: 'Shield with holy emblem',
				quantity: 1,
				equipped: true,
				notes: '+2 AC (AC 18 with chain mail) and serves as spellcasting focus.'
			},
			{
				id: 'maren-item-bolts',
				category: 'other',
				name: 'Crossbow bolts',
				quantity: 20,
				notes: 'Case clipped to the pack strap.'
			},
			{
				id: 'maren-item-prayer-book',
				category: 'other',
				name: 'Prayer book & incense',
				quantity: 1,
				notes: 'Linen-wrapped liturgy and three sticks of cedar incense.'
			},
			{
				id: 'maren-item-rations',
				category: 'other',
				name: 'Rations (days)',
				quantity: 3,
				notes: 'Trail bread, dried apples, and waterskin.'
			},
			{
				id: 'maren-item-letter',
				category: 'other',
				name: 'Sealed parish letter',
				quantity: 1,
				notes: 'Signed by the abbess; wax seal still intact.'
			}
		],
		spellcasting: {
			ability: 'wis',
			spellSaveDC: 13,
			spellAttackBonus: 5,
			slots: {
				'1': { max: 4, used: 0 },
				'2': { max: 2, used: 0 }
			},
			spells: [
				{
					spellId: 'maren-spell-sacred-flame',
					name: 'Sacred Flame',
					level: 0,
					notes:
						'Action · 60 ft · Visible target makes DEX save DC 13 or takes 1d8 radiant (ignores cover).'
				},
				{
					spellId: 'maren-spell-guidance',
					name: 'Guidance',
					level: 0,
					notes:
						'Action · Touch · Willing creature adds 1d4 to one ability check within 1 min (conc.).'
				},
				{
					spellId: 'maren-spell-spare-dying',
					name: 'Spare the Dying',
					level: 0,
					notes: 'Action · Touch · Stabilize a living creature at 0 HP.'
				},
				{
					spellId: 'maren-spell-bless',
					name: 'Bless',
					level: 1,
					prepared: true,
					notes:
						'Action · 30 ft · Up to 3 allies add 1d4 to attacks and saves for 1 min (conc.; Domain).'
				},
				{
					spellId: 'maren-spell-cure-wounds',
					name: 'Cure Wounds',
					level: 1,
					prepared: true,
					notes:
						'Action · Touch · Heal 1d8 + 6 HP at 1st level (includes +3 Disciple of Life; Domain).'
				},
				{
					spellId: 'maren-spell-guiding-bolt',
					name: 'Guiding Bolt',
					level: 1,
					prepared: true,
					notes:
						'Action · 120 ft · +5 spell attack · 4d6 radiant and next attack against target before the end of your next turn has advantage.'
				},
				{
					spellId: 'maren-spell-healing-word',
					name: 'Healing Word',
					level: 1,
					prepared: true,
					notes:
						'Bonus action · 60 ft · Visible ally regains 1d4 + 6 HP (includes +3 Disciple of Life). Same turn: only 1-action cantrips.'
				},
				{
					spellId: 'maren-spell-shield-of-faith',
					name: 'Shield of Faith',
					level: 1,
					prepared: true,
					notes:
						'Bonus action · 60 ft · Visible creature gains +2 AC for 10 min (conc.). Same turn: only 1-action cantrips.'
				},
				{
					spellId: 'maren-spell-detect-magic',
					name: 'Detect Magic',
					level: 1,
					prepared: true,
					notes:
						'Action or Ritual (+10 min) · Sense magic within 30 ft and its school (conc. 10 min).'
				},
				{
					spellId: 'maren-spell-aid',
					name: 'Aid',
					level: 2,
					prepared: true,
					notes: 'Action · 30 ft · Up to 3 creatures gain +5 current and max HP for 8 hr.'
				},
				{
					spellId: 'maren-spell-hold-person',
					name: 'Hold Person',
					level: 2,
					prepared: true,
					notes:
						'Action · 60 ft · Visible humanoid makes WIS save DC 13 or is paralyzed for 1 min (conc.; repeat save each turn).'
				},
				{
					spellId: 'maren-spell-lesser-restoration',
					name: 'Lesser Restoration',
					level: 2,
					prepared: true,
					notes:
						'Action · Touch · End one disease or condition (blinded, deafened, paralyzed, or poisoned; Domain).'
				},
				{
					spellId: 'maren-spell-spiritual-weapon',
					name: 'Spiritual Weapon',
					level: 2,
					prepared: true,
					notes:
						'Bonus action · 60 ft · Spectral weapon attacks (+5 spell attack, 1d8+3 force) for 1 min (no conc.). Same turn: only 1-action cantrips (Domain).'
				}
			]
		},
		runtimeActions: [
			{
				id: 'maren-action-sacred-flame',
				name: 'Sacred Flame',
				timing: 'action',
				category: 'attack',
				target: 'One visible creature within 60 ft',
				notes: 'Cantrip (no slot) · DEX save DC 13 or 1d8 radiant (ignores cover).',
				source: { kind: 'spell', id: 'maren-spell-sacred-flame' }
			},
			{
				id: 'maren-action-guiding-bolt',
				name: 'Guiding Bolt',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 120 ft',
				notes:
					'1st-level slot · +5 spell attack · 4d6 radiant; next attack against target before the end of your next turn has advantage.',
				source: { kind: 'spell', id: 'maren-spell-guiding-bolt' }
			},
			{
				id: 'maren-action-mace',
				name: 'Mace',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft',
				notes: '+4 to hit; 1d6+2 bludgeoning.',
				source: { kind: 'item', id: 'maren-item-mace' }
			},
			{
				id: 'maren-action-crossbow',
				name: 'Light crossbow',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 80/320 ft',
				notes: '+2 to hit; 1d8 piercing (two-handed).',
				source: { kind: 'item', id: 'maren-item-crossbow' }
			},
			{
				id: 'maren-action-guidance',
				name: 'Guidance',
				timing: 'action',
				category: 'effect',
				target: 'One willing creature within touch',
				notes: 'Cantrip · Target adds 1d4 to one ability check within 1 min (conc.).',
				source: { kind: 'spell', id: 'maren-spell-guidance' }
			},
			{
				id: 'maren-action-spare-dying',
				name: 'Spare the Dying',
				timing: 'action',
				category: 'effect',
				target: 'One living creature at 0 HP within touch',
				notes: 'Cantrip · Stabilize target immediately.',
				source: { kind: 'spell', id: 'maren-spell-spare-dying' }
			},
			{
				id: 'maren-action-bless',
				name: 'Bless',
				timing: 'action',
				category: 'effect',
				target: 'Up to 3 creatures within 30 ft',
				notes: '1st-level slot · Targets add 1d4 to attacks and saves for 1 min (conc.).',
				source: { kind: 'spell', id: 'maren-spell-bless' }
			},
			{
				id: 'maren-action-cure-wounds',
				name: 'Cure Wounds',
				timing: 'action',
				category: 'effect',
				target: 'One creature within touch',
				notes: '1st-level slot · Heal 1d8 + 6 HP (includes +3 Disciple of Life).',
				source: { kind: 'spell', id: 'maren-spell-cure-wounds' }
			},
			{
				id: 'maren-action-detect-magic',
				name: 'Detect Magic',
				timing: 'action',
				category: 'effect',
				target: 'Self (30-ft aura)',
				notes: '1st-level slot or Ritual (+10 min) · Sense magic and school for 10 min (conc.).',
				source: { kind: 'spell', id: 'maren-spell-detect-magic' }
			},
			{
				id: 'maren-action-aid',
				name: 'Aid',
				timing: 'action',
				category: 'effect',
				target: 'Up to 3 creatures within 30 ft',
				notes: '2nd-level slot · Targets gain +5 current and max HP for 8 hr.',
				source: { kind: 'spell', id: 'maren-spell-aid' }
			},
			{
				id: 'maren-action-hold-person',
				name: 'Hold Person',
				timing: 'action',
				category: 'effect',
				target: 'One visible humanoid within 60 ft',
				notes:
					'2nd-level slot · WIS save DC 13 or paralyzed for 1 min (conc.; target repeats WIS save at the end of each of its turns).',
				source: { kind: 'spell', id: 'maren-spell-hold-person' }
			},
			{
				id: 'maren-action-lesser-restoration',
				name: 'Lesser Restoration',
				timing: 'action',
				category: 'effect',
				target: 'One creature within touch',
				notes: '2nd-level slot · End one disease or blinded/deafened/paralyzed/poisoned condition.',
				source: { kind: 'spell', id: 'maren-spell-lesser-restoration' }
			},
			{
				id: 'maren-action-channel-divinity',
				name: 'Channel Divinity (Preserve Life / Turn Undead)',
				timing: 'action',
				category: 'effect',
				target: 'Allies or undead within 30 ft',
				notes:
					'1/short rest · Preserve Life (split 15 HP among allies up to half max HP) or Turn Undead (WIS save DC 13 or undead must flee for 1 min; ends if damaged).',
				source: { kind: 'feature', id: 'maren-feat-channel-divinity' }
			},
			{
				id: 'maren-action-healing-word',
				name: 'Healing Word',
				timing: 'bonusAction',
				category: 'effect',
				target: 'One visible creature within 60 ft',
				notes:
					'1st-level slot · Heal 1d4 + 6 HP (includes +3 Disciple of Life). Same turn: only 1-action cantrips.',
				source: { kind: 'spell', id: 'maren-spell-healing-word' }
			},
			{
				id: 'maren-action-shield-of-faith',
				name: 'Shield of Faith',
				timing: 'bonusAction',
				category: 'effect',
				target: 'One visible creature within 60 ft',
				notes: '1st-level slot · +2 AC for 10 min (conc.). Same turn: only 1-action cantrips.',
				source: { kind: 'spell', id: 'maren-spell-shield-of-faith' }
			},
			{
				id: 'maren-action-spiritual-weapon',
				name: 'Spiritual Weapon',
				timing: 'bonusAction',
				category: 'attack',
				target: 'One creature within 60 ft (20-ft move per turn)',
				notes:
					'2nd-level slot · +5 spell attack · 1d8+3 force for 1 min (no conc.). Casting turn: only 1-action cantrips.',
				source: { kind: 'spell', id: 'maren-spell-spiritual-weapon' }
			}
		],
		collectionPins: {
			runtimeActions: [
				'maren-action-sacred-flame',
				'maren-action-healing-word',
				'maren-action-spiritual-weapon'
			],
			spells: [
				'maren-spell-sacred-flame',
				'maren-spell-healing-word',
				'maren-spell-spiritual-weapon'
			]
		},
		roleplay: {
			motives: { body: 'Keep travelers alive and restore what was taken from the shrine.' },
			personalityTraits: { body: 'Checks bandages before asking who started the fight.' },
			bonds: { body: 'Carries the abbess’s sealed request to recover the shrine bell clapper.' }
		},
		notes: [
			{
				id: 'maren-note-clue',
				title: 'Sealed parish letter',
				body: 'The abbess wrote that the shrine bell stopped ringing three nights ago and asked us to return its missing bronze clapper quietly.',
				kind: 'quick'
			}
		]
	}
};

// Keep the short GM reminders identical when a linked action is resynced.
const warhammerRoll =
	'1d20 + 5 to hit. Deal 1d8 + 3 bludgeoning, or 1d10 + 3 with both hands. Crit on 19–20.';
const defendAlly =
	'When an attacker Bryltin can see within 5 ft attacks someone else, give that attack disadvantage.';
const catchBreath = 'Regain 1d10 + 3 HP. Use once per short or long rest.';

export const npcBryltin5e2014: CharacterDocument5e2014 = {
	...baseEnvelope('char-bryltin'),
	systemData: {
		provenance: { source: 'local' },
		identity: {
			name: 'Bryltin Brewhammer (NPC)',
			ancestryLineage: 'Hill Dwarf',
			alignment: 'LG'
		},
		level: 3,
		proficiencyBonus: 2,
		abilities: {
			str: { score: 16 },
			dex: { score: 12 },
			con: { score: 16 },
			int: { score: 10 },
			wis: { score: 14 },
			cha: { score: 10 }
		},
		saves: { con: { proficient: true } },
		skills: { Athletics: { proficient: true }, Perception: { proficient: true } },
		combat: {
			hitDice: { total: '3d8', remaining: '3d8' },
			armorClass: 16,
			initiative: 1,
			speed: 25,
			senses: { passivePerception: 14 },
			hitPoints: { max: 26, current: 26 }
		},
		race: { name: 'Hill Dwarf' },
		classes: [{ name: 'Warrior', level: 3 }],
		features: [
			{ id: 'bryltin-feat-defender', name: 'Defender', summary: defendAlly },
			{ id: 'bryltin-feat-second-wind', name: 'Second Wind', summary: catchBreath }
		],
		proficiencies: { languages: [], tools: [] },
		currency: { gp: { amount: 4 }, sp: { amount: 8 } },
		roleplay: {},
		inventory: [
			{
				id: 'bryltin-item-warhammer',
				category: 'weapons',
				name: 'Warhammer',
				equipped: true,
				notes: warhammerRoll
			},
			{
				id: 'bryltin-item-mail',
				category: 'armorShields',
				name: 'Chain mail',
				equipped: true,
				notes: 'AC 16. Disadvantage on Stealth checks.'
			},
			{
				id: 'bryltin-item-seal',
				category: 'other',
				name: 'Brass cargo seal',
				notes: 'Stamped with the number of the hold he guards.'
			}
		],
		runtimeActions: [
			{
				id: 'bryltin-action-warhammer',
				name: 'Warhammer',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft',
				notes: warhammerRoll,
				source: { kind: 'item', id: 'bryltin-item-warhammer' }
			},
			{
				id: 'bryltin-action-defender',
				name: 'Defender',
				timing: 'reaction',
				category: 'effect',
				notes: defendAlly,
				source: { kind: 'feature', id: 'bryltin-feat-defender' }
			},
			{
				id: 'bryltin-action-second-wind',
				name: 'Second Wind',
				timing: 'bonusAction',
				category: 'effect',
				target: 'Self',
				notes: catchBreath,
				source: { kind: 'feature', id: 'bryltin-feat-second-wind' }
			}
		],
		notes: [
			{
				id: 'bryltin-note-hook',
				title: 'Sealed cargo hold',
				body: 'Promised to guard a sealed cargo hold on the lower deck. He just heard someone knock from inside.',
				kind: 'quick'
			}
		]
	}
};

const shortbowRoll =
	'1d20 + 5 to hit. Deal 1d6 + 3 piercing. Disadvantage beyond 80 ft, maximum 320 ft.';
const inspectLock =
	'Roll 1d20 + 5 to spot tampering (Investigation) or pick the lock (thieves’ tools).';
const helpful =
	'Give an ally advantage on their next check for a shared task or first attack against a foe within 5 ft of Zindra. Expires at her next turn.';
const cunningAction =
	'Dash up to 35 ft, Disengage to move away safely, or Hide with Stealth (1d20 + 7).';

export const npcZindra5e2014: CharacterDocument5e2014 = {
	...baseEnvelope('char-zindra'),
	systemData: {
		provenance: { source: 'local' },
		identity: {
			name: 'Zindra Winterbow (NPC)',
			ancestryLineage: 'Wood Elf',
			alignment: 'NG'
		},
		level: 3,
		proficiencyBonus: 2,
		abilities: {
			str: { score: 10 },
			dex: { score: 16 },
			con: { score: 14 },
			int: { score: 12 },
			wis: { score: 14 },
			cha: { score: 12 }
		},
		saves: { dex: { proficient: true } },
		skills: {
			Acrobatics: { proficient: true },
			Investigation: { proficient: true, expertise: true },
			Perception: { proficient: true },
			'Sleight of Hand': { proficient: true },
			Stealth: { proficient: true, expertise: true }
		},
		combat: {
			hitDice: { total: '3d8', remaining: '3d8' },
			armorClass: 14,
			initiative: 3,
			speed: 35,
			senses: { passivePerception: 14 },
			hitPoints: { max: 21, current: 21 }
		},
		race: { name: 'Wood Elf' },
		classes: [{ name: 'Expert', level: 3 }],
		features: [
			{ id: 'zindra-feat-helpful', name: 'Helpful', summary: helpful },
			{ id: 'zindra-feat-cunning-action', name: 'Cunning Action', summary: cunningAction }
		],
		proficiencies: {
			languages: [],
			tools: [{ id: 'zindra-tool-thieves', name: "Thieves' tools", source: { kind: 'class' } }]
		},
		currency: { gp: { amount: 6 }, sp: { amount: 3 } },
		roleplay: {},
		inventory: [
			{
				id: 'zindra-item-shortbow',
				category: 'weapons',
				name: 'Shortbow',
				equipped: true,
				notes: shortbowRoll
			},
			{
				id: 'zindra-item-arrows',
				category: 'other',
				name: 'Arrows',
				quantity: 20
			},
			{
				id: 'zindra-item-leather',
				category: 'armorShields',
				name: 'Leather armor',
				equipped: true,
				notes: 'AC 14 including Dexterity.'
			},
			{
				id: 'zindra-item-picks',
				category: 'other',
				name: "Locksmith's picks",
				equipped: true,
				notes: inspectLock
			},
			{
				id: 'zindra-item-wax',
				category: 'other',
				name: 'Soft wax',
				notes: 'For taking an impression of a key or a maker’s mark.'
			}
		],
		runtimeActions: [
			{
				id: 'zindra-action-shortbow',
				name: 'Shortbow',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 320 ft',
				notes: shortbowRoll,
				source: { kind: 'item', id: 'zindra-item-shortbow' }
			},
			{
				id: 'zindra-action-inspect-lock',
				name: 'Inspect tampered lock',
				timing: 'action',
				category: 'effect',
				target: 'One lock or latch within 5 ft',
				notes: inspectLock,
				source: { kind: 'item', id: 'zindra-item-picks' }
			},
			{
				id: 'zindra-action-helpful',
				name: 'Helpful',
				timing: 'bonusAction',
				category: 'effect',
				notes: helpful,
				source: { kind: 'feature', id: 'zindra-feat-helpful' }
			},
			{
				id: 'zindra-action-cunning-action',
				name: 'Cunning Action',
				timing: 'bonusAction',
				category: 'effect',
				target: 'Self',
				notes: cunningAction,
				source: { kind: 'feature', id: 'zindra-feat-cunning-action' }
			}
		],
		notes: [
			{
				id: 'zindra-note-hook',
				title: 'Replaced padlock',
				body: 'Spots a freshly replaced padlock on the vault gate and recognizes the locksmith’s mark.',
				kind: 'quick'
			}
		]
	}
};

export const npcBram5e2014: CharacterDocument5e2014 = {
	...baseEnvelope('char-002'),
	systemData: {
		provenance: { source: 'local' },
		identity: {
			name: 'Bram (NPC)',
			ancestryLineage: 'Human',
			description: 'Caravan guard.'
		},
		level: 1,
		abilities: emptyAbilities(),
		saves: {},
		skills: {},
		combat: {
			hitDice: { total: '1d8', remaining: '1d8' },
			armorClass: 15,
			hitPoints: { max: 11, current: 11 }
		},
		race: { name: 'Human' },
		classes: [{ name: 'Caravan Guard', level: 1 }],
		features: [],
		proficiencies: { languages: [], tools: [] },
		currency: { gp: { amount: 1 }, sp: { amount: 5 } },
		roleplay: {},
		inventory: [
			{
				id: 'bram-item-spear',
				category: 'weapons',
				name: 'Spear',
				equipped: true,
				notes: '+4 to hit; 1d6+2 piercing (5 ft or thrown 20/60 ft).'
			},
			{
				id: 'bram-item-manifest',
				category: 'other',
				name: 'Waxed delivery manifest',
				notes: 'The destination is crossed out. The ink is still wet.'
			}
		],
		runtimeActions: [
			{
				id: 'bram-action-spear',
				name: 'Spear',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft or 20/60 ft',
				notes: '+4 to hit; 1d6+2 piercing.',
				source: { kind: 'item', id: 'bram-item-spear' }
			}
		],
		notes: [
			{
				id: 'bram-note-hook',
				title: 'Delivery manifest',
				body: 'Carrying a waxed delivery manifest — someone has crossed out the destination.',
				kind: 'quick'
			}
		]
	}
};

export const wizard5e2014: CharacterDocument5e2014 = {
	meta: {
		id: 'char-5e-2014-wizard',
		schemaVersion: CHARACTER_DATA_VERSION_5E2014,
		createdAt: WIZARD_PROOF_TIMESTAMP,
		updatedAt: WIZARD_PROOF_TIMESTAMP
	},
	system: {
		id: SYSTEM_ID_5E2014,
		version: RULES_VERSION_5E2014
	},
	systemData: {
		provenance: { source: 'local' },
		identity: {
			name: 'Tamsin Fen (Player)',
			ancestryLineage: 'High Elf',
			background: 'Sage',
			alignment: 'Neutral Good',
			appearance: 'Ink-smudged cuffs, silver spectacles, and a salt-stained traveling cloak.',
			description: 'Archivist-mage who maps flooded vaults and labels every odd key she finds.'
		},
		level: 3,
		proficiencyBonus: 2,
		abilities: {
			str: { score: 8 },
			dex: { score: 14 },
			con: { score: 14 },
			int: { score: 16 },
			wis: { score: 13 },
			cha: { score: 10 }
		},
		saves: {
			int: { proficient: true },
			wis: { proficient: true }
		},
		skills: {
			Arcana: { proficient: true },
			History: { proficient: true },
			Insight: { proficient: true },
			Investigation: { proficient: true },
			Perception: { proficient: true }
		},
		combat: {
			armorClass: 12,
			initiative: 2,
			speed: 30,
			hitPoints: {
				max: 20,
				current: 20,
				temp: 0
			},
			hitDice: {
				total: '3d6',
				remaining: '3d6'
			},
			deathSaves: {
				successes: 0,
				failures: 0
			},
			senses: {
				passivePerception: 13,
				darkvision: 60
			}
		},
		annotations: {
			combat: {
				armorClass: {
					_annotations: {
						'tamsin-ac-mage-armor': {
							id: 'tamsin-ac-mage-armor',
							origin: 'user',
							kind: 'note',
							text: 'AC 15 while Mage Armor is active (8 hours).'
						}
					}
				}
			}
		},
		race: {
			name: 'Elf',
			subrace: 'High Elf',
			size: 'Medium',
			speed: 30,
			traits: [
				{ featureId: 'tamsin-trait-darkvision', name: 'Darkvision (60 ft)' },
				{ featureId: 'tamsin-trait-fey-ancestry', name: 'Fey Ancestry' },
				{ featureId: 'tamsin-trait-keen-senses', name: 'Keen Senses (Perception)' },
				{ featureId: 'tamsin-trait-trance', name: 'Trance (4-hour rest)' }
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
				name: 'Wizard',
				level: 3,
				subclass: 'Evocation',
				hitDie: 'd6',
				features: [{ featureId: 'tamsin-class-spellcasting', name: 'Spellcasting' }],
				spellcasting: {
					ability: 'int'
				}
			}
		],
		features: [
			{
				id: 'tamsin-feat-arcane-recovery',
				name: 'Arcane Recovery',
				summary:
					'Once per day on a short rest, recover expended spell slots totaling up to 2 levels.'
			},
			{
				id: 'tamsin-feat-sculpt-spells',
				name: 'Sculpt Spells',
				summary:
					'Protect up to 1 + spell level visible allies from your evocation spells; they succeed on the save and take no damage if the spell deals half damage on a success.'
			},
			{
				id: 'tamsin-feat-researcher',
				name: 'Researcher',
				summary:
					'When a lore fact escapes you, you usually know which archive, map, or scholar holds it.'
			}
		],
		proficiencies: {
			languages: [
				{ id: 'tamsin-lang-common', name: 'Common', source: { kind: 'ancestry' } },
				{ id: 'tamsin-lang-elvish', name: 'Elvish', source: { kind: 'ancestry' } },
				{ id: 'tamsin-lang-draconic', name: 'Draconic', source: { kind: 'ancestry' } },
				{ id: 'tamsin-lang-dwarvish', name: 'Dwarvish', source: { kind: 'background' } },
				{ id: 'tamsin-lang-primordial', name: 'Primordial', source: { kind: 'background' } }
			],
			tools: []
		},
		currency: {
			gp: { amount: 24 },
			sp: { amount: 15 },
			cp: { amount: 8 }
		},
		inventory: [
			{
				id: 'tamsin-item-dagger',
				category: 'weapons',
				name: 'Dagger',
				quantity: 1,
				equipped: true,
				notes: '+4 to hit; 1d4+2 piercing (finesse, light, thrown 20/60 ft).'
			},
			{
				id: 'tamsin-item-quarterstaff',
				category: 'weapons',
				name: 'Quarterstaff',
				quantity: 1,
				equipped: true,
				notes: '+1 to hit; 1d6-1 bludgeoning (1d8-1 two-handed). Walking stick and probe.'
			},
			{
				id: 'tamsin-item-focus',
				category: 'other',
				name: 'Arcane focus crystal',
				quantity: 1,
				equipped: true,
				notes: 'Worn on a leather cord. Replaces non-costly spell components.'
			},
			{
				id: 'tamsin-item-bag-of-holding',
				category: 'other',
				name: 'Bag of Holding',
				quantity: 1,
				equipped: true,
				notes:
					'Holds up to 500 lb (64 cu ft); always weighs 15 lb. Retrieving an item takes an action.'
			},
			{
				id: 'tamsin-item-spellbook',
				category: 'other',
				name: 'Spellbook',
				quantity: 1,
				equipped: true,
				notes:
					'Wax-sealed ledger holding 12 learned spells (8 1st-level and 2 2nd-level from training, plus 2 extra 2nd-level spells copied during archive work).'
			},
			{
				id: 'tamsin-item-chalk',
				category: 'other',
				name: 'Alchemist chalk',
				quantity: 3,
				notes: 'In belt pouch. White, ochre, and blue sticks for marking corridors.'
			},
			{
				id: 'tamsin-item-tinderbox',
				category: 'other',
				name: 'Candle & tinderbox',
				quantity: 1,
				notes: 'In belt pouch. Waxed flint kit and two 1-hour candle stubs.'
			},
			{
				id: 'tamsin-item-spyglass',
				category: 'other',
				name: 'Cracked spyglass',
				quantity: 1,
				notes: 'In Bag of Holding. Magnifies 2x; hairline crack blurs the left edge.'
			},
			{
				id: 'tamsin-item-brass-key',
				category: 'other',
				name: "Ferryman's brass key",
				quantity: 1,
				notes: 'In Bag of Holding. Heavy brass key stamped with an oar; tooth is freshly filed.'
			},
			{
				id: 'tamsin-item-ink-quill',
				category: 'other',
				name: 'Glass inkwell & quill',
				quantity: 1,
				notes: 'In belt pouch. Waterproof squid-ink vial and spare goose quills.'
			},
			{
				id: 'tamsin-item-salve',
				category: 'other',
				name: "Healer's salve",
				quantity: 2,
				notes: 'In belt pouch. Herbal tin to clean scrapes and bind small wounds.'
			},
			{
				id: 'tamsin-item-pearl',
				category: 'other',
				name: 'Pearl (100 gp)',
				quantity: 1,
				value: '100 gp',
				notes: 'In Bag of Holding. Wrapped in velvet for casting Identify.'
			},
			{
				id: 'tamsin-item-rations',
				category: 'other',
				name: 'Rations (days)',
				quantity: 3,
				notes: 'In Bag of Holding. Hardtack, dried figs, and waxed tea packets.'
			},
			{
				id: 'tamsin-item-wax-cylinder',
				category: 'other',
				name: 'Sealed wax cylinder',
				quantity: 1,
				notes: 'In Bag of Holding. Hollow brass tube holding dry blank parchment sheets.'
			},
			{
				id: 'tamsin-item-bell-twine',
				category: 'other',
				name: 'Silvered bell & twine',
				quantity: 1,
				notes: 'In Bag of Holding. 30 ft of waxed string and a tiny bell for tripwires.'
			},
			{
				id: 'tamsin-item-tide-map',
				category: 'other',
				name: 'Tide-stained map',
				quantity: 1,
				notes:
					'In Bag of Holding. Lower-vault sketch marking high-water lines and collapsed stairs.'
			}
		],
		spellcasting: {
			ability: 'int',
			spellSaveDC: 13,
			spellAttackBonus: 5,
			slots: {
				'1': { max: 4, used: 0 },
				'2': { max: 2, used: 0 }
			},
			spells: [
				{
					spellId: 'tamsin-spell-fire-bolt',
					name: 'Fire Bolt',
					level: 0,
					notes: 'Action · 120 ft · +5 spell attack · 1d10 fire. Ignites unattended flammables.'
				},
				{
					spellId: 'tamsin-spell-mage-hand',
					name: 'Mage Hand',
					level: 0,
					notes: 'Action · 30 ft · Spectral hand lifts up to 10 lb or opens unlocked containers.'
				},
				{
					spellId: 'tamsin-spell-minor-illusion',
					name: 'Minor Illusion',
					level: 0,
					notes:
						'Action · 30 ft · Quiet sound or 5-ft static image for 1 min (Investigation DC 13).'
				},
				{
					spellId: 'tamsin-spell-ray-of-frost',
					name: 'Ray of Frost',
					level: 0,
					notes: 'Action · 60 ft · +5 spell attack · 1d8 cold and slows target speed by 10 ft.'
				},
				{
					spellId: 'tamsin-spell-grease',
					name: 'Grease',
					level: 1,
					prepared: true,
					notes: 'Action · 60 ft · 10-ft slick square for 1 min; DEX save DC 13 or fall prone.'
				},
				{
					spellId: 'tamsin-spell-mage-armor',
					name: 'Mage Armor',
					level: 1,
					prepared: true,
					notes: 'Action · Touch · Unarmored target gets AC 13 + DEX (15 for Tamsin) for 8 hr.'
				},
				{
					spellId: 'tamsin-spell-magic-missile',
					name: 'Magic Missile',
					level: 1,
					prepared: true,
					notes:
						'Action · 120 ft · 3 darts auto-hit creatures you can see for 1d4+1 force each (split or focus).'
				},
				{
					spellId: 'tamsin-spell-shield',
					name: 'Shield',
					level: 1,
					prepared: true,
					notes:
						'Reaction when hit by an attack or targeted by Magic Missile · +5 AC until your next turn and blocks Magic Missile.'
				},
				{
					spellId: 'tamsin-spell-comprehend-languages',
					name: 'Comprehend Languages',
					level: 1,
					prepared: false,
					notes:
						'Ritual only while unprepared (10 min) · Understand literal meaning of spoken or touched written languages for 1 hr.'
				},
				{
					spellId: 'tamsin-spell-detect-magic',
					name: 'Detect Magic',
					level: 1,
					prepared: false,
					notes:
						'Ritual only while unprepared (10 min) · Sense magic within 30 ft and its school (conc. 10 min).'
				},
				{
					spellId: 'tamsin-spell-feather-fall',
					name: 'Feather Fall',
					level: 1,
					prepared: false,
					notes:
						'Prepare to cast · Reaction · 60 ft · Up to 5 falling creatures descend 60 ft/round safely for 1 min.'
				},
				{
					spellId: 'tamsin-spell-identify',
					name: 'Identify',
					level: 1,
					prepared: false,
					notes:
						'Ritual only while unprepared (11 min) · Touch an item to learn its magic properties (needs 100 gp pearl).'
				},
				{
					spellId: 'tamsin-spell-misty-step',
					name: 'Misty Step',
					level: 2,
					prepared: true,
					notes:
						'Bonus action · Teleport up to 30 ft to a visible unoccupied spot. Same turn: only cantrips with 1-action casting time.'
				},
				{
					spellId: 'tamsin-spell-shatter',
					name: 'Shatter',
					level: 2,
					prepared: true,
					notes:
						'Action · 60 ft · 10-ft radius blast; CON save DC 13, 3d8 thunder (half on save). Loud.'
				},
				{
					spellId: 'tamsin-spell-invisibility',
					name: 'Invisibility',
					level: 2,
					prepared: false,
					notes:
						'Prepare to cast · Action · Touch · Target turns invisible up to 1 hr (conc.); ends on attack or spell.'
				},
				{
					spellId: 'tamsin-spell-knock',
					name: 'Knock',
					level: 2,
					prepared: false,
					notes:
						'Prepare to cast · Action · 60 ft · Opens one lock or suppresses Arcane Lock 10 min; loud to 300 ft.'
				}
			]
		},
		runtimeActions: [
			{
				id: 'tamsin-action-fire-bolt',
				name: 'Fire Bolt',
				timing: 'action',
				category: 'attack',
				target: 'One creature or object within 120 ft',
				notes: 'Cantrip (no slot) · +5 spell attack · 1d10 fire. Ignites unattended flammables.',
				source: { kind: 'spell', id: 'tamsin-spell-fire-bolt' }
			},
			{
				id: 'tamsin-action-magic-missile',
				name: 'Magic Missile',
				timing: 'action',
				category: 'attack',
				target: 'Up to 3 visible creatures within 120 ft',
				notes:
					'1st-level slot · 3 darts auto-hit creatures you can see for 1d4+1 force each (split or focus).',
				source: { kind: 'spell', id: 'tamsin-spell-magic-missile' }
			},
			{
				id: 'tamsin-action-ray-of-frost',
				name: 'Ray of Frost',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 60 ft',
				notes:
					'Cantrip (no slot) · +5 spell attack · 1d8 cold and slows target speed by 10 ft until your next turn.',
				source: { kind: 'spell', id: 'tamsin-spell-ray-of-frost' }
			},
			{
				id: 'tamsin-action-mage-hand',
				name: 'Mage Hand',
				timing: 'action',
				category: 'effect',
				target: 'Point or unlocked object within 30 ft',
				notes: 'Cantrip (no slot) · Spectral hand lifts up to 10 lb or opens unlocked containers.',
				source: { kind: 'spell', id: 'tamsin-spell-mage-hand' }
			},
			{
				id: 'tamsin-action-minor-illusion',
				name: 'Minor Illusion',
				timing: 'action',
				category: 'effect',
				target: 'Point within 30 ft',
				notes:
					'Cantrip (no slot) · Quiet sound or 5-ft static image for 1 min (Investigation DC 13).',
				source: { kind: 'spell', id: 'tamsin-spell-minor-illusion' }
			},
			{
				id: 'tamsin-action-grease',
				name: 'Grease',
				timing: 'action',
				category: 'effect',
				target: '10-ft square within 60 ft',
				notes: '1st-level slot · Slick ground for 1 min; DEX save DC 13 or fall prone.',
				source: { kind: 'spell', id: 'tamsin-spell-grease' }
			},
			{
				id: 'tamsin-action-mage-armor',
				name: 'Mage Armor',
				timing: 'action',
				category: 'effect',
				target: 'One willing unarmored creature within touch',
				notes: '1st-level slot · Target gets AC 13 + DEX (15 for Tamsin) for 8 hr.',
				source: { kind: 'spell', id: 'tamsin-spell-mage-armor' }
			},
			{
				id: 'tamsin-action-shatter',
				name: 'Shatter',
				timing: 'action',
				category: 'effect',
				target: 'Creatures and objects in 10-ft radius within 60 ft',
				notes: '2nd-level slot · CON save DC 13, 3d8 thunder (half on save). Loud.',
				source: { kind: 'spell', id: 'tamsin-spell-shatter' }
			},
			{
				id: 'tamsin-action-dagger',
				name: 'Dagger',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft or 20/60 ft',
				notes: '+4 to hit; 1d4+2 piercing (finesse, light, thrown).',
				source: { kind: 'item', id: 'tamsin-item-dagger' }
			},
			{
				id: 'tamsin-action-quarterstaff',
				name: 'Quarterstaff',
				timing: 'action',
				category: 'attack',
				target: 'One creature within 5 ft',
				notes: '+1 to hit; 1d6-1 bludgeoning (1d8-1 two-handed). Walking stick and probe.',
				source: { kind: 'item', id: 'tamsin-item-quarterstaff' }
			},
			{
				id: 'tamsin-action-bag-of-holding',
				name: 'Retrieve item — Bag of Holding',
				timing: 'action',
				category: 'other',
				target: 'One stored item inside the bag',
				notes: 'Retrieve one stowed item from the Bag of Holding (see Other Gear for contents).',
				source: { kind: 'item', id: 'tamsin-item-bag-of-holding' }
			},
			{
				id: 'tamsin-action-misty-step',
				name: 'Misty Step',
				timing: 'bonusAction',
				category: 'effect',
				target: 'Self (visible unoccupied space within 30 ft)',
				notes:
					'2nd-level slot · Teleport up to 30 ft to a visible spot. Same turn: only cantrips with 1-action casting time.',
				source: { kind: 'spell', id: 'tamsin-spell-misty-step' }
			},
			{
				id: 'tamsin-action-shield',
				name: 'Shield',
				timing: 'reaction',
				category: 'effect',
				target: 'Self (when hit by an attack or targeted by Magic Missile)',
				notes: '1st-level slot · +5 AC until your next turn and blocks Magic Missile.',
				source: { kind: 'spell', id: 'tamsin-spell-shield' }
			},
			{
				id: 'tamsin-action-comprehend-languages',
				name: 'Comprehend Languages',
				timing: 'other',
				category: 'effect',
				target: 'Self',
				notes:
					'Ritual only while unprepared (10 min, no slot) · Understand literal meaning of spoken or touched written languages for 1 hr.',
				source: { kind: 'spell', id: 'tamsin-spell-comprehend-languages' }
			},
			{
				id: 'tamsin-action-detect-magic',
				name: 'Detect Magic',
				timing: 'other',
				category: 'effect',
				target: 'Self (30-ft aura)',
				notes:
					'Ritual only while unprepared (10 min, no slot) · Sense magic within 30 ft and its school (conc. 10 min).',
				source: { kind: 'spell', id: 'tamsin-spell-detect-magic' }
			},
			{
				id: 'tamsin-action-identify',
				name: 'Identify',
				timing: 'other',
				category: 'effect',
				target: 'One touched object or creature',
				notes:
					'Ritual only while unprepared (11 min, no slot) · Learn an item’s magic properties (needs 100 gp pearl).',
				source: { kind: 'spell', id: 'tamsin-spell-identify' }
			}
		],
		collectionPins: {
			runtimeActions: [
				'tamsin-action-fire-bolt',
				'tamsin-action-magic-missile',
				'tamsin-action-shield'
			],
			spells: ['tamsin-spell-grease', 'tamsin-spell-shatter'],
			inventory: ['tamsin-item-bag-of-holding', 'tamsin-item-focus', 'tamsin-item-spellbook']
		},
		roleplay: {
			motives: {
				body: 'Recover the missing tidal ledgers before the lower archive floods for good.'
			},
			personalityTraits: {
				body: 'Labels every key and sketch before stowing it away.'
			},
			ideals: {
				body: 'Useful records belong in open hands, not locked behind tolls.'
			},
			bonds: {
				body: 'The ferryman owed me safe passage and left me his spare brass key.'
			},
			flaws: {
				body: 'Checks one more shelf even when the water is already rising.'
			}
		},
		notes: [
			{
				id: 'tamsin-note-clue',
				title: 'Ferryman clue',
				body: 'The ferryman left his brass key in my Bag of Holding and whispered: "Check the sealed case above the flooded stairs before high tide."',
				kind: 'quick'
			}
		]
	}
};

export const playerHeroes5e2014: CharacterDocument5e2014[] = [
	fighter5e2014,
	rogue5e2014,
	barbarian5e2014,
	cleric5e2014,
	wizard5e2014
];

export const playerNpcs5e2014: CharacterDocument5e2014[] = [
	npcBryltin5e2014,
	npcZindra5e2014,
	npcBram5e2014
];

export const playerRoster5e2014: CharacterDocument5e2014[] = [
	...playerHeroes5e2014,
	...playerNpcs5e2014
];
