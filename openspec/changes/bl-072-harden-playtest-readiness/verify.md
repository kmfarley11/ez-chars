# BL-072 rehearsal record

**2026-12-22 — Planning only.** No BL-072 application run, device result, release, migration approval or final owner approval yet. Use [tasks](tasks.md) for progress and the [PRD](../../../docs/vision/PRD-v1.md#playtest-readiness-gates) for acceptance. Append dated evidence here. Keep original failure sequences alongside retests.

## Owner rehearsal

Run `npm run dev` and open the printed local origin at `/ez-chars/` in a disposable profile. Record the revision and the validated rehearsal backup location when supplied. Import it into that isolated list. The minimal 2014 sidekick and stress supplements below are planned inputs. Preserve personal collections and use no private source material.

Start each row from a fresh sheet at 360 × 800 and repeat at desktop width. The owner exercises all nine phone cases, all three player characters and all three stress cases at desktop. Record separate desktop functional evidence for the sparse rows.

| Character                     | Current HP edit | Primary action or capability | Specific check                                                   | Phone / desktop   |
| ----------------------------- | --------------- | ---------------------------- | ---------------------------------------------------------------- | ----------------- |
| Theren Vael                   | 17 to 16        | Longsword                    | Inspect Shield and the linked weapon                             | Pending / pending |
| Minimal 2014 sidekick         | 6 to 5          | Guard                        | Keep class, scores and spells absent                             | Pending / pending |
| Saturated Playtest Adventurer | 41 to 40        | Longsword attack             | Find Random rock and its sage annotation, change quantity        | Pending / pending |
| Mira                          | 22 to 21        | Quarterstaff strike          | Inspect species, background and the Travel pack note             | Pending / pending |
| Pip                           | 8 to 7          | Spear thrust                 | Keep class, maximum HP and scores absent                         | Pending / pending |
| 2024 Saturated Adventurer     | 22 to 21        | Opportunity Attack           | Find Practice spell 28, edit it and recover the Travel pack note | Pending / pending |
| Vale Flint                    | 7 to 6          | Pick strike                  | Check 3 of 4 carried slots including a zero-cost item            | Pending / pending |
| Nell Reed                     | 3 to 2          | Signal whistle               | Keep class, capacity and unused scores absent                    | Pending / pending |
| Ira Cairn                     | 7 to 6          | Route signal 1               | Rename Survey supply 17 and recover its supplied annotation      | Pending / pending |

### Interactions for each row

- From the open sheet find HP, the named action and notes. Count each from a fresh start. Change HP and add **Look under the bridge.** Count through confirmation, excluding scrolling, focus movement and typing. Separately amend it to **Lower bridge.** Record both counts and any confusing step.
- Edit a known value through Detail and check an annotation. Try a task outside combat. Record the first section tried, search words, missed facts, provisional warnings or duplicate locations and whether the player needed help. Note where guidance or a compact view might have changed the outcome.
- Time identification of each assigned topic from the spoken prompt. Open the destination and return. In a supported editing context, inspect a reference with **Unsaved bridge** in a draft and verify the text, focus and location on return. Check an unavailable source too.
- Reload, export, import the download into a separate disposable profile using Replace All, reopen and compare all changes and meaningful omissions. Search the mixed list and verify correct sheet labels, untouched neighbors and source relationships. Create one new character per system and repeat a save and reload.
- Record date, owner or automation, revision or release ID, viewport, device, OS and browser versions, input mode, activation counts, lookup seconds, restore result, failures and retest. Mark unrun checks pending.

| System     | Topic prompts and return checks                                                                                                                          | Owner finding |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 2014       | Character creation, equipment and spells. Include a locator during editing.                                                                              | Pending       |
| 2024       | Character creation, equipment, actions and spells. Confirm the 2024 destination.                                                                         | Pending       |
| Shadowdark | Publisher acquisition, Characters, Gear and Gameplay. Switch between Quickstart and owned-book citations, retain topic and confirm online-only guidance. | Pending       |

## Mixed-system compatibility proof

During apply attach the exact local dry-run command, fixture paths, comparison and test results here. Use synthetic records only. Review per-system layout and identity differences, retained overrides including zero, empty versus absent values, annotations, pins and unrefreshed action text. Compare a mixed v0/v1 collection after two reads and after export and restore. Check both import modes with edited examples and new identities.

Inject an incompatible same-tag record, a future version, a wrong system, a dangling link and repeated identities separately. Verify original recovery download and blocked writes on rejected storage. Verify healthy storage after rejected imports. Distinguish duplicate skipping from invalid input. Refuse the first write, compare original bytes, retry once and reopen. Show the older reader’s response to v1 and the compatible rollback alternative.

**Owner decision pending.** Record the date, reviewed output, decision for each system, acceptable rollback and any revisions. Keep production adoption on hold.

## Suspected failures

- **2026-12-22, inspection only.** In the [2014 path](../../../tests/smallEdits.smoke.spec.ts) open Misc. Notes & Scratchpad, choose Add Note, enter **Look under the bridge.** and confirm Add Note. Three commands appear necessary. Try the shortest available route on both an empty and populated scratchpad, then repeat after correction and reopen the note.
- **2026-12-22, inspection only.** The [store](../../../src/lib/storage/store.ts) drops the ordinary write result. With the test storage double refusing its next write, change Theren’s HP, then separately attempt Merge New with a unique record and Replace All. Watch for a closed draft or success message followed by missing changes on reload. For each independent retest expect accessible feedback, unchanged stored bytes and a successful retry without retyping or reselecting. Device, timing and actual runtime outcome remain unobserved.

## Storybook sandboxes

Use `npm run storybook` at port 6006. Under **Systems**, use **D&D 2014 / Character Sheet / Saturated**, **D&D 2024 / Character Sheet / Sparse** and **Shadowdark / Character Sheet / Saturated**. Reuse the viewport toolbar.

### Story interactions

- **2014 Saturated** — Check note creation, Cancel, Escape, selection and return focus without increasing the density of neighboring controls.
- **2024 Sparse** — Inspect provisional values, add a quick note and confirm no unrelated fact appears.
- **Shadowdark Saturated** — Filter gear, rename a match out of the list, then repeat in Browse and resize while Detail is open. Expect a visible row or list heading to receive focus.

## Device and release evidence

- **Physical iOS/Safari and Android/Chrome, pending.** Repeat the [integrated review](../archive/2026-12-21-bl-094-offline-pwa-support/verify.md#integrated-review) in browser and Home Screen. Record first-tab guidance, setup time through app and both books, interruption and resume. Cold-launch offline. Check all three edits and JSON transfer including duplicate skipping and replacement, direct links and wrong or missing IDs. Inspect painted pages, select text, finish **armor** Find and follow a result in each book. Return to the draft.
- **Updates, pending.** Follow the [upgrade and interruption sequences](../archive/2026-12-21-bl-094-offline-pwa-support/verify.md#pages-upgrade) from a release with the controls. Cancel, block on another tab’s draft, save and close it, then switch without quitting Safari. Record release IDs, elapsed time and book readiness, automatic activation after an interrupted WebKit install and compatible rollback. After separate publishing approval verify deployed deep links, online Source notices sections, assets and offline restart.
- **Accessibility, pending.** Record screen reader and version. Traverse Home through import, editing, failure, retry, Rules and return by keyboard and assistive technology. Check visible focus, announcements, modal confinement, no page overflow and [touch exceptions](../../../docs/accessibility-control-audit.md). On phones swipe a gear row, check short dialog footers, repeat filtered focus checks, switch sources and select, copy and edit long Appearance text with the native keyboard open in portrait and landscape.
- **Firefox, pending.** Record release, OS, hardware, fixture and comparison setup on macOS and another OS. Use the [profile procedure](../../../docs/verification.md#manual-firefox-performance-checks) with rapid scrolling, screen recording and Paint Flashing. Compare with and without persistent Rules and document affected combinations, impact and notice decision.

### Desktop offline menu

- **Owner report, 2026-12-23** — Offline & Install appeared absent on desktop. Original URL, browser, OS, viewport, release and entry point unknown. No reported error. Check whether the missing control was the menu entry or the separate installation prompt.
- **Reproduce** — Run `npm run dev` and visit `/ez-chars/` to compare the development host, where live offline preparation is disabled at every width. For the release, run `npm run build` and the [focused production checks](../../../docs/verification.md#check-the-menu-on-desktop-and-phone). On Home at 639, 640 and 1280 px and on Tamsin Fen’s sheet at 390 and 1100 px, open **More options** at the top right, then **Offline & Install**. Expect the readiness dialog. Check outside dismissal, Escape and focus return on the sheet. **Install app** depends on the browser offering installation.
- **2026-12-23 investigation** — The production menu is enabled independently of width. Development mode is a possible explanation for the report. The public main worker returned JavaScript and the retired nested worker URL returned HTTP 404. The local production retest is separate from the [deployed retirement check](../../../docs/verification.md#retire-the-temporary-bl-094-site). Repeat on the owner’s device and record the release and environment if the production menu is absent.

- **2026-12-23 local retest** — The menu and sheet dismissal checks above passed in Chromium, Firefox and WebKit on the final static output. No viewport-specific absence reproduced. The live site and physical devices still need the checks above after deployment.

## Results

**2026-12-23 — BL-094 cleanup only, before BL-072 apply.** Node 22.23.4. The sandbox could not reuse the running Vite server or launch the local browser suite. With local browser and server access, the smoke stages passed separately (diagnostics, lint, 562 unit tests, 139 Chromium checks with five skips and 119 Storybook checks). Both static builds, worker type checking and all 12 [update and rollback checks](../../../docs/verification.md#release-and-rollback-rehearsal) passed.

The [offline suite](../../../docs/verification.md#offline-cold-launch) across Chromium, Firefox and WebKit initially had 67 passes, one Firefox touch skip and one Chromium test failure. The first retirement check treated an already unregistered worker’s redundant state as failure. The trace was retained under `test-results/offline-retest/`. The revised check seeds proof caches, registers the cleanup worker and checks the surviving registration and caches, then reopens the main app offline. It passed on all three engines, and the full Chromium offline rerun passed 23/23. This simulated cleanup does not establish that an older installed proof has received the replacement script.

**2026-12-22 — Proposal checks.** Strict validation passed for BL-072. Regular repository validation passed 25/25. Strict repository validation passed 16/25. Eight existing main specs and BL-066 retain the warnings tracked in the [backlog](../../../docs/backlog.md#ideation-sandbox-raw--rough-ideas). At archive recheck the existing length warning on “Mixed-system backups preserve validated independent characters” in `import-export-workflow` separately from the proposed import success change.

The [previous automated run](../archive/2026-12-21-bl-094-offline-pwa-support/verify.md#results-and-decision) and [historical watches](../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix) provide baseline context only. Append dated commands, test counts, skips, failures, traces, retests and remaining limitations here. Record the exact affected system and steps before rerunning a failure. Keep private logs and raw profiles outside Git.

**Post-apply owner review pending.**
