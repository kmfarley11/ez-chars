# Tasks

## 1. Prove the regrouped 2014 sheet in isolation

- [x] 1.1 Derive the Play and Full sheet hierarchies from the 2014 landmarks. Add Vitest checks for three parents, eight stable child IDs, rendered order, direct links and the correct ancestor paths for both views.
- [x] 1.2 Use the existing comparison Page to move the region boundary, label Character details and exercise local shortcuts, source navigation, Rules and collapse. Replace fixed parent assumptions and check both outline widths in catalog Playwright. Keep application routes unchanged.
- [x] 1.3 Preserve raw drafts, errors, notes and filters across presentation changes using explicit editor state. Cover Hit Dice plus Inspiration, a moved section, rejected input, slot return, sparse setup and character changes. Record the focused test results and the differences from the original comparison in [verify.md](verify.md).
- [x] 1.4 **STOP — Human review and approval of the regrouped Page.** Present [the single sandbox and script](verify.md#gate-14), missed information, extra trips and remaining risks. Record the owner’s explicit decision. Keep revisions in section 1. Approval unlocks the production integration in section 2.

## 2. Integrate approved Play behavior

- [x] 2.1 Make Play the initial 2014 view with a reversible Full sheet switch in the existing session. Move proof-only presentation choices out of the route contract. Test ordinary entry, deep links, history, local return, source jumps, Rules focus and the unchanged other systems in application Playwright.
- [x] 2.2 Promote the accepted Quick Reference, action and spell controls. Verify direct live edits, targeted skill and stat edits, quick note save, slot counts, level reveal, spellbook filters, empty setup and pin order. Cover omissions, zeroes, notes, spent levels and active choices after removal with adjacent unit tests and representative browser journeys.
- [x] 2.3 Migrate durable catalog checks to the existing Page stories and route tests. Remove the comparison host, experimental switches, duplicate parent maps, DOM draft detection and unused proof code. Check the story catalog, update the component guide and verify draft retention, independent edits and accessible return paths after removal.
- [x] 2.4 Check persisted edits, reload, JSON restore and disconnected opening against the active BL-072 compatibility baseline. Verify no view state enters backups. Run the [integrated review](verify.md#integrated-review), record cross-system results and flag gaps for BL-072 retest.

## 3. Verify and review the result

- [x] 3.1 Run the [applicable gates](../../../docs/verification.md), including smoke, navigation checks on supported browsers, the static offline suite and saturated-sheet performance. Run strict validation for both active changes. Compare overlapping delta headings before sync. Record dated results, device limits and follow-ups in [verify.md](verify.md) and reconcile the backlog.
- [x] 3.2 **STOP — Post-apply owner review and explicit approval.** Present the production journeys, full-sheet fallback, differences from the proof and remaining risks. Leave this item unchecked until the owner approves the integrated result. Keep release authorization separate.

## 4. Backlog Updates & Reconciliation

- [ ] 4.1 At approved archive, verify follow-up ownership and sync the affected specs. Repair moved links, remove BL-104 from its queue and catalog and add a dated Done Recently summary. Confirm BL-105 and common actions remain separately tracked.
- [ ] 4.2 Re-sequence Next Recommended Sequence and update active goals and the BL-072 handoff as applicable. Verify no stale proposal or proof links remain and run strict validation across specs and changes.

## Executor Recommendation

Minimum capability tier **Advanced** for the change. The owner retains both approval decisions.

| Working phase        | Boundary          | Reasoning | Complexity | Main risk                                                     |
| -------------------- | ----------------- | --------- | ---------- | ------------------------------------------------------------- |
| Build comparison     | 1.1–1.3           | High      | Complex    | Switching parents can lose drafts and invalidate link targets |
| Evaluate feedback    | 1.4               | Medium    | Moderate   | Separate discovery issues from lost input                     |
| Revise presentation  | Return to 1.1–1.3 | Medium    | Moderate   | Keep the control view stable                                  |
| Integrate and verify | 2.1–3.1           | High      | Complex    | History, state retention and removal of proof code interact   |
| Review result        | 3.2               | Medium    | Moderate   | Check the default and the fallback against the same journeys  |
| Approved archive     | 4.1–4.2           | Low       | Simple     | Keep links and the readiness queue accurate                   |

Escalate to High for lost edits, changed identity or save boundaries, inconsistent history or conflicting spec edits. Classify reopened implementation by its actual risk before continuing.
