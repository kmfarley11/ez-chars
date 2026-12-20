# BL-090 — Explain D&D ability, skill and saving throw modifiers

## Why

Players looking at Stealth cannot tell whether to add proficiency again. Both D&D sheets can answer that question by showing one number to roll with and explaining how the ability score, proficiency and any player decisions contribute to it.

## Non-Goals

Leave attacks, damage, HP, initiative, passive scores, spellcasting, temporary effects and Shadowdark unchanged. Do not infer proficiency from level or equipment, introduce a character builder, or require players to complete sparse characters.

## What Changes

- Calculate ability modifiers from scores. Use the active ability modifier for each linked skill and save, add applicable proficiency and allow a standing adjustment on that skill or save.
- Let a player override an ability modifier independently of a final skill or save total. Keep both choices reversible. Protect existing entered values, including zero and values that happen to match the calculation.
- Explain the arithmetic and the active source in focused Detail. Identify missing scores and the missing proficiency bonus at their own fields. A missing score assumes 10 for a provisional +0 modifier. Leave the score unset and unused checks quiet. Keep the legend collapsed and explain each indicator where it appears.
- Let newly created 2014 characters leave those inputs unset, just as sparse 2024 characters can. Preserve previously saved scores and bonuses, notes and manual choices through backup and restore.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `character-sheet-editing` — Explain and override D&D modifiers at both stages of the calculation.
- `character-data-evolution` — Preserve unknown inputs, authored values and calculation choices across compatible saves and backups.
- `multi-system-characters` — Keep 2014 authorship independent while allowing linked calculated totals to respond to changes.
- `dnd5e-2024-sheet` — Connect the existing proficiency selection to calculated totals and preserve manual values and unusual combinations.

## Impact

This changes character creation defaults, sheet summaries, focused editing and saved D&D data in both editions. Existing supported characters keep their numbers. Older builds may reject backups using the new choices or omitted inputs. The shared backup format and other game systems stay unchanged.
