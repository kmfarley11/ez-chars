# Tasks

## 1. Filter the Home list

- [x] 1.1 Add pure matching beside the Home summaries. Cover both editions, Shadowdark, empty and multiple choices, trimmed case-insensitive substrings, multiclass text, sparse names, fallback IDs, excluded fields and stable order in nearby Vitest tests.
- [x] 1.2 Bind one shared CollectionQuickfilters to the list and render both layouts from the same matches. Extend CharacterList markup tests to check labeled controls on populated lists and the existing create/import guidance on an empty list.
- [x] 1.3 Keep the controls available with zero matches. Extend Playwright coverage for pressed states, independent resets, no matches, viewport changes and keyboard and coarse-pointer operation. Verify no horizontal page overflow and 44 × 44 CSS pixel targets on coarse pointers.
- [x] 1.4 Clear both filters on return from a sheet. Exercise the correct sheet identity, explicit Home and browser Back in Playwright. Confirm the input, choices and full list agree after each return.

## 2. Protect collection behavior and offline use

- [x] 2.1 Exercise filtered deletion in a disposable Playwright fixture. Check cancellation, confirmation and recovery from the last visible match with hidden characters unchanged.
- [x] 2.2 Extend the export smoke coverage to check the total in the dialog and all character identities in the downloaded JSON for partial and zero matches.
- [x] 2.3 Exercise a touch search and open from prepared Home in the existing offline suite. Assert the matching sheet and clear filters on return while disconnected.
- [x] 2.4 Update [verify.md](verify.md) with dated results from `npm run verify:smoke` and the [static offline checks](../../../../docs/verification.md#offline-cold-launch). Verify the existing story and actual Home using the listed interactions, distinguishing automated coverage from owner observations.

## 3. Backlog Updates & Reconciliation

- [x] 3.1 Reconcile findings in [the backlog](../../../../docs/backlog.md) and check [active goals](../../../../docs/active-goals.md) for stale scope. Preserve the BL-072 evidence triggers for retention and level filtering. Run `node_modules/.bin/openspec validate bl-097-filter-home-characters --strict`.
- [x] 3.2 **STOP — Post-apply owner review and explicit approval.** Present the responsive list, return behavior, offline results and backup evidence in [verify.md](verify.md). Only the owner can approve this result for archive. Leave this unchecked until explicit approval.

### Workflow follow-up after approval

- At archive, sync the character-list-presentation delta and verify the resulting main spec and repository using strict validation.
- Prune BL-097 from the queue and catalog, repair references and add a dated Done Recently summary. Verify the rehearsal questions remain with BL-072.
- Re-sequence Next recommended sequence with BL-098 first, reconcile active goals and verify links after moving the change.

## Executor Recommendation

Minimum capability tier **Standard**. This change uses one established control and one list with no separate rollout gate.

| Phase              | Boundary                            | Reasoning | Complexity | Rationale                                                               |
| ------------------ | ----------------------------------- | --------- | ---------- | ----------------------------------------------------------------------- |
| Apply and verify   | 1.1–3.1                             | Medium    | Moderate   | Both layouts must agree across navigation, filtering and full export.   |
| Final review       | 3.2                                 | Medium    | Moderate   | Evaluate phone usability and the cost of switching NPCs with the owner. |
| Ordinary revisions | Return to affected tasks before 3.2 | Low       | Simple     | Copy or spacing changes need focused retests.                           |
| Approved archive   | Workflow follow-up                  | Low       | Simple     | Sync one capability and check the updated queue and links.              |

Escalate to High for unresolved history or focus regressions, incorrect action targets, or any proposed persistence or backup boundary change. Reassess scope before treating such feedback as routine cleanup.
