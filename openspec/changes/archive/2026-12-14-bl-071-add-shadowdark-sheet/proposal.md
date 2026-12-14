## Why

A GM should be able to open a Shadowdark hireling on a phone, change HP, find one attack and jot down a note. A player with a full crawler also needs to know how much gear they carry. Both jobs test whether the app’s familiar interactions can support a game with its own character data and external rules sources.

## What Changes

- Add Shadowdark to character creation, the local list, sheet navigation and mixed-system JSON backup/restore. Give a sparse hireling and an equipped crawler the same sheet.
- Let reviewers restore all three systems’ default example characters from the home list while keeping their own characters.
- Support authored identity and progression, abilities, HP and AC, attacks or capabilities, talents, optional spells, gear, coins and quick notes. Keep frequently used facts within reach on a phone.
- Show used gear slots from the costs the player records against their carried gear. The player enters capacity, may record free-to-carry gear and can keep an over-capacity loadout.
- Offer publisher acquisition links, clear source availability and short source-specific outlines for the free Quickstart and the owner-reviewed core book. Let players choose the book for the same topic with explicit ownership guidance.
- Make source notices easy to open from the reference panel for every supported system while preserving the current reading context.
- Character generation, rules enforcement, timers, D&D modifier calculations, hosted Shadowdark documents and official-form processing are outside this change.

## Capabilities

### New Capabilities

- `shadowdark-sheet` — A sparse-friendly authored sheet, understandable carried-slot totals, and source-appropriate reference access.

### Modified Capabilities

- `multi-system-characters` — Select, identify and open a third system alongside both D&D editions.
- `character-data-evolution` — Recognize a distinct current Shadowdark document while retaining validation and recovery for existing documents.
- `import-export-workflow` — Support three-system backups, including intentionally incomplete Shadowdark records.
- `rules-resource-discovery` — Expose source notices from every system’s reference panel.

## Impact

Touches system selection and routing, document validation, persistence, backup, reference discovery and the sheet UI. Reuse the current interactions and protect existing D&D characters. The [playtest scenarios](../../../../docs/vision/PRD-v1.md#playtest-scenario-matrix) and [source policy](../../../../docs/rules-resource-policy.md#shadowdark--quickstart-and-official-character-sheet) bound the work.
