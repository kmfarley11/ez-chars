# Tasks

## 1. Prove the calculation and editing model

- [x] 1.1 Implement the pure D&D calculation described in [design.md](design.md). Use Vitest to verify score boundaries, both independent sources, signed adjustments, known zero, unused and provisional results, and each edition’s normal and unusual proficiency combinations.
- [x] 1.2 Extend 2024 validation, field definitions and projections for the proof. Test old values including zero, retained inactive values, missing parents, invalid manual choices, adjustment limits and unchanged note paths. Check representative 2014 inputs against the calculation without changing 2014 creation or storage.
- [x] 1.3 Connect the 2024 focused edits for Intelligence, proficiency bonus, Arcana and the Intelligence save. Test atomic override entry, switching, restoration, clearing, stale edits, validation failures and dirty draft resolution, including an open Detail updating after a save.
- [x] 1.4 Reuse the existing sheet and dialog controls in the two 2024 Storybook hosts listed in [verify.md](verify.md). Limit activation to the proof slice. Verify signed totals, distinct accessible cues, readable breakdowns and independent notes with component tests. Confirm ordinary sheets and shared examples remain unchanged.
- [x] 1.5 Complete the initial proof record in [verify.md](verify.md). Run `npm run verify:smoke`, check the two stories at desktop and phone widths, and record dated outcomes, any blockers and the interactions for human review.

## 2. Modifier breakdown and overrides

- [x] 2.1 **STOP — Human review and approval**. Present Mira and Pip using [verify.md](verify.md). The owner reviews equal totals with different sources, independent overrides, warning density, partial results, keyboard and touch use. Keep revisions within the proof and rerun affected checks. Record explicit owner approval before changing 2014 defaults, enabling ordinary sheets or expanding to other abilities and checks.

## 3. Roll out the approved behavior

- [x] 3.1 Update the strict 2014 schema and factory to allow genuine absence while retaining all six groups. Test creation, unrelated edits, clearing, existing seeded numbers and older supported imports. Amend the [versioning decision](../../../../docs/decisions/2026-07-18-version-and-normalize-5e-character-data.md) with the v0 compatibility rationale, review date and refinement link.
- [x] 3.2 Implement 2014 projections and focused edits. Replace numeric and “Not proficient” fallbacks. Test explicit numeric editors, clearing, independent flags, unrecorded versus false, unusual combinations, retained notes, manual switches and failed writes. Verify each skill uses the correct ability and saves apply proficiency at most once.
- [x] 3.3 Exercise both editions through storage and JSON backup before activation. Add deterministic Vitest coverage for mixed restores with Shadowdark, inactive overrides, signed adjustments, absent inputs and notes. Verify invalid candidates cannot replace healthy data and opening records never materializes calculated values.
- [x] 3.4 Remove the proof restriction and enable the approved presentation for all abilities, skills and saves in both editions. Retire the preview-only copy, static key and manual-only hint. Check the [presentation table](design.md#3-use-existing-focused-edits), edition mappings and all score warnings. Cover each edition’s roster and focused interaction paths with component tests. Check that non-target fields and other systems retain their behavior.
- [x] 3.5 Update the [paired coverage decision](../../../../docs/decisions/2026-10-26-bound-2024-character-sheet-coverage.md), including the superseded manual-only rule, review date and refinement history. Reconcile current editing and component guidance. Check for contradictory instructions and document any new touch-target exception in the control audit.
- [x] 3.6 Add focused Playwright coverage for the ordinary sheets using visible controls, labels and values. Verify independent switches, score changes, missing inputs, focus return and persistence after reload. Replace proof-only STR and manual-only expectations. Check the approved proof interactions on the integrated sheets, including repeated labels, matching totals and sparse phone layouts, and record outcomes in [verify.md](verify.md).

## 4. Verify the integrated change

- [x] 4.1 Run `npm run verify:smoke` and the [main gates and cross-browser checks](../../../../docs/verification.md) for the integrated sheets, including coverage and both builds. Record dated results, skips, failures and retests in [verify.md](verify.md).
- [x] 4.2 Compare both sheets and the mixed backup exercise against all four delta specs. Reconcile material fallout into the owning artifacts and repeat affected checks. Verify `openspec validate bl-090-explain-dnd-modifiers --strict` and `git diff --check` pass.

## 5. Backlog Updates & Reconciliation

- [x] 5.1 Reconcile deferred work and evidence triggers with the [backlog](../../../../docs/backlog.md). Verify each unresolved issue has one durable home, including any discoveries from sparse-sheet review. Keep BL-090 active until archive.
- [x] 5.2 **STOP — Post-apply user review and explicit approval**. Present the integrated result, verification, compatibility risks and follow-ups. Leave this task open for the owner’s explicit final decision and record it in [verify.md](verify.md). Agents cannot self-approve this task. Proof approval does not authorize archive.

### Archive tasks after final approval

- Sync the four deltas into their main specs and validate each strictly. Archive the change, preserve delta headings, repair moved links and verify `openspec validate --all --strict`.
- Prune BL-090 from the priority queue and refined catalog. Add a dated summary at the top of Done Recently, retain three to five entries and verify that links to the old entry have been reconciled.
- Re-sequence Next Recommended Sequence, reconsider BL-091 against actual verification time and update [active goals](../../../../docs/active-goals.md) where applicable. Check that the completed change is no longer a pending target.

## Executor Recommendation

Minimum capability tier — Advanced.

| Working phase     | Task boundary               | Reasoning | Complexity | Rationale                                                                      |
| ----------------- | --------------------------- | --------- | ---------- | ------------------------------------------------------------------------------ |
| Build proof       | 1.1–1.5                     | High      | Complex    | Two sources interact with validation, drafts and missing inputs.               |
| Evaluate feedback | 2.1                         | Medium    | Moderate   | Separate legibility concerns from changes to calculation semantics.            |
| Revise proof      | 1.3–1.5 before 2.1 approval | Medium    | Moderate   | Keep routine changes to labels, placement and spacing local.                   |
| Approved rollout  | 3.1–4.2                     | High      | Complex    | Protect both editions, notes, recovery and backups across the full roster.     |
| Strategic review  | 5.1–5.2                     | High      | Complex    | Compare observed behavior with scope, compatibility and both approval records. |
| Approved closure  | Archive tasks after 5.2     | Medium    | Moderate   | Merge four requirements sets and check links and priorities.                   |

Escalate to High if feedback changes source ownership, save boundaries, persisted meaning or focus transitions, or if a regression spans both sheets. Reclassify reopened implementation before resuming closure.
