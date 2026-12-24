import { create5e2024Character } from '../schema/system-5e2024';

const fixtureTime = '2026-10-16T00:00:00.000Z';
const dependencies = (id: string) => ({ createId: () => id, nowIso: () => fixtureTime });

export const representativeCharacter5e2024 = create5e2024Character(
	{
		name: 'Mira — 2024 Representative',
		systemData: {
			identity: {
				species: 'Human',
				background: 'Sage',
				appearance: 'Ink-stained hands and a blue traveling cloak.'
			},
			classes: [
				{
					id: 'mira-wizard',
					name: 'Wizard',
					level: 4,
					subclass: 'Evoker',
					detail: 'Manually authored example, not a validated build.'
				}
			],
			combat: {
				hitPoints: { current: 22, max: 28, temp: 0 },
				armorClass: 14,
				initiative: 2,
				hitDice: '4d6',
				heroicInspiration: true,
				size: 'Medium',
				passivePerception: 12,
				movement: { walk: 30 },
				deathSaves: { successes: 0, failures: 0 }
			},
			abilities: {
				str: { score: 10, modifier: 0 },
				dex: { score: 14, modifier: 2 },
				con: { score: 14, modifier: 2 },
				int: { score: 18, modifier: 4 },
				wis: { score: 12, modifier: 1 },
				cha: { score: 10, modifier: 0 }
			},
			proficiencyBonus: 2,
			saves: { int: { proficient: true, bonus: 6 }, wis: { proficient: true, bonus: 3 } },
			skills: { arcana: { proficient: true, bonus: 6 }, history: { proficient: true, bonus: 6 } },
			training: { weapons: 'Daggers, quarterstaffs' },
			languages: [
				{ id: 'mira-common', name: 'Common' },
				{ id: 'mira-elvish', name: 'Elvish' }
			],
			tools: [{ id: 'mira-calligraphy', name: "Calligrapher's Supplies" }],
			features: [
				{
					id: 'mira-feature',
					name: 'Archive recall',
					context: 'Table feature',
					detail: 'Remember a useful detail about an archive visited before.'
				}
			],
			traits: [
				{
					id: 'mira-trait',
					name: 'Curious',
					context: 'Personal trait',
					detail: 'Always asks one more question.'
				}
			],
			feats: [
				{
					id: 'mira-feat',
					name: 'Scholar',
					context: 'Authored example',
					detail: 'Discuss the exact benefit with the table.'
				}
			],
			currency: { cp: 5, sp: 12, gp: 37 },
			roleplay: {
				personality: 'Writes down every new name.',
				ideals: 'Knowledge should be shared.',
				bonds: 'The city archive.',
				flaws: 'Cannot resist a sealed door.',
				backstory: 'Left the archive to locate a missing volume.'
			},
			spellcasting: {
				ability: 'int',
				saveDC: 14,
				attackBonus: 6,
				slots: { '1': { used: 1, max: 4 }, '2': { used: 0, max: 3 } }
			},
			spells: [
				{
					id: 'mira-light',
					name: 'Light',
					level: 0,
					prepared: true,
					detail: 'A useful light for reading.'
				},
				{
					id: 'mira-shield',
					name: 'Shield',
					level: 1,
					prepared: true,
					detail: 'Consult the spell text for the reaction trigger and duration.'
				}
			],
			fieldNotes: {
				'/systemData/identity/species': [
					{
						id: 'mira-species-reference',
						origin: 'source',
						kind: 'reference',
						name: 'Character species',
						ref: {
							sourceId: 'dnd5e-2024.srd-5-2-1',
							kind: 'pdf',
							locator: { page: 83, url: '/docs/ext/5e2024/SRD_CC_v5.2.1.pdf' }
						}
					}
				]
			},
			inventory: [
				{
					id: 'mira-staff',
					name: 'Quarterstaff',
					category: 'weapons',
					quantity: 1,
					equipped: true,
					detail: 'Walking stick and reliable backup.'
				},
				{ id: 'mira-armor', name: 'Leather armor', category: 'armorShields', equipped: true },
				{
					id: 'mira-pack',
					name: 'Travel pack',
					category: 'other',
					quantity: 1,
					annotations: [
						{
							id: 'mira-pack-note',
							kind: 'note',
							origin: 'user',
							text: 'The map is in the outer pocket.'
						}
					]
				}
			],
			runtimeActions: [
				{
					id: 'mira-strike',
					source: { kind: 'item', id: 'mira-staff' },
					name: 'Quarterstaff strike',
					timing: 'action',
					detail: 'Authored example: +4 to hit; 1d6 + 2 bludgeoning.'
				},
				{
					id: 'mira-assist',
					name: 'Help an ally',
					timing: 'action',
					detail: 'Describe how I help.'
				},
				{
					id: 'mira-escape',
					name: 'Quick escape',
					timing: 'bonusAction',
					detail: 'Example ability granted by our table; track its limits manually.'
				},
				{
					id: 'mira-retaliate',
					name: 'Opportunity Attack',
					timing: 'reaction',
					detail: 'Check the trigger before using my Reaction.'
				}
			],
			notes: [
				{ id: 'mira-note', title: 'Next session', body: 'Ask the archivist about the sealed door.' }
			],
			collectionPins: { inventory: ['mira-pack'], runtimeActions: ['mira-retaliate'] }
		}
	},
	dependencies('char-5e-2024-representative')
);

