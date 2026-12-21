# BL-093 · Explain Shadowdark ability modifiers

## Why

Shadowdark players currently have to update a score and its modifier separately. Let them trust the number beside each ability during play while keeping any modifier they entered in control.

## Non-Goals

Leave D&D proficiency rules and saved data, attacks, damage, spells, gear capacity and character generation alone. Keep the existing external references and add no rules text, lookup tables or new legend.

## What Changes

- Show one signed modifier for each ability. Each missing score gets a compact **!** and calculation uses a provisional **+0**, even on an untouched hireling. The score stays empty.
- Mark every active manual modifier with the same pen nib. A match with the calculation carries no special meaning. A manual reading explains that the score is unused. Open the ability to switch to calculation or restore a saved number.
- Preserve manual choices through score edits, clearing a score, reloading and restoring a mixed backup. Only an explicit clear of the override removes it.
- In both D&D editions, give every skill and save a usable total even on an untouched sheet. Show _+0 mod_ when all contributions are missing. Explain those assumptions on the total and keep the warnings on the source fields.

**First review** — Compare Vale’s Strength with all six missing scores on Nell at phone width. Keep warnings through playtesting unless the owner finds they distract from play. See [what to try](verify.md).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `shadowdark-sheet` — Explain calculated, provisional and manual ability modifiers and allow reversible edits.
- `character-data-evolution` — Preserve Shadowdark’s recorded inputs, active choices and notes across storage and backup.
- `character-sheet-editing` — Show and explain provisional totals on untouched D&D skills and saves.

## Impact

Existing characters keep their recorded modifiers, including zero. Older pre-playtest versions may reject backups containing a new source choice. The change affects the Shadowdark sheet and saved character validation. No new dependency or service is needed.
