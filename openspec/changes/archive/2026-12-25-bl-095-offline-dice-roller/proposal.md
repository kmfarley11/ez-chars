# BL-095 — Roll dice offline from Home and any character sheet

## Why

At the cruise playtest a player may have a phone, no connection and no physical dice. They should be able to read an action, roll and apply its modifier without switching apps or losing their place.

## Non-Goals

Players still decide what to roll and apply modifiers themselves. This change excludes formula entry, mixed dice pools, automatic character calculations, saved roll history, shared rolls and changes to character data. Cruise readiness and invitations remain independent of the roller.

## What Changes

- Give Home and all three sheets a persistent Dice button in the same predictable place. Open the tray, then tap d4, d6, d8, d10, d12, d20 or d100 for an immediate numeric result. Another tap rolls again.
- Keep the relevant roll text readable and the sheet scrollable. When only a read-only dialog exposes that information, players must be able to roll without losing it.
- Make each roll perceptible even when two results match. Support touch, keyboard, assistive technology and reduced motion from the first offline use.
- The single-die experience is complete on its own. Optional refinements include labeled die illustrations, brief motion, a choice of how many identical dice to roll and a compact reminder of the latest result.

## Capabilities

### New Capabilities

- `dice-rolling` — Roll standard dice locally while reading the current character or browsing Home.

### Modified Capabilities

None. Existing offline, navigation, dialog and accessibility requirements continue to apply.

## Impact

Players gain the same utility on Home, D&D 2014, D&D 2024 and Shadowdark. No account, external service, new dependency, public API, schema, backup or migration change is expected. BL-072 owns action readability and the combined phone rehearsal.
