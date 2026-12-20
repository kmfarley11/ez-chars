# Design

## Context

See the [proposal](proposal.md) and [value vocabulary](../../../../docs/component-maintenance.md#describe-the-value-state). BL-090 now includes the ability modifier that feeds a check. The [paired coverage decision](../../../../docs/decisions/2026-10-26-bound-2024-character-sheet-coverage.md) currently describes manual bonuses only. Amend it on acceptance. Retain the [versioning decision](../../../../docs/decisions/2026-07-18-version-and-normalize-5e-character-data.md) and record the narrower change to 2014 defaults.

The 2014 factory seeds six scores of 10, modifiers of 0 and proficiency bonus 0. Its projection substitutes 0 for an absent modifier and false for absent flags. The 2024 model already permits missing scores, modifiers and proficiency bonus. Both editions have notes on existing scalar paths and use a shared manual-only explanation. Neither the presence of a default-looking number nor equality to a calculated value proves who supplied it.

## Goals / Non-Goals

Keep one calculation for the row and its open Detail, preserve the original editable leaves and support independent switches at two levels. Keep formulas and proficiency interpretation in D&D code. Avoid a general dependency engine, background writes, new packages or domain logic in the shared UI.

## Decisions

### 1. Resolve two stages from a single committed character

Use pure functions in the D&D system layer. Share the arithmetic where the rules coincide. Each edition supplies its own values, identity, labels, proficiency interpretation and skill-to-ability mapping from `skillMetadata` or `skillAbilities2024`. A save uses its corresponding ability.

1. Derive the ability candidate with `Math.floor(((score ?? 10) - 10) / 2)` and carry whether the score was assumed. Rounding down matters for 9. Compare the [2014 rule](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/using-ability-scores) and [2024 table](https://www.dndbeyond.com/sources/dnd/br-2024/creating-a-character).
2. Select the active ability value. A manual modifier is a complete numeric contribution even when its score is missing. Retain the source warning on the missing score.
3. Calculate each check from that active value, proficiency bonus multiplied by 0, 1 or 2, and its own signed adjustment. An absent adjustment contributes zero. Select a final override last. Never feed a final override back into its inputs.
4. Project the active value, manual and calculated alternatives, contributing terms, and reasons for provisional values. Use these same results on the sheet and in Detail. Never write computed results to storage when inputs change.

| Available evidence in calculation mode                          | Presentation                                                                                                                 |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| No score or active ability override                             | Show provisional +0. Flag the missing score and explain the assumed 10. Leave the stored score absent.                       |
| Assumed ability, no applicable recorded bonus and no adjustment | Unused check. Keep its placeholder quiet, even if unrelated inputs are present.                                              |
| At least one known numeric term, including a recorded 0         | Show the sum. For each missing required term use +0 and explain the incomplete calculation in Detail.                        |
| Proficiency unrecorded or explicitly None                       | Both contribute +0 without needing the bonus. Distinguish the two in Detail. Neither creates a known numeric term by itself. |
| Manual total active                                             | Show the manual marker and number. Explain missing terms only in the calculated comparison.                                  |

A stored zero counts as present. Use explicit presence checks throughout. In 2014 keep the independent proficiency and Expertise edits and note paths. In 2024 keep `proficiencyLevel` and the guarded selector. For either edition only explicit proficiency qualifies for a bonus. Double it only for a proficient skill with Expertise. Preserve unusual flags and explain their effect without repairing data on read. In particular an unexpected Expertise flag on a proficient save still contributes only once.

### 2. Retain manual numbers on their original paths

Use the existing 2014 `mod`, 2024 `modifier` and both editions’ check `bonus` as the manual values. Extend each respective ability, skill and save with an optional `modifierSource` choice of `manual` or `calculated`. Only skills and saves gain an optional signed integer `additionalModifier`. Keep the two strict schemas separate.

| Stored choice | Manual number           | Effective source                                          |
| ------------- | ----------------------- | --------------------------------------------------------- |
| absent        | present, including zero | Manual, including existing examples and supported imports |
| absent        | absent                  | Calculated, possibly unused                               |
| calculated    | present or absent       | Calculated, retaining any inactive number                 |
| manual        | present                 | Manual                                                    |
| manual        | absent                  | Invalid candidate                                         |

Inferring overrides from a mismatch would lose intentional equal totals. Clearing the old number on every switch would lose the fallback. A separate adjustment keeps an existing total from ever being counted twice.

Keep all six 2014 ability containers. Make score and proficiency bonus optional in `src/schema/zod/system.5e2014.ts` and omit score, modifier and bonus defaults in `src/schema/system.5e2014.ts`. Preserve existing numeric acceptance for recorded values in each edition, including 2014’s wider numeric range. Retain 2024’s existing optional parents and score bounds. Add the adjustment to the appropriate 2024 scalar-path and field definitions. Keep annotations anchored to their authored leaves. A source change neither moves nor hides them.

### 3. Use existing focused edits

Update the edition projections and their existing edit owners, 2014 `small-edit-adapters.ts` and 2024 `sheet-edit-session.ts`. Remove display fallbacks that erase absence. Give empty numeric inputs explicit number types, and support deliberate clearing of optional inputs in both editions. For 2014 expose an explicit unrecorded state distinct from false while preserving independent flags. Keep score and modifier together and a skill or save scoped to its own Detail.

Use the normal numeric draft to enter an override. Save the number and activate manual mode in one validated edit. Switching to calculation retains the number. Restoring it requires a deliberate action. Explicitly clearing the manual number returns to calculation and removes the stored choice without clearing notes. Reject stale changes by checking character identity and the prior source/value pair. Validate the complete candidate before publishing any update. Route changes through the existing dirty draft guard, including source switches during an adjustment or note edit.

Reuse FieldGroupView, StatusIndicator, the existing note affordances and SmallEditDialog. Keep P/E status separate from a neutral manual cue. Add only the minimal neutral presentation data needed for a signed result and accessible source label. Replace the static manual-only hint in `src/lib/systems/dnd5e-roll-modifier.ts` with live explanations. Read current values when rendering open Detail so changing a score updates its comparison immediately. Use read-only arithmetic and explicit manual commands. Do not attach a writable binding to a computed result.

Carry the reviewed presentation across both editions. Keep the numeric editor unchanged.

| Surface                | Presentation                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ability and bonus      | Use **Score** and **Modifier** in full, with space between each label and its value. Keep Score primary and use a smaller, lighter Modifier label. Keep the proficiency bonus label and value inline, centered on wide cards. Show positive modifiers and bonuses with a plus sign, including **+0** in comparisons, adjustments and restore commands. Keep scores unsigned.          |
| Value cues             | Keep a neutral pen nib immediately before an active manual value, even when it matches the calculation. Keep a compact amber **!** before an absent score or proficiency bonus. Keep each cue with its value or placeholder and give it its own accessible name and hover explanation. Direct players to the field name to edit an override.                                          |
| Proficiency and Legend | Keep boxed P/E before the check label, with separate hints. Keep the right-aligned **Legend** button collapsed initially. Center the expanded **Checks** and **Values** groups beneath the bonus. Preserve each edition’s proficiency controls.                                                                                                                                       |
| Skill or save          | Name the row for assistive technology, including the ability for saves. Use smaller semibold italic type for the ability modifier and the check result, such as _+6 mod_, for either source. Leave unused rows quiet. Keep the suffix off ability values and empty checks.                                                                                                            |
| Detail and tooltip     | Place Additional modifier before the final Roll modifier. Use an aligned definition list for the ability abbreviation, Proficiency and Other mod. Give every term a signed amount and explanation even when absent. Build the value tooltip from the same live total, comparison and three terms, one per line. Keep all explanations available through Detail by keyboard and touch. |
| Density                | Remove the extra grid gaps between phone rows and between cards in the single-column layout. Keep the 44px touch targets, card margins, keyboard order and wider spacing. Review wrapping with all six groups active.                                                                                                                                                                 |

Route each ability, skill and save explicitly. Use the edition’s own skill mapping (`skillMetadata` in 2014 and `skillAbilities2024` in 2024). Keep the same target for projection and focused edits. An unrelated field must never default to a save. When expanding the preview, replace its INT-only score selection, missing-score label and sign handling together.

### 4. Proof before rollout

Keep the first interactive slice local to the existing 2024 Representative and Sparse Storybook hosts. Exercise Intelligence, Arcana, the Intelligence save and proficiency bonus using production projections and edit logic with cloned characters. Limit activation at the composition boundary. Do not branch on fixture names or implement separate arithmetic in stories. A pure 2014 compatibility test can run before the gate, but hold 2014 creation changes, production activation and full roster rollout.

At **Modifier breakdown and overrides**, the owner reviews source clarity when numbers match, missing-score density, partial totals, reversible switches, and phone readability using [verify.md](verify.md). Explicit approval unlocks the remaining work. Revisions stay in this slice. Remove the temporary proof restriction on rollout.

## Risks / Trade-offs

- **Existing examples can have many manual markers.** Preserve authorship, use quiet markers and review Mira before propagation. Never silently convert matching entries.
- **Seven missing inputs can dominate a sparse sheet.** Review Pip at phone width, keep each cue local and avoid repeated explanatory text on the sheet.
- **Stale derived values or lost notes.** Exercise score changes, editing while Detail stays open, failed writes, independent note edits and mixed backup round trips. Use fixed fixture identifiers and timestamps. Calculation itself requires neither clocks nor random values.

## Migration Plan

1. Extend validation within the current unstable edition-specific v0 epochs. Retain current system identifiers and the common storage and backup envelopes. No eager migration, version promotion or rewrite on opening. Validate current imports, local reads and candidate writes through existing boundaries.
2. Before activation run representative, sparse and mixed backup fixtures through read, edit, serialize and restore. Compare recorded values, missing keys, note paths, inactive overrides and unrelated characters. Keep unsupported layouts and invalid combinations behind existing rejection protections.
3. Before a deployment retain a pre-change backup for rollback. Older builds can reject omitted 2014 inputs and new fields. If rollback is needed, preserve newer data separately and use a compatible build to export it. Restore a known compatible backup only by explicit user action. Never strip unknown choices or reset protected storage automatically.
