import { describe, expect, it } from 'vitest';
import {
	applyCharacterImport,
	CHARACTER_EXPORT_KIND,
	CHARACTER_EXPORT_VERSION,
	createCharacterExportEnvelope,
	hydrate5e2014CharacterDocument,
	safeParse5e2014CharacterDocument,
	safeParse5e2024CharacterDocument,
	safeParseCharacterExportEnvelope,
	safeParseStoredCharacterDocuments
} from '../../schema';
import { shadowdarkDocumentSchema } from '../../schema/system-shadowdark';
import {
	filterGridContentListRows,
	GRID_CONTENT_LIST_PREVIEW_LIMIT
} from '$lib/ui/molecules/grid-content-list';
import {
	projectPrioritizedInventoryDenseCollectionRows,
	projectPrioritizedSpellDenseCollectionRows
} from '$lib/systems/dnd5e-2014/dense-collection-rows';
import { is5eRuntimeActionSourceValid } from '$lib/systems/dnd5e-2014/runtime-action-sources';
import { seedChars } from '../characters';
import {
	barbarian5e2014,
	cleric5e2014,
	fighter5e2014,
	npcBram5e2014,
	npcBryltin5e2014,
	npcZindra5e2014,
	playerHeroes5e2014,
	playerNpcs5e2014,
	rogue5e2014,
	wizard5e2014,
	WIZARD_PROOF_TIMESTAMP
} from '../characters-5e2014';
import { playerMira5e2024 } from '../characters-5e2024';
import { playerRosterShadowdark } from '../characters-shadowdark';

