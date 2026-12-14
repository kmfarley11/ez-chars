# BL-071 review card

**Approved.** The owner approved the gear and hireling proof on December 13, 2026 and the ordinary-sheet rollout on December 14, 2026.

## Gear gate · task 2.1

Run `npm run storybook` and open [Crawler](http://localhost:6006/?path=/story/systems-shadowdark-character-sheet--crawler) or [Hireling](http://localhost:6006/?path=/story/systems-shadowdark-character-sheet--hireling). **Reset example** restores the starting fixture.

- **Crawler:** Start at 3 of 4 slots. Add a 2-slot item. Can you tell you are 1 over, keep it, and see which item to drop? Remove it and expect 3 of 4 again.
- **Crawler:** Change an existing 1-slot entry to zero. Expect used slots to fall by one and the entry to stay visible as free. Clear that cost instead. Can you tell which item needs a cost and that the subtotal is incomplete? Cancel a subsequent edit and check that the summary stays put.
- **Crawler:** Clear capacity. Check that the sheet still tells you what you carry. Decide whether a whole-entry slot cost is natural for a bundle you would actually use.
- **Hireling, phone width:** With just a name, HP, one capability and a note, take damage, find the capability and jot a note. Then find Add gear. Is there a reason to introduce a separate hireling view?

**Decision recorded December 13, 2026.** The owner accepted option A and the sparse hireling sheet after reviewing the proof revisions. Whole-entry costs, free and unknown costs, and over-capacity saves carry forward. No physical-device/browser combination was specified with this approval.

### December 12 proof revisions

- **Crawler, phone:** Tap the empty padding beside Trail ribbon or its Free badge to open Detail. Close it and swipe from the same spot to scroll the sheet. Repeat with a capability or quick note in Hireling.
- **Item Detail width:** Open Trail ribbon at 375 × 600. The owner noticed shaded sheet content beside the dialog. Chromium reproduced a 337-pixel-wide dialog. The December 12 retest measured 375 × 600 edge to edge and a centered modal at 1024 × 768. All 20 light/dark catalog checks passed. Check the fit on your phone.

All 18 light/dark Chromium catalog checks passed after expanding the row target, including clicks on padding and badges, focus return, pinning and dragging to select text. Physical-phone swipe behavior remains part of BL-072.

- **Crawler:** Open a gear row and click **Remove**. A second click at the same position should confirm. Try again with the keyboard: pressing Enter on Remove gives focus to **Cancel**, so pressing Enter again keeps the record. **Close** stays in place.
- **Hireling:** Scan the bordered capability names, then open one for its description. Add a quick note with a long first line and a second line. The owner observed flattened newlines and an ellipsis extending past the card. The preview now stops at the first newline and fits the available width inside the padding. Reopen the note to see both lines.

- **Crawler:** Open Add gear. Leave the default cost of 1, save, and check for 4 of 4 slots. Zero still means free and clearing the field still means unknown. Open Trail ribbon and edit its zero cost. The digit should stay aligned.
- **Hireling:** Add a capability, open its name, edit its description and remove it. Add a multiline quick note. Its bordered preview opens the full text for editing or confirmed removal.
- **Short viewport:** Open Add gear or Add quick note, fill the form and click both footer actions across separate attempts. The form should scroll above the footer and each button should respond to a pointer.

The owner reported gear helper text overlapping Add item and Cancel, which remained reachable by Tab, and the note textarea overlapping the footer in a short phone viewport. The exact browser and dimensions were unspecified. Reproduced in Storybook Chromium at 375 × 320 with the gear form intercepting clicks on Cancel. After the shared dialog layout fix, all 12 targeted browser checks passed in light and dark themes, including pointer submission and cancellation at 375 × 320 and 1024 × 768, numeric read/edit alignment and record edits. The owner subsequently approved the proof. No physical-device result was recorded.

The December 12 smoke gate passed diagnostics, lint, 413 unit tests, 111 Chromium checks (five project-specific skips) and 117 Storybook checks.

**Reuse audit:** The Page uses the shared runtime field, collection list, Detail editor and dialog shell. Both stories mount that Page and its edit session. Shadowdark owns the cost model and validation. A record-only Detail scope now needs only its record adapter.

**Phone focus regression:** At 375 × 600, add three gear entries to Crawler, open Browse all 6 items, then remove one from Detail. Previously the row disappeared and keyboard focus missed the open Browse heading. The shared list now restores focus to that heading and then to Add Gear when Browse closes at five entries. Light and dark catalog checks cover this sequence and the same-position confirmation.

**Audit retest:** All 14 focused catalog checks, diagnostics, lint, 413 unit tests and 117 Storybook checks passed. The 2014 scratchpad smoke test timed out reopening its dialog after reload on the first Chromium run. Repeating the full Chromium suite with two workers passed 111 checks with five project-specific skips, including the scratchpad test, using the same assertions and timeout.

### Automated evidence · 2026-12-07

- `npm run verify:smoke` passed on Node 22.23.4. Diagnostics and lint passed, 411 unit tests passed, Chromium passed 111 with five project-specific skips, and all 117 Storybook checks passed.
- The first Chromium run reported 18 failures, four skips and eight tests that did not run. Several tests timed out during setup or navigation. The full quiet rerun passed without changes to the application, assertions or timeouts. The cause of the earlier timeouts is unconfirmed.
- `npx playwright test -c playwright.catalog.config.ts shadowdark-gear` passed all four checks across light and dark Chromium. It exercised keyboard gear edits, cancellation, removal and focus return, capacity, fixture reset and storage isolation. At 375 CSS pixels it exercised hireling HP, capability Detail and notes and checked for horizontal overflow. BL-072 retains physical-device review.
- `openspec validate bl-071-add-shadowdark-sheet --strict` passed.

### Mapping the proof to the sheet

| Evidence                           | Proof and rollout decision                                                                                                                                                                                                                                                             |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rough sheet sketch and PRD crawler | Keep identity, live HP and carried gear visible. Give capabilities a named collection so an attack is easy to find. Progression, ability pairs, AC, currency and talents/spells join these landmarks after approval.                                                                   |
| PRD hireling                       | Use the same Page with four facts. Keep Add gear and quick notes reachable without class or empty spell tiers.                                                                                                                                                                         |
| Shared interactions                | Use the Tier 1 field for current HP, focused Tier 2 edits for capacity and individual values, and Tier 3 collection rows for gear, capabilities and notes. Inherit dense search, bounded lists and phone Browse. No timing, preparedness or other D&D quickfilters fit these examples. |
| Third-system boundary              | Before registration, replace the 2014/otherwise-2024 branch in `character-dispatch.ts` and the classes assumption in `characterSummary.ts`. Extend explicit storage dispatch and test wrong routes and mixed backups together.                                                         |
| Sources                            | Rollout will offer the reviewed Characters, Gear and Gameplay bibliographic citations and external acquisition link. The proof uses original characters and gear, with player-authored costs.                                                                                          |

## Final review · task 4.2

Run `npm run dev` and open the home character list on the origin Vite prints. Choose **Reset example characters → Reset examples** below the list to restore the default fixtures for all three systems. This replaces edits to examples and preserves other characters. The owner found that restarting Vite left the examples missing in an existing browser profile. Reloading the app after the confirmed reset should keep every example available.

Check the rail and sheet follow the same sequence on desktop and phone: Identity & progression → Live state → Abilities → Talents & spells → Carried gear → Journal.

- [Crawler · Vale Flint](http://localhost:5173/ez-chars/charsheets/shadowdark?id=char-shadowdark-crawler) — Add a two-slot bundle. Check the change from 3/4 to 5/4, then open Gear references. Expect printed page 32, the publisher link and a return to the same gear control.
- [Hireling · Nell Reed](http://localhost:5173/ez-chars/charsheets/shadowdark?id=char-shadowdark-hireling) — At phone width, change HP and add a multiline quick note. Reload and reopen the note. Check whether this sparse sheet feels usable during a scene.
- [Saturated · Ira Cairn](http://localhost:5173/ez-chars/charsheets/shadowdark?id=char-shadowdark-saturated) — Find **Survey glyph 17** in Spells, using Browse on a phone. Open it, add a note, and close. Check focus returns to that spell and the note stays with it after reload.

**Decision recorded December 14, 2026.** The owner explicitly approved the ordinary-sheet rollout after reviewing the shared headings, Shadowdark source choices, outline emphasis and Source notices. BL-072 owns the three-system rehearsal, including physical devices and assistive technology. BL-081 owns the feedback path before invitations.

### Heading and Rules review · December 14, 2026

- Compare the three systems. Each shows the system above the name beside the left-edge rail. On Vale, Title follows Name, then Class, Level and XP.
- In the app, jump to the last section and open the labeled outline with the compass if needed. **Home** above the divider should return to the character list. Keyboard activation on desktop and a tap in emulated Mobile Chrome passed on the 2014 sheet.
- Scroll to Quick notes and open **Rules**. **Open at publisher** should come first and stay visible when you collapse **(External) Document outline**. Close should return focus to Rules at the same scroll position.
- Open the Gear reference. Check that Gear is bold and the list reads Quick reference (2), Table of contents (6), Characters (11), Gear (32), Gameplay (39), Casting spells (52). Confirm the three owner-supplied pages (2, 6, 52) against your Quickstart copy.
- The smoke gate passed with 421 unit tests, 119 Chromium checks (five project-specific skips) and 118 Storybook checks. All nine focused emulated Mobile Chrome checks passed. Visually checked both D&D headings at 390px and Vale at 1280px.
- After sharing the outline, the smoke gate passed again with the same counts. Three focused emulated Mobile Chrome checks passed for the external outline, contextual D&D links and phone reader controls. Visually checked all six entries and the Gear highlight at 375px.

### Core-book alternate review · December 14, 2026

- On Vale, open **Gear references → Other sources → Shadowdark RPG Core Rulebook**. Expect the publisher link first, ownership guidance and Gear highlighted at **page 34 (PDF 38)**. The current entry has bold text, a soft theme tint and an accent edge. The book places Casting spells before Gameplay. Switch back and expect the highlight on Gear at page 32; Close should return to the same sheet control. Compare light and dark modes.
- Repeat at phone width. Collapse the document outline and check that the publisher link remains available. The six citations should remain readable offline; only the publisher action becomes unavailable.

The owner authorized the scoped metadata review after the remote-processing disclosure. The agent checked bookmarks and printed page numbers for the six topics in the local book. The reviewed copy is identified in [Third-Party Notices](../../../../THIRD_PARTY_NOTICES.md#shadowdark-rpg-core-rulebook); its filename does not establish the publisher’s current download version. BL-080 retains the future local connection workflow.

The smoke gate passed diagnostics, lint, 426 unit tests, 121 Chromium checks with five project-specific skips, and 118 Storybook checks. The source-switch journey also passed in Firefox, WebKit and emulated Mobile Chrome, including ownership guidance, source-specific page order, offline citations and focus return. The production build passed. No physical-device result was collected for this addition.

After the owner requested stronger emphasis, the shared outline adds a soft theme tint and an accent edge to the current entry without extra row height. Hosted outlines use the reader’s existing current page. Diagnostics, lint and six focused desktop/emulated mobile Chromium checks passed for contextual D&D navigation, external citations and source switching. Review the visual emphasis in light and dark modes; the wider smoke gate above preceded this styling pass.

### Source notices review · December 14, 2026

- Open Rules on Bryltin, Mira or Vale. **Source notices** stays at the bottom of the panel while its contents scroll. Click it or Tab to it and press Enter. Expect a new tab at the active source’s notice section, with the reader still open in the original tab.
- On Vale, switch to the core rulebook and check that the notice link selects that book’s section. In the D&D resource library, it should lead to the full notice document. Check phone readability and that the footer leaves enough document space.

The destination follows the app’s Git revision, matching About. Uncommitted or unpushed notice additions will not appear in the linked GitHub file yet. Browser automation intercepts the external page to verify opening and context preservation without depending on GitHub availability.

Diagnostics, lint, 432 unit tests and 124 Chromium checks passed, with five project-specific skips. The first Storybook check exposed a missing build revision in its independent test configuration. Sharing the app’s build definitions fixed all three affected Page imports; all 118 Storybook checks then passed. Fifteen focused Firefox, WebKit and emulated Mobile Chrome checks passed for notice activation, the three systems’ source sections, library fallback, source switching and phone target sizing. Production and static Storybook builds passed. No physical-device test was performed for this addition.

### Rollout evidence · December 13, 2026

- Header and grouping review — the owner flagged the name touching the screen edge. Checked the inset on Mira at 390px, Nell at 375px and Ira at 1280px in Chromium. Compare the ability panels, divider before Ancestry and coin row above Carried slots. XP sits beside Level on wide sheets. The full smoke gate and seven emulated Mobile Chrome journeys passed after this pass.

- The owner saw unsigned modifiers, detached colons, a wrapped coin row and excess space beside the dense Talents & spells panel. On Vale, check **Current HP → Max HP and AC → Capabilities**, Strength **+2** on the sheet and in Detail, and **GP / SP / CP** together above Carried slots. On Ira, compare side-by-side Talents and Spells on wide desktop with stacked lists on a phone. All 14 focused desktop and emulated mobile Chromium checks passed. Diagnostics, lint, 421 unit tests, 119 Chromium checks (five project-specific skips) and 118 Storybook checks passed. Browser gates ran separately after the sandbox blocked the local server.

- On the crawler sheet, clicking **Name** previously opened all nine Identity & progression fields. Reproduced in Chromium. After the fix, all nine labels opened individual dialogs and returned focus on close in desktop and emulated mobile Chromium. To review, open **Background** and check that only Background and its notes appear. Then open Strength’s **Score** and check that Score and Modifier appear together.

- Example reset: desktop and emulated mobile Chromium verified Cancel, confirm, reload and reopening the crawler from a previously saved list. Vitest checked replacement of edited examples, restoration of missing ones, preservation of personal characters, repeat use, failed writes and the recovery guard. The full smoke gate passed (421 unit tests, 117 Chromium checks with five project-specific skips, 118 Storybook checks).

- Final review follow-up: reproduced the missing crawler link in a disposable profile with an existing saved list. Importing the three-example backup with **Merge New** preserved the existing character and made all three direct links work. To obtain a fresh baseline backup later, use **Export Characters** in a new private profile (that export includes the other systems’ seed examples too). All ten focused desktop and emulated Mobile Chrome checks passed after aligning the Shadowdark outline and panel order.

- Diagnostics and lint passed on Node 22.23.4. All 420 unit tests, 118 Storybook checks and 20 light/dark catalog checks passed. The static production build includes the Shadowdark route. Its only PDF assets are the two approved D&D SRDs.
- The full Chromium app suite passed 115 checks with five project-specific skips using two workers. An earlier four-worker run recorded three failures in existing D&D spell-filter and source-action journeys. All three passed on the full rerun with their original assertions and timeouts. The cause of that difference is unconfirmed.
- All 12 focused production-preview journeys passed across Firefox, WebKit and emulated Mobile Chrome. They cover creating a character, routing and recovery, explicit zero versus blank HP after reload, a three-system backup restore, record-owned spell notes, keyboard focus return, and the three publisher citations including offline handling. Protected mixed-store rejection and duplicate import policies passed in Vitest.
- The existing Chromium D&D scroll benchmark measured 60.01 FPS with 0% dropped-frame intervals. Strict OpenSpec validation passed all 23 items. No physical-device or screen-reader result was reported for this rollout.