export const sparseCharacter5e2024 = create5e2024Character(
	{
		name: 'Pip — 2024 Sparse',
		systemData: {
			combat: { hitPoints: { current: 8 }, armorClass: 12 },
			runtimeActions: [
				{
					id: 'pip-action',
					name: 'Spear thrust',
					timing: 'action',
					detail: 'Authored example: +3 to hit, 1d6 + 1 piercing.'
				}
			],
			notes: [{ id: 'pip-note', body: 'Guide the party to the old bridge.' }]
		}
	},
	dependencies('char-5e-2024-sparse')
);

export const saturatedCharacter5e2024 = create5e2024Character(
	{
		name: '2024 Saturated Adventurer',
		systemData: {
			...representativeCharacter5e2024.systemData,
			identity: {
				...representativeCharacter5e2024.systemData.identity,
				name: '2024 Saturated Adventurer'
			},
			features: Array.from({ length: 18 }, (_, index) => ({
				id: `dense-feature-${index}`,
				name: `Practice feature ${index + 1}`,
				context: index % 2 ? 'Class' : 'General',
				detail: 'Authored stress fixture; no rules automation.'
			})),
			spells: Array.from({ length: 40 }, (_, index) => ({
				id: `dense-spell-${index}`,
				name: `Practice spell ${index + 1}`,
				level: index % 10,
				prepared: index % 3 === 0,
				detail: 'Authored spell for retrieval and editing checks.'
			})),
			inventory: [
				...representativeCharacter5e2024.systemData.inventory,
				...Array.from({ length: 15 }, (_, index) => ({
					id: `dense-item-${index}`,
					name: `Expedition item ${index + 1}`,
					category: 'other' as const,
					quantity: index + 1
				}))
			],
			collectionPins: {
				...representativeCharacter5e2024.systemData.collectionPins,
				features: ['dense-feature-15'],
				spells: ['dense-spell-27']
			}
		}
	},
	dependencies('char-5e-2024-saturated')
);