describe('curated one-shot player roster', () => {
	describe('D&D 2014 level 3 heroes', () => {
		const heroExpectations = [
			{
				character: fighter5e2014,
				id: 'char-5e-2014-fighter',
				className: 'Fighter',
				unpreparedRitualIds: [] as string[],
				actionableEquipmentIds: ['rowan-item-healers-kit']
			},
			{
				character: rogue5e2014,
				id: 'char-5e-2014-rogue',
				className: 'Rogue',
				unpreparedRitualIds: [] as string[],
				actionableEquipmentIds: ['sera-item-thieves-tools', 'sera-item-caltrops']
			},
			{
				character: barbarian5e2014,
				id: 'char-5e-2014-barbarian',
				className: 'Barbarian',
				unpreparedRitualIds: [] as string[],
				actionableEquipmentIds: [] as string[]
			},
			{
				character: cleric5e2014,
				id: 'char-5e-2014-cleric',
				className: 'Cleric',
				unpreparedRitualIds: [] as string[],
				actionableEquipmentIds: [] as string[]
			},
			{
				character: wizard5e2014,
				id: 'char-5e-2014-wizard',
				className: 'Wizard',
				unpreparedRitualIds: [
					'tamsin-spell-comprehend-languages',
					'tamsin-spell-detect-magic',
					'tamsin-spell-identify'
				],
				actionableEquipmentIds: ['tamsin-item-bag-of-holding']
			}
		];

		it.each(heroExpectations)(
			'validates $className ($id) with coherent level-3 stats, linked actions, gear, and clue',
			({ character, id, className, unpreparedRitualIds, actionableEquipmentIds }) => {
				expect(character.meta.id).toBe(id);
				expect(character.meta.createdAt).toBe(WIZARD_PROOF_TIMESTAMP);
				expect(character.systemData.level).toBe(3);
				expect(character.systemData.classes).toHaveLength(1);
				expect(character.systemData.classes[0]).toMatchObject({ name: className, level: 3 });

				expect(safeParse5e2014CharacterDocument(character).success).toBe(true);
				const hydrated = hydrate5e2014CharacterDocument(structuredClone(character));
				expect(hydrated.success).toBe(true);
				if (hydrated.success) expect(hydrated.data).toEqual(character);

				// Defenses, abilities, gear, and an authored clue note.
				expect(character.systemData.combat.hitPoints.max).toBeGreaterThan(0);
				expect(character.systemData.combat.hitPoints.current).toBe(
					character.systemData.combat.hitPoints.max
				);
				expect(character.systemData.combat.armorClass).toBeGreaterThanOrEqual(10);
				for (const key of ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const) {
					expect(character.systemData.abilities[key].score).toBeGreaterThanOrEqual(8);
				}
				expect(character.systemData.inventory.length).toBeGreaterThanOrEqual(5);
				expect(character.systemData.notes.length).toBeGreaterThanOrEqual(1);

				// Every runtime action has target, notes, and a valid source; pinned opening choices exist.
				const actions = character.systemData.runtimeActions;
				expect(actions.length).toBeGreaterThanOrEqual(4);
				expect(new Set(actions.map((action) => action.id)).size).toBe(actions.length);
				for (const action of actions) {
					expect(action.target?.trim().length).toBeGreaterThan(0);
					expect(action.notes?.trim().length).toBeGreaterThan(0);
					expect(action.source).toBeDefined();
					if (action.source)
						expect(is5eRuntimeActionSourceValid(character, action.source)).toBe(true);
				}

				const pinnedActions = character.systemData.collectionPins?.runtimeActions ?? [];
				expect(pinnedActions.length).toBeGreaterThanOrEqual(2);
				for (const pinId of pinnedActions) {
					expect(actions.some((action) => action.id === pinId)).toBe(true);
				}

				// Equipped weapons and explicit actionable equipment appear in Runtime Actions.
				const linkedItemIds = new Set(
					actions
						.filter((action) => action.source?.kind === 'item')
						.map((action) => action.source?.id)
				);
				const equippedWeaponIds = character.systemData.inventory
					.filter((item) => item.category === 'weapons' && item.equipped)
					.map((item) => item.id);
				expect(linkedItemIds).toEqual(new Set([...equippedWeaponIds, ...actionableEquipmentIds]));

				// For casters, every cantrip, prepared spell, and explicit unprepared ritual appears in Runtime Actions.
				const spells = character.systemData.spellcasting?.spells ?? [];
				if (spells.length > 0) {
					const ritualSet = new Set(unpreparedRitualIds);
					const linkedSpellIds = new Set(
						actions
							.filter((action) => action.source?.kind === 'spell')
							.map((action) => action.source?.id)
					);
					const expectedSpellIds = spells
						.filter(
							(spell) =>
								spell.level === 0 || spell.prepared === true || ritualSet.has(spell.spellId)
						)
						.map((spell) => spell.spellId);
					expect(linkedSpellIds).toEqual(new Set(expectedSpellIds));
				}
			}
		);

		it('keeps the Barbarian straightforward with accurate opening Greataxe and Rage reminders', () => {
			expect(barbarian5e2014.systemData.spellcasting).toBeUndefined();
			expect(barbarian5e2014.systemData.runtimeActions).toHaveLength(4);
			expect(barbarian5e2014.systemData.collectionPins?.runtimeActions).toEqual([
				'doran-action-greataxe',
				'doran-action-rage'
			]);
			const greataxe = barbarian5e2014.systemData.runtimeActions.find(
				(action) => action.id === 'doran-action-greataxe'
			);
			const rage = barbarian5e2014.systemData.runtimeActions.find(
				(action) => action.id === 'doran-action-rage'
			);
			expect(greataxe?.notes).toContain('attacks against you also have advantage');
			expect(rage?.notes).toContain('bludgeoning, piercing, and slashing');
		});

		it('keeps Fighter and Cleric runtime reminders accurate and non-stale', () => {
			const kit = fighter5e2014.systemData.runtimeActions.find(
				(action) => action.id === 'rowan-action-healers-kit'
			);
			expect(kit?.notes).not.toMatch(/10 left/i);

			const holdPerson = cleric5e2014.systemData.runtimeActions.find(
				(action) => action.id === 'maren-action-hold-person'
			);
			const channelDivinity = cleric5e2014.systemData.runtimeActions.find(
				(action) => action.id === 'maren-action-channel-divinity'
			);
			const guidingBolt = cleric5e2014.systemData.runtimeActions.find(
				(action) => action.id === 'maren-action-guiding-bolt'
			);
			expect(holdPerson?.notes).toMatch(/repeats WIS save at the end of each/i);
			expect(channelDivinity?.notes).toMatch(/flee for 1 min/i);
			expect(guidingBolt?.notes).toMatch(/before the end of your next turn/i);
			expect(cleric5e2014.systemData.collectionPins?.runtimeActions).toEqual([
				'maren-action-sacred-flame',
				'maren-action-healing-word',
				'maren-action-spiritual-weapon'
			]);
			expect(cleric5e2014.systemData.collectionPins?.spells).toEqual([
				'maren-spell-sacred-flame',
				'maren-spell-healing-word',
				'maren-spell-spiritual-weapon'
			]);
		});

		it('gives the Wizard a rich spellbook with prepared selection and searchable Bag of Holding curios', () => {
			const spells = wizard5e2014.systemData.spellcasting?.spells ?? [];
			expect(spells.filter((spell) => spell.level === 0)).toHaveLength(4);
			expect(spells.filter((spell) => spell.level === 1)).toHaveLength(8);
			expect(spells.filter((spell) => spell.level === 2)).toHaveLength(4);
			expect(spells.filter((spell) => spell.prepared === true)).toHaveLength(6);
			expect(spells.filter((spell) => spell.prepared === false)).toHaveLength(6);
			expect(spells.length).toBeGreaterThan(GRID_CONTENT_LIST_PREVIEW_LIMIT);

			const spellRows = projectPrioritizedSpellDenseCollectionRows(
				spells,
				new Set(wizard5e2014.systemData.collectionPins?.spells ?? [])
			);
			expect(spellRows.some((row) => row.pinned && row.badges?.includes('Prepared'))).toBe(true);

			const otherGearRows = projectPrioritizedInventoryDenseCollectionRows(
				wizard5e2014.systemData.inventory,
				'other',
				new Set(wizard5e2014.systemData.collectionPins?.inventory ?? [])
			);
			expect(otherGearRows.length).toBeGreaterThan(GRID_CONTENT_LIST_PREVIEW_LIMIT);
			expect(
				otherGearRows.findIndex((row) => row.identity === 'tamsin-item-brass-key')
			).toBeGreaterThanOrEqual(GRID_CONTENT_LIST_PREVIEW_LIMIT);

			const brassMatches = filterGridContentListRows(otherGearRows, 'brass key');
			expect(brassMatches.map((row) => row.identity)).toEqual(['tamsin-item-brass-key']);
			expect(brassMatches[0]?.detail).toContain('Bag of Holding');
		});
	});

	describe('sparse D&D 2014 GM NPCs', () => {
		const npcExpectations = [
			{ character: npcBryltin5e2014, id: 'char-bryltin', className: 'Warrior', level: 3 },
			{ character: npcZindra5e2014, id: 'char-zindra', className: 'Expert', level: 3 },
			{ character: npcBram5e2014, id: 'char-002', className: 'Caravan Guard', level: 1 }
		];

		it.each(npcExpectations)(
			'keeps $character.systemData.identity.name ($id) sparse with HP, AC, action, and hook',
			({ character, id, className, level }) => {
				expect(character.meta.id).toBe(id);
				expect(safeParse5e2014CharacterDocument(character).success).toBe(true);
				expect(character.systemData.level).toBe(level);
				expect(character.systemData.classes).toEqual([{ name: className, level }]);
				expect(character.systemData.combat.hitPoints.max).toBeGreaterThan(0);
				expect(character.systemData.combat.hitPoints.current).toBe(
					character.systemData.combat.hitPoints.max
				);
				expect(character.systemData.combat.armorClass).toBeGreaterThanOrEqual(10);
				expect(character.systemData.combat.hitDice).toEqual({
					total: `${level}d8`,
					remaining: `${level}d8`
				});
				expect(character.systemData.currency.gp?.amount).toBeGreaterThan(0);
				expect(character.systemData.currency.sp?.amount).toBeGreaterThan(0);
				const { inventory, runtimeActions, notes, spellcasting } = character.systemData;
				expect(inventory.length).toBeGreaterThanOrEqual(2);
				expect(runtimeActions.length).toBeGreaterThan(0);
				for (const action of runtimeActions) {
					expect(action.source).toBeDefined();
					expect(is5eRuntimeActionSourceValid(character, action.source!)).toBe(true);
				}
				expect(notes).toHaveLength(1);
				expect(spellcasting).toBeUndefined();
			}
		);
		it('keeps Bram minimal for the sparse guard scenario', () => {
			const data = npcBram5e2014.systemData;
			expect(data.inventory).toHaveLength(2);
			expect(data.runtimeActions).toHaveLength(1);
			for (const ability of Object.values(data.abilities)) expect(ability.score).toBeUndefined();
			expect(data.saves).toEqual({});
			expect(data.skills).toEqual({});
			expect(data.features).toEqual([]);
		});

		it.each([
			{
				character: npcBryltin5e2014,
				speed: 25,
				initiative: 1,
				actions: ['Warhammer', 'Defender', 'Second Wind']
			},
			{
				character: npcZindra5e2014,
				speed: 35,
				initiative: 3,
				actions: ['Shortbow', 'Inspect tampered lock', 'Helpful', 'Cunning Action']
			}
		])(
			'gives $character.systemData.identity.name a complete turn without a spellbook',
			({ character, speed, initiative, actions }) => {
				const data = character.systemData;
				expect(data.proficiencyBonus).toBe(2);
				for (const ability of Object.values(data.abilities))
					expect(ability.score).toBeGreaterThan(0);
				expect(data.combat).toMatchObject({ speed, initiative, senses: { passivePerception: 14 } });
				expect(data.runtimeActions.map((a) => a.name)).toEqual(actions);
				expect(data.runtimeActions[0]).toMatchObject({
					category: 'attack',
					timing: 'action',
					notes: expect.stringContaining('1d20 + 5')
				});
				for (const action of data.runtimeActions) {
					const source = action.source!;
					const text =
						source.kind === 'item'
							? data.inventory.find((item) => item.id === source.id)?.notes
							: data.features.find((feature) => feature.id === source.id)?.summary;
					expect(action.notes).toBeTruthy();
					expect(action.notes).toBe(text);
				}
			}
		);
	});

	describe('Shadowdark heroes and sparse companion', () => {
		const [vale, kestrel, orin, vesper, nell] = playerRosterShadowdark;

		it.each([vale, kestrel, orin, vesper])(
			'validates Shadowdark hero $systemData.identity.name with matching gear slots, spell capabilities, and note',
			(character) => {
				expect(shadowdarkDocumentSchema.safeParse(character).success).toBe(true);
				expect(character.systemData.currentHp).toBeGreaterThan(0);
				expect(character.systemData.maxHp).toBe(character.systemData.currentHp);
				expect(character.systemData.ac).toBeGreaterThanOrEqual(10);
				expect(character.systemData.capabilities.length).toBeGreaterThanOrEqual(3);
				expect(character.systemData.notes.length).toBeGreaterThanOrEqual(1);

				// Every known spell has a corresponding actionable capability.
				for (const spell of character.systemData.spells) {
					const matchingCapability = character.systemData.capabilities.find((cap) =>
						cap.name.toLowerCase().includes(spell.name.toLowerCase())
					);
					expect(matchingCapability, `Missing capability for spell ${spell.name}`).toBeDefined();
				}

				const usedSlots = character.systemData.gear.entries.reduce(
					(total, entry) => total + (entry.slots ?? 0),
					0
				);
				expect(usedSlots).toBeGreaterThan(0);
				expect(usedSlots).toBeLessThanOrEqual(character.systemData.gear.capacity ?? 0);

				const roundTrip = safeParseCharacterExportEnvelope(
					JSON.parse(JSON.stringify(createCharacterExportEnvelope([character])))
				);
				expect(roundTrip.success).toBe(true);
				if (roundTrip.success) expect(roundTrip.data.characters).toEqual([character]);
			}
		);

		it('authors accurate level-2 Shadowdark rules values across Vale, Kestrel, Orin, and Vesper', () => {
			// Vale: Hauler (15 + 2 CON = 17 slots), Level 2 Weapon Mastery (+2 -> +4 to hit, 1d8+2), one-handed longsword.
			expect(vale.systemData.gear.capacity).toBe(17);
			const valeSword = vale.systemData.capabilities.find(
				(cap) => cap.id === 'vale-longsword-strike'
			);
			expect(valeSword?.description).toContain('+4 to hit');
			expect(valeSword?.description).toContain('1d8+2');
			expect(valeSword?.description).not.toContain('1d10');

			// Kestrel: Halfling Stealthy (1/day) capability and +2 extra Backstab dice.
			expect(
				kestrel.systemData.capabilities.some((cap) => cap.id === 'kestrel-stealthy-action')
			).toBe(true);
			expect(
				kestrel.systemData.capabilities.find((cap) => cap.id === 'kestrel-dagger-strike')
					?.description
			).toContain('+2 extra weapon dice');

			// Orin: Level 2 Cure Wounds restores 2d6; Turn Undead specifies flee and fail-by-10+ destruction.
			expect(
				orin.systemData.capabilities.find((cap) => cap.id === 'orin-cast-cure')?.description
			).toContain('2d6');
			expect(
				orin.systemData.spells.find((spell) => spell.id === 'orin-spell-cure')?.description
			).toContain('2d6');
			const orinTurnCap = orin.systemData.capabilities.find((cap) => cap.id === 'orin-cast-turn');
			const orinTurnSpell = orin.systemData.spells.find((spell) => spell.id === 'orin-spell-turn');
			expect(orinTurnCap?.description).toContain('flee 5 rounds');
			expect(orinTurnCap?.description).toContain('fail by 10+');
			expect(orinTurnSpell?.description).toContain('fail by 10+');

			// Vesper: +4 spellcasting bonus (INT +3 + Farsight +1), Magic Missile advantage, Light capability, Sleep LV 2 + waking, DC 15 scroll learning.
			for (const spell of vesper.systemData.spells) {
				expect(spell.description).toContain('INT +4');
			}
			const missileCap = vesper.systemData.capabilities.find(
				(cap) => cap.id === 'vesper-cast-missile'
			);
			expect(missileCap?.description).toContain('INT +4 with advantage');
			expect(vesper.systemData.capabilities.some((cap) => cap.id === 'vesper-cast-light')).toBe(
				true
			);
			const sleepCap = vesper.systemData.capabilities.find((cap) => cap.id === 'vesper-cast-sleep');
			expect(sleepCap?.description).toContain('LV 2 or less');
			expect(sleepCap?.description).toContain('injury or vigorous shaking');
			expect(
				vesper.systemData.talents.find((talent) => talent.id === 'vesper-learning')?.description
			).toContain('DC 15 INT check');
		});

		it('keeps Nell Reed genuinely sparse while preserving whistle action and note', () => {
			expect(nell.meta.id).toBe('char-shadowdark-hireling');
			expect(shadowdarkDocumentSchema.safeParse(nell).success).toBe(true);
			expect(nell.systemData.currentHp).toBe(3);
			expect(nell.systemData.maxHp).toBeUndefined();
			expect(nell.systemData.ac).toBeUndefined();
			expect(nell.systemData.abilities).toBeUndefined();
			expect(nell.systemData.gear.entries).toEqual([]);
			expect(nell.systemData.capabilities).toHaveLength(1);
			expect(nell.systemData.notes).toHaveLength(1);
		});
	});

	describe('D&D 2024 playable hero Mira', () => {
		it('validates complete linked runtime actions, Evoker Potent Cantrip, Magic Initiate benefits, and backup round trip', () => {
			expect(playerMira5e2024.meta.id).toBe('char-5e-2024-representative');
			expect(playerMira5e2024.systemData.identity.name).toBe('Mira (Player)');
			expect(safeParse5e2024CharacterDocument(playerMira5e2024).success).toBe(true);
			expect(playerMira5e2024.systemData.classes?.[0]).toMatchObject({ name: 'Wizard', level: 3 });
			expect(playerMira5e2024.systemData.combat?.hitPoints).toMatchObject({ current: 20, max: 20 });
			expect(playerMira5e2024.systemData.notes.length).toBeGreaterThanOrEqual(1);

			// 3 Wizard cantrips + 2 Magic Initiate cantrips = 5 cantrips.
			const spells = playerMira5e2024.systemData.spells ?? [];
			const features = playerMira5e2024.systemData.features ?? [];
			expect(spells.filter((spell) => spell.level === 0)).toHaveLength(5);

			// Every runtime action links to an existing spell, item, or feature and carries actionable detail.
			const spellIds = new Set(spells.map((spell) => spell.id));
			const itemIds = new Set(playerMira5e2024.systemData.inventory.map((item) => item.id));
			const featureIds = new Set(features.map((feat) => feat.id));
			const actions = playerMira5e2024.systemData.runtimeActions;
			expect(new Set(actions.map((action) => action.id)).size).toBe(actions.length);
			for (const action of actions) {
				expect(action.detail?.trim().length).toBeGreaterThan(0);
				expect(action.source).toBeDefined();
				if (action.source?.kind === 'spell') expect(spellIds.has(action.source.id)).toBe(true);
				else if (action.source?.kind === 'item') expect(itemIds.has(action.source.id)).toBe(true);
				else if (action.source?.kind === 'feature')
					expect(featureIds.has(action.source.id)).toBe(true);
			}

			// Every cantrip, prepared spell, explicit unprepared ritual, and equipped weapon appears in Runtime Actions.
			const linkedSpellIds = new Set(
				actions
					.filter((action) => action.source?.kind === 'spell')
					.map((action) => action.source?.id)
			);
			const expectedSpellIds = spells
				.filter(
					(spell) =>
						spell.level === 0 || spell.prepared === true || spell.id === 'mira-detect-magic'
				)
				.map((spell) => spell.id);
			expect(linkedSpellIds).toEqual(new Set(expectedSpellIds));

			const linkedItemIds = new Set(
				actions
					.filter((action) => action.source?.kind === 'item')
					.map((action) => action.source?.id)
			);
			const equippedWeaponIds = playerMira5e2024.systemData.inventory
				.filter((item) => item.category === 'weapons' && item.equipped)
				.map((item) => item.id);
			expect(linkedItemIds).toEqual(new Set(equippedWeaponIds));

			// Evoker Potent Cantrip covers missed cantrip attacks; Magic Initiate attributes Mage Armor free cast.
			const potentCantrip = features.find((feat) => feat.id === 'mira-potent-cantrip');
			expect(potentCantrip?.detail).toContain('miss with a cantrip attack roll');
			expect(actions.find((action) => action.id === 'mira-action-fire-bolt')?.detail).toContain(
				'half damage on a miss'
			);
			expect(actions.find((action) => action.id === 'mira-action-mage-armor')?.detail).toContain(
				'Free 1/long rest (Magic Initiate)'
			);

			const roundTrip = safeParseCharacterExportEnvelope(
				JSON.parse(JSON.stringify(createCharacterExportEnvelope([playerMira5e2024])))
			);
			expect(roundTrip.success).toBe(true);
			if (roundTrip.success) expect(roundTrip.data.characters).toEqual([playerMira5e2024]);
		});
	});

	describe('assembled fourteen-character default roster', () => {
		it('exposes exact ordered membership with unique IDs, returning identities, and no stress or test labels', () => {
			expect(playerHeroes5e2014).toHaveLength(5);
			expect(playerNpcs5e2014).toHaveLength(3);
			expect(seedChars).toHaveLength(14);
			expect(safeParseStoredCharacterDocuments(seedChars).success).toBe(true);

			const ids = seedChars.map((character) => character.meta.id);
			expect(new Set(ids).size).toBe(14);
			expect(ids).toEqual([
				'char-5e-2014-fighter',
				'char-5e-2014-rogue',
				'char-5e-2014-barbarian',
				'char-5e-2014-cleric',
				'char-5e-2014-wizard',
				'char-bryltin',
				'char-zindra',
				'char-002',
				'char-5e-2024-representative',
				'char-shadowdark-crawler',
				'char-shadowdark-thief',
				'char-shadowdark-priest',
				'char-shadowdark-wizard',
				'char-shadowdark-hireling'
			]);

			// Exclude retired and artificial stress characters.
			for (const excludedId of [
				'char-001',
				'char-5e-2014-saturated',
				'char-5e-2024-sparse',
				'char-5e-2024-saturated',
				'char-shadowdark-saturated'
			]) {
				expect(ids).not.toContain(excludedId);
			}

			// Exclude test labels from player-facing names and require explicit (Player)/(NPC) designations.
			const npcIds = new Set([
				'char-bryltin',
				'char-zindra',
				'char-002',
				'char-shadowdark-hireling'
			]);
			for (const character of seedChars) {
				const name = character.systemData.identity.name ?? '';
				expect(name.length).toBeGreaterThan(0);
				expect(name).not.toMatch(/Representative|Sparse|Saturated|Playtest/i);
				expect(name.endsWith(npcIds.has(character.meta.id) ? ' (NPC)' : ' (Player)')).toBe(true);
			}
		});

		it('round-trips the full 14-character roster through the production JSON export envelope', () => {
			const envelope = createCharacterExportEnvelope(seedChars);
			expect(envelope.kind).toBe(CHARACTER_EXPORT_KIND);
			expect(envelope.version).toBe(CHARACTER_EXPORT_VERSION);
			expect(envelope.characters).toHaveLength(14);

			const parsed = safeParseCharacterExportEnvelope(JSON.parse(JSON.stringify(envelope)));
			expect(parsed.success).toBe(true);
			if (!parsed.success) return;

			const replaced = applyCharacterImport([], parsed.data, 'replace');
			expect(replaced.addedCount).toBe(14);
			expect(replaced.skippedDuplicateCount).toBe(0);
			expect(replaced.characters).toEqual(seedChars);

			const mergedAgain = applyCharacterImport(seedChars, parsed.data, 'merge-new');
			expect(mergedAgain.addedCount).toBe(0);
			expect(mergedAgain.skippedDuplicateCount).toBe(14);
		});
	});
});
