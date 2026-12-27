# BL-104 — Make compact Play the default 2014 sheet

## Why

During the [BL-072 comparison](../bl-072-harden-playtest-readiness/verify.md#compact-review), the owner could run most of a turn from Quick Reference and Actions. A first-time player should find those controls immediately, and a GM switching among sparse NPCs should be able to reach the same information without scanning empty sections.

## Non-Goals

Keep the existing character format, full editing experience and offline behavior. Leave guided creation, leveling, a saved view preference, new dice shortcuts, automatic rules actions, per-note editing improvements, combined inventory search and changes to 2024 or Shadowdark out of this change.

## What Changes

- Open D&D 5e (2014) characters in **Play**. Offer **Full sheet** and a clear way back within the same character. Preserve unsaved work across switches.
- Keep Overview. Put only **Quick Reference** and **Actions / Runtime Summary** under Runtime. Group abilities, features, spells, equipment and notes under **Character details** in Play. Retain the familiar full-sheet grouping.
- Keep live edits, quick notes, defenses, checks, saves, skills, spellcasting and remaining slots close to Actions. Keep the existing detailed slot editors and inventory destinations.
- Label the book in the expanded outline. Reveal destinations even when collapsed or empty, and provide a return path after a shortcut.
- Reduce empty sections, unconfigured slots and irrelevant spell filters in Play while keeping all setup and editing paths reachable.

## Capabilities

### New Capabilities

None. This extends existing sheet behavior.

### Modified Capabilities

- `character-sheet-landmark-navigation` — Match the outline to each view, keep existing links valid and distinguish local return from browser history.
- `character-sheet-editing` — Preserve one editing session across the two views and expose the accepted Quick Reference interactions.
- `dense-collection-interaction` — Distinguish Play from the full sheet for empty collections, slot levels and spell choices.

## Impact

The 2014 sheet, its outline, shortcuts, spell controls and examples change together. Existing characters and backups open without conversion. No service, dependency, public API or storage changes are proposed. The [readiness work](../bl-072-harden-playtest-readiness/tasks.md) continues independently. Rehearse the combined build if Play ships before the first session.
