# Proposal

## Why

Every fresh installation shows the same mixed roster. Before the first offline playtest, players need a quick way to find an agreed character on a phone, and GMs need to switch between NPCs on desktop.

## Non-Goals

Keep one local list. BL-098 owns the playable examples. This change excludes personal and template lists, cloning, bulk actions, tags, a separate level filter, saved filters, and changes to character creation or sheet content.

## What Changes

- Let players select any combination of D&D 2014, D&D 2024 and Shadowdark. An empty selection includes every system.
- Narrow those results by typing part of a displayed name or class summary, ignoring case. Keep sparse characters findable by their displayed name.
- Let users clear either filter independently, including when nothing matches. Distinguish that case from having no characters.
- Start with both filters clear on each visit to Home, including a return from a sheet. Keep filters in place when switching between cards and table during the same visit.
- Support keyboard and touch use offline. Preserve list order, character actions and full backups.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `character-list-presentation` — Add temporary system and text filtering to the responsive Home list.

## Impact

Only the characters visible on Home change. Opening a result still leads to its existing sheet. Storage, backup and recovery, offline preparation, dependencies and public interfaces stay unchanged.
