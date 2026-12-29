# BL-072 rehearsal record

**[Gate 2.3 approved](#mixed-system-compatibility-proof) · [F31 retest](#suspected-failures) · [v1 deployment and sidekick review](#current-handoff)**

[Open the app](https://kmfarley11.github.io/ez-chars/) · [Compact review (1.5.2)](#compact-review) · [Ergonomics review](#ergonomics-review) · [Four prompts](#first-sitting) · [How feedback works](#feedback-and-triage)

### Which build to use

For the [nine-case rehearsal](#owner-rehearsal), use disposable profiles. The first deployed v1 build was `137366e`, release `1798575037056`. Check Offline & Install against the latest deployment handoff. Opening a supported v0 collection leaves it intact. The first successful save upgrades the whole collection, and a v0-only build cannot read it. Keep independent backups before upgrading and after play.

### On your phone

**Check the build first.** Compare the release in Offline & Install with the deployment handoff. On Tamsin’s phone sheet, look for three unfiltered actions with full descriptions and a highlighted compass and Rules tab. No roster reset is needed. On [BL-104](../bl-104-adopt-2014-play/verify.md#integrated-review) release `1798373474679`, look for **Play** beside **Full sheet**, the book in the left navigation rail and the collapsed warning. Test the current roster in a fresh profile. Existing saves retain their own equipment and coins.

1. Open the app **online** in the browser or Home Screen app you want to test. In **More options (⋯) → Offline & Install**, compare **Release** at the bottom with the number in the handoff. If older, save drafts, close other ez-chars tabs and choose **Check for updates**. When ready, choose **Update & reload** and check the number again.
2. Use a disposable browser profile with the current examples. An update preserves existing characters. If your roster is older or contains edits you care about, use a fresh browser profile for this test. **No reset or Replace All needed.** A private tab is fine for a short online check if you keep it open through reload. Its data may disappear when closed.
3. Use your normal phone width. [Try the revised phone checks](#ergonomics-review) and leave desktop for later. Even one observation helps. If you only have a minute, try Tamsin.
4. **Optional offline check.** Keep this guide available as a screenshot. In a regular browser profile, wait for **App ready offline**, save any edits and reopen the app once online. Then disconnect and reopen the same app. Try the clue and reload. Reconnect to send feedback. If anything fails, note the release, browser or Home Screen, and last message you saw. Keep your saved data intact.

This is an interim owner review. The owner approved compatibility at 2.3. Physical-device evidence, deployed release verification and final approval are pending. See [results](#results), [tasks](tasks.md) and the [readiness criteria](../../../docs/vision/PRD-v1.md#playtest-readiness-gates).

## The review loop at a glance

Start with the [10-minute test drive](#first-sitting). Returning after the dice work? See the [current handoff](#current-handoff).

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

Approving priorities only selects the next work. Review [ergonomics](#ergonomics-review) at 1.4, then [compact presentation](#compact-review) at 1.5.2. The [compatibility proof](#mixed-system-compatibility-proof) at 2.3 and [final review](#readiness-summary) at 6.3 each need their own decision.

## First sitting

**Budget about 10 minutes.** Start with the [short inline roll comparison](#inline-roll-readability) using prompts 1 and 4. This is a solo usability check on the existing v0 format. No adventure, group, survey or new character is needed. Stop after any prompt. The agent records where to resume. A skipped prompt stays pending.

**Owner prompts.** [Open the app](https://kmfarley11.github.io/ez-chars/) on your phone. Use 360 × 800 if emulating. Try the following in your own order, without looking at the expected route first.

1. Choose D&D 2014 and search for **player**. Open Tamsin Fen. A guard is 60 feet away. Can you use Fire Bolt? Say what you target, what you roll and what happens on a hit.
2. Open Maren Sol. A friend needs **Lesser Restoration**. Find it from Runtime Actions and tell me what it does. Did it look like it was missing?
3. On Maren, save **Look under the bridge.** without a title. Reload and find it again.
4. Compare Doran Crag’s Greataxe with Tamsin’s Fire Bolt. Which was easier to read? Use the desktop comparison to flag anything still hidden. If something feels awkward, try it your own way and say where you expected it to be.

**What to send back.** A sentence or two is enough. For example, “I could read Fire Bolt. I went to Spells because I thought the action list ended. The clue saved.” Send more observations whenever you have time. The agent handles [triage](#feedback-and-triage). You can wait to decide what to change until you see the list.

**Agent checks and retest.** Compare Rowan’s Longsword with the three prompts above. From an open sheet, count commands through reading the primary action (at most one) and committing the clue (at most two). Exclude typing, focus movement and scrolling. Report what was readable without Detail. For Maren, check the unfiltered preview, Browse and search for `lesser restoration`, then clear search and check Bonus action. Check that the full list includes all 13 spells among 16 actions. Record discoverability separately from missing content. The one-command limit applies to the designated primary choice.

**Compact view question.** If the sheet felt busy, which fields would you keep on screen for a first-timer’s first turn? What would you tuck away? Note whether the same sections got in the way on Doran and Tamsin. There is no compact toggle in this build.

**Runtime ergonomics approved at 1.4.** See the [current handoff](#current-handoff) for the subsequent compact comparison and remaining checks.

**Local alternative for agents.** Run `npm run dev` and use the printed origin at `/ez-chars/` in a fresh disposable browser profile with the fourteen defaults. Prepare both widths, a before/after comparison and known limitations. Use the [production build](../../../docs/verification.md#offline-cold-launch) for offline checks. The development server omits offline preparation.

### Inline roll readability

**F04 · December 24 comparison, wrapping accepted December 26.** The one-line baseline required Detail to read the full attack and damage. Keep the [original comparison](#f04-measurements) for reference. Use the following moves to spot regressions.

Use the fresh roster and [setup](#on-your-phone) from the first sitting. The development server is sufficient for local layout checks.

- On Tamsin, try prompt 1 without opening Detail. Can you call the attack and damage, then find another action? Note any extra scrolling or lost place.
- Compare Doran's Greataxe. Can you tell which damage applies while raging? If time permits, try Maren's unpinned spell from prompt 2. Report the hardest row to scan.
- If you have another minute, find Rowan’s Longsword critical range. On Maren, find Spiritual Weapon’s casting restriction, then reach Browse. Which extra lines helped, and which made the next action harder to find?

**Agent comparison.** On the D&D 2014 sheet at 360 × 800 and 1280 × 800, check the rendered text before opening Detail. Fire Bolt should show the 120 ft target, +5 spell attack, 1d10 fire and ignition text. Check Greataxe (+5 to hit, 1d12+3 or 1d12+5 while raging), Rowan's Longsword (including the critical range) and Maren's Spiritual Weapon (+5, 1d8+3 and the casting restriction). Record clipping, how far the next choice and Browse move, and whether Pin, Source, Detail and keyboard return still work. Check Search and Browse from the revised three-row preview. Text presence alone cannot establish visibility.

**Later follow-up.** Revisit [concise summaries](../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix) only if the full text gets in the way of choosing or reading a move. Recheck roll visibility on Mira and Vale after explicit 1.4 approval.

### Ergonomics review

**Gate 1.4 approved · 2026-12-26.** For the physical phone follow-up, open [Tamsin](https://kmfarley11.github.io/ez-chars/charsheets/5e?id=char-5e-2014-wizard). Compare the compass at the top left of the rail and the Rules book on the right with Dice. All three should use the same theme color. The remaining rail icons should stay light. Open the labeled outline, jump to Quick Reference, then open and close Rules.

**Field spacing retest.** The owner reported a meaningful improvement. On a phone, alternate Intimidation and Performance, closing Detail each time. Check the correct field opens comfortably and try enlarged text.

**Prior comparison for reference.** The owner accepted the previews, full descriptions, gear discovery, notes and filter pills.

1. **Scan Tamsin.** Compare Metadata, Reference stats and the rows around Arcana against the supplied before/after view. Which fields still feel too far apart? Check the same sections at tablet and desktop widths for regressions.
2. **Pick a move.** In Actions / Runtime Summary, expect three wrapped actions. Read Fire Bolt and find another choice. Try the timing and spell filter pills, including their edges. Can you distinguish selected filters and clear them without mis-taps? On Maren, find Lesser Restoration. Doran should still show all four actions inline.
3. **Find gear.** On Tamsin, look for the brass key without scanning the preview first. Expect **Browse and search all 14 items** before three rows. Open it, scroll to the bottom and type `brass key`. The first match should appear in full. Close and check your place.
4. **Save a clue.** On Maren, open Background, Roleplay, & Notes. Look for the scratchpad first. Choose **Add quick note**, type `Look under the bridge.` and **Save**. Reload and find the text. Report whether the entry point was obvious.
5. **Decide.** Report the build, widths tried, any missed or uncomfortable controls, whether three works for spells and gear, and whether to keep the slimmer pills. Explicitly approve 1.4 or request another revision. Skipped checks stay pending.

**On the deployed build**, repeat step 3 with the actual keyboard and enlarged text. On iPhone Safari, start an unsaved Condition on Tamsin, open Rules, Find `armor` and Close. Report Safari Reader versus the app's compact reader, lost position or draft loss. Record the release, device and browser. F06 and physical F11 remain pending until tried.

#### Revision checks

The applying agent records results for this revision separately from [the previous proof](#ergonomics-proof-measurements).

- Capture the current proof before changing it. Compare the same rows at 360 × 800, a tablet width and 1280 × 800. Include normal and enlarged text. Record the labels, vertical distance between successive row tops, visible gaps, target bounds and any wrapping or page overflow. Include a direct before/after comparison for the owner. Distinguish a row already at the touch minimum from a removable gap. Recheck badge clipping, Arcana Detail, focus and target separation against the [audited minimums](../../../docs/accessibility-control-audit.md#evidence).
- Replace the five-card default and URL-switch assertions in `tests/runtime-ergonomics.smoke.spec.ts`, `tests/wizardProof.smoke.spec.ts` and `tests/denseCollections.smoke.spec.ts` as applicable. Exercise five and six total records, three of 16, four filtered matches, one and zero, clear, Browse and four pins including Bless on Maren. Preserve access to Spiritual Weapon and Lesser Restoration. Verify seven supporting rows, desktop browsing and unaffected systems.
- On Tamsin, tap Fire Bolt text and padding. Check scrolling, selection and Pin separately. Filter for Fire Bolt. Verify **Source → View source** from the preview and from filtered Browse restores the filter and Source trigger. Recheck action Detail → View source → Back, the distinct section jump and separate resync. Repeat on Greataxe.
- Check the counted Other Gear command above the preview and focus on return. Retain both visual-only and layout viewport keyboard cases, including 360 × 320 at 24 px root text. Verify search, Clear, full matching button visibility, scroll reset and one results scroller.
- Test empty and populated notes, Cancel and focus return. Keep the two-command clue path. Recheck Dice, outline and Rules at 740 × 360, Conditions draft and Undo, and grouped class focus. Record applicable automated checks, regressions, missing device evidence and the next build to try.

### Compact review

**1.5.2 · Comparison approved December 26.** The original comparison story has been retired. Use [BL-104 integrated review](../bl-104-adopt-2014-play/verify.md#integrated-review) for current entry points. The steps below document the original proof.

The comparison host mounts one shared `CharacterSheet` over in-memory copies of **Doran Crag (Martial)**, **Tamsin Fen (Caster)**, and **Bryltin Brewhammer (NPC)** with a **Compact proof / Full sheet (baseline)** switcher, independent checkboxes (**Play-first layout & tuck empty**, **F14: Focus on outline jump**, **F17: Configured slots**, **F18: Spellbook filters**), a live **Trips to full sheet** counter, and **Reset**. In compact mode, find Rules beside the compass in the outline rail. The full sheet keeps its right-edge tab.

- **Start on Tamsin at phone width.** Tap Current HP and type `14`. Confirm, Cancel and Notes should float centered immediately under the tile. Tap the Notes & Inventory heading to dismiss those controls. Tap the input again, add a field note, close it and confirm HP. Check that the draft and tile positions stay put. Check the same alignment on a right-edge death save and cancel. Report any controls clipped by the screen or keyboard.
- **Switch to Inspiration mid-edit.** Type `1d6` into Hit Dice without confirming. Tap Inspiration and open its note button. Expect the Inspiration dialog. Close it, check focus returns to its note button and confirm that the Hit Dice draft still reads `1d6`. Tap Hit Dice and cancel. Inspiration should stay checked.
- **Try the four defenses.** Tap AC, Max HP, Init or Speed. Close the targeted dialog and check focus. **More details ▾** should reveal Reference stats beneath a horizontal rule inside Defenses & Speeds. Look for Passive Perception, then hide details.
- **Make a check.** Look for Proficiency beside Skills and **Abilities →** at the top right. Tap INT, then **Saves** and INT +5 (P). Open **Skills (18)**, find Animal Handling by name and tap Performance. Try **Proficient only**. Plain proficiency markers should disappear in this list. On Doran, look for Athletics. Decide whether hiding saves and skills until tapped helps or slows a turn.
- **Use a spell slot.** Find Tamsin’s Save DC and **Slots remaining** above Actions. Choose **1st slots: 4/4 →**, open Used for the 1st level, set Used to `1`, save, close and choose **Back to Quick Reference**. Expect focus on **1st slots: 3/4 →**. The owner accepted this flow for the playtest. Max stays in Spells & Slots.
- **Check the grouping.** Check spacing from Live state through **Notes & Inventory**, Defenses & Speeds and the checks panel. Try **+ Quick note** and **Notes (n)**. Saving a clue opens the list. Collapse Quick Reference and check that checks and notes fold away together while Actions stays available in the default layout. Switch to Bryltin and compare the sparse sheet.
- **Try a purchase on Tamsin.** Choose **Gear & coins →**, change GP to `17`, open and cancel **Add Other Gear**, then **Browse and search all 14 items** and search `brass key`. Close Browse and choose **Back to Quick Reference**. Note whether the existing editors and search are close enough or whether you need a faster route mid-turn.

**Regression checks if time permits**

- **Find the book via the compass.** In Compact at 360 px, tap the compass, then the book labeled **Rules reference**. Check that the reader replaces the outline. Close the reader and expect focus on the rail’s book. At 1280 px use the labeled book in the expanded sidebar and expect focus to return there. The full sheet keeps the right-edge tab.
- **F14 reversible section focus via the existing navigation rail:** Test **F14: Focus on outline jump** both with and without **Play-first layout**. Jump via the compass outline (**Show labeled sheet outline** or rail icons) to **Background, Roleplay, & Notes** (saved notes and **Add quick note** remain visible), **Spells**, and **Actions**. Test **Source → Go to ... section** (lands keyboard focus on the target card) and **Show all sections** (re-tucks empty sections). Also test with F14 unchecked on Bryltin (visiting **Spells** then **Quick Reference** re-tucks **Spells** cleanly, and **Jump to Quick Notes →** expands `Runtime` if collapsed).
- **F17 configured spell slots & F18 spellbook-derived filters (Tamsin):** Confirm F17 shows levels 1 and 2 with **Show all 9 slot levels (7 hidden)** revealing all 9 levels cleanly, and F18 shows only **Cantrip**, **1**, **2** + **Prepared only** (toggle F17/F18 off to compare).
- **Edits, hidden/visible drafts & trips back to full sheet:** Save `Look under the bridge.` via **Add quick note**, start an unsaved **Conditions** or **Current HP** draft, optionally hide it behind another F14 section focus, and try switching comparison characters or clicking **Reset** — confirm the host warns before discarding (**Keep editing** reveals and focuses even a hidden draft!). Choose **Return to full sheet** and confirm both the saved clue and unsaved draft survive, noting your **Trips to full sheet** count and what prompted each.
- **Optional Task 1.5 app spot-check:** In `npm run dev` at `/ez-chars/` (`360 × 800`), spot-check **Mira** (2024 Runtime Actions) and **Vale** (Shadowdark Capabilities) to confirm full inline attack/damage text wraps cleanly before Detail.

**Owner decision, December 26.** Accept the 1.5.1 Quick Reference proof and pursue [BL-104](../../../docs/backlog.md#make-compact-play-the-default-2014-sheet). The proposed Runtime grouping has just Quick Reference and Actions / Runtime Summary. Move Abilities & Proficiencies, Features & Traits and Spells alongside inventory and notes in Character details. Compare that grouping during BL-104. It was not part of the approved Storybook layout. Slot spending still uses the detailed editor. Gear and coins still take a trip to Inventory. This approval covers the direction and proposal only.

### Earlier evidence to reproduce

- **2026-12-23, BL-098.** The owner thought Maren had spells missing from Runtime Actions. On a fresh Chromium profile, open Maren at 360 × 800 and 1280 × 800. The earlier review found all 13 spells. The phone preview exposed five of 16 actions and the desktop list showed 352 of 2,020 px. On Tamsin, Pin and Source squeezed Fire Bolt and clipped its effect. These were browser observations, with no physical-device result.
- The [shipped roster](../archive/2026-12-23-bl-098-prepare-one-shot-characters/verify.md) aligns Maren’s initial spell and action pins. Repeat the prompts above with current examples. Check the action can be read, the rest of the list can be found and controls remain usable. Record new results separately.

## Owner rehearsal

**After the first review.** The agent checks Mira and Vale, then finds **npc** on desktop and switches among Bryltin, Zindra and Bram. Watch for repeated searches after returning Home, accidental edits to the wrong character and clutter on sparse sheets. These quick comparisons inform later fixes.

**Before handoff.** Rehearse short scenes on the integrated candidate. A useful stopping point is one character or one system. There are nine phone checks at 360 × 800 and six desktop repeats for the owner (the three players and three stress cases). The agent supplies separate desktop functional evidence for the three sparse rows. Keep hardware checks [separate](#device-and-release-evidence). No outside group is required.

**Prepare the nine cases.** Run the following from the repo root. The [generator](../../../src/fixtures/__tests__/rehearsal.ts) reads the separate stress backup and uses copies. Only the copy has extra repeated watch notes and the blue chalk clue on Survey supply 17. The ordinary 14 examples stay untouched.

```sh
mkdir -p test-results
BL072_BACKUP_OUT=test-results/bl072-rehearsal.json npm test -- src/fixtures/__tests__/rehearsal.test.ts
npm run dev
```

Open the printed origin under `/ez-chars/`. Use two **disposable** browser profiles. In the first choose Import Characters → `test-results/bl072-rehearsal.json` → confirm nine → Replace All. Repeat from the same baseline for each width. Use the second profile for restoring the edited export. Playwright can clear its output directory, so regenerate the file after automated runs if necessary. Keep personal backups elsewhere.

**December 27 · Task 1.7 on v0, `a705269`.** The Vitest preparation check passed. A temporary Chromium check at 1280 × 800 imported this file into a clean profile for each sparse row, searched by the first name token, verified the listed action, changed HP as below and added `Look under the bridge.`. All three passed reload, export, eight-neighbor comparison and identical nine-record re-export after Replace All in a separate profile. The 17 focused Chromium cases for mixed search, creation, route guards, edits, notes, source panels and restore also passed. No input gaps found. These results provide agent desktop evidence only. The owner matrix and candidate retest remain open.

**December 29 · Agent desktop retest on local v1.** Generated the nine cases with the command above. A temporary Chromium check at 1280 × 800 passed for the minimal sidekick, Pip and Nell. Each case began with an isolated import. Searching Home by first name opened the intended record. Guard, Spear thrust and Signal whistle were visible. Saved the listed HP change and `Look under the bridge.` through Add and confirmation. Reload showed the new HP and note. Each export preserved the other eight records and matched all nine on re-export from a fresh profile. These three results cover only the agent desktop checks.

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

| Ref | Observation and evidence                                                                | Type            | Priority, reason and handoff impact                                                           | Destination and proposed response                                                    | Owner decision         | Retest and status                                                             |
| --- | --------------------------------------------------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------- | ----------------------------------------------------------------------------- |
| F01 | Agent reproduced clipped names and cramped text even on Doran. [Measurements](#results) | Layout bug      | P0. Obscures the opening choice on a phone.                                                   | BL-072 proof lets Pin and Source wrap below the text and moves Target and Detail up. | Pending                | Four primary moves checked at both widths. Owner to compare Tamsin and Doran. |
| F02 | Owner suspected missing spells on Maren. Agent found all 13 in the complete list.       | Discoverability | Provisional P1. Search and Browse both work. Escalate if a needed action remains unreachable. | BL-072 proof labels the partial preview.                                             | Clear to owner         | Repeat Lesser Restoration on the revised preview.                             |
| F03 | Agent counted three commands to save a clue.                                            | Usability       | P0. Exceeds the two-command limit.                                                            | BL-072 proof adds direct quick entry on the scratchpad.                              | Keep, move first (F28) | Saved in two commands on empty and populated scratchpads.                     |
| F04 | [Dense phone rows shorten the roll on the baseline](#inline-roll-readability).          | Usability       | Provisional P1. Detail meets the one-command limit but interrupts the roll.                   | BL-072 task 1.4. Compare wrapping with the one-line preview.                         | Keep wrapping          | [Local proof checked](#f04-measurements). Repeat with three actions.          |

**Round 1 · 2026-12-24.** Local v0 proof on `affb6b9`, followed by owner-authorized WIP deployment for phone review. The entries above describe the initial proof and its [agent checks](#results). Resume at task **1.4** with the [first sitting](#first-sitting), starting with Tamsin. No owner prompts completed yet. Record the release actually tested and review the whole batch together before any revisions or detour.

**December 24 update.** Resume at **1.4** with [F04](#inline-roll-readability). Compare the local revision against the one-line baseline on `a3c7f23`. F01–F03 and the gate remain open. Review findings together before revising the proof or proceeding to 1.5.

**2026-12-25 · BL-095 proof detour.** The owner requested the [isolated dice proof](../archive/2026-12-25-bl-095-offline-dice-roller/verify.md#switching-between-changes) on `fb68199` after BL-099. Resume at **1.4** with Tamsin and the [F04 comparison](#inline-roll-readability). This detour leaves owner review, 1.5 and the compact sheet comparison pending. On integration repeat the affected phone, focus and offline checks, including Conditions and class buttons.

**2026-12-25 · BL-095 integration handoff.** The local working tree on `fb68199` combines F04, the approved dice design and a concurrent Firefox banner wording change. [Dice verification](../archive/2026-12-25-bl-095-offline-dice-roller/verify.md#integrated-and-offline-checks) covers all three sheets, phone rotation, Conditions drafts and Undo, grouped class focus and cold offline first use. See the [full run and retests](../archive/2026-12-25-bl-095-offline-dice-roller/verify.md#full-verification--2026-12-25) for the interrupted Firefox reader test, Reset recurrence and development audit finding. Resume at **1.4** with Tamsin. On the handoff candidate repeat inline reading, scrolling, short-screen outline and Rules reach, dialog focus and offline first rolls on physical phones. No release or BL-072 approvals implied.

### December 26 initial proof handoff

**2026-12-26 · Tasks 1.3.1–1.3.5 + Codex review follow-up complete · paused at Gate 1.4.** Local working tree on `ae85dbf` (combining BL-099 `fb68199`, BL-095 `28fb91a`, F04 `7b82ebd`, and task 1.3 `a3c7f23`). Changed paths cover shared primitives (`badge.svelte`, `dnd5e-modifier-legend.svelte`, `dialog-shell.svelte`, `grid-content-list-view.svelte`, `grid-content-list.svelte` — note that `Badge`, `ModifierLegend`, and `DialogShell` are shared with D&D 2024 and/or Shadowdark and were verified across systems) plus 2014-owned ergonomics proof files (`supporting-collection-view.svelte`, `runtime-action-sources.ts`, `runtime-action-rows.ts`, `small-edit-adapters.ts`, `runtime-actions-collection.svelte`, `runtime-actions-card.svelte`, `dense-collection-card.svelte`, `src/routes/charsheets/5e/+page.js`, `+page.svelte`, `character-sheet.svelte`) and tests (`runtime-action-rows.test.ts`, `small-edit-adapters.test.ts`, `tests/runtime-ergonomics.smoke.spec.ts`, updated section-jump labels in `characterSheet.smoke.spec.ts` and `denseCollections.smoke.spec.ts`). The original comparison used `actionPreview=3`. See [2026-12-26 ergonomics proof results](#ergonomics-proof-measurements) and [Ergonomics review](#ergonomics-review).

### December 26 owner feedback

The owner reviewed the 2014 proof and agreed to one more pass. The precise local viewport, browser and release were not reported. These decisions cover the selected behavior only. Physical phone checks and gate approval are open.

- **Keep** full descriptions (F04), three actions on dense phone lists (F10), the existing indication of more actions (F02), exact source Detail (F09), sticky Other Gear search (F11), quick-note creation (F03) and Conditions. The three-card experiment previously changed Runtime Actions only. Spells and equipment still need a separate retest with the shorter preview.
- **F16 reopened · P1 usability.** At narrow width the owner still perceived double or triple spacing in Metadata and Reference stats. Abilities and skills felt better but still too loose. Tablet and desktop felt good. The last pass left skill rows at 44 px. Recheck individual rows before reducing any spacing.
- **F26 · P1 presentation.** The owner finds the quick filters tall. Try visually slimmer pills on 2014 actions and spells while preserving the full touch area.
- **F27 · P1 discoverability.** Search works once inside Other Gear. Scanning five items before finding Browse obscures the search route. Compare three records and a counted Browse and search command above them. Keep existing on-sheet filtering where available.
- **F28 · P1 discoverability.** Quick notes work well once found. Move the whole scratchpad ahead of background and roleplay fields and retest first use.
- **Deferred.** Concise roll summaries remain a P2 follow-up. The owner will try physical Safari and keyboard behavior after the next authorized deployment. No new handoff blocker was established by this report.

**Follow-up, December 26.** The owner accepted three-card previews, full descriptions, Other Gear discovery, quick notes and slimmer filters. Spacing improved, but Intimidation and Performance still felt farther apart at small widths. The owner approved a narrow label exception. Exact device and viewport were unspecified.

### Current handoff

**December 29 · First v1 deployment.** Release `1798575037056` at `137366e` passed a live Chromium check for the matching inventory, workers, notices, both books, offline restart, Tamsin’s HP through reload and both other sheet routes. The owner deferred the solo rehearsal for a supervised game. The full matrix remains open.

**December 29 · F33 · P1 example content.** The owner found level 3 Bryltin and Zindra too empty for play. The original examples had no ability scores or trained checks. Only Bryltin could attack. The revised defaults retain both IDs, HP, coins and hooks. In a fresh profile at 360 × 800, open Bryltin, check Warhammer, Defender and Second Wind, then expand Skills for Athletics +5. Repeat with Zindra for Shortbow, Inspect tampered lock, Helpful, Cunning Action and Stealth +7. Both should have initiative, speed and no spellbook. Keep Bram as the minimal guard. Existing saves stay untouched. A separate two-record backup with unique IDs and “Sidekick” in the names passed offline Merge New on the previous production build. Reset example characters replaces edits to **all** built-in examples.

The revised fixtures passed all 621 unit tests, six targeted Chromium checks for Play, GM switching and reset, and Svelte diagnostics. These examples are separate from the minimal sidekick in the nine-case rehearsal.

**December 29 · Integrated locally on `a705269`.** All three systems read the approved final v0 layout and emit v1. The compatibility suite now exercises the shipping parsers, store and export path. The local candidate includes the [refused-write fixes](#suspected-failures). F29 and F30 remain separate phone usability follow-ups. No physical or owner pass is implied.

**Short next sitting.** Start with Tamsin in the [nine-character rehearsal](#owner-rehearsal). Find Fire Bolt before opening Detail, change 20 HP to 19, then Add quick note → enter `Look under the bridge.` → Save. Reload and expand Notes. Check the key and Shield. Export and restore to the second disposable profile. Report the first confusing step, any missing data and where you paused. A single row is enough to resume later.

**December 27 · [Phone feedback on 2014 Play](#december-27-phone-feedback).** BL-104 shipped as `a705269`, release `1798373474679`. The owner likes the mobile layout and considers the compact fields viable. The owner accepted the F29–F30 triage and prioritized the [save investigation](#suspected-failures).

**2026-12-26 · Gate 1.5.2 approved.** The owner accepted the comparison based on the 1.4 build (`93c4768`) and requested an interim deployment followed by a separate proposal for the 2014 Play default. Compact remains a Storybook comparison in this release.

**Pre-deployment check.** `npm run verify:smoke` passed on the interim tree with Node 22.23.4 on December 26. Svelte diagnostics and cached lint were clean. Vitest passed 589 unit tests, Chromium passed 156 application checks with five skips, and Storybook passed 123 checks. Physical devices and offline upgrade rehearsal remain open.

- **Latest owner feedback and revision.** The owner accepts temporary overlap from floating controls, quick capture and display of notes, and the current spell slot editors for the playtest. The [revised comparison](#compact-review) centers controls and fixes Inspiration while another field has a draft. Search buttons now read **Clear**. [BL-103](../../../docs/backlog.md#edit-or-remove-one-scratchpad-note) tracks awkward note editing and removal after the first playtest.

- **What changed (Task 1.5 — Mira, Vale & sparse GM checks):**
  - Added opt-in `wrapDetail?: boolean` (default `false`) to `src/lib/ui/molecules/grid-content-list-row.svelte` and `src/lib/ui/organisms/grid-content-list.svelte`, enabled it for 2024 `runtimeActions` (`src/lib/systems/dnd5e-2024/components/record-collection.svelte`), and passed `detail: item.description` with `wrapDetail` for Shadowdark `Capabilities` (`src/lib/systems/shadowdark/pages/sheet-contents.svelte`). Mira’s phone actions no longer truncate attack/damage rolls, and Vale’s Capabilities now expose `+4 to hit · 1d8+2 damage` inline before Detail.
  - Added cross-browser Playwright regression coverage in `tests/runtime-ergonomics.smoke.spec.ts` (`Task 1.5: Mira (2024) and Vale (Shadowdark) show inline attack and damage rolls before Detail`).
  - Documented sparse GM switching friction across Bryltin, Zindra, and Bram (repeated `npc` Home searches after returning Home; `~8,000 px` sparse phone height with 17 empty-collection notices and 9 empty `0/0` slot cards) to inform the compact proof.
- **What changed (Task 1.5.1 — extracted & refined isolated 2014 compact comparison proof):**
  - **Architecture & extraction:** Extracted 2014-owned compact state and presentation out of `character-sheet.svelte` (trimming it from 1,251 back to ~950 lines and consolidating duplicated scratchpad markup into one snippet) into `src/lib/systems/dnd5e-2014/compact-proof-controller.svelte.ts`, `compact-spell-helpers.ts` (plus 6 Vitest contracts in `compact-spell-helpers.test.ts`), `components/compact-play-summary.svelte`, `components/compact-defenses-strip.svelte`, and `components/compact-modifiers-and-skills.svelte`. Reverted `src/lib/ui/organisms/quick-reference.svelte` to an 82-line generic primitive (`fullWidthLive`, `hideReferenceStats`, `beforeReferenceStats`) with zero 2014 field-name assumptions and exact pixel parity with production in Full-sheet mode. **Production `/ez-chars/charsheets/5e` never passes `compactProof` and remains 100% unchanged.**
  - **Independent-review fixes (P1 + P2s):** Hidden-draft detection in `compact-sheet-comparison-host.svelte` now inspects `[hidden]` containers so drafts inside collapsed/focused panels warn before character switch or Reset, and **Keep editing** expands and focuses the hidden draft. All existing Tier 1 fields (including Hit Dice Remaining) stay immediately visible in full-width Quick Reference; all compact stat tiles (Defenses, Ability/Save pairs, alphabetical Skills A–Z, Spellcasting Summary) open their real targeted `SmallEditScope` Detail/Edit dialog via JSON pointers and restore focus on Close; F14-disabled navigation clears temporary empty-section visibility on leaving and expands `Runtime` on **Jump to Quick Notes →**.
  - **Catalog Playwright coverage.** The compact comparison covers drafts, F14/F17/F18, targeted edits, skill reflow, filtered focus return, section round trips and responsive layout in both themes.
- **Follow-up ownership**
  - [BL-104](../../../docs/backlog.md#make-compact-play-the-default-2014-sheet) owns promoting accepted components, replacing sandbox DOM draft detection with explicit edit state and retiring comparison controls and unused proof paths.
  - [BL-105](../../../docs/backlog.md#search-2014-inventory-across-categories) covers combined inventory search at P2. Common actions for beginners, direct rolling, guided creation and broader system adoption stay in the [ideation sandbox](../../../docs/backlog.md#ideation-sandbox-raw--rough-ideas).
- **Key design trade-off:** Mounting one shared `<CharacterSheet>` with `preserveContentWhenCollapsed` keeps saved edits and active inline drafts intact when switching `Compact proof → Full sheet` without building a duplicate sheet renderer, while leaving production routing untouched. If Gate 1.5.2 opts to keep the current layout, the proof-only `compactProof` plumbing and story host can be cleanly retired; if it recommends a rollout, that belongs in a separate proposal.
- **How to review:** Follow [Compact review](#compact-review) in Storybook (`npm run storybook` → `http://localhost:6006` → **Systems → D&D 2014 → Character Sheet → Compact Comparison**). See [Task 1.5 & 1.5.1 results](#task-15--151-results) for exact measurements and verification counts.
- **Still pending:** Physical-device checks (iPhone Safari F06, real virtual-keyboard F11, label tap comfort, offline devices, screen-reader checks, and headed Firefox profiling).

**Gate 1.4 approval summary (`93c4768`).** The owner explicitly accepted the revised 2014 ergonomics proof and authorized an interim commit, push and deployment. Keep the three-card previews for dense phone collections, full action descriptions, exact source Detail, Other Gear search, scratchpad placement, slimmer filters and [revised spacing](#field-label-retest). The owner also accepted the shared outline and Rules colors matching Dice. Keep expanded defaults and existing spell controls for the [compact comparison](#compact-review).

- The last revision to the proof based at `ae85dbf` affect `sheet-navigation.svelte`, `sheet-rules-shortcut.svelte` and this record. Svelte checks passed. Four focused Chromium and Mobile Chrome checks in `tests/dice.smoke.spec.ts` passed for wide and short layouts. These checks cover access and layout. First-use discovery still needs human observation.

**Earlier revision · tasks 1.3.6–1.3.9.**

- **What changed (1.3.6–1.3.9):**
  - **F16 field spacing:** Enabled `compactMobileRows="pair"` + phone `gap-y-0` on the three 2-row 2014 Metadata cards (`character-sheet.svelte`), added opt-in `compactMobileRows` to `QuickReference` (`quick-reference.svelte`) and compact phone divider padding on `FieldGroupView` (`field-group-view.svelte`) for 2014 Reference stats, and tightened outer phone section gaps in `abilities-and-proficiencies.svelte`. Individual Abilities/Skills rows and single-column Reference stats now sit at the `44 px` coarse-pointer touch minimum (`0 px` CSS row gap); tablet and desktop spacing are unchanged.
  - **F26 filter appearance:** Added opt-in `slim` / `slimPills` to `ChipButton` (`chip-button.svelte`) and `CollectionQuickfilters` (`collection-quickfilters.svelte`) for 2014 Runtime Actions and Spells only, rendering a `22 px` visual pill inside the full `>= 44 × 44` CSS px non-overlapping interactive target (including edge taps outside the pill). Home filters and global buttons are unchanged.
  - **F04, F10, F27 previews & Other Gear discovery:** Removed temporary `?actionPreview=3` URL handling (`src/routes/charsheets/5e/+page.js`, `+page.svelte`, `character-sheet.svelte`, `runtime-actions-card.svelte`). Ordinary 2014 phone previews now show 3 wrapped actions (and 3 Spells, Weapons, Armor & Shields, and Other Gear records) whenever an unfiltered list exceeds 5 total items, keeping `<= 5` inline with no Browse button and retaining 7 for Supporting Collections. 2014 Other Gear places a single `Browse and search all N items` button above the 3 preview items in DOM and focus order (`grid-content-list.ts`, `grid-content-list.svelte`, `dense-collection-card.svelte`, `runtime-actions-collection.svelte`).
  - **F28 quick-note discovery:** Moved the entire `Misc. Notes & Scratchpad` panel and `Add quick note` button to the start of `Background, Roleplay, & Notes` in `character-sheet.svelte`, preserving empty/populated note behavior, Cancel focus return, and two-command Save through reload.
  - **Shared primitive scope:** `field-group-view.svelte`, `quick-reference.svelte`, `chip-button.svelte`, `collection-quickfilters.svelte`, and `grid-content-list.svelte` expose opt-in props with unchanged defaults so D&D 2024, Shadowdark, Home, and larger viewports keep their existing layouts.
- **How to review:** Run `npm run dev`, open the printed origin at `/ez-chars/` in a disposable profile at `360 × 800` (plus tablet/desktop spot checks), and follow [Ergonomics review](#ergonomics-review). Compare against the [before/after revision measurements](#december-26-revision-measurements-tasks-136139).
- **Still pending** — Physical iPhone Safari F06, real keyboard F11, label tap comfort, screen-reader checks and headed Firefox profiling.

**Resume point.** Sections 3 and 4.1 complete locally. Continue [owner rehearsal 4.2](#owner-rehearsal) on the same revision. Repeat mobile and offline checks after any release change, including drafts, source jumps and slot return.

**When changing agents or branches**, pass the base and tested revision, any uncommitted paths, task and finding IDs, entry point, checks with results and gaps, and next owner decision. Review the actual diff against the current deltas. Append the next dated result here. Keep one writer per shared file and leave gates open until the owner decides.

### December 27 phone feedback

The owner reported both issues on a phone. The specific device, OS, browser, installed release, field, input and whether this was a fresh edit or a resumed draft are unknown. No failed save was reported. The owner accepted both P1 priorities on December 27. No fixes or mobile retest yet.

- **F29 · P1 usability, pending edit looks saved.** The owner changed a value, scrolled or tapped away and saw the new number without the controls. They could not tell whether to move on. This could lead someone to rely on unconfirmed HP during a turn. [The field editor](../../../src/lib/ui/molecules/grid-primitive-field.svelte) hides commands on outside press or focus and retains the draft. The [existing test](../../../tests/play2014.smoke.spec.ts) covers tapping away and resuming. Scrolling alone still needs a phone check. Keep explicit confirmation and add a small, accessible **Unsaved** cue for a changed draft when the controls are hidden. Clear it on successful confirmation or cancellation. Escalate if a confirmed value disappears or a player cannot recover the draft during a turn.
- **F30 · P1 touch interaction, keyboard sometimes stays closed.** The owner found that tapping the title instead of the value could leave the keyboard closed. Tapping the value is a workaround. In read mode both share one button. Opening the input and focusing it after rendering does not establish whether the phone shows its keyboard. Compare both tap locations on a physical device before changing focus handling. Aim for one tap anywhere on the editable tile to resume typing.

**Focused retest.** Use [Tamsin in Play](https://kmfarley11.github.io/ez-chars/charsheets/5e?id=char-5e-2014-wizard) in a disposable profile or run `npm run dev` and use the same path on the printed origin. Record the release and browser or Home Screen mode.

1. Under Quick Reference → Live state, note Current HP. Enter `14` (or `13` if already 14). Tap Notes & Inventory without confirming. Repeat with a scroll starting outside the tile. Check whether the pending value is unmistakable as a draft and whether tapping it restores the controls.
2. Compare a title tap with a value tap both from rest and after dismissing the controls. Check for a visible keyboard and type a digit on the first tap. Repeat on Hit Dice for a text input.
3. Cancel and check the original value. Repeat the HP edit, confirm with the checkmark and reload. Expect only the confirmed change to persist. Keep refused-write evidence separate under [task 1.6](#suspected-failures).

### December 25 mobile triage

**Owner report · task 1.4 · priorities reviewed.** Rough mobile use on 2026-12-25. The owner identified iPhone Safari for the Rules issue and said Chrome seemed unaffected. Device, OS, browser versions, release, installed versus browser mode, specific records and offline state otherwise unconfirmed. No new agent device reproduction. The examples below are suggested retests. This report does not close F01–F04, approve 1.4 or establish a matrix pass.

**Retest setup.** Use the [phone setup](#on-your-phone) and record the actual release in Offline & Install. Use a disposable profile and the D&D 2014 examples for the first comparison. For a local layout check, run `npm run dev` and open `/ez-chars/` at 360 × 800. Repeat affected paths on the integrated build after the BL-095 detour.

#### Check first

No confirmed handoff blocker from this report. Investigate these three before accepting the affected checks. Escalate to P0 in BL-072 if information, touch operation or the required reference journey is lost. The other proposals below are nonblocking.

- **F05 · P0 candidate, layout bug · Features and Traits.** Wrapping cuts off badge edges. Identify a clipped row, capture its name and badge, then compare the sheet, Browse if present and Detail, with and without Pin. Check normal and enlarged text. A cropped frame alone is P1. Missing badge text or an unreachable control requires a fix and a repeat at the failing width. The compact row clips overflow in [the current view](../../../src/lib/systems/dnd5e-2014/components/supporting-collection-view.svelte). The affected presentation is unknown. See F22 for the bullet.
- **F06 · P1 investigation · Rules on iPhone Safari.** Opening Rules unexpectedly forces “reader mode.” Repeat the original entry point and capture what appears, including browser controls. Compare the same book and route in Chrome. Distinguish Safari Reader, a PDF view and the app’s own phone layout before assigning cause. Try Find, return to the same sheet position and check an unsaved draft. Escalate if lookup, return or draft preservation fails. Keep separate from the earlier scroll-reset report.
- **F07 · P1 accessibility friction · modifier math.** Desktop hover helps. The touch route was unclear. Try explaining a skill total before prompting, then open Arcana Detail and compare the contributions with the desktop tooltip. [Touch access is required](../../specs/character-sheet-editing/spec.md#requirement-modifier-explanations-remain-available-during-play). Escalate if unavailable. If accessible but overlooked, compare one local cue before adding question marks to every field.

#### Runtime actions and finding a record

- **F08 · P1 usability · action tap area, related to F01.** Only tapping the name opens Detail. Compare tapping Fire Bolt’s name, text and padding. Try one larger opening target with independent Pin and Source controls. Verify scrolling, text selection and keyboard return without accidental opens.
- **F09 · P1 navigation · source destination.** The owner landed in a section instead of the named spell or item. The [card menu targets a collection](../../specs/runtime-action-inference/spec.md#requirement-source-commands-and-navigation). [Action Detail can open the linked record](../../../src/lib/systems/dnd5e-2014/editing/small-edit-adapters.ts). Compare both routes on Fire Bolt and Greataxe, including Back with a filter active. The [planned commands](specs/runtime-action-inference/spec.md#requirement-source-commands-and-navigation) open the exact record with View source and label the section jump separately. If Detail itself goes to the wrong place, investigate as a bug. Keep resync separate.
- **F10 · P1 usability · preview length, extending F02 and F04.** The owner suggested two or three cards after descriptions grew. [F04 measured](#f04-measurements) Browse moving down 180–240 px. Compare five versus three on Tamsin and Maren with identical wording, pins and filters. Time finding a second move and Lesser Restoration. Verify the count, Browse and access to unpinned matches with more pins than places. Keep the full list and other collections unchanged during the comparison. Decide on wrapping and preview length separately.
- **F11 · P1 usability · sticky search.** In Other Gear, scroll down, then search for `brass key` without returning to the top. Compare with Runtime Actions Browse. The [list host](../../../src/lib/ui/organisms/grid-content-list.svelte) distinguishes supplied controls from built-in search. Test one sticky search field with the phone keyboard open, results still visible and one scrolling list before generalizing.
- **F12 · P1 usability · Back and Close.** The owner wants a predictable exit beside the title and wondered about a bottom-right duplicate. Route to [BL-092](../../../docs/backlog.md#keep-dialog-dismissal-controls-in-a-consistent-position). Its current direction keeps Back top left and dismissal bottom left. Try Browse → Detail → Back → Close. Check focus, retained search, drafts and the difference between one level back and returning to the sheet. No placement decision yet.

#### Density and compact sheet comparisons

Compare F15–F16 before 1.4. Carry the chosen spacing into the [compact review](#compact-review) after 1.5. Vary one choice at a time so that shorter previews, spacing and collapse can be judged independently.

- **F13 · P1 discovery · navigation ribbon.** Useful once recognized. Ask a newcomer to find HP, a second action and notes before explaining the compass. Compare the labeled outline with one attention cue or the suggested question mark. [BL-100](../../../docs/backlog.md#test-short-section-descriptions-on-phones) covers heading hints only. Record whether the missed step was finding the ribbon or interpreting a destination.
- **F14 · P1 investigation · collapse outside focus.** The owner gives this higher weight on phones. Revisit the existing automatic-collapse idea. Compare expanded defaults with reversible focus on one section while moving between an action and its source. Record which sections must stay open together, lost place and extra taps. Preserve drafts. Review before changing defaults.
- **F15 · P1 density · horizontal padding.** Side gutters appear to waste width. Compare nested padding on the same action and badge at phone width. Measure usable text width, wrapping and page overflow. Check F05 again.
- **F16 · P1 density · vertical spacing.** Excess gaps make fields harder to scan. Reuse the responsive density investigation for F15–F16. Compare distances from HP to actions and between skill rows. Trim noninteractive gaps first in any proof. Preserve visible focus, text zoom and separate targets with the [approved exception](#field-label-retest).
- **F17 · P1 feature · unused spell slots.** Nine levels including 0/0 confuse newcomers. The [full sheet currently shows all levels](../../specs/dense-collection-interaction/spec.md). Trial configured levels in the compact view with a clear route to all levels and editing. Verify spent slots, notes, recorded zeroes and an unconfigured caster remain reachable. Bulk editing is a separate possibility.
- **F18 · P1 usability · spell filters.** Compare all levels with only levels represented by the spellbook. Include cantrips and learned spells without slots. Check Prepared only, search, clearing active filters and reaching every spell. Slot maxima alone cannot determine these choices.

#### Deferred observations

- **F19 · P2 visual inconsistency.** Hit Dice Remaining looks different from nearby runtime values. Compare weight, size and alignment beside HP in read and edit states. Include in a density pass if the mismatch persists.
- **F20 · Someday, icon idea.** Running figure versus lightning for Runtime. Revisit with F13 only if players misidentify the destination. Test the label before switching symbols.
- **F21 · Someday, skill lookup hypothesis.** Ask for Animal Handling without naming Wisdom. If people repeatedly miss it, compare text search, a skill-first sort and ability cues. Preserve saves and ability grouping as an available route.
- **F22 · Someday, visual polish.** The Features and Traits bullet sits awkwardly on wrapped rows. Recheck alignment after F05. Track separately from clipped information.
- **F23 · Someday, passive scores.** The owner could not find passives. Check Quick Reference → Reference stats → Passive Perception on Tamsin. [2014 already exposes that authored value](../../../src/lib/systems/dnd5e-2014/sheet-projections.ts). Clarify which additional passive scores a GM actually needs before considering calculations.
- **F24 · Someday, runtime presentation.** The owner floated a calculated play surface combining quick stats, proficiencies, searchable and pinnable actions, coins and inventory. Keep the same character and edits in the compact proof. Revisit [BL-083](../../../docs/backlog.md#investigate-scene-aware-runtime-guidance-and-focus) if retrieval still fails across systems. No new renderer or rules engine planned here.
- **F25 · Someday, data model.** Separate authored descriptions from player, app or AI notes, starting with Features and Traits. Collect an example where mixing them loses meaning. Compare editing, search, source refresh and backup round-trip before any schema proposal.

**Follow-up.** See the [December 26 decisions](#december-26-owner-feedback) and [current handoff](#current-handoff) for changes since this report.

## Readiness summary

The agent updates this summary after each sitting. A short review can end with a useful finding even if a row is unfinished.

| Output                                                                  | Current state                                                                          |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| First-turn decision and most confusing interaction                      | 1.4 approved. Physical tap comfort pending.                                            |
| Compact comparison decision                                             | Approved December 26 for a separate BL-104 proposal                                    |
| Owner checks passed and next unfinished row                             | 0 of 9 phone, 0 of 6 desktop                                                           |
| Open blockers, reproduction steps, retest and owner                     | [F31 local retry passed](#suspected-failures) · release verification pending           |
| Compatibility decision for each system and rollback limits              | [Approved December 27](#mixed-system-compatibility-proof) · rollback needs a v1 reader |
| Actual phone, assistive technology and release coverage                 | [Pending](#device-and-release-evidence)                                                |
| Handoff recommendation, remaining risks and feedback prompts for BL-081 | Pending candidate review                                                               |

The owner decides whether to accept the completed change after reviewing this record. BL-081 prepares voluntary feedback before invitations. Real sessions, including any cruise game, contribute to the later BL-096 synthesis. The product v1.0 decision needs at least one completed external session per system covering the six scenarios collectively. A solo pass supplies no participant evidence.

## Mixed-system compatibility proof

**December 27 · Gate 2.3 ready for owner review.** On `a705269` plus local tests run `npm test -- src/schema/__tests__/compatibility- src/fixtures/__tests__/rehearsal.test.ts`. All 15 checks passed. The [isolated proof](../../../src/schema/__tests__/compatibility-proof.ts) takes the nine rehearsal copies, edits three and adds a new Shadowdark scout. The [comparison](../../../src/schema/__tests__/compatibility-proof.test.ts) checks every field across all ten records and verifies all 14 default examples qualify.

| System and sample                      | Only change                                     | Retained example                                                                                       |
| -------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 2014 · `char-5e-2014-wizard`           | `dnd5e-2014.schema.v0` → `dnd5e-2014.schema.v1` | Manual +0 Arcana, inactive INT override, edited and pinned Fire Bolt with annotation and original link |
| 2024 · `char-5e-2024-representative`   | `dnd5e-2024.schema.v0` → `dnd5e-2024.schema.v1` | Manual +0 INT, Mira’s different Fire Bolt text, pins and source                                        |
| Shadowdark · `char-shadowdark-crawler` | `shadowdark.schema.v0` → `shadowdark.schema.v1` | Manual +0 Strength, equipment order, capacity and zero-slot gear                                       |

**Recommendation.** Accept strictly valid records for the three rules releases `SRD-5.1-2023`, `SRD-5.2.1` and `Shadowdark RPG`. Keep storage and JSON envelopes at version 1. The current 2014 parser accepts any nonempty rules version. The proposed final reader rejects other versions even with a valid shape and preserves the original for recovery. Freeze the shared input constraints before changing live schemas in section 3.

**[Storage and import results](../../../src/schema/__tests__/compatibility-storage.test.ts).** Vitest substituted the candidate reader and writer in the storage and backup adapters, retaining the live v0 reader for comparison.

- Reading, exporting and reviewing left original bytes untouched. Refusing the first HP edit (20 → 19) retained the v0 collection. One retry wrote all ten in v1 and reopened with 19 HP. The caller held the draft for this experiment. The production store and screens still need [F31](#suspected-failures) fixed.
- Independently injected obsolete data under the same tag, a future version, wrong system, wrong rules, dangling link, broken pin and repeated ID. Each rejected the whole stored list, kept the exact original string and blocked writes. Chromium separately verified the existing recovery download byte for byte. Invalid imports left healthy storage intact, including a malformed duplicate.
- With unedited Tamsin already present, Merge New added nine and skipped her edited copy. Replace All restored ten including the edits. Merge skipped a repeated valid ID within the file. Replace and export rejected it.
- The v0-only reader rejected both v1 storage and backup. The compatible reader reopened v1 unchanged. Keep an independent pre-upgrade JSON backup. After the first v1 write any rollback build must retain both readers. Never clear or downgrade data. See the [local release swap](#offline-release-review).

**December 27 · Gate 2.3 approved.** The owner approved all three transitions, the 2014 rules boundary, checked saves and compatible rollback after reviewing the isolated proof. This authorizes section 3. Publication and handoff remain separate.

## Suspected failures

**December 29 · F31 local retest.** With the same simulated refusal, the seven operations below preserve the original saved bytes and show an error. Retry now succeeds without retyping drafts or choosing the backup again. The 2014 checkbox reverts immediately. Refused creation stays on Home, deletion keeps the original character and both import modes retain review. Cancellation, focus, retry and both resets have targeted checks. Independent HP edits and quick notes for Tamsin, Mira and Vale survived reload and an actual JSON download restored into another Chromium profile. The [updated tests](../../../tests/refused-writes.spec.ts) assert those outcomes. The [storage contracts](../../../src/schema/__tests__/compatibility-storage.test.ts) check that opening and exporting v0 leave the original bytes unchanged through a refused first save. The [release swap](#offline-release-review) repeated the first-write scenario. Actual device quota exhaustion remains untested.

**December 27 · F31 · P0 confirmed save failure under simulated quota, blocks external handoff.** On `a705269` run `node_modules/.bin/playwright test tests/refused-writes.spec.ts tests/character-recovery.smoke.spec.ts --project=chromium --workers=2`. The [fault helper](../../../tests/characterWriteFault.ts) refuses one character write after hydration, in isolated Chromium profiles. No device quota was exhausted. All 14 checks passed for saved bytes, re-entry and recovery. That result does **not** mean ordinary writes handle refusal correctly.

On the first pass the reload check looked for a mobile-only menu at desktop width. Replacing that check with route-specific controls exposed no reload discrepancy. A separate observation pass verified the following UI outcomes before reload. The repeatable [tests](../../../tests/refused-writes.spec.ts) capture the screen after refusal without requiring these bugs to continue.

- **Tamsin → Play.** Change HP 20 → 19, add a custom action `Signal guard` (Action, Effect) or confirm Fire Bolt → Resync from source, each from a fresh copy. HP appeared as 19, the new action appeared and the review closed, or the source wording replaced the action text. No save alert. Reopening restored HP 20, no new action and the original snapshot.
- **Home.** Creating a 2014 character navigated to “Character not found.” Confirming deletion removed Tamsin until reload. Import a single new `test-import` ID as Merge New or Replace All. Both reported one imported character and offered Done. Neither change survived reload.
- **Comparison.** For all seven attempts the stored string stayed identical. Repeating the operation from scratch with storage available persisted through reload. Both example reset and rejected-data reset kept an alert and the confirmation dialog open on refusal. Confirming again worked without starting over.
- **Retest in 3.3–3.6.** Require the prior committed view and local error, keep drafts and reviewed files for in-place retry, prevent navigation and false counts, and verify a single successful write after retry. Distinguish this refused confirmation from F29, where no confirmation was attempted.

- **2026-12-22, inspection only.** In the [2014 path](../../../tests/smallEdits.smoke.spec.ts) open Misc. Notes & Scratchpad, choose Add Note, enter **Look under the bridge.** and confirm Add Note. Three commands appear necessary. Try the shortest available route on both an empty and populated scratchpad, then repeat after correction and reopen the note.
- **2026-12-22, inspection only.** The [store](../../../src/lib/storage/store.ts) drops the ordinary write result. With the test storage double refusing its next write, change Theren’s HP, then separately attempt Merge New with a unique record and Replace All. Watch for a closed draft or success message followed by missing changes on reload. For each independent retest expect accessible feedback, unchanged stored bytes and a successful retry without retyping or reselecting. Device, timing and actual runtime outcome remain unobserved.

For the current roster use Tamsin’s HP instead of historical Theren’s. Repeat with character creation, deletion, Runtime Action creation and source resync. Preserve the prior collection and any active draft, explain failure at the point of use, retry once and compare after reload. Check both reset paths separately. Record whether each failure was observed or only simulated.

## Storybook sandboxes

Use `npm run storybook` at port 6006. Under **Systems**, use **D&D 2014 / Character Sheet / Bryltin**, **D&D 2014 / Character Sheet / Saturated**, **D&D 2024 / Character Sheet / Sparse** and **Shadowdark / Character Sheet / Saturated**. Reuse the viewport toolbar.

### Story interactions

- **2014 Bryltin** — Check the sparse NPC’s Hit Dice, Warhammer, Gear & coins and quick note. Use [the current app script](../bl-104-adopt-2014-play/verify.md#short-phone-pass) for Tamsin and the Home handoff.
- **2014 Saturated** — Check note creation, Cancel, Escape, selection and return focus without increasing the density of neighboring controls.
- **2024 Sparse** — Inspect provisional values, add a quick note and confirm no unrelated fact appears.
- **Shadowdark Saturated** — Filter gear, rename a match out of the list, then repeat in Browse and resize while Detail is open. Expect a visible row or list heading to receive focus.

**December 29 · F32 · P1 keyboard focus, fixed locally.** In Shadowdark Saturated at 1280 × 800, enter `supply 17` in Search Gear, open Survey supply 17, edit Item name to `Blue chalk`, save and close. Chromium confirmed the filter stayed active but the Gear heading did not receive focus. The removed search result left the sheet falling back to Add Gear. The same sequence through Browse at 360 × 800, widening to 1280 while Detail was open, already returned to the Browse heading. The [focused checks](../../../tests/catalog/shadowdark-gear.spec.ts) now pass for both paths and sixth-item removal. Verify with a screen reader during the device pass.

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

### Offline release review

**December 29 · Recommendation for a short, supervised game.** Use disposable examples, one active editing tab per device and a fallback if a device cannot launch offline. Confirm readiness on each actual device while still online. Before losing connectivity, disconnect, reopen the same browser or installed app and open a character. Keep an independent backup of existing saves. This advice leaves the owner matrix, accessibility review, compatible rollback, final verification and invitation steps open.

- Built the local candidate with `EZ_CHARS_CANDIDATE=1 npm run build`. Worker type-check passed. The final static directory contains both HTML entry points, three sheet routes and both workers. Redistributed documents and PDF.js support files matched their sources, with local-only material excluded.
- Ran the [offline suite](../../../tests/offline/launch.spec.ts) against the candidate using `EZ_CHARS_CANDIDATE=1`. All 18 selected Chromium and WebKit checks passed across interrupted first install, direct links, Home-only cold launch, first rolls, book search and draft return, sparse Conditions, new characters, mixed JSON restore and touch filtering.
- **Real release swap on loopback.** Served the previous BL-104 output `1798373474679` and candidate `1798574515402` on one origin per profile. A temporary Playwright check saved Tamsin at 18 HP in v0, staged the update, closed the last tab and reopened offline. Reading and a [refused first write](../../../tests/characterWriteFault.ts) to 17 HP left original bytes identical. Retry wrote all 14 v1 records. Each of the 13 neighbors differed only in its version tag. A fresh offline tab showed 17 HP and unchanged saved bytes. Chromium, WebKit and Firefox passed with two book requests per run.
- **Manual update path.** The first Chromium check timed out looking for the annotation in Play. The check now opens Full sheet to inspect the saved HP annotation after updating. Cancellation, another tab’s draft, offline activation and note retrieval passed in all three engines. WebKit here is desktop automation. No physical device, deployment or owner pass is claimed.

### December 29 · Integrated v1 runtime checks

Local working tree based on `a705269`, Node 22.23.4. No release was published. Physical keyboards, touch comfort, actual Safari Reader and assistive technology still need separate review.

- **Nine phone cases.** A temporary Chromium check at 360 × 800 loaded the nine-case rehearsal file and checked each record independently. Current HP, the designated action or capability and Add quick note were visible without switching modes. All nine opening rows exposed the authored guidance, including attack and damage when supplied. Add → enter `Look under the bridge.` → confirm saved the clue in two commands with no horizontal page overflow. Browse exposed Mira’s complete action list and Ira’s eighteenth signal. The 2014 pinned overflow, card, source, search, badge, touch modifier and density regressions passed. See the [separate sparse desktop retest](#owner-rehearsal).
- **Save and retry.** The [refusal tests](../../../tests/refused-writes.spec.ts) exercise a single rejected storage write, including the visible pin error inside Other Gear Browse. The mixed journey verifies HP and notes in all three systems after reload and isolated file restore. The first resync retest exposed duplicate alerts in 2014. Feedback now appears only in the active list or Browse dialog.
- **Application checks.** `npm run verify:smoke` passed diagnostics, cached lint and 616 unit tests in 73 files. The four-worker Chromium run had 176 passes, five skips, nine 10-second timeouts and one warning-text assertion broken by a line wrap. Preserved the traces. Switched that assertion to whitespace-normalized visible text. A two-worker rerun of all ten affected cases plus related checks passed 31/31 at the existing timeouts. This was a split verification run. The full command did not pass in one invocation. Mobile Chrome emulation separately passed all three focused checks for refused pin retry, mixed restore and filtered 2014 spell rename in Browse.
- **Component checks.** `npm run test:storybook -- --run` passed 122 checks in 48 files. The nine targeted light-theme catalog checks passed on the final code, including all [four named sheets](#storybook-sandboxes) at 360 × 800. HP Save, Cancel, Escape, focus return, page width and isolation from application storage passed. The Shadowdark filter checks include [F32](#story-interactions). The separate removal check also passed.
- **Code checks.** `npm run check` reported zero errors and warnings. Full `npm run lint` passed. The Svelte autofixer reported no issues across 22 changed components. Existing advisory suggestions about effects, element bindings and lint directives remain. The Tailwind compiler found no canonical class replacements.

### Task 1.5 & 1.5.1 results

**2026-12-26 · Rules in the labeled outline.** The owner reported that the compass view lost the book icon’s explanation. Device and browser were unspecified. In [Compact Comparison](#compact-review) the phone outline previously omitted the book, and the expanded desktop sidebar showed only the icon. Both now show an actionable **Rules reference** label with the book. Six Chromium catalog checks passed across light and dark themes, covering the reader and return focus at 360 × 800 and 1280 × 800, outline jumps and source navigation. These were emulated checks.

The owner also suggested a narrower Runtime group, a combined inventory search and guidance for new players on commonly overlooked actions. The [backlog](../../../docs/backlog.md#roughly-prioritized-and-vaguely-refined) records those ideas for evaluation. They do not add prerequisites to this review.

**2026-12-26 · Inspiration and floating controls.** The owner reported that Inspiration appeared to focus Hit Dice and Current HP controls sat off center. Device and browser were unspecified. In [Compact Comparison](#compact-review) on Tamsin at 360 × 800 and 1280 × 800 in Chromium, enter `1d6` in Hit Dice, leave it unconfirmed, then select Inspiration. The checkbox received focus and toggled correctly, but Hit Dice reclaimed the floating buttons and the note button opened Hit Dice Remaining. The original alignment kept the outer buttons inside the grid.

After the fix, selecting Inspiration shows its own note button and closing the dialog restores focus there. Hit Dice retains its draft. Edge controls center under the tile, with an extra row on narrow screens when necessary. The shared search buttons show **Clear** and retain the accessible name **Clear search**. The owner found the path to edit or remove a saved note awkward. The exact sequence was unspecified. [BL-103](../../../docs/backlog.md#edit-or-remove-one-scratchpad-note) covers direct access to an individual record.

Automated checks passed on December 26. The compact comparison passed 20 checks across light and dark themes. The expanded touch regression also passed in both themes at 320, 360 and 1280 px widths, checking the draft, dialog, focus and centered controls within the viewport. The targeted application suites passed 35 Chromium checks, the related unit suites passed 14 tests and Storybook passed 123 checks. Phone results are emulated. Physical keyboard and touch review remains open.

**2026-12-26 · Floating edit controls and grouped details.** At 360 × 800 in the Chromium comparison, the existing grid positions stay fixed when Current HP enters edit mode. The buttons can temporarily cover part of the row below. Tapping elsewhere hides the buttons and preserves the input. A separate enlarged-text check at 320 px width and 24 px root text used one column to keep narrow tiles readable. Real phone keyboard behavior remains open.

| Character | Compact height | Current HP | Notes & Inventory | Actions | Horizontal overflow |
| --------- | -------------: | ---------: | ----------------: | ------: | ------------------: |
| Tamsin    |          3,920 |        481 |               647 |   1,319 |                   0 |
| Doran     |          2,870 |        481 |               647 |   1,140 |                   0 |
| Bryltin   |          1,920 |        421 |               587 |   1,080 |                   0 |

Positions are CSS pixels from the sheet top with default text and disclosures closed. The compact panels share one grid with an 8 px gap between borders at phone width. Reference stats expand under the divider inside Defenses & Speeds. Changing Tamsin’s 1st-level Used from 0 to 1 updates the returning slot link to 3/4.

Verification for this iteration passed 18/18 catalog comparisons across both themes, 123/123 Storybook checks including accessibility, 12/12 focused unit tests and Svelte diagnostics. The comparison covers left and right tile alignment, Escape and outside dismissal, notes during a draft, nested reference details and the spell slot update.

#### Previous in-place edit layout

**2026-12-26 · In-place live edits and inventory access.** At 360 × 800, changing Tamsin’s Current HP to `14` preserves the positions and dimensions of the other numeric and text tiles. Save a field annotation during that edit and the pending HP value remains available. The heading holds one set of commands for the selected field. The compact gear shortcut reuses the existing Inventory / Equipment section, including its Add actions, per-collection search and currency editor. The timing question for review is whether an extra jump during a turn is acceptable.

| Character | Compact height | Current HP | Quick Notes | Actions | Horizontal overflow |
| --------- | -------------: | ---------: | ----------: | ------: | ------------------: |
| Tamsin    |          3,892 |        501 |         667 |   1,291 |                   0 |
| Doran     |          2,864 |        501 |         667 |   1,134 |                   0 |
| Bryltin   |          1,914 |        441 |         607 |   1,074 |                   0 |

These are CSS pixels from the top of the sheet in the 360 × 800 Chromium comparison host, with default text and disclosures closed. Still check on a physical phone with the keyboard open.

The light and dark compact comparison passed 18/18, including the note save during an HP draft, fixed neighboring tile positions, cancel and focus return, gear Add and cancel, brass key lookup, and GP persistence across a return trip. Storybook passed 123/123 including accessibility. The two focused unit suites passed 12/12 and Svelte diagnostics were clean. The Chromium runtime and small-edit suites passed 26/26. Full lint and strict BL-072 validation passed.

#### Previous Quick Reference layout

**2026-12-26 · Quick Reference revision.** The initial regrouping pushed Tamsin’s Actions to 1,582 px. Keeping Add quick note visible and disclosing saved notes on demand or after Save, shortening the control rows and fitting live fields into two rows brought Actions back inside the existing scroll budget. Offsets in CSS pixels are from the top of the sheet in the Chromium comparison host at 360 × 800 with default text and disclosures closed.

| Character | Compact height | Current HP | Quick Notes | Actions | Horizontal overflow |
| --------- | -------------: | ---------: | ----------: | ------: | ------------------: |
| Tamsin    |          3,864 |        505 |       1,179 |   1,264 |                   0 |
| Doran     |          2,837 |        505 |       1,022 |   1,107 |                   0 |
| Bryltin   |          1,887 |        445 |         962 |   1,047 |                   0 |

- `node_modules/.bin/playwright test --config playwright.catalog.config.ts compact-sheet-comparison` passed 16/16 across light and dark themes. Checked two live rows at 360 px and one at 1280 px, saved HP, Inspiration, field notes, grouped collapse, return from Abilities and spell slots, and focus after removing Arcana proficiency. All 18 skill labels fit at 16 px and 24 px root text. The compact Rules shortcut now sits in the rail, clear of rightmost tiles.
- The standard smoke run passed 589 unit tests and 156 Chromium app tests with 5 skips. Storybook flagged accessible names that omitted the five visible button values. Updated the names to include the readings and verified the HP name changes after Save. Reran all 123 Storybook checks including accessibility, the 16 compact checks, `npm run check` and `npm run lint` successfully. The full smoke command was not repeated after the naming and Tailwind cleanup.
- **Retest on device.** Confirm the two death save labels, Inspiration tap area, quick-note discovery, Rules placement and skill reflow with the owner. Screen reader pronunciation, Safari and real keyboard results remain open.

#### Earlier comparison before the Quick Reference revision

**2026-12-26 · Tasks 1.5 & 1.5.1 (local working tree on `93c4768`).** Node 22.23.4, Playwright 1.66.0, macOS arm64. Fresh disposable profiles at `360 × 800` (Mobile Chrome) and `1280 × 800` (Chromium).

- **Task 1.5 — Mira (2024) & Vale (Shadowdark) inline roll readability:**
  - **Mira (`5e2024?id=char-5e-2024-representative`, `360 × 800`):** Baseline phone `GridContentListRow` squeezed `Fire Bolt` to `31 px / 743 px` (`detailTruncated: true`) and `Magic Missile` to `0 px / 532 px` (`detailTruncated: true`) alongside Pin. Enabling opt-in `wrapDetail` on 2024 `runtimeActions` revealed full attack/damage text across all 5 visible preview actions (`+5 spell attack · 1d10 fire`, `3 darts · 1d4+1 force each`) with `0 px` horizontal overflow (`12,352 px` phone / `5,886 px` desktop total height).
  - **Vale (`shadowdark?id=char-shadowdark-crawler`, `360 × 800` & `1280 × 800`):** Baseline `Capabilities` omitted `item.description` so zero dice or modifiers appeared before Detail. Passing `detail: item.description` with `wrapDetail` exposes `Close · +4 to hit · 1d8+2 damage (one-handed; includes STR +2 and Weapon Mastery +2).` inline on both widths with `0 px` horizontal overflow (`4,306 px` phone / `2,183 px` desktop total height).
- **Task 1.5 — Sparse GM switching across Bryltin, Zindra, and Bram:**
  - Switching Bryltin → Home → Zindra → Home → Bram clears `Search Characters` (`""`) on every return to Home (intended Home reset contract), requiring repeated `npc` searches when flipping rapidly among NPCs.
  - Sparse 2014 NPC phone sheets (`360 × 800`) measure `~8,000 px` tall (Bryltin `8,021 px`, Zindra `8,061 px`, Bram `7,981 px`; `0 px` overflow), with `actionsTop: 1,982 px`, `notesTop: 6,781–6,861 px`, **17 empty-collection notices**, and **9 of 9 empty `0 Used / 0 Max` spell slot cards**. This directly motivated tucking truly empty secondary sections (with explicit reversible reveal), promoting Quick Notes next to Runtime Actions, and trialing F17/F18 in Task 1.5.1.
- **Task 1.5.1 — Refined & extracted 2014 compact comparison proof (`Compact Comparison` story, post-second-review revision):**
  - **All independent-review findings resolved (verified in `tests/catalog/compact-sheet-comparison.spec.ts`):**
    - **Hidden draft protection (P1):** Switching characters or clicking **Reset** with an active `Conditions` or `Current HP` draft hidden inside a collapsed/focused panel displays a `role="alert"` warning, and **Keep editing** expands the hidden panel and focuses the draft.
    - **Exact Full-sheet baseline parity (P2):** Restored `QuickReference` to a generic 82-line component with zero 2014 field-name splitting; the comparison host’s Full-sheet baseline matches actual production Tamsin (`10,473 px` height, `917 px` Current HP edit, `1,884 px` Actions heading) to the single pixel.
    - **Prominent Tier 1 fields & actionable stat tiles (P2 + owner feedback):** Full-width Quick Reference keeps all existing Tier 1 fields (`Current HP`, `Temp HP`, `Death Saves OK/RIP`, `Hit Dice Remaining`, `Inspiration`, `Conditions`) immediately visible and editable above the actionable **Defenses & Speeds** strip (`AC`, `Max HP`, `Init`, `Speed`, `Passive`, `Prof.`). Every defense tile, Ability/Save pair, alphabetical Skill (proficient immediate + prominent **Show all 18 skills (A–Z)** disclosure), and **Spellcasting Summary** tile (`Spell Ability`, `Save DC`, `Spell Attack`) opens its real targeted `SmallEditScope` Detail/Edit dialog via JSON pointer and restores focus on Close. Explicit navigation buttons (`→`) stay visually distinct from inspection tiles.
    - **F14-disabled navigation consistency (P2):** Navigating away from a temporarily revealed empty section on Bryltin re-tucks it and keeps the footer summary accurate; **Jump to Quick Notes →** expands `Runtime` and awaits `tick()` before focusing Quick Notes.
  - **Measured phone layout comparison (`360 × 800`, Chromium catalog host, Full sheet baseline → Refined Compact proof):**
    - Preserving all 6 existing Tier 1 fields prominently in `Live state` adds ~490 px above Actions compared to hiding secondary vitals (moving Tamsin’s Actions heading from `782 px` to `1,274 px`, still **-32.4%** vs production’s `1,884 px`), while keeping **-52% to -65%** total height savings, **-46% to -50%** Current HP reach savings, **-64% to -67%** Quick Notes reach savings, and `0 px` overflow across all three characters.

| Character (`360 × 800`)  | Total sheet height (Full → Compact) | Current HP edit (Full → Compact) | Actions heading (Full → Compact) | Quick Notes (Full → Compact) | Overflow    |
| ------------------------ | ----------------------------------- | -------------------------------- | -------------------------------- | ---------------------------- | ----------- |
| Tamsin Fen (Caster)      | 10,473 → 5,002 px (-52.2%)          | 917 → 499 px (-45.6%)            | 1,884 → 1,274 px (-32.4%)        | 9,229 → 3,332 px (-63.9%)    | 0 px / 0 px |
| Doran Crag (Martial)     | 10,234 → 3,864 px (-62.2%)          | 917 → 499 px (-45.6%)            | 1,884 → 1,274 px (-32.4%)        | 9,038 → 3,291 px (-63.6%)    | 0 px / 0 px |
| Bryltin Brewhammer (NPC) | 7,541 → 2,627 px (-65.2%)           | 869 → 439 px (-49.5%)            | 1,746 → 1,124 px (-35.6%)        | 6,585 → 2,150 px (-67.4%)    | 0 px / 0 px |

- **Automated verification (2026-12-26, post-second-revision):**
  - `npx playwright test --config playwright.catalog.config.ts tests/catalog/compact-sheet-comparison.spec.ts`: **12/12 passed** across light and dark themes (F14/F14-disabled navigation, hidden Condition/HP draft warning & reveal, targeted Detail/Edit tiles for AC/INT Save/Performance/Save DC, F17/F18, and phone measurements); `sandbox.spec.ts` also passed **18/18** in the same run.
  - `npm run verify:smoke`: **passed** — `svelte-check` 0 errors / 0 warnings, `lint:cached` clean, **70 files / 588 unit tests** (including 6 compact-proof unit contracts verifying alphabetical skills match `read2014Modifier`), **156 Chromium E2E passes** (5 skips), **48 files / 123 Storybook checks** (full axe audits passing, including `Compact Comparison`).
  - `npx playwright test tests/runtime-ergonomics.smoke.spec.ts --workers=1`: **32/32 passed** across Chromium, Firefox, WebKit, and Mobile Chrome (Task 1.5 Mira & Vale inline-roll clipping + 2014 ergonomics).
  - Full `npm run lint`, `node_modules/.bin/openspec validate bl-072-harden-playtest-readiness --strict`, `git diff --check`, and Svelte MCP `svelte-autofixer`: **all clean**.
- **Pending checks:** Physical-device offline, Safari, keyboard and touch comfort checks remain open.

### Field label retest

**2026-12-26 · 1.3.10.** Local Tamsin route from [Ergonomics review](#ergonomics-review), default text, 360 × 800. Before this revision the grid had no row gap left to remove. A first trial of 35 px everywhere missed desktop skill spacing by 2.5 px. The corrected single-line measurements follow.

| Labels                          | Previous phone spacing | Revised phone spacing                                   | Minimum phone target |
| ------------------------------- | ---------------------- | ------------------------------------------------------- | -------------------- |
| Intimidation → Performance      | 44 px                  | 37.5 px, matching mouse layouts at 800 and 1280 px      | 44 × 37.5 px         |
| Passive Perception → Maximum HP | 44 px                  | 35 px, matching stacked rows at 800 px                  | 44 × 35 px           |
| Ancestry → Background           | 35 px                  | 35 px stacked, 9 px offset removed in columns at 540 px | 44 × 44 px           |

Spacing measures the distance between text tops. Wrapping, additional controls and larger fonts can increase row height. Coarse pointers at tablet and desktop widths retain full targets.

- `npx playwright test tests/runtime-ergonomics.smoke.spec.ts tests/smallEdits.smoke.spec.ts --grep "F16|label buttons consistently reveal" --project=chromium --project=webkit --project="Mobile Chrome" --workers=1` passed 9/9 after correction. Includes non-overlap, adjacent skill activation, focus return, 24 px root text and no horizontal page overflow at 360 px. Svelte checks passed with zero errors or warnings.
- Physical phone comfort remains unverified. If adjacent taps routinely miss, restore full targets. The earlier results below describe the previous revision.

### December 26 revision measurements (tasks 1.3.6–1.3.9)

**2026-12-26 · Tasks 1.3.6–1.3.9 (local working tree on `ae85dbf` with staged 1.3.1–1.3.5 proof preserved).** Node 22.23.4, Playwright 1.66.0, macOS arm64, `npm run dev` at `/ez-chars/` in fresh disposable profiles. Measured on Tamsin (`char-5e-2014-wizard`) before and after 1.3.6 edits at `360 × 800` (Mobile Chrome coarse pointer, 16 px & 24 px root), `768 × 1024` (Chromium, 16 px), and `1280 × 800` (Chromium, 16 px & 24 px):

| Surface (`360 × 800`, touch, 16 px root)              | Row top-to-top (before → after) | Visible text gap (before → after) | Target / pill height (before → after) | Notes & constraints                                                             |
| ----------------------------------------------------- | ------------------------------- | --------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------- |
| Metadata (`Name → Player Name`, `Ancestry → Bg`, etc) | 52 → 44 px                      | 35 → 18 px                        | 44 → 44 px (0 overlaps)               | `compactMobileRows="pair"` matches desktop 18 px visual gap; card gap 20 → 8 px |
| Reference stats (`Passive Perc. → Max HP → AC …`)     | 52 → 44 px                      | 35 → 27 px                        | 44 → 44 px (0 overlaps)               | Speeds break 85 → 69 px; total section height 493 → 421 px (-72 px)             |
| Abilities & skills (`Score → INT Save → Arcana …`)    | 44 → 44 px                      | 27 → 27 px                        | 44 → 44 px (0 overlaps)               | Already at 44 px touch floor (0 px row gap); ability card gap 8 px              |
| Action quickfilters (`Quick filters: Timing`, 6)      | Group 92 → 88 px                | 2 rows, 0 overlaps                | Button 44 px / visual pill 44 → 22 px | Edge taps outside visual pill activate button                                   |
| Spell quickfilters (`Level & preparedness`, 12)       | Group 140 → 132 px              | 3 rows, 0 overlaps                | Button 44 px / visual pill 44 → 22 px | Edge taps outside visual pill activate button                                   |

- **Enlarged text (`360 × 800`, 24 px root / 150%) & wider widths:**
  - At `360 × 800 @ 24 px`: 0 px horizontal document overflow; Metadata card gap `30 → 12 px` (`Ancestry → Background` visible gap `32 → 15.5 px`); Reference stats single-line rows `56 → 44 px` (wrapped rows `92 → 80 px`, `Speeds` break `105 → 81 px`); Abilities single-line rows stay `44 px` (wrapped `Investigation` `74 px`); Action & Spell filter groups `244 → 220 px` (`44 px` touch targets, `32 px` visual pills, 0 overlaps).
  - At `768 × 1024 @ 16 px` (tablet) and `1280 × 800 @ 16 px` (desktop): **0 px regression** in Metadata (`35 px` pitch / `18 px` visible gap), Reference stats (1-col tablet / 2-col desktop, `35 px` pitch), Abilities (`35.5 px` pitch), and quickfilters (`32 px` single-row height, `0` overlaps).
  - **Recorded density constraint:** At `360 px` phone width (`~270 px` card inner width), single-column Reference stats (`Passive Perception:`, `Walking Speed:`) and Abilities/Skills (`Score`, `Arcana`, `Investigation`) are already at the `44 px` coarse-pointer touch minimum (`0 px` CSS row gap); splitting Reference stats into 2 columns at `360 px` would wrap long labels and note badges at 16 px/24 px. Any further compactness belongs to the compact-sheet proof (1.5.1).
- **1.3.7–1.3.9 automated verification (`2026-12-26`):**
  - `npx playwright test tests/runtime-ergonomics.smoke.spec.ts --workers=1`: **24/24 passed** across Chromium, Firefox, WebKit, and Mobile Chrome (ordinary 2014 3-row previews without URL param, 5-vs-6 threshold, filtered 4/1/0 matches + Clear, 4-pin overflow with Bless on Maren + Spiritual Weapon & Lesser Restoration access, Other Gear `Browse and search all N items` before preview + focus return, F16 `44 px` pitch, F26 slim pills with edge-tap activation + `>= 44 × 44` non-overlapping targets, F28 first scratchpad on empty & populated notes with Cancel focus return & 2-command Save through reload, plus F05/F07/F08/F09 Browse Source focus return and all 5 visual-viewport-only + 3 layout-viewport F11 keyboard cases).
  - `npx playwright test tests/denseCollections.smoke.spec.ts tests/wizardProof.smoke.spec.ts tests/collectionQuickfilters.smoke.spec.ts tests/dice.smoke.spec.ts tests/shadowdark.smoke.spec.ts tests/mobileAccessibility.smoke.spec.ts --project="Mobile Chrome" --project=webkit --workers=1`: **60 passed, 14 skipped** (0 failed; verifies 3-row phone dense collections, 7 supporting rows, desktop browsing, 2024 & Shadowdark unaffected, Dice/outline/Rules at `740 × 360`, Conditions drafts/Undo, grouped class focus, and 44 px touch targets).
  - `npm run verify:smoke`: **passed** — `svelte-check` 0 errors / 0 warnings, `lint:cached` clean, **69 files / 582 unit tests**, **154 Chromium E2E passes** (5 skips), **48 files / 122 Storybook checks**.
  - Full `npm run lint`, `npx openspec validate bl-072-harden-playtest-readiness --strict`, `git diff --check`, and Svelte MCP `svelte-autofixer` on all modified Svelte files: **all clean** (0 issues).

### Ergonomics proof measurements

**2026-12-26 · Tasks 1.3.1–1.3.5 (local working tree on `ae85dbf`).** Node 22.23.4, Playwright 1.66.0, macOS arm64, `npm run dev` at `/ez-chars/` in fresh disposable browser profiles. Preserves integrated BL-095 (Dice) and BL-099 (2014 Conditions + grouped class buttons). Most layout and routing proof changes are 2014-owned, while three reused primitives affect other systems too: `Badge` (`src/lib/ui/atoms/badge.svelte`, shared across all sheets), `ModifierLegend` (`src/lib/systems/dnd5e-modifier-legend.svelte`, shared with D&D 2024), and `DialogShell` (`src/lib/ui/molecules/dialog-shell.svelte`, visual-viewport height and compact short-viewport chrome for full-height mobile dialogs across sheets). Cross-system checks below verify 2024 and Shadowdark alongside 2014.

- **1.3.1 Combined baseline recheck (`ae85dbf`):** 12/12 targeted Chromium checks passed across `wizardProof.smoke.spec.ts`, `dice.smoke.spec.ts`, and `smallEdits.smoke.spec.ts` (F04 wrapping, two-command quick note, Dice + outline + Rules on short screens and `740 × 360` rotation, dismissal focus/scroll, Conditions drafts/Undo, and grouped class focus).
- **1.3.2 Check-first investigations (F05–F07) before layout changes:**
  - **F05 (confirmed P0 layout bug → fixed and retested):** Reproduced on both Chromium and WebKit at `360 × 800`. Inline `<Badge>` fragmented across line wraps on Tamsin (`Wizard · Evocation`: 2 rects at 16 px; 13 fragmented badges at 24 px/150% and 32 px/200%), and `.supporting-collection-compact`'s `overflow: hidden` sliced all 7 preview badges on Saturated Features (e.g. `General feature` clipped 112 px past container edge at 16 px; 26 clipped badges at 24 px/32 px). Fixed by making `Badge` `inline-block max-w-full align-middle wrap-anywhere` and moving supporting-collection badges out of the clipped single-line `<p>` into a wrapping row below the label (`supporting-collection-view.svelte`). Retest on Chromium and WebKit: **0 fragmented or right-clipped badges** across all 13 Tamsin and 26 Saturated badges at 16 px, 24 px (150%), and 32 px (200%), with 0 px page overflow at 16 px and 24 px. _(Known limit: at 200%/32 px root font-size on a 360 px screen, `rem`-scaled rail/panel chrome still creates 98 px document overflow—unchanged from baseline and tracked separately from F05.)_
  - **F06 (WebKit verified; physical iPhone Safari pending):** Code inspection (`sheet-reference-controller.svelte`, `reference-pdf-viewer.svelte`, `sheetReferenceNavigation.ts`, `app.html`) found zero `<article>` tags, no Safari Reader trigger, and no automatic browser-PDF redirect; on `<640 px`, Rules opens the app's own full-screen modal `<dialog aria-label="Rules reference">`. Playwright WebKit at `360 × 800` opened Rules from Tamsin with an active Condition draft (`Unsaved bridge`), completed `armor` Find, and closed with the draft intact. Physical iPhone Safari could not be tested in this environment and remains pending owner device check (distinguish Safari Reader / per-site auto-Reader vs the app's compact modal; escalate to P0 only if lookup, return, or draft preservation fails on device).
  - **F07 (touch access confirmed; Legend cue added):** Verified on Chromium and WebKit at `360 × 800` that tapping any ability, save, or skill label (e.g. `Arcana`) opens Detail with the full `INT`, `Proficiency`, and `Other mod` breakdown matching desktop hover. Touch access already satisfies the requirement (no P0 escalation); preserved read-first text selection on displayed values and added one concise touch cue inside collapsed `ModifierLegend` (`Tap any ability, save or skill name to inspect its breakdown and edit.`).
- **1.3.3 F08–F09 (2014 action card activation and exact source routing):** Action cards now reuse `activateReading` across the card body while keeping Pin, Source, text selection, and scrolling independent. The 2014 Source menu distinguishes **View source: `<Kind> · <Name>`** (opens exact linked record in Detail via `SmallEditScope` without resyncing, restores filters and focus on Close), **Go to `<Section>` section** (explicit section jump without resyncing), and **Resync from source**. Missing/dangling links report an accessible `role="alert"` without substituting duplicate-named records or jumping; custom actions retain passive `Custom` badges with no Source menu.
- **1.3.4 F11 (Other Gear Browse sticky search) & F15–F16 (independent phone spacing):** Added optional `subheader` + `fullHeightMobile` visual-viewport tracking on `DialogShell` and enabled `stickyBrowseSearch` exclusively on 2014 Other Gear Browse. Verified single scrolling viewport (`[data-scroll-viewport="dialog-content"]`), pinned >= 44 px search after scrolling to bottom, and reachable `Ferryman's brass key` result at simulated `360 × 440` virtual-keyboard height. F15 (horizontal padding trim) and F16 (vertical gap trim) were scoped to 2014 `.sheet-page` at `@media (max-width: 767px)` and measured independently at `360 × 800` (CSS px, all 0 px horizontal overflow, 44 px skill row pitch and non-overlapping >= 44 × 44 touch targets preserved):

| Move                     | Row width (base → F15) | Text width (base → F15) | Row height (base → F15/F16) | Browse (base → F15 → F10 3-card) | HP-to-Actions (F15 → F16) |
| ------------------------ | ---------------------- | ----------------------- | --------------------------- | -------------------------------- | ------------------------- |
| Tamsin · Fire Bolt       | 210 → 266              | 184 → 248 (+35%)        | 231 → 214                   | 1,263 → 1,130 → 702              | 1,257 → 1,225             |
| Doran · Greataxe         | 210 → 266              | 184 → 248 (+35%)        | 315 → 254                   | All 4 inline in both             | 1,257 → 1,225             |
| Rowan · Longsword        | 210 → 266              | 184 → 248 (+35%)        | 235 → 194                   | 1,272 → 1,113 → 654              | 1,257 → 1,225             |
| Maren · Spiritual Weapon | 210 → 266              | 184 → 248 (+35%)        | 272 → 230                   | 1,325 → 1,114 → 686              | 1,257 → 1,225             |

- **1.3.5 F10 (5 vs 3 wrapped phone actions), Codex review follow-up, & verification gates:** The comparison used a default of **5** (`denseThreshold = 5`). Passing `?actionPreview=3` on `/ez-chars/charsheets/5e` previews **3** wrapped cards only for lists longer than 5, keeping Doran's 4 actions inline with no Browse button while bringing Browse up 428–459 px on Tamsin, Rowan, and Maren and preserving filters, pins, counts (`Showing 3 of 16 actions.`), and unpinned `Lesser Restoration` lookup. Desktop `1280 × 800` layouts remain unchanged. _Cleanup obligation:_ remove the temporary `?actionPreview=3` route parameter and `actionPreviewLimit` prop plumbing once the owner records the Gate 1.4 preview-count decision.
  - **2026-12-26 · Codex review follow-up fixes (pre-1.4):**
    1. **Browse Source focus restoration (`runtime-actions-card.svelte`):** Tracked `returnFocusTarget: 'selected' | 'source'` so returning from `Source → View source` inside Runtime Actions Browse restores focus to the originating `Source` popover trigger (`button[popovertarget]`) instead of the action's Detail button, while preserving the active Browse filter.
    2. **Short-viewport & enlarged-text sticky search (`dialog-shell.svelte`, `grid-content-list.svelte`):** Reset the Browse scroll viewport to `scrollTop = 0` when the sticky search query changes so matching results reveal immediately; converted the sticky search + `Clear` row to a non-wrapping single row (`min-w-0 flex-1` + `Clear` with `ariaLabel="Clear search"`) and drove compact dialog chrome (`dialog-shell-compact-height` with `min-height: 0` and tightened non-interactive padding/margins) from **both** `window.visualViewport.height <= 480` (mobile virtual keyboards that shrink the visual viewport while leaving the layout viewport tall) and `@media (max-height: 480px)` (layout-viewport shrinks). Verified in `tests/runtime-ergonomics.smoke.spec.ts` across five visual-viewport-only shrinks with layout height held at `800 px` (`360 × 440 @ 16px` `>= 200 px`, `320 × 280 @ 16px` `>= 100 px`, `360 × 320 @ 24px` `>= 90 px`, `360 × 440 @ 24px` `>= 200 px`, `360 × 440 @ 32px` `>= 130 px`) plus three layout-viewport shrinks, asserting `scrollTop === 0`, `>= 44 × 44` CSS px search/Clear targets, and 100% of the matching `Ferryman's brass key` button visible inside the results viewport.
    3. **Strengthened regression coverage:** Replaced CSS-class (`span.uppercase`) badge queries with semantic text locators, added a real non-empty text-selection assertion for F08 drag-selection, added Browse `Source → View source` focus-return assertions, added Maren's 3-card Browse + pinned-overflow (`Pin Bless` pushing 4th pinned `Spiritual Weapon` into Browse while remaining reachable), and added a Vitest unit contract in `src/lib/systems/dnd5e-2014/__tests__/small-edit-adapters.test.ts` verifying dangling `action.source` links expose unavailable-source protection without substituting another record (persisted fixtures cannot hold dangling links because `src/schema/zod/system.5e2014.ts` strictly rejects them at parse time).
  - **Automated verification for 1.3.1–1.3.5 (2026-12-26)**
    - `npx playwright test tests/runtime-ergonomics.smoke.spec.ts --workers=1`: **20/20 passed** across Chromium, Firefox, WebKit, and Mobile Chrome.
    - `npx playwright test tests/shadowdark.smoke.spec.ts tests/mobileAccessibility.smoke.spec.ts tests/runtime-types.smoke.spec.ts --project=chromium --project=webkit --project="Mobile Chrome" --workers=1`: **48 passed, 6 skipped** (cross-system verification of shared `Badge`, `DialogShell`, and 2024/Shadowdark mobile & desktop behavior).
    - `npm run verify:smoke`: **passed** — `svelte-check` 0 errors / 0 warnings, `lint:cached` clean, **69 files / 582 unit tests**, **153 Chromium E2E passes** (5 skips, covering 2014, 2024 `ModifierLegend`/`Badge`/`DialogShell`, and Shadowdark), **48 files / 122 Storybook checks**.
    - Full `npm run lint`: **clean**. Svelte MCP `svelte-autofixer`: **0 issues** on all edited Svelte components. `npx openspec validate bl-072-harden-playtest-readiness --strict`: **valid**.
- **Outstanding limitations (pending Gate 1.4 / later tasks):** Physical iPhone Safari F06 confirmation, physical Android/iOS touch comfort and real virtual-keyboard behavior on short viewports, screen-reader assistive-technology checks, headed Firefox paint profiling, 200%/32 px `rem` mobile overflow, offline production build re-check, and wider 2024/Shadowdark usability checks in task 1.5 remain pending. No deployment or Gate 1.4 approval implied.

### F04 measurements

**2026-12-24 · Agent comparison.** Fresh disposable profiles on `a3c7f23` and the local F04 revision using `npm run dev` at `/ez-chars/`. On macOS arm64, Playwright Chromium 160.0.8195.19, open each 2014 player from Home and scroll to Runtime actions. At 360 × 800 with touch, measure from the tested row’s top to the next action button and from the preview list’s top to Browse. Values are CSS pixels, baseline → F04. They measure placement, not the number of swipes.

| Move                     | Readable inline after wrapping                         | Row height | Next action | Browse          |
| ------------------------ | ------------------------------------------------------ | ---------- | ----------- | --------------- |
| Tamsin · Fire Bolt       | 120 ft, +5 attack, 1d10 fire and ignition              | 191 → 231  | 208 → 248   | 1,063 → 1,263   |
| Doran · Greataxe         | Both damage values and Reckless already visible        | 315 → 315  | 332 → 332   | All four inline |
| Rowan · Longsword        | Damage, Dueling and 19–20 critical range               | 195 → 235  | 212 → 252   | 1,092 → 1,272   |
| Maren · Spiritual Weapon | Attack, force damage, duration and casting restriction | 212 → 272  | 253 → 313   | 1,085 → 1,325   |

All four descriptions fit without clipping or horizontal page scrolling. The three dense previews still show five actions. Their Browse buttons moved 180–240 px lower. At 1280 × 800 with keyboard the four row heights and next-action offsets were unchanged. Eight temporary comparison cases per build measured layout. On F04 they also checked Detail, Source menu dismissal, focus return, search, Pin and Unpin, and Browse where present. Searching Maren for `lesser restoration` still found the unpinned choice.

The new Fire Bolt overflow assertion failed against the baseline. Its 489 px line was squeezed into 184 px. The trace was preserved separately before rerunning. The focused test now checks both dimensions of Fire Bolt and Spiritual Weapon text before Detail. It passed on Chromium, Firefox, WebKit and Mobile Chrome. Repeat with `node_modules/.bin/playwright test tests/wizardProof.smoke.spec.ts --grep "phone action previews" --workers=1`.

**December 26 update.** The owner chose full wrapping in the [follow-up review](#december-26-owner-feedback). The original comparison establishes neither physical-device nor assistive-technology results. See the [subsequent approval](#current-handoff).

**2026-12-24 · F04 verification.** `npm run verify:smoke` passed with zero Svelte diagnostics, clean cached lint, 563 unit tests, 141 Chromium passes with five skips and 119 Storybook passes. Full `npm run lint` and strict BL-072 validation passed. The Svelte autofixer found no issues and flagged the existing lint suppressions previously checked against local ESLint. Tailwind reported no canonical class changes.

### Earlier checks

**2026-12-24 — WIP release preparation.** The pre-commit production build passed local checks for the [phone test drive](#on-your-phone). Worker type checking passed. Both HTML entries and the retirement worker were present. Packaged documents and five PDF.js support directories matched their sources, and local-only documents were absent. The final static Chromium suite passed 23/23. Desktop and mobile Chromium preview checks passed 19 with one desktop-only skip, including deep links, references, phone actions and quick notes. These checks used local production output. The deployment rebuilds after commit to include the WIP revision in About. Record the actual phone result and release number separately.

**2026-12-24 — Runtime proof, task 1.3.** Local working tree on `affb6b9`, macOS arm64, Playwright Chromium 160.0.8195.19. Six disposable-profile checks passed at 360 × 800 with touch and 1280 × 800 with keyboard. Compared rendered widths, screenshots and the first Detail view with the [same prompts](#first-sitting). No horizontal page overflow. The phone rows are still 210 px wide. Pin and Source now wrap below the text, leaving 184 px instead of 26 px for the name, target and summary.

| Move                     | Phone after                                                                                          | Desktop after                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Doran · Greataxe         | Full roll, damage and Reckless text inline. Row height fell from 819 to 315 px.                      | Full text inline                      |
| Rowan · Longsword        | Name, target, attack and damage visible. Open once for the complete qualifier.                       | Full text, 352 of 654 px list visible |
| Tamsin · Fire Bolt       | Name and 120 ft target visible. Open once for the full +5 attack, 1d10 fire and ignition text.       | Full text, 352 of 1,668 px visible    |
| Maren · Spiritual Weapon | Name and target including movement visible. Open once for the full attack, damage and casting limit. | Full text, 352 of 1,684 px visible    |

- **Action access.** Tap the name or press Enter. Target and Detail now precede Timing and Category in the 2014 action editor. The three dense phone previews intentionally shorten the summary to one line. The full effect is available in one activation. Desktop lists still scroll within the sheet.
- **Maren.** The phone preview announces five of 16 actions and points to Search and Browse. Browse on the phone and the desktop list each showed 13 spell entries. Search for `lesser restoration`, open it and read the effect. Clear search, select Bonus action and check for three results. The spell was outside the preview. No fixture or pin changes were needed.
- **Clue.** At the scratchpad choose **Add quick note**, type **Look under the bridge.** and choose **Save**. Two commands with tap or Enter, down from three. The note appeared on the sheet and survived reload in both starting states. Reopening and pressing Escape returned focus. Separate browser coverage checks Cancel, a blank submission, correction, focus and a single untitled record after reload. The original full Add Note form remains available.
- **Limits.** Only the D&D 2014 v0 interaction changed. The owner still needs to judge discoverability and tap comfort. Actual devices, offline operation, isolated restore and rejected writes remain pending. No publication or compatibility change.

**2026-12-24 — Verification after the proof.** `npm run verify:smoke` passed with zero Svelte diagnostics, clean cached lint, 563 unit tests, 141 Chromium passes with five skips and 119 Storybook passes. Full `npm run lint` passed after formatting this record. The focused 2014 adapter suite passed 40/40. The Svelte autofixer reported no issues. Local ESLint still requires the existing parameter suppressions it suggested removing. Both Svelte files passed the Tailwind compiler's canonical class check.

The first parallel cross-browser run hit the 10-second Firefox limit twice after the action checks, during the later gear and Home steps. Preserved both traces in the temporary proof directory under `cross1/`. Separated the new phone proof from the longer scenario and reran serially at the same timeout. Firefox, WebKit and Mobile Chrome passed 11 checks with one inapplicable desktop skip. Both Firefox journeys passed. Reproduce from the repository root with `node_modules/.bin/playwright test tests/wizardProof.smoke.spec.ts tests/smallEdits.smoke.spec.ts --grep "first-use defaults|a quick note needs|phone action previews" --workers=1` to include Chromium as well.

**2026-12-23 — First-turn reproduction, task 1.2, before edits.** On `affb6b9`, six temporary Chromium Playwright checks passed as measurements. Each started in a fresh context. At 360 × 800 with touch and 1280 × 800 with keyboard, Home search found 10 players and four NPCs. With the D&D 2014 chip it found five and three respectively. Choose the 2014 chip, search `player`, open the named hero and scroll to Runtime actions. Inspect the row first and then activate its name once.

| Move                     | Phone before                                                   | Desktop before                       |
| ------------------------ | -------------------------------------------------------------- | ------------------------------------ |
| Doran · Greataxe         | Text squeezed to 26 px, row 819 px high even on the short list | Readable inline                      |
| Rowan · Longsword        | Name clipped, effect truncated, target absent                  | Readable, 352 of 780 px list visible |
| Tamsin · Fire Bolt       | Name clipped, effect reduced to “C…”, target absent            | Readable, 352 of 2,004 px visible    |
| Maren · Spiritual Weapon | Name clipped, effect truncated, target absent                  | Readable, 352 of 2,020 px visible    |

The phone rows measured 210 px with 26 px left for the text. No page overflow, so that check alone missed the defect. Each action opened its own Detail in one command. Maren’s Lesser Restoration was outside the five-row preview. Browse and the search `lesser restoration` found it. Clearing search and choosing Bonus action gave three matches at both widths.

**Clue reproduction.** Start on Maren with her existing note or the empty E2E Test Adventurer. Open Misc. Notes & Scratchpad details, choose Add Note, fill Body with **Look under the bridge.** without touching Title, and confirm Add Note. Both widths and both starting states needed three commands. The clue survived reload. Retest with a direct entry, one confirmation and no required title. These are agent observations on emulated viewports, pending owner review.

**2026-12-23 — BL-072 v0 baseline, task 1.1.** Started from clean `affb6b9`, Node 22.23.4 and Playwright 1.66.0. `npm run verify:smoke` passed with local server and browser access. Diagnostics had zero errors or warnings, cached lint passed, 562 unit tests passed, Chromium passed 139 with five skips and Storybook passed 119. The fresh-profile roster tests opened the fourteen defaults at both widths. No failures to preserve. Use the existing Vite origin at `/ez-chars/` (HTTP 200 locally on port 5173) and the [first sitting](#first-sitting) in a disposable profile. The separate BL-094 static results below cover the earlier release only.

**2026-12-23 — BL-094 cleanup only, before BL-072 apply.** Node 22.23.4. The sandbox could not reuse the running Vite server or launch the local browser suite. With local browser and server access, the smoke stages passed separately (diagnostics, lint, 562 unit tests, 139 Chromium checks with five skips and 119 Storybook checks). Both static builds, worker type checking and all 12 [update and rollback checks](../../../docs/verification.md#release-and-rollback-rehearsal) passed.

The [offline suite](../../../docs/verification.md#offline-cold-launch) across Chromium, Firefox and WebKit initially had 67 passes, one Firefox touch skip and one Chromium test failure. The first retirement check treated an already unregistered worker’s redundant state as failure. The trace was retained under `test-results/offline-retest/`. The revised check seeds proof caches, registers the cleanup worker and checks the surviving registration and caches, then reopens the main app offline. It passed on all three engines, and the full Chromium offline rerun passed 23/23. This simulated cleanup does not establish that an older installed proof has received the replacement script.

**2026-12-22 — Proposal checks.** Strict validation passed for BL-072. Regular repository validation passed 25/25. Strict repository validation passed 16/25. Eight existing main specs and BL-066 retain the warnings tracked in the [backlog](../../../docs/backlog.md#ideation-sandbox-raw--rough-ideas). At archive recheck the existing length warning on “Mixed-system backups preserve validated independent characters” in `import-export-workflow` separately from the proposed import success change.

The [previous automated run](../archive/2026-12-21-bl-094-offline-pwa-support/verify.md#results-and-decision) and [historical watches](../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix) provide baseline context only. Append dated commands, test counts, skips, failures, traces, retests and remaining limitations here. Record the exact affected system and steps before rerunning a failure. Keep private logs and raw profiles outside Git.

**Post-apply owner review pending.**
