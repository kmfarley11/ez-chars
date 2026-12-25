# Tasks

At each owner test drive, follow the [feedback and triage cycle](verify.md#feedback-and-triage). Present the build, pause for findings, then present classifications, proposed priorities, destinations and retests for review before acting on the findings. Handle later reports in the same way. When switching changes, record the [resume point](verify.md#round-log) and leave pending approvals unchecked. Resume BL-072 by name and retest affected paths on the combined revision.

## 1. Prove runtime usability on the current roster

- [x] 1.1 Read and maintain [verify.md](verify.md). Start from a fresh disposable v0 profile. Record the revision, environment, `npm run verify:smoke` and the separate [BL-094 baseline](verify.md#results). Preserve failure traces before rerunning. Supply a working entry point and the [first sitting](verify.md#first-sitting) prompts.
- [x] 1.2 Check Home role and system searches. Compare Doran, Rowan, Tamsin and Maren at 360 × 800 and 1280 × 800. Capture what is readable before and after one command, access to unpinned actions and the shortest path through clue confirmation on empty and populated scratchpads. Distinguish clipping, hidden results, filtering and missing data.
- [x] 1.3 Prepare a bounded 2014 runtime proof on v0. Correct demonstrated row, navigation and quick-note friction with existing controls. Show the before/after comparison, keyboard and touch checks, targeted regression results and remaining limitations. Keep any changes local to the proof.
- [ ] 1.4 **STOP — Human review and approval of the runtime ergonomics proof.** Offer the owner the build for local testing or their own deployment. The owner tries the short script and judges first-turn readability, reaching another action and saving a clue. Review triage together before revisions. Record the decision and any revisions in [verify.md](verify.md#first-sitting). Only explicit approval unlocks wider v0 work and compatibility preparation. Keep revisions here until approved.
- [ ] 1.5 Check the accepted approach on Mira, Vale and sparse GM switching across Bryltin, Zindra and Bram. Correct verified issues where needed. Record whether overload remains, which Home searches were repeated and whether compact presentation warrants further exploration. Check the actual offline devices as available before optional work.
- [ ] 1.6 Reproduce [refused writes](verify.md#suspected-failures) with shared storage doubles during ordinary edits, action creation and resync, character creation and deletion and both import modes. Compare feedback, retained drafts, saved bytes, reload and retry with successful reset. Keep production write changes behind 2.3.
- [ ] 1.7 Assemble the [nine-case backup](verify.md#owner-rehearsal) with repeatable preparation instructions and nearby Vitest checks for identity, omissions, repeated notes, stress annotations, fixture stability and isolated restore. Preserve defaults. Exercise mixed search, creation, route guards, editing, notes, references and restore on v0. Record gaps affecting the proof inputs. Reserve the full owner matrix for the candidate.

## 2. Prove compatibility in isolation

- [ ] 2.1 Prepare isolated, deterministic final-v0 inputs and candidate v1 readers for each system. Use Vitest to prove strict source and result validation, version-only differences, repeated reads, mixed restore, intact manual choices, omissions, IDs, order, pins and edited action snapshots. Keep production readers and writers unchanged.
- [ ] 2.2 Demonstrate whole-collection rejection, exact original recovery, duplicate handling, refused first save and retry using disposable data. Compare a v0-only reader with a compatible rollback reader. Attach commands, before/after examples, failure results and proposed per-system decisions to [the proof](verify.md#mixed-system-compatibility-proof).
- [ ] 2.3 **STOP — Human review and approval of the mixed-system compatibility proof.** Present all three transitions, rejection evidence, failed-write behavior and rollback limits. Record explicit owner approval in [verify.md](verify.md) before checking this item or starting section 3. Revisions stay in section 2. Approval unlocks production integration only.

## 3. Integrate approved layouts and reliable writes

- [ ] 3.1 Refine the [versioning ADR](../../../docs/decisions/2026-07-18-version-and-normalize-5e-character-data.md) with the approved compatibility, write and rollback decisions. Check the historical definitions and fixtures against the approved comparison for each system.
- [ ] 3.2 Connect version-aware reads and current-only output for all three systems, including creation, defaults, resets, storage and backup. Update current fixtures, verify unchanged historical digests and run schema, migration, storage and import Vitest contracts for all supported and rejected cases. Update the [JSON guide](../../../docs/import-export-json.md).
- [ ] 3.3 Replace automatic write-through with checked collection commits. Verify inspection leaves v0 originals untouched, a successful write persists once, failed creates/deletes and both reset paths preserve the prior state, and temporary examples cannot overwrite rejected bytes. Cover read failure, empty lists and first use in store tests.
- [ ] 3.4 Propagate write outcomes through Home and both import modes. Test failure feedback, retry, cancellation, accurate counts, focus return, duplicates and reopening in Vitest and focused Playwright journeys. Verify the pre-release and recovery copy against actual backup and downgrade behavior.
- [ ] 3.5 Connect the 2014 sheet owner, patch and small-edit paths. Verify retained drafts, immediate-action reversal, unchanged source links and retry with session tests and the production sheet.
- [ ] 3.6 Connect 2024 and Shadowdark owners and sessions. Add corresponding failure and retry contracts, verify the three isolated story hosts still avoid application storage and check mixed reload after independent edits.

## 4. Close demonstrated table-use gaps

- [ ] 4.1 Recheck the approved runtime proof after integration on each system. Verify readable primary actions, access beyond previews, one-command runtime access and two-command note creation through confirmation. Verify Save, Cancel, Escape, focus and density in the [named sandboxes](verify.md#storybook-sandboxes). Cover the shortest route through reload and JSON restore in application tests.
- [ ] 4.2 Run the [owner rehearsal](verify.md#owner-rehearsal) in resumable groups on the candidate. Record all six owner phone journeys, three owner desktop player journeys and three owner stress cases at both widths. Record separate functional evidence for desktop sparse rows. Compare each edited record after isolated restore. Leave unfinished checks pending. Review findings with the owner, resolve critical issues and repeat affected rows.
- [ ] 4.3 Verify the timed topic list, source version and attribution against [the inventory](../../../THIRD_PARTY_NOTICES.md). Record owner-reviewed coverage by system. Correct only demonstrated high-value locator gaps, verify destination, unavailable state and draft return, and retain Shadowdark’s external limits.
- [ ] 4.4 Complete keyboard, touch, screen-reader and physical-device checks in [verify.md](verify.md). Include filtered rename and Browse focus, native selection, keyboard, short dialogs and no horizontal page overflow. Retain 2014 focused-list coverage for shared fixes and reconcile [the control audit](../../../docs/accessibility-control-audit.md) for affected exceptions.
- [ ] 4.5 Run `npm run test:perf:compare` and collect separate saturated measurements. Compare headed Firefox profiles and recordings on macOS and another OS with and without persistent Rules. Record versions, classification, notice decision and any profiled fix with retest. Amend the reader ADR if support policy changes.

## 5. Verify the handoff candidate

- [ ] 5.1 Run the [production offline and upgrade checks](../../../docs/verification.md#offline-cold-launch) including worker type-check, Chromium, Firefox and WebKit. Exercise interrupted install, update cancellation, another draft tab, automatic activation and compatible rollback. Separately prove an actual v0-to-v1 release swap through first write and restart. Record release IDs and book requests.
- [ ] 5.2 Rehearse both physical platforms in browser and Home Screen with both books, Find, JSON transfer, edited example, new character and update controls. Record each result and retest stale launches without clearing data. Missing hardware or evidence stays pending.
- [ ] 5.3 Check [static routing and assets](../../../docs/verification.md#static-deployment-routing) on final output, including source exclusions. Document the compatible rollback and scoped proof retirement. Only with separate release authorization perform publication steps and verify deployed links, notices and offline restart. Keep unperformed live checks explicit in the release handoff and backlog.
- [ ] 5.4 Run `npm run verify:smoke`, then `npm run verify:all` for `npm audit`, diagnostics, lint, coverage, both builds, Storybook, cross-browser E2E and performance. Run remaining gates individually on early exit. Reconcile the overdue [advisory review](../../../docs/decisions/2026-10-10-bound-development-security-overrides.md) against actual results. Preserve traces and compare worker counts on recurrence without weakening checks. Record dated evidence in [verify.md](verify.md).

## 6. Backlog Updates & Reconciliation

- [ ] 6.1 Reconcile [active goals](../../../docs/active-goals.md), [backlog](../../../docs/backlog.md), decisions and verification guidance. Give each unresolved finding or trigger a destination, pass observed survey topics to BL-081 and retain BL-096 for post-session analysis. Verify the recorded evidence distinguishes candidate, public handoff and product release.
- [ ] 6.2 Check the final scope against the proposal, design and deltas, run `node_modules/.bin/openspec validate bl-072-harden-playtest-readiness --strict` and verify links and [review evidence](verify.md). Report blockers, remaining platform limits and any separate publication prerequisites.
- [ ] 6.3 **STOP — Post-apply user review and explicit approval.** Leave this task unchecked for the owner. Hand over the candidate, [readiness summary](verify.md#readiness-summary), compatibility promise, verification and backlog follow-ups. Pause for the owner to deploy if desired, test at leisure and report findings. Run [triage and review](verify.md#feedback-and-triage) for each batch. Return with updated evidence after fixes or other changes. Keep the gate open while handoff blockers or required checks remain. Record explicit owner approval of the reviewed candidate in [verify.md](verify.md) before archive.
- [ ] 6.4 **Archive only after approval.** Read [verify.md](verify.md), verify every follow-up has a home, sync deltas and refresh the character-data purpose for durable layouts. Preserve historical deltas, repair moved links, validate each affected main spec strictly and run `node_modules/.bin/openspec validate --all --strict`.
- [ ] 6.5 **At archive**, prune the BL-072 queue link and catalog definition from [the backlog](../../../docs/backlog.md), add a timestamped Done Recently entry and retain only 3–5 entries. Resequence Next Recommended Sequence with BL-081 as the final invitation prerequisite. Verify active goals, links, pending release checks and the BL-096 handoff.

## Executor Recommendation

Minimum capability tier — Advanced.

| Phase                                   | Boundary           | Reasoning | Complexity | Rationale                                                      |
| --------------------------------------- | ------------------ | --------- | ---------- | -------------------------------------------------------------- |
| Runtime proof                           | 1.1–1.3            | Medium    | Moderate   | Compare real actions and note paths at both widths             |
| Review runtime proof                    | 1.4                | Medium    | Moderate   | Judge readability and the limits of the proposed change        |
| Wider v0 checks and compatibility proof | 1.5–2.2            | High      | Complex    | Compare strict history and mixed collection failure paths      |
| Review compatibility                    | 2.3                | High      | Complex    | Identify compatibility or rollback changes before adoption     |
| Ordinary proof revisions                | 1.2–1.3 or 2.1–2.2 | Medium    | Moderate   | Adjust fixtures or evidence and rerun comparisons              |
| Approved rollout                        | 3.1–5.4            | High      | Complex    | Coordinate persistence, three sheets and installed releases    |
| Strategic review                        | 6.1–6.3            | High      | Complex    | Reconcile real-device limits, promises and unresolved findings |
| Approved closure                        | 6.4–6.5            | Low       | Simple     | Mechanical sync, validation and queue cleanup                  |

Escalate routine revisions or closure to High if a fixture exposes data drift, a rollback cannot reopen saved edits, a failure loses focus or a draft, or spec synchronization changes meaning. Return changed behavior to implementation and owner review.
