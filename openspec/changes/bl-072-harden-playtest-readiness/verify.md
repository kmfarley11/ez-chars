# BL-072 rehearsal record

**2026-12-22 — Planning only.** No BL-072 application run, device result, release, migration approval or final owner approval yet. Use [tasks](tasks.md) for progress and the [PRD](../../../docs/vision/PRD-v1.md#playtest-readiness-gates) for acceptance. Append dated evidence here. Keep original failure sequences alongside retests.

## The review loop at a glance

Start with the [10-minute test drive](#first-sitting). Coming back after a break? Pick up at the last [round log](#round-log) entry.

```mermaid
flowchart TD
    A["Agent hands over a build"] --> B["You test locally or deploy<br/>and report findings"]
    B --> C["Agent proposes priorities<br/>and where each belongs"]
    C --> D{"You review<br/>and choose"}
    D -->|More feedback| C
    D -->|Fix here| E["Work on BL-072"]
    D -->|Pivot| F["Log the pause<br/>Run a separate change"]
    F --> G["Resume BL-072<br/>on the combined build"]
    E --> H["Retest affected paths"]
    G --> H
    H --> A
    D -->|Assess readiness| I{"All checks passed<br/>and owner approved?"}
    I -->|No| E
    I -->|Yes| J["Archive BL-072<br/>Prepare feedback in BL-081"]
```

Use [triage](#feedback-and-triage) to park optional ideas without holding up the next round. For a detour like **BL-095 dice**, log the paused task and build first. On return, try rolling offline and check that closing the tray leaves you in the same place on the sheet.

Approving priorities only selects the next work. The [runtime proof](#first-sitting), [compatibility proof](#mixed-system-compatibility-proof) and [final review](#readiness-summary) each need their own decision.

## First sitting

**Budget about 10 minutes once the proof is ready.** This is a solo usability check on the existing v0 format. No adventure, group, survey or new character is needed. Stop after any prompt. The agent records where to resume. A skipped prompt stays pending.

**Agent setup.** Run `npm run dev` and supply the printed origin at `/ez-chars/` in a fresh disposable browser profile with the fourteen defaults. Keep personal collections untouched. Prepare both widths, a before/after comparison and a short list of known limitations. Use the [production build](../../../docs/verification.md#offline-cold-launch) separately for offline checks. The development server does not exercise offline preparation.

**Owner prompts.** Start at 360 × 800. Try the following in your own order, without looking at the expected route first.

1. Choose D&D 2014 and search for **player**. Open Tamsin Fen. A guard is 60 feet away. Can you use Fire Bolt? Say what you target, what you roll and what happens on a hit.
2. Open Maren Sol. A friend needs **Lesser Restoration**. Find it from Runtime Actions and tell me what it does. Did it look like it was missing?
3. On Maren, save **Look under the bridge.** without a title. Reload and find it again.
4. Compare Doran Crag’s Greataxe with Tamsin’s Fire Bolt. Which was easier to read? Use the desktop comparison to flag anything still hidden. If something feels awkward, try it your own way and say where you expected it to be.

**What to send back.** A sentence or two is enough. For example, “I could read Fire Bolt. I went to Spells because I thought the action list ended. The clue saved.” Send more observations whenever you have time. The agent handles [triage](#feedback-and-triage). You can wait to decide what to change until you see the list.

**Agent checks and retest.** Compare Rowan’s Longsword with the three prompts above. From an open sheet, count commands through reading the primary action (at most one) and committing the clue (at most two). Exclude typing, focus movement and scrolling. Report what was readable without Detail. For Maren, check the unfiltered preview, Browse and search for `lesser restoration`, then clear search and check Bonus action. Check that the full list includes all 13 spells among 16 actions. Record discoverability separately from missing content. The one-command limit applies to the designated primary choice.

**Runtime ergonomics decision — pending.** Record the revision, widths, owner observations, requested changes and explicit decision here. Approval unlocks wider v0 checks and compatibility preparation only. The agent keeps the other systems, device evidence and handoff decision pending.

### Earlier evidence to reproduce

- **2026-12-23, BL-098.** The owner thought Maren had spells missing from Runtime Actions. On a fresh Chromium profile, open Maren at 360 × 800 and 1280 × 800. The earlier review found all 13 spells. The phone preview exposed five of 16 actions and the desktop list showed 352 of 2,020 px. On Tamsin, Pin and Source squeezed Fire Bolt and clipped its effect. These were browser observations, with no physical-device result.
- The [shipped roster](../archive/2026-12-23-bl-098-prepare-one-shot-characters/verify.md) aligns Maren’s initial spell and action pins. Repeat the prompts above with current examples. Check the action can be read, the rest of the list can be found and controls remain usable. Record new results separately.

## Owner rehearsal

**After the first review.** The agent checks Mira and Vale, then finds **npc** on desktop and switches among Bryltin, Zindra and Bram. Watch for repeated searches after returning Home, accidental edits to the wrong character and clutter on sparse sheets. These quick comparisons inform later fixes.

**Before handoff.** Rehearse short scenes on the integrated candidate. A useful stopping point is one character or one system. There are nine phone checks at 360 × 800 and six desktop repeats for the owner (the three players and three stress cases). The agent supplies separate desktop functional evidence for the three sparse rows. Keep hardware checks [separate](#device-and-release-evidence). No outside group is required.

**Preparation by the agent.** Supply a validated nine-character backup, a reproducible command, the build URL and two disposable profiles. Use the [selected inputs](design.md#rehearse-all-three-systems-in-short-sittings), including rehearsal-only notes and annotations on the stress copies. Record the actual path and revision here when ready. Start each width from the same baseline in an isolated profile. Import via **Replace All** only in those disposable profiles. Avoid private data.

**Resume log.** For each cell below record pending, pass or blocked with a link to results. When pausing, note the build, last completed step and next prompt. Keep separate results for owner, automation and physical devices. Repeat affected checks after a fix or candidate change.

| Character                     | Current HP edit | Primary action or capability | Specific check                                                   | Phone / desktop   |
| ----------------------------- | --------------- | ---------------------------- | ---------------------------------------------------------------- | ----------------- |
| Tamsin Fen (Player)           | 20 to 19        | Fire Bolt                    | Find the ferryman’s brass key and inspect Shield                 | Pending / pending |
| Minimal 2014 sidekick         | 6 to 5          | Guard                        | Keep class, scores and spells absent                             | Pending / pending |
| Saturated Playtest Adventurer | 41 to 40        | Longsword attack             | Find Random rock and its sage annotation, change quantity        | Pending / pending |
| Mira (Player)                 | 20 to 19        | Fire Bolt                    | Inspect species, background and the Travel pack note             | Pending / pending |
| Pip — 2024 Sparse             | 8 to 7          | Spear thrust                 | Keep class, maximum HP and scores absent                         | Pending / pending |
| 2024 Saturated Adventurer     | 22 to 21        | Opportunity Attack           | Find Practice spell 28, edit it and recover the Travel pack note | Pending / pending |
| Vale Flint (Player)           | 13 to 12        | Longsword strike             | Check 17-slot capacity and the zero-slot trail ribbon            | Pending / pending |
| Nell Reed (NPC)               | 3 to 2          | Signal whistle               | Keep class, capacity and unused scores absent                    | Pending / pending |
| Ira Cairn                     | 7 to 6          | Route signal 1               | Rename Survey supply 17 and recover its supplied annotation      | Pending / pending |

### Interactions for each row

- From the open sheet find HP, the named action and notes. Count each from a fresh start. Change HP and add **Look under the bridge.** Count through confirmation, excluding scrolling, focus movement and typing. Separately amend it to **Lower bridge.** Record both counts and any confusing step.
- Try a task outside combat and inspect a relevant reference. On the stress cases, edit the specified collection row through Detail and retrieve its known annotation. Record the first section tried, search words, missed facts, provisional warnings or duplicate locations and whether the player needed help. Note where guidance or a compact view might have changed the outcome.
- Time identification of each assigned system topic from the spoken prompt (within 30 seconds). Open the destination and return. In a supported editing context, inspect a reference with **Unsaved bridge** in a draft and verify the text, focus and location on return. Check an unavailable source too.
- Reload, export, import the download into a separate disposable profile using Replace All, reopen and compare all changes and meaningful omissions. One mixed export per sitting can cover several edited characters. Confirm each restored row individually.
- The agent checks mixed search, system labels, untouched neighbors and source relationships. Create one new character per system and repeat save and reload separately from the owner prompts.
- Record date, owner or automation, revision or release ID, viewport, device, OS and browser versions, input mode, activation counts, lookup seconds, restore result, failures and retest. Mark unrun checks pending.

| System     | Topic prompts and return checks                                                                                                                          | Owner finding |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 2014       | Character creation, equipment and spells. Include a locator during editing.                                                                              | Pending       |
| 2024       | Character creation, equipment, actions and spells. Confirm the 2024 destination.                                                                         | Pending       |
| Shadowdark | Publisher acquisition, Characters, Gear and Gameplay. Switch between Quickstart and owned-book citations, retain topic and confirm online-only guidance. | Pending       |

## Feedback and triage

Use this cycle at the runtime proof, during rehearsal and at post-apply review. The owner can report rough notes, screenshots or several messages over time. No form, deadline or full matrix rerun is required to report an issue.

1. **Hand over a build and pause.** Give the owner the revision, what changed, verification and known gaps, a local entry point, [deployment checks](../../../docs/verification.md#static-deployment-routing) and a short suggested retest. Say whether the build is local or published. Offer time to deploy and test independently. Keep publication by an agent subject to separate authorization. Record the release actually tested, especially after offline updates.
2. **Capture each observation.** Give it a stable local reference such as F01. Split unrelated issues and link duplicates without losing their reports. Record the affected task, expected and observed behavior, steps, device and build when known. Distinguish owner reports, agent reproductions and hypotheses. Keep unknowns explicit. Flag possible data loss or other urgent risks immediately.
3. **Propose a disposition.** Classify each finding as a bug or regression, usability or accessibility friction, content or guidance issue, feature request, or question needing investigation. Infer priority separately from type. Give one reason based on impact, frequency, workaround and the affected readiness criterion. Include a destination, the smallest useful response and a retest. Keep uncertain calls provisional.
4. **Stop for the owner.** Present the whole batch with blockers first, proposed backlog changes and a recommended next move. Let the owner add findings, correct interpretations, reprioritize, defer or choose a different change. Revise the list and wait for direction before implementing fixes or starting a pivot. Silence, deployment, a report and acceptance of triage do not grant checkpoint approval.
5. **Act and return.** Reconcile agreed destinations in the backlog, address selected issues and record the resulting revision. Reproduce the original steps and rerun affected checks on the combined build. Offer the owner a focused retest and another feedback round. Keep unresolved items visible and reopen failures. Repeat final candidate checks before handoff.

### Priority and destination

Use the [backlog priority classes](../../../docs/backlog.md#priority-classes). Record whether each finding blocks handoff separately from its roadmap priority.

| Inferred priority | Decision and destination                                                                                                                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P0                | Required before external play. Identify the failed criterion. Use BL-072 for an in-scope fix or link the existing item that owns it. Refine and queue a new P0 only for independent work without an owner. Keep handoff blocked until resolved and verified. |
| P1                | High-value improvement with a viable workaround. Reuse or refine a backlog item. Recommend doing it before the playtest only if time permits.                                                                                                                |
| P2                | Defined future capability. Reuse or refine an item when the scope and success criteria are clear.                                                                                                                                                            |
| Someday           | Lowest urgency. Capture a rough wish in the unnumbered Ideation Sandbox with a reason to revisit. Leave it out of the queues.                                                                                                                                |

A duplicate inherits the linked finding’s priority and destination. For expected behavior, record the explanation and any remaining usability issue. A resolved question needs no new ticket. Preserve the backlog’s stable IDs and use one entry per concern. Reconcile deferred work before leaving the round.

### Round log

The agent appends dated rounds below. Keep original reports, decisions and retests together. A local finding reference is only for tracing the report to its owning backlog item.

- **Build and context** — revision or release, local or deployed, device, review stage and what changed.
- **Owner review** — pending or dated corrections and choices, including which work to start or defer. Record gate approval separately.
- **Resume point** — paused BL-072 task, linked work, last tested revision, next prompt and checks to repeat.

| Ref | Observation and evidence | Type | Priority, reason and handoff impact | Destination and proposed response | Owner decision | Retest and status |
| --- | ------------------------ | ---- | ----------------------------------- | --------------------------------- | -------------- | ----------------- |

## Readiness summary

The agent updates this summary after each sitting. A short review can end with a useful finding even if a row is unfinished.

| Output                                                                  | Current state                                                                 |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| First-turn decision and most confusing interaction                      | Pending proof                                                                 |
| Owner checks passed and next unfinished row                             | 0 of 9 phone, 0 of 6 desktop                                                  |
| Open blockers, reproduction steps, retest and owner                     | See [suspected failures](#suspected-failures) and [review rounds](#round-log) |
| Compatibility decision for each system and rollback limits              | Pending isolated proof                                                        |
| Actual phone, assistive technology and release coverage                 | [Pending](#device-and-release-evidence)                                       |
| Handoff recommendation, remaining risks and feedback prompts for BL-081 | Pending candidate review                                                      |

The owner decides whether to accept the completed change after reviewing this record. BL-081 prepares voluntary feedback before invitations. Real sessions, including any cruise game, contribute to the later BL-096 synthesis. The product v1.0 decision needs at least one completed external session per system covering the six scenarios collectively. A solo pass supplies no participant evidence.

## Mixed-system compatibility proof

During apply attach the exact local dry-run command, fixture paths, comparison and test results here. Use synthetic records only. Review per-system layout and identity differences, retained overrides including zero, empty versus absent values, annotations, pins and unrefreshed action text. Compare a mixed v0/v1 collection after two reads and after export and restore. Check both import modes with edited examples and new identities.

Inject an incompatible same-tag record, a future version, a wrong system, a dangling link and repeated identities separately. Verify original recovery download and blocked writes on rejected storage. Verify healthy storage after rejected imports. Distinguish duplicate skipping from invalid input. Refuse the first write, compare original bytes, retry once and reopen. Show the older reader’s response to v1 and the compatible rollback alternative.

**Owner decision pending.** Record the date, reviewed output, decision for each system, acceptable rollback and any revisions. Keep production adoption on hold.

## Suspected failures

- **2026-12-22, inspection only.** In the [2014 path](../../../tests/smallEdits.smoke.spec.ts) open Misc. Notes & Scratchpad, choose Add Note, enter **Look under the bridge.** and confirm Add Note. Three commands appear necessary. Try the shortest available route on both an empty and populated scratchpad, then repeat after correction and reopen the note.
- **2026-12-22, inspection only.** The [store](../../../src/lib/storage/store.ts) drops the ordinary write result. With the test storage double refusing its next write, change Theren’s HP, then separately attempt Merge New with a unique record and Replace All. Watch for a closed draft or success message followed by missing changes on reload. For each independent retest expect accessible feedback, unchanged stored bytes and a successful retry without retyping or reselecting. Device, timing and actual runtime outcome remain unobserved.

For the current roster use Tamsin’s HP instead of historical Theren’s. Repeat with character creation, deletion, Runtime Action creation and source resync. Preserve the prior collection and any active draft, explain failure at the point of use, retry once and compare after reload. Check both reset paths separately. Record whether each failure was observed or only simulated.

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
