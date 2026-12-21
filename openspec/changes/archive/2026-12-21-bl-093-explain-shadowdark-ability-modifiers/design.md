# Design

## Context

See the [proposal](proposal.md). Shadowdark already renders all six ability cards and groups each score and modifier in one focused editor. The current sheet reads each saved number directly. A player can add a note to either field independently. Both inputs are optional integers in the strict v0 schema.

## Goals / Non-Goals

Use one Shadowdark calculation for the sheet and its open editor. Keep the existing field identities and annotation paths. Avoid a shared rules engine, a new editor, extra card rows or a player-versus-hireling mode.

## Decisions

### 1. Separate calculation from the saved choice

Use a pure Shadowdark helper over the committed score, manual modifier and optional source. Return the active value, source, calculated result and whether the score is absent. Use the [sheet behavior](specs/shadowdark-sheet/spec.md) for rounding and bounds. D&D’s unbounded formula would give the wrong result for 1 or 20. Never cap an entered modifier.

For a missing score, substitute 10 only while calculating. Distinguish absence from a recorded zero. The existing integer contract admits scores below 1. Extend the lower limit of −4 to those entries as an application fallback and explain it in the editor. This avoids rejecting existing characters. Keep the arithmetic local to player-entered data and leave the [external-source boundary](../../../../docs/active-goals.md) intact.

### 2. Preserve the existing number and its notes

Extend the strict ability object in [the Shadowdark schema](../../../../src/schema/system-shadowdark.ts) with an optional `modifierSource` using the established manual and calculated choices. Infer manual for an older recorded modifier, including zero, and calculated otherwise. A numeric comparison cannot recover intent. Reject manual without a number and reject unknown choices. Keep the existing score, modifier and field note keys.

| Saved action                  | Effect on the ability                                     |
| ----------------------------- | --------------------------------------------------------- |
| Edit or clear score           | Update the score. Preserve the selected source.           |
| Enter a modifier              | Save the entered number and select manual together.       |
| Use calculation               | Select calculated and keep the manual number available.   |
| Restore manual                | Select manual using the retained number.                  |
| Explicitly clear the override | Remove the number and source choice. Calculation resumes. |

Use the existing [session](../../../../src/lib/systems/shadowdark/sheet-session.ts) to validate a complete candidate before writing. Check for a stale source as well as a stale number, including equal-value switches. Merge into the latest character to retain other fields and notes. No saved default or equality flag is needed.

### 3. Reuse the compact presentation

Give the ability cards a projection of the active number alongside the authored field binding. The current projection in [sheet contents](../../../../src/lib/systems/shadowdark/pages/sheet-contents.svelte) reads the stored number, which could expose an inactive override. Keep other cards unchanged. Give Score and Modifier the same label and value typography. Use paired rows for the two fields. On phones and coarse pointers, remove the row gap and bias the labels toward each other inside their separate 44 px targets. This preserves desktop text spacing across widths without shrinking or overlapping the controls. One pen nib always means manual. A missing score always has its own warning, even beside a manual value.

Use [focused field controls](../../../../src/lib/utils/smallEdit.ts) for the display, editable manual value, explanation and guarded alternative action. Rebuild the reading and action from committed state after every save, including while the ability remains open. Use one reading for the editor and the modifier value tooltip. Give the value its own optional hint so nearby status symbols and existing field hints remain independent. When manual, explain that the score is unused and omit the inactive arithmetic. When calculating, explain the missing-score assumption or the applicable limit, including the +4 ceiling from 18 onward. Do not prefill an empty manual draft from the provisional value. Reuse the shared controls without importing D&D proficiency copy, breakdowns or Legend.

### 4. Prove the full warning density in isolation

The initial proof ran only in the existing Crawler and Hireling Storybook hosts. Render all six ability readings with real missing-score cues. Exercise the reversible editing path on Strength. Keep other preview fields consistent with their displayed values and avoid a second mutation path in the stories. One warning alone cannot show the scanning cost on Nell. The owner approved [Missing scores and overrides](verify.md) on 2026-12-20. The integrated sheet now uses the same editor for every ability. Create each editor when the dialog opens so its stale-edit check compares against the current visit. The catalog and ordinary sheets share this path without a preview flag.

### 5. Keep D&D checks usable with no recorded contributions

The owner requested this [D&D correction](specs/character-sheet-editing/spec.md) during proof review. Both editions already derive the terms. Remove the empty-result branch in [the shared D&D calculation](../../../../src/lib/systems/dnd5e-modifiers.ts) so the existing reading supplies a signed total, comparison and breakdown even for untouched rows. Keep the calculation tooltip on the value and the label as the editor entry point. No D&D data change or Shadowdark rollout is needed.

## Risks / Trade-offs

- **Visual noise** — Start with every missing-score warning visible. Revisit quiet empty pairs only if the owner reports distraction in the proof or playtest. Record the specific character, viewport and task before changing the rule.
- **Inactive overrides appearing active** — Test different numbers as well as equal ones through the sheet, editor, reload and mixed restore. Verify a cleared override stays gone.
- **Preview compatibility** — Keep preview characters in memory. Avoid shipping a build that accepts a calculated choice but shows the retained number in the ordinary sheet.

## Migration Plan

Continue validating existing v0 records without an eager rewrite. After proof approval, release schema, session and sheet behavior together. Update the [versioning decision](../../../../docs/decisions/2026-07-18-version-and-normalize-5e-character-data.md) with the source-choice rationale and downgrade risk. Verify the [backup contract](specs/character-data-evolution/spec.md) before rollout. A previous strict build may reject a new source choice. Preserve a current export and use a compatible pre-change backup for rollback. Never silently strip a choice to force compatibility.
