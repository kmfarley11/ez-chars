# Tasks

## 1. Build the isolated proof

- [x] 1.1 Implement the Shadowdark calculation and source selection from [design.md](design.md). Verify with Vitest at rounding boundaries, below 1, above 18, with missing scores, recorded zero, equal overrides and unrestricted manual values.
- [x] 1.2 Extend the strict Shadowdark v0 ability validation. Test earlier records, unknown choices, manual without a number, inactive overrides, independent notes and absent inputs. Confirm existing mixed collections still load.
- [x] 1.3 Connect Strength to the focused editor for the proof. Add session tests for score edits, explicit clears, switching and restoring, stale source changes with equal numbers, failed saves and note ownership. Verify live editor updates and dirty draft protection.
- [x] 1.4 Enable the preview only in the two [review stories](verify.md). Show all six readings and missing-score cues so density can be judged. Cover signed values, independent hints and the single manual marker with focused tests. Check ordinary sheets remain unchanged.
- [x] 1.5 Run `npm run verify:smoke` and inspect the preview on desktop and phone. Maintain [verify.md](verify.md) with dated results, any reproductions, limitations and the owner handoff.
- [x] 1.6 Apply the owner’s [D&D correction](specs/character-sheet-editing/spec.md) independently of the Shadowdark preview. Cover untouched totals, missing bonus, manual comparisons and clearing inputs in both editions. Update the D&D decision and record smoke and browser results in [verify.md](verify.md).

## 2. Missing scores and overrides

- [x] 2.1 **STOP — Human review and approval**. Present Vale and Nell using [verify.md](verify.md). The owner reviews six warnings, provisional +0, the same nib for equal and unequal overrides, and reversible Strength edits. Record explicit approval before extending editing to the other abilities or enabling ordinary sheets. Keep requested revisions in the proof and retest them.

## 3. Roll out the approved experience

- [x] 3.1 Exercise storage and JSON export and restore against the [data scenarios](specs/character-data-evolution/spec.md). Test retained overrides, notes, absent values, real zero and rejected collections alongside both D&D editions. Amend the [versioning ADR](../../../../docs/decisions/2026-07-18-version-and-normalize-5e-character-data.md) with the v0 decision, review date, change link and downgrade risk.
- [x] 3.2 Enable all six abilities on ordinary sheets and remove preview restrictions. Verify the [sheet scenarios](specs/shadowdark-sheet/spec.md) and each ability’s bindings. Update the [value vocabulary](../../../../docs/component-maintenance.md#describe-the-value-state) for Shadowdark and check that unrelated cards and both D&D sheets retain their behavior.
- [x] 3.3 Extend the existing Shadowdark Playwright journeys. Verify score changes, source switches, independent notes, focus return, signed zero and reload on ordinary sheets. Check mixed restore in a disposable profile and record results in [verify.md](verify.md).
- [x] 3.4 Run `npm run verify:smoke`, the applicable [main and browser gates](../../../../docs/verification.md), strict BL-093 validation and whitespace checks. Compare evidence with all three spec deltas. Record dated results, retests and outstanding limitations.

## 4. Backlog Updates & Reconciliation

- [x] 4.1 Check the [backlog](../../../../docs/backlog.md) for each deferred issue and evidence trigger, including warning density in later playtests. Reconcile the design and verification record with the approved behavior. Keep BL-093 active through review.
- [x] 4.2 **STOP — Post-apply user review and explicit approval**. Present the integrated result, verification, remaining risks and follow-ups. Leave this task open for the owner’s explicit final decision in [verify.md](verify.md). Agents cannot self-approve it.

### Archive tasks after final approval

- Sync all three specs, validate each strictly, check repository-wide validation, archive the change and repair moved links.
- Remove BL-093 from the priority queue and refined catalog. Add a timestamped summary to Done Recently and keep three to five entries.
- Re-sequence Next Recommended Sequence, check remaining follow-ups and update [active goals](../../../../docs/active-goals.md) where applicable.

## Executor Recommendation

Minimum capability tier — Advanced.

| Working phase       | Boundary           | Reasoning | Complexity | Rationale                                                      |
| ------------------- | ------------------ | --------- | ---------- | -------------------------------------------------------------- |
| Initial proof       | 1.1–1.5            | High      | Complex    | Keep stored intent, draft values and live readings consistent. |
| Feedback evaluation | 2.1                | Medium    | Moderate   | Assess scanning cost and cue clarity.                          |
| Ordinary revisions  | 1.3–1.5 before 2.1 | Medium    | Moderate   | Keep presentation changes local to the proof.                  |
| Approved rollout    | 3.1–3.4            | High      | Complex    | Verify all bindings and backup compatibility.                  |
| Strategic review    | 4.1–4.2            | High      | Complex    | Check source ownership, review evidence and scope.             |
| Approved closure    | Archive tasks      | Medium    | Moderate   | Merge the three deltas and reconcile links and priorities.     |

Escalate to High if feedback changes source ownership, saved meaning, draft or focus transitions, or uncovers regressions across sheets.
