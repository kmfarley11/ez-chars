# Design

## Context

[The current defaults](../../../../src/fixtures/characters.ts) serve three purposes. They populate a new collection, supply confirmed resets and furnish historical examples for tests. The [canonical parity test](../../../../src/fixtures/__tests__/canonical-fixtures.test.ts) discovers some of its inputs through that list. The [offline suite](../../../../tests/offline/launch.spec.ts) opens specific default names and IDs. Changing membership without separating these uses would lose evidence or break unrelated checks.

## Goals / Non-Goals

Let the player roster evolve without weakening canonical content checks, changing saved data or making the GM prepare a separate file for every player. Use the existing system schemas, Home search, production sheets, validated JSON interchange and local collection lifecycle. No new format, dependency or persistent roster classification is needed.

## Decisions

### Prove the busiest player sheet first

Use a new single-class 2014 Wizard as the first candidate. Keep all five heroes at level 3 so the GM can swap roles without mixing levels. Level 5 would add decisions across the party just to make one sheet busier. Start with two obvious first-turn choices, mark prepared spells and pin a useful action. Let the rest of the spellbook reward browsing. Give the Bag of Holding a few distinctive objects such as a brass key, a tide-stained map and a cracked spyglass. Make each object searchable as ordinary gear and mention its location in its notes. Avoid a nested inventory model.

Exercise search beyond the short collection preview with real choices. Keep the existing [level 9 stress Wizard](../../../../src/fixtures/saturatedCharacter.5e2014.ts) for its 48 items, 28 spell entries, repeated names, annotations and ten notes. The Barbarian should be straightforward to run with complete statistics. A genuinely sparse companion tests missing information separately.

**First playable Wizard checkpoint.** Prepare only that character and an isolated, validated backup using the existing export format. Open it in the actual app in a disposable profile. The owner tries the [scene](verify.md) on a 360 × 800 phone layout and desktop, then judges how much text, gear and spell detail helps. Wait for explicit approval before authoring the other characters, changing defaults or moving existing test inputs. No new story is needed to validate the real import and sheet flow.

### Separate the two rosters

Keep a single ordered player list for the [store](../../../../src/lib/storage/store.ts). Within each system put heroes ahead of companions. Use distinct, easy-to-say names and remove test labels such as “Representative” from player-facing names. Append explicit `(Player)` and `(NPC)` table-role designations to the fourteen default names (owner post-apply decision, 2026-12-23) so players can pick one hero each on Home without GM guesswork while historical/review fixtures remain untouched.

| Group      | Player content                                                                                                          | Review content                                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| D&D 2014   | Five new level 3 heroes `(Player)` plus Bryltin, Zindra and Bram `(NPC)`                                                | Keep the original level 8 Bryltin and Zindra, Theren, Bram and saturated Wizard for parity and regression checks |
| Shadowdark | Vale Flint with a usable attack and matching gear, a Thief, Priest and Wizard `(Player)`, plus sparse Nell Reed `(NPC)` | Preserve the original Vale, Nell and Ira Cairn for the rehearsal matrix                                          |
| D&D 2024   | Mira `(Player)` with coherent starting resources and usable spell reminders                                             | Preserve original Mira, Pip and the saturated example                                                            |

Keep stable IDs for Bryltin, Zindra, Bram, Vale, Nell and Mira. Assign fresh explicit IDs to new heroes. Keep original and playable versions with the same ID in separate collections. Allocate deterministic nested IDs and fixed timestamps using existing factory inputs for new records. Validate each complete collection and all action sources, pins and preparation choices. Preserve the original canonical digests. Select historical test inputs explicitly instead of deriving them from roster order or membership.

### Give the GM three ways into a scene

For the player roster, set both the overall and class levels to 3 for Bryltin (`char-bryltin`) and Zindra (`char-zindra`). Preserve their ancestries and sidekick roles. Give each NPC current and maximum HP, AC, one ready action with the values needed to resolve it, and a quick note that suggests a decision. Leave unused ability scores and optional details absent. Keep the original level 8 exports for the canonical Storybook sheets and parity tests.

These hooks can stand alone or fit together in one encounter.

- **Bryltin Brewhammer, hill dwarf Warrior** — A hammer strike and a promise to guard a sealed cargo hold. He just heard someone knock from inside.
- **Zindra Winterbow, wood elf Expert** — A knack for spotting tampered locks. She recognizes the locksmith’s mark on a freshly replaced padlock.
- **Bram, caravan guard** — His familiar spear attack and a delivery manifest. Someone has crossed out the destination.

Use original character prose and concise play reminders within the [author's resource policy](../../../../docs/vision/author-desires.md#resource-and-copyright-policy). Keep Shadowdark examples to authored character data. Leave external rules, redistribution boundaries and notice ownership unchanged.

### Use the existing reset and import paths

A new profile receives the curated defaults. A saved list, including an empty one, remains authoritative. Confirmed reset updates matching examples and adds missing ones while preserving retired and personal characters. A second reset button would put a destructive replacement command beside an operation that keeps other characters.

For a repeatable exact lineup, export the untouched roster from a clean profile. Keep that backup separate from the maintained rehearsal data. Use reviewed **Replace All** only in a disposable destination. **Merge New** skips matching IDs. The existing BL-072 rehearsal remains a separate nine-character exercise. Provide a reproducible way to load the historical stress fixtures for review without depending on the first-use list.

## Risks / Trade-offs

- **Offline tests silently exercise the wrong roster** → Use real current defaults for fresh launches, including two distinct 2014 IDs and wrong-system navigation. Supply explicit historical data for tests bound to a particular build or annotation. Keep the cold-launch path free of test seeding.
- **Edited examples are overwritten during setup** → Explain reset and replacement separately. Record an upgrade test with an edited returning example, a retired character and a personal one. Rehearse with disposable data.
- **Different sheets with the same ID** → Keep test and player backups separate. Verify each round trip independently using character IDs and authored values.

## Migration Plan

No migration. The roster changes only on first use or explicit reset. Rolling back the bundled examples affects future defaults. It does not remove previously saved heroes.