export const playerMira5e2024 = create5e2024Character(
	{
		name: 'Mira (Player)',
		systemData: {
			identity: {
				species: 'Human',
				background: 'Sage',
				alignment: 'Neutral Good',
				appearance: 'Ink-stained hands, brass compass on a lanyard, and a blue traveling cloak.'
			},
			classes: [
				{
					id: 'mira-wizard',
					name: 'Wizard',
					level: 3,
					subclass: 'Evoker',
					detail: 'Archive researcher ready for an immediate one-shot.'
				}
			],
			combat: {
				hitPoints: { current: 20, max: 20, temp: 0 },
				armorClass: 12,
				initiative: 2,
				hitDice: '3d6',
				heroicInspiration: true,
				size: 'Medium',
				passivePerception: 13,
				movement: { walk: 30 },
				deathSaves: { successes: 0, failures: 0 }
			},
			abilities: {
				str: { score: 8 },
				dex: { score: 14 },
				con: { score: 14 },
				int: { score: 16 },
				wis: { score: 13 },
				cha: { score: 10 }
			},
			proficiencyBonus: 2,
			saves: { int: { proficient: true }, wis: { proficient: true } },
			skills: {
				arcana: { proficient: true },
				history: { proficient: true },
				investigation: { proficient: true },
				perception: { proficient: true }
			},
			training: { weapons: 'Simple weapons' },
			languages: [
				{ id: 'mira-common', name: 'Common' },
				{ id: 'mira-elvish', name: 'Elvish' },
				{ id: 'mira-draconic', name: 'Draconic' }
			],
			tools: [{ id: 'mira-calligraphy', name: "Calligrapher's Supplies" }],
			features: [
				{
					id: 'mira-arcane-recovery',
					name: 'Arcane Recovery',
					context: 'Wizard',
					detail:
						'Once per day on a short rest, recover expended spell slots totaling up to 2 levels.'
				},
				{
					id: 'mira-potent-cantrip',
					name: 'Potent Cantrip',
					context: 'Evoker',
					detail:
						'When you miss with a cantrip attack roll or a target succeeds on a save against your cantrip, it still takes half damage (no additional effects).'
				}
			],
			traits: [
				{
					id: 'mira-resourceful',
					name: 'Resourceful',
					context: 'Human',
					detail: 'Gain Heroic Inspiration after finishing a long rest.'
				}
			],
			feats: [
				{
					id: 'mira-magic-initiate',
					name: 'Magic Initiate (Wizard)',
					context: 'Sage Origin Feat',
					detail:
						'Grants 2 extra Wizard cantrips (Minor Illusion, Ray of Frost) and Mage Armor always prepared, castable once per long rest without a spell slot.'
				}
			],
			currency: { cp: 8, sp: 15, gp: 26 },
			roleplay: {
				personality: 'Writes down every new name and doorway mark.',
				ideals: 'Knowledge should be shared, not sealed away.',
				bonds: 'The city archive and its missing catalog volume.',
				flaws: 'Cannot walk past a sealed door without testing the latch.',
				backstory: 'Left the archive to locate a missing ledger before the vault floods.'
			},
			spellcasting: {
				ability: 'int',
				saveDC: 13,
				attackBonus: 5,
				slots: { '1': { used: 0, max: 4 }, '2': { used: 0, max: 2 } }
			},
			spells: [
				{
					id: 'mira-fire-bolt',
					name: 'Fire Bolt',
					level: 0,
					detail:
						'Action · 120 ft · +5 spell attack · 1d10 fire (Potent Cantrip: half damage on a miss). Ignites unattended flammables.'
				},
				{
					id: 'mira-light',
					name: 'Light',
					level: 0,
					detail: 'Action · Touch · Object sheds 20 ft bright / 20 ft dim light for 1 hr.'
				},
				{
					id: 'mira-mage-hand',
					name: 'Mage Hand',
					level: 0,
					detail: 'Action · 30 ft · Spectral hand lifts up to 10 lb or opens unlocked containers.'
				},
				{
					id: 'mira-minor-illusion',
					name: 'Minor Illusion',
					level: 0,
					detail:
						'Action · 30 ft · Quiet sound or 5-ft static image for 1 min (Investigation DC 13; Magic Initiate).'
				},
				{
					id: 'mira-ray-of-frost',
					name: 'Ray of Frost',
					level: 0,
					detail:
						'Action · 60 ft · +5 spell attack · 1d8 cold and -10 ft speed until your next turn (Potent Cantrip: half damage on a miss, no slow; Magic Initiate).'
				},
				{
					id: 'mira-magic-missile',
					name: 'Magic Missile',
					level: 1,
					prepared: true,
					detail:
						'Action · 120 ft · 3 darts auto-hit creatures you can see for 1d4+1 force each (split or focus).'
				},
				{
					id: 'mira-mage-armor',
					name: 'Mage Armor',
					level: 1,
					prepared: true,
					detail:
						'Action · Touch · Unarmored target gets AC 13 + DEX (15 for Mira) for 8 hr. Free 1/long rest via Magic Initiate (or spend a 1st-level slot).'
				},
				{
					id: 'mira-shield',
					name: 'Shield',
					level: 1,
					prepared: true,
					detail:
						'Reaction when hit by an attack or targeted by Magic Missile · +5 AC until your next turn and blocks Magic Missile.'
				},
				{
					id: 'mira-thunderwave',
					name: 'Thunderwave',
					level: 1,
					prepared: true,
					detail:
						'Action · 15-ft cube · CON save DC 13, 2d8 thunder + 10-ft push (half on save). Loud.'
				},
				{
					id: 'mira-detect-magic',
					name: 'Detect Magic',
					level: 1,
					prepared: false,
					detail:
						'Ritual only while unprepared (10 min, no slot) · Sense magic within 30 ft and its school (conc. 10 min).'
				},
				{
					id: 'mira-misty-step',
					name: 'Misty Step',
					level: 2,
					prepared: true,
					detail:
						'Bonus action · Teleport up to 30 ft to a visible unoccupied spot. One spell slot per turn.'
				},
				{
					id: 'mira-scorching-ray',
					name: 'Scorching Ray',
					level: 2,
					prepared: true,
					detail: 'Action · 120 ft · 3 rays (+5 spell attack each), 2d6 fire per hit.'
				}
			],
			fieldNotes: {
				'/systemData/combat/armorClass': [
					{
						id: 'mira-ac-mage-armor',
						origin: 'user',
						kind: 'note',
						text: 'AC 15 while Mage Armor is active (8 hours).'
					}
				]
			},
			inventory: [
				{
					id: 'mira-staff',
					name: 'Quarterstaff',
					category: 'weapons',
					quantity: 1,
					equipped: true,
					detail: '+1 to hit; 1d6-1 bludgeoning (1d8-1 two-handed). Walking stick and backup.'
				},
				{
					id: 'mira-focus',
					name: 'Arcane focus wand',
					category: 'other',
					quantity: 1,
					equipped: true,
					detail: 'Replaces non-costly spell components.'
				},
				{
					id: 'mira-spellbook',
					name: 'Spellbook',
					category: 'other',
					quantity: 1,
					equipped: true,
					detail: 'Blue cloth-bound ledger holding Mira’s prepared spells and rituals.'
				},
				{
					id: 'mira-pack',
					name: 'Travel pack',
					category: 'other',
					quantity: 1,
					detail: 'Bedroll, ink, quills, chalk, and 3 days rations.',
					annotations: [
						{
							id: 'mira-pack-note',
							kind: 'note',
							origin: 'user',
							text: 'The archive floor sketch is folded in the outer pocket.'
						}
					]
				},
				{
					id: 'mira-compass',
					name: 'Brass compass',
					category: 'other',
					quantity: 1,
					detail: 'Worn on a cord; its needle trembles near the sealed reading-room door.'
				},
				{
					id: 'mira-lantern',
					name: 'Hooded lantern & oil',
					category: 'other',
					quantity: 1,
					detail: '30 ft bright / 30 ft dim light for 6 hours per flask.'
				}
			],
			runtimeActions: [
				{
					id: 'mira-action-fire-bolt',
					source: { kind: 'spell', id: 'mira-fire-bolt' },
					name: 'Fire Bolt',
					timing: 'action',
					detail:
						'Cantrip (120 ft) · +5 spell attack · 1d10 fire (Potent Cantrip: half damage on a miss). Ignites unattended flammables.'
				},
				{
					id: 'mira-action-magic-missile',
					source: { kind: 'spell', id: 'mira-magic-missile' },
					name: 'Magic Missile',
					timing: 'action',
					detail:
						'1st-level slot (120 ft) · 3 darts auto-hit creatures you can see for 1d4+1 force each.'
				},
				{
					id: 'mira-action-ray-of-frost',
					source: { kind: 'spell', id: 'mira-ray-of-frost' },
					name: 'Ray of Frost',
					timing: 'action',
					detail:
						'Cantrip (60 ft) · +5 spell attack · 1d8 cold and -10 ft speed until your next turn (Potent Cantrip: half damage on a miss, no slow).'
				},
				{
					id: 'mira-action-light',
					source: { kind: 'spell', id: 'mira-light' },
					name: 'Light',
					timing: 'action',
					detail: 'Cantrip (Touch) · Object sheds 20 ft bright / 20 ft dim light for 1 hr.'
				},
				{
					id: 'mira-action-mage-hand',
					source: { kind: 'spell', id: 'mira-mage-hand' },
					name: 'Mage Hand',
					timing: 'action',
					detail: 'Cantrip (30 ft) · Spectral hand lifts up to 10 lb or opens unlocked containers.'
				},
				{
					id: 'mira-action-minor-illusion',
					source: { kind: 'spell', id: 'mira-minor-illusion' },
					name: 'Minor Illusion',
					timing: 'action',
					detail:
						'Cantrip (30 ft) · Quiet sound or 5-ft static image for 1 min (Investigation DC 13).'
				},
				{
					id: 'mira-action-mage-armor',
					source: { kind: 'spell', id: 'mira-mage-armor' },
					name: 'Mage Armor',
					timing: 'action',
					detail:
						'Free 1/long rest (Magic Initiate) or 1st-level slot (Touch) · Unarmored target gets AC 13 + DEX (15 for Mira) for 8 hr.'
				},
				{
					id: 'mira-action-thunderwave',
					source: { kind: 'spell', id: 'mira-thunderwave' },
					name: 'Thunderwave',
					timing: 'action',
					detail:
						'1st-level slot (15-ft cube) · CON save DC 13, 2d8 thunder + 10-ft push (half on save).'
				},
				{
					id: 'mira-action-scorching-ray',
					source: { kind: 'spell', id: 'mira-scorching-ray' },
					name: 'Scorching Ray',
					timing: 'action',
					detail: '2nd-level slot (120 ft) · 3 rays (+5 spell attack each), 2d6 fire per hit.'
				},
				{
					id: 'mira-action-staff',
					source: { kind: 'item', id: 'mira-staff' },
					name: 'Quarterstaff',
					timing: 'action',
					detail: 'Melee (5 ft) · +1 to hit; 1d6-1 bludgeoning (1d8-1 two-handed).'
				},
				{
					id: 'mira-action-misty-step',
					source: { kind: 'spell', id: 'mira-misty-step' },
					name: 'Misty Step',
					timing: 'bonusAction',
					detail: '2nd-level slot · Teleport up to 30 ft to a visible unoccupied spot.'
				},
				{
					id: 'mira-action-shield',
					source: { kind: 'spell', id: 'mira-shield' },
					name: 'Shield',
					timing: 'reaction',
					detail:
						'1st-level slot when hit or targeted by Magic Missile · +5 AC until next turn, blocks Magic Missile.'
				},
				{
					id: 'mira-action-detect-magic',
					source: { kind: 'spell', id: 'mira-detect-magic' },
					name: 'Detect Magic',
					timing: 'other',
					detail: 'Ritual only while unprepared (10 min, no slot) · Sense magic within 30 ft.'
				}
			],
			notes: [
				{
					id: 'mira-note-clue',
					title: 'Sealed reading room',
					body: 'Ask the archivist about the sealed door beneath the reading room — my brass compass needle pulls straight toward it.'
				}
			],
			collectionPins: {
				inventory: ['mira-pack', 'mira-spellbook'],
				runtimeActions: [
					'mira-action-fire-bolt',
					'mira-action-magic-missile',
					'mira-action-shield'
				],
				spells: ['mira-thunderwave', 'mira-scorching-ray']
			}
		}
	},
	dependencies('char-5e-2024-representative')
);
