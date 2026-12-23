# Tasks

## 1. Establish the rehearsal baseline

- [ ] 1.1 Read and maintain [verify.md](verify.md) throughout apply. Record revision, environment, `npm run verify:smoke` results and previous BL-094 evidence separately. Preserve any failure trace before rerunning.
- [ ] 1.2 Supply the disposable nine-character rehearsal backup and reproducible preparation instructions in [verify.md](verify.md). Cover the minimal 2014 sidekick, repeated notes and stress annotations with nearby Vitest assertions for identity, absence, fixture stability and valid restore. Preserve default examples.
- [ ] 1.3 Reproduce the two suspected failures in [verify.md](verify.md). Count the shortest 2014 creation path through commit. Use shared storage test doubles for refused writes during an edit, creation, deletion and both import modes. Record actual outcomes after reload and compare successful reset behavior.
- [ ] 1.4 Exercise mixed list/search, creation, route guards, runtime access, quick notes, annotation retrieval, contextual lookup and isolated restore on v0. Record owner rehearsal results or pending coverage by row, missed vocabulary, locator gaps and any schema-affecting findings before selecting the proof inputs.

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

- [ ] 4.1 Verify the one-command runtime and two-command note paths on each system. Correct gaps with existing controls. Check Save, Cancel, Escape, focus and dense phone layout in the [named sandboxes](verify.md#storybook-sandboxes). Add application coverage for the shortest path through reload and JSON restore.
- [ ] 4.2 Exercise the [owner matrix](verify.md#owner-rehearsal) on the candidate. Record all six phone journeys, three desktop players, sparse desktop functional results and three stress cases at both widths. Resolve critical findings with nearby regression tests and repeat affected rows.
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
- [ ] 6.3 **STOP — Post-apply user review and explicit approval.** Leave this task unchecked for the owner. Present the integrated result, all rehearsal outcomes, compatibility promise, material fallout and backlog follow-ups. Record the owner’s decision in [verify.md](verify.md). Passing tests do not grant approval.
- [ ] 6.4 **Archive only after approval.** Read [verify.md](verify.md), verify every follow-up has a home, sync deltas and refresh the character-data purpose for durable layouts. Preserve historical deltas, repair moved links, validate each affected main spec strictly and run `node_modules/.bin/openspec validate --all --strict`.
- [ ] 6.5 **At archive**, prune the BL-072 queue link and catalog definition from [the backlog](../../../docs/backlog.md), add a timestamped Done Recently entry and retain only 3–5 entries. Resequence Next Recommended Sequence with BL-081 as the final invitation prerequisite. Verify active goals, links, pending release checks and the BL-096 handoff.

## Executor Recommendation

Minimum capability tier — Advanced.

| Phase                    | Boundary       | Reasoning | Complexity | Rationale                                                      |
| ------------------------ | -------------- | --------- | ---------- | -------------------------------------------------------------- |
| Baseline and proof       | 1.1–2.2        | High      | Complex    | Compare strict history and mixed collection failure paths      |
| Evaluate owner feedback  | 2.3            | High      | Complex    | Identify compatibility or rollback changes before adoption     |
| Ordinary proof revisions | Repeat 2.1–2.2 | Medium    | Moderate   | Adjust fixtures or evidence and rerun comparisons              |
| Approved rollout         | 3.1–5.4        | High      | Complex    | Coordinate persistence, three sheets and installed releases    |
| Strategic review         | 6.1–6.3        | High      | Complex    | Reconcile real-device limits, promises and unresolved findings |
| Approved closure         | 6.4–6.5        | Low       | Simple     | Mechanical sync, validation and queue cleanup                  |

Escalate routine revisions or closure to High if a fixture exposes data drift, a rollback cannot reopen saved edits, a failure loses focus or a draft, or spec synchronization changes meaning. Return changed behavior to implementation and owner review.
