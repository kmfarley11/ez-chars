# Proposal

## Why

A player joining a short offline game should be able to pick a character and take a turn with little help from the GM. The current examples mix usable characters with incomplete builds and artificial stress cases, even after filtering Home by system.

## Non-Goals

Keep the existing Home list, system filters, example reset and JSON import choices. Exclude new reset buttons, roster tags, a character builder, nested inventory, new rules automation, conversion between systems, assignment and synchronization. BL-072 retains the separate readiness rehearsal.

## What Changes

- Offer fourteen examples on first use. Lead with five level 3 D&D 2014 heroes (Fighter, Rogue, Barbarian, Cleric and Wizard). Include four Shadowdark heroes (Fighter, Thief, Priest and Wizard) plus Nell as a hireling. Keep one playable D&D 2024 character, Mira.
- Give the GM three sparse 2014 NPCs for improvised scenes. Bring back Bryltin Brewhammer as a level 3 Warrior and Zindra Winterbow as a level 3 Expert alongside Bram, the caravan guard. Give each a signature action and a short story hook.
- Give each hero a distinct name and role, useful defenses and abilities, an obvious first move, gear and a clue. Provide usable spell choices for casters. Use original, concise language suitable for an offline phone.
- Make the Barbarian easy to run with few decisions. Give the Wizard a fuller spellbook, a short prepared selection and a Bag of Holding with useful curios. Keep first-turn choices easy to find. Use genuinely sparse companions to exercise missing information.
- Move artificial stress cases out of fresh player lists. Keep the original sparse, representative and saturated examples available for repeatable review across all three systems.
- Preserve existing collections on upgrade and the identities of returning characters. Explain how to prepare and restore an exact roster in a disposable GM profile with the existing backup tools.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `multi-system-characters` — Define what makes the default examples playable across supported systems and how a roster change affects existing lists.
- `dense-collection-interaction` — Preserve repeatable review of a saturated 2014 sheet through an explicit rehearsal character, removing the requirement to include it on every fresh installation.

## Impact

Fresh installations and confirmed example resets receive the curated roster. Resetting restores matching examples and adds missing ones. It keeps unrelated characters and retired examples already on the device. Existing links to retired examples work only where those characters remain available. Rehearsal guides and automated checks that depend on the old defaults will need explicit inputs. Storage formats, sheet behavior, offline delivery and dependencies stay unchanged.
