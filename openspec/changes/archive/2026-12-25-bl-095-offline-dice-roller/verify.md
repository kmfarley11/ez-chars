# BL-095 review guide

**Review scope.** Record each run with date, revision, viewport, browser or device, observed behavior and retest. Keep owner decisions separate from agent checks.

## Switching between changes

At proposal time `7b82ebd` contains the BL-072 F04 phone revision. Its owner review is still open. Before implementation, check the [current sequence](../../../../docs/backlog.md#next-recommended-sequence) and [BL-072 round log](../../bl-072-harden-playtest-readiness/verify.md#round-log). Record the actual paused task, build and next prompt when switching. Do not infer approval from a switch. The compact sheet comparison takes priority over dice.

**2026-12-25 · Proof started from `fb68199` at the owner's request.** BL-099 is complete. Resume BL-072 at 1.4 with Tamsin's F04 comparison. The proof does not approve F04 or displace the compact comparison in the rollout sequence.

### Reading checks before the proof

On December 25 a temporary Playwright check against the unmodified app passed in touch Chromium at 360 × 800. Use a fresh example profile at `/ez-chars/` with `npm run dev`. Read Runtime Actions or Capabilities before opening another view.

- Tamsin's Fire Bolt fit inline (184 × 60 CSS px). Shatter was outside the five visible actions. Browse exposed the DC 13 and 3d8 thunder.
- Mira's Fire Bolt detail occupied 31 px of a 743 px line. Her preview also omitted Scorching Ray. Browse exposed its +5 attack and 2d6 per hit.
- Vale's Capabilities showed names only. Opening Longsword strike exposed +4 to hit and 1d8+2. The proof needs a read-only dialog example. Recheck all three against the current app before choosing production hosts.

## Story sandbox

- **Application / Dice Tray / Playground** — Run `npm run storybook` and open `/?path=/story/application-dice-tray--playground`. Use this one story at 360 × 800, 740 × 360 and desktop widths. It hosts Tamsin's editable example in memory. **Read moves** opens a separate, representative reading dialog. The app's own Browse and Detail views remain unchanged.

## Basic review

- Choose **Actions / Runtime Summary** in the outline. Scroll Tamsin's Fire Bolt into the middle of the screen. Open **Dice** and tap **d20**. Can you see the +5 attack and read the result? Tap **d10** for the 1d10 damage. Apply the modifier yourself.
- Leave the tray open. Scroll to another move and bring the last row above the tray. Check the outline, Rules and the bottom edge. Try a short screen and check for missed taps.
- Enable **repeatResults** in Storybook Controls. Tap **d20** twice. Both results should be 11. Check that the small die beside the result changes shading and a screen reader announces each roll with a distinct number. Disable the control, try each die and rapidly switch from d20 to d6.
- Tab to Dice, open and roll by keyboard. Escape should return focus to Dice without a page jump. Reopen and tap outside. Distinguish a scroll gesture from dismissal.
- Return to the top and open **Read moves**. Roll **d20** and **d8** while reading Vale's +4 and 1d8+2. Scroll to Mira's Fire Bolt and Tamsin's Shatter. Check that Close remains reachable. Press Escape once to return to Dice inside the dialog and again to leave the dialog.
- In **Live state**, start adding a Condition named Prone. Roll, press Escape and save the draft. Remove it, roll again and Undo. Check that Prone returns. Open Wizard under Classes, then press Escape and check that focus returns to Wizard.

### Proof evidence · 2026-12-25

Working tree on `fb68199`. The lower-left trigger opens a nonmodal tray with a wider d20 target. Short landscape uses one row of dice. The previous result persists when reopening the same tray. Entering or leaving Read moves creates a fresh tray inside the active context. This demonstrates one reachable trigger using the existing dialog actions slot. Recheck inline access first during integration, especially for Vale.

- **Phone obstruction and retest.** In Chromium at 360 × 800, open Read moves, tap Dice and roll d20. The first layout covered Close. The narrow dialog now places the tray above the footer. Retesting confirmed that Close accepts a tap with the tray open at 360 × 800 and after rotating to 740 × 360.
- **Reading and reach.** After the Actions jump at 360 × 800, the tray can overlap the bottom of Fire Bolt. Scrolling a little farther with the tray open exposed the full +5 and 1d10 line. All seven targets measured at least 44 × 44 CSS px. The last outline button and Rules remained reachable on the scrolled landscape sheet.
- **Repeatable browser checks.** `node_modules/.bin/playwright test --config playwright.catalog.config.ts tests/catalog/dice-tray.spec.ts` passed 10/10 in Chromium across light and dark settings. Checks covered keyboard and touch activation, repeated status text, switching, scroll position, dismissal, dialog focus, clearance, Condition drafts, Undo and class focus return. Touch was emulated and scrolling used a wheel. Physical swipes and spoken announcements need human review.

**Owner decision · 2026-12-25.** Approved the basic interaction for section 2 with three refinements in the comparison. Use a die icon, simplify the visible label to “Rolled d20” beside the result and show an X both on the open trigger and in the tray. Keep the shared reading example for dialog-only information. Production selection remains open.

## Optional design review

Reuse **Application / Dice Tray / Playground**. Reset Storybook Controls if the previous review's overrides are still active. The revised comparison starts with illustrated dice, a matching tumble, a quantity picker and a reminder. The result expands on wide screens.

- Tap the die icon, then d20. Check “Rolled d20” beside the number. Try the lower-left X and the upper-right X separately. Repeat in Read moves and check that either X leaves the reading dialog open.
- Switch **feedback** between **instant**, **reveal** and **tumble**. The 210 ms reveal emphasizes the number. The 380 ms tumble moves the small die and leaves the number still. Rapidly switch dice, then try reduced motion. Check that the latest number is readable immediately in every case.
- Try **d8**, **d10** and **d100** in succession. Compare the diamond, kite faces and pair of percentile dice. Turn **matchDie** off to compare with a fixed d20 tumble. Toggle **illustrated** for text-only buttons. The result icon is independent of the labels.
- Compare **expanded** at **never**, **wide** and **always**. Wide uses the larger number and wider tray only when the story viewport is at least 1280 × 640 CSS px. Try fullscreen if Storybook's sidebar leaves too little width.
- Open **1×**, select **3×** and tap d6. Check the three faces and sum. The count applies until changed or dismissed. Close, check the **reminder** badge shows the total, then reopen and tap d20 for a single roll. Disable **quantityControl** to compare with the double-width d20.
- Roll once, switch to **3×**, roll again and tap **Clear** below the roll label. Confirm the result, highlighted die and reminder disappear. The tray should stay open with **3×** selected and focus on the last die. Check the spacing above and below each die and watch the top edge of the tray when returning to **1×**.
- Roll, then tap the number or the small pin on its upper-right corner. The pin should tilt and lose its dark background. Close Dice and check the launcher has no number. Roll again and check the badge stays hidden. Open **Read moves**, roll and tap the pin to restore the upright, filled state. Closing Dice should now show the latest total. The story's **reminder** control sets the starting choice. Reloading resets the in-tray choice.

### Comparison evidence · 2026-12-25

Working tree on `fb68199`. Reviewed the compact, closed and expanded 3d6 layouts in touch Chromium at 360 × 800. With Fire Bolt centered, its attack and damage remained readable above the compact tray. The expanded result and quantity row together used roughly 67 more vertical pixels. The compact illustrated tray with tumble keeps the total still and visible. Start there for review and decide whether the extra row is worth the space for damage rolls.

- Ran `node_modules/.bin/playwright test --config playwright.catalog.config.ts tests/catalog/dice-tray.spec.ts --output=test-results/bl095-catalog`. All 18 light and dark checks passed, including both X controls in Read moves, quantity reset, a repeated sample yielding 4 + 4 + 4 = 12, the collapsed reminder, interrupted animations and reduced motion. The motion tests paused feedback on d20, rolled d6 and finished the active effect before checking the result.
- Run the catalog and smoke suites sequentially. The smoke suite clears `test-results/` at startup, including any nested catalog output. Overlapping runs produced missing trace files during browser teardown.
- The standalone `npm run verify:smoke` retest passed with zero Svelte diagnostics, 580 unit tests, 141 Chromium tests (five skipped) and 122 Storybook checks. Uncached `npm run lint` passed. The Svelte autofixer reported no issues and the Tailwind compiler suggested no replacements.

### Revised comparison · 2026-12-25

The owner preferred tumble and the reminder. They requested a quieter quantity control and clearer d8, d10 and d100 shapes. They were interested in trying a matching tumble and a wider result only on the largest screens. These are review preferences. Integration is pending selection.

- **Reproduction and retest.** In the same story on `fb68199` with the revisions, use touch Chromium at 320 × 640. Enable **repeatResults**, open Dice, select **10×**, roll d100 and rotate to 576 × 320. The initial native select clipped the count and fell partially outside the visible tray in landscape. The playground header also pushed the lower outline behind the launcher. Retested with the arrow below the count and space reserved for the header. The 10× value and 510 total were readable at both sizes, the picker retained a 44 px minimum target and the outline cleared the launcher.
- **Trade-off.** The picker uses the eighth grid cell so every die stays available and the extra row is gone. The d20 now has the same target width as its neighbors. Smaller artwork above the labels keeps the facet lines clear of the text. The d100 picture depicts two dice but still draws one number from 1 through 100.

- **Revised verification.** The standalone catalog command above passed 22/22 light and dark Chromium checks, including 1024 × 800, 1280 × 800 and 1280 × 580 for responsive sizing. The smoke suite passed with 580 unit tests, 141 Chromium checks (five skipped), 122 Storybook checks and zero Svelte diagnostics. Uncached lint passed. The Svelte autofixer reported no issues and Tailwind suggested no replacements. Physical picker use and screen reader output still need human review.

### Clear and stable height · 2026-12-25

The owner reported a height jump when switching between single and multiple dice in the previous playground. Device and browser were unspecified. On the proof based on `fb68199`, open the story, roll d20, select **3×**, roll d6, switch back to **1×** and roll again. The previous result area grew to fit individual faces. The revised layout reserves a second line for Clear and the faces, adding 40 CSS px to the compact single-roll result area. Clear preserves quantity so the player can repeat the roll. Dismissal still resets quantity.

The catalog command above passed 24/24 in light and dark Chromium. At 360 × 800 the tray bounds stayed fixed through a single roll, 3d6 and Clear. The pill met the 44 px touch target, cleared the reminder and returned focus to d6. At 320 × 640 and 576 × 320 the bounds also stayed fixed through 10d100 and back to 1d4. Reviewed the padding in the emulated phone layouts.

After this revision, `npm run verify:smoke`, uncached lint and strict BL-095 validation passed. Chromium ran 141 checks with five skipped and Storybook passed all 122 checks. The Svelte autofixer and Tailwind compiler found no required corrections.

### Slimmer Clear and optional reminder · 2026-12-25

The owner found Clear too tall and suggested an optional reminder. The revised proof uses the shared BaseButton and pin artwork. The visible pill is about 26 px tall inside the 44 px button. This keeps the touch area while letting the compact result area shrink by 16 px. The shared ChipButton draws its border around the full touch target. The playground owns the pin state across tray and reading dialog mounts, initially on. Clearing a result does not change the pin preference. No preference or result is saved to storage.

- **Phone retest.** In the first slim layout on `fb68199` with these revisions, select **10×** at 320 × 640 with **repeatResults** enabled and roll d100. The X overlapped the first line of faces. The smaller X now sits higher. Rolls with seven to ten dice show faces in two rows with the full addition expression available to screen readers. Retested at 320 × 640 and 576 × 320 in touch Chromium. The close target clears all ten faces and the tray stays the same height when switching to one die.
- **Checks.** The catalog command above passed 26/26 in light and dark Chromium, including pinning across roll and dialog changes and separate 44 px minimum touch targets for Clear and Pin. Svelte diagnostics and uncached lint passed. The Svelte autofixer reported no issues and the Tailwind compiler suggested no replacements.

### Pin placement revision · 2026-12-25

The owner found the pin beside Clear ambiguous. The revised proof puts the badge at the upper right of the total, mirroring the closed launcher. The number and pin share one toggle with an accessible name that includes “Pin result” and the rolled value. Try both states before deciding whether the relationship is clear enough or an explicit text label would help.

The smoke suite passed before this placement adjustment (580 unit tests, 141 Chromium checks with five skipped and 122 Storybook checks). After moving the pin, all 26 dedicated catalog checks passed in light and dark Chromium. Tapping the number unpinned the reminder and tapping its upper-right badge pinned it again in Read moves. At 320 × 640 and 576 × 320, the 510 result button stayed clear of the close button. Inspected pinned and unpinned states at 360 × 800. Uncached lint passed.

The final placement also passed Svelte diagnostics and all 122 Storybook checks. The Svelte autofixer and Tailwind compiler found no required corrections.

**Owner approval · 2026-12-25.** Approved integration with matching illustrated dice, tumble feedback, wide expansion, quantity control and the reminder initially enabled. Use fresh random samples. The repeat-results control is for Storybook only.

## Integrated and offline checks

Use `npm run dev` with a disposable profile at `/ez-chars/`. Start with the included examples. The Storybook sandbox above remains available for comparing variants. Use the app for the following checks.

- Try Tamsin's Fire Bolt inline. In Runtime Actions → Browse all, find Tamsin's Shatter and Mira's Scorching Ray. In Vale's Capabilities, open Longsword strike. Roll d20 and then damage with the numbers visible. Rotate the phone. Escape should close Dice first, then the reading view. The page and the reading view have separate results and share the pin preference until navigation.
- With fresh examples, use Home search and two system filters. Roll, dismiss and confirm the results list and search stay intact. Switch characters within one system and across systems. No old result should follow.
- Repeat the reading checks on D&D 2014, D&D 2024 and Shadowdark. Try the last landmark and Rules, outside taps, Escape and keyboard focus. Check the tray cannot cover a required operation. Check notes and edits survive. Compare character data before and after rolling.
- On the 2014 sheet, leave a Condition name unsaved, roll and press Escape. The draft should remain. Save, remove, roll and Undo. Confirm the name returns in place. Open a grouped class by its metadata and dismiss it. Check focus returns and Dice leaves both controls reachable on a short phone.
- Follow [offline cold launch](../../../../docs/verification.md#offline-cold-launch). In a fresh profile, visit only Home online. Wait for **App ready offline**, never open Dice, disconnect, close and reopen in the same installation. Roll on Home and each sheet without relying on either book. Check the selected artwork too. Record physical phone observations separately from emulation.
- On returning to BL-072, record the combined revision, any overlapping changes and affected retests in its round log. Repeat inline readability, short-screen clearance, focus, scrolling and offline first use on the handoff candidate.

### Integration results · 2026-12-25

Local working tree on `fb68199`, including the BL-072 F04 description proof. No deployment.

- **Obstruction and retest.** In touch Chromium at 360 × 800, open Vale → Longsword strike → Dice → d8 and rotate to 740 × 360. Originally the tray obscured Close and the attack text. The short landscape view now places the dialog to the right. In portrait the tray clears the footer, and the final row can scroll above the tray. Checked Vale's +4 and 1d8+2, Tamsin's Shatter and Mira's Scorching Ray. The [app checks](../../../../tests/dice.smoke.spec.ts) verify hit targets without sending an outside tap that could dismiss the tray.
- **App checks.** `npm run verify:smoke` passed with clean diagnostics and lint, 580 unit tests, 147 Chromium checks (five skipped) and 122 Storybook checks. After limiting extra scrolling room to open, overlapping trays in reading dialogs, `node_modules/.bin/playwright test tests/dice.smoke.spec.ts --workers=3` passed all 24 across Chromium, Firefox, WebKit and Mobile Chrome. The Svelte autofixer reported no issues and the Tailwind compiler suggested no replacements.
- **Offline.** The [static build, worker type check and disconnected Chromium suite](../../../../docs/verification.md#offline-cold-launch) passed all 25 checks. The [first-use test](../../../../tests/offline/launch.spec.ts) prepared only Home and blocked the reader dependency. No PDF was fetched. After disconnecting the browser and server and reopening a tab in the same profile, d20 and 3d6 worked on Home, Tamsin, Mira and Vale.
- **Physical review pending.** Verify real phone thumb reach, swipe scrolling, screen-reader announcements, installed offline restart and illustrated dice on the release candidate. Browser emulation does not establish these results.

### Full verification · 2026-12-25

`npm run verify:all` stopped at `npm audit` on one moderate finding in the existing `postcss-selector-parser` development override. Production-only audit reported zero. No dependency changes or exceptions. The [BL-072 backlog](../../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix) tracks the override and the recurring reset issue below.

Ran the remaining commands separately. Diagnostics, uncached lint, coverage (580 tests, 96.36% statements), production and Storybook builds, 122 Storybook checks, 26 light and dark dice catalog checks and `npm run test:perf` passed. The serial browser matrix had 574 passes including all 24 dice checks, 30 skips, three failures and one unrun follow-on. The following reruns preserve the original timeouts.

**Home reset recurrence · 2026-12-25.** On the combined working tree in desktop Chromium, run `npm run test:e2e:all` against the development server with the [seeded Home test](../../../../tests/characterSheet.smoke.spec.ts). Click Reset example characters, click Cancel, verify trigger focus and immediately press Enter. The dialog should reopen. It was absent after 5,000 ms, matching the [December 21 report](../2026-12-21-bl-094-offline-pwa-support/verify.md#chromium-reset-retest). The trace was preserved locally before reruns. Cancel completed at 6368.4 ms, focus passed at 6372.9 ms and Enter began at 6374.2 ms on the trace clock. The trace does not timestamp the native close handler. One possibility is that focus returns before that handler clears the bound open flag. Dice was never opened. Mobile Chrome reproduced the same sequence with Enter starting 6 ms after Cancel. Neither browser failed in three isolated repetitions each (`node_modules/.bin/playwright test tests/characterSheet.smoke.spec.ts:35 --project=chromium --project='Mobile Chrome' --workers=1 --repeat-each=3 --trace on`). No reset code changed.

**Firefox reader interruption · 2026-12-25.** Use the [reader fixture](../../../../tests/referenceReaderProof.smoke.spec.ts) on the development server at 390 × 844. Open Add notes for Current HP → Add note, enter “Unsaved phone-reader proof”, choose SRD 5.1 page 8, view in app and tap Find. Expect the focused search field to fit and Back to retain the draft. Focus passed. The trace shows a live update to the shared layout and app styles between the focus check and completion of the geometry lookup. The dialog disappeared and reading `y` on a null box failed. Retained the concurrent Firefox banner wording change. The original check and its unrun responsive reader successor passed three times each after the update (`node_modules/.bin/playwright test tests/referenceReaderProof.smoke.spec.ts:422 tests/referenceReaderProof.smoke.spec.ts:444 --workers=1 --project=firefox --repeat-each=3`).

**Dice focus references.** The development trace also showed a Svelte warning for each button binding. The tray now keeps the Clear focus targets in reactive state. The warning was absent from all six new reset traces. On the final local tree with the concurrent banner change, diagnostics and cached lint passed, followed by 24 app dice checks, 26 catalog checks, a fresh static build, the worker type check and all 25 offline checks.

### Outline overlay revision · 2026-12-25

The owner reported that opening Dice resized the side navigation even when the tray sat clear of the icon rail. Original browser and dimensions unknown. Reproduced in Chromium with `npm run dev` on the working tree based on `fb68199`. At 1366 × 768, open `/ez-chars/charsheets/5e?id=char-5e-2014-wizard`, open Dice and roll d20. The expanded outline shrank from 520 to 352 CSS px.

The app and Playground now leave the outline in place. Repeat with the labeled outline and the minimized rail. The tray should overlap the labeled list, clear the rail and leave both sizes unchanged on open and close. Scroll the labeled list to bring the final button above the tray.

`node_modules/.bin/playwright test tests/dice.smoke.spec.ts --workers=3 --grep 'wide outline'` passed all four browser projects. The updated `npm run verify:smoke` passed with 580 unit tests, 148 Chromium passes (five skipped) and 122 Storybook checks.

## Evidence and handoff

**Final owner approval · 2026-12-25.** The owner approved the integrated roller after the outline overlay revision and requested closure. BL-072 retains the physical phone and assistive technology rehearsal, Reset timing follow-up and dependency review. This approval leaves the playtest and release decisions open.

On 2026-12-25 the isolated proof on `fb68199` passed `npm run verify:smoke` with zero Svelte diagnostics, cached lint, 579 unit tests (including nine dice tests), 141 Chromium tests (five skipped) and 122 Storybook checks. Uncached `npm run lint` also passed. The Svelte autofixer reported no issues. The tray retains a direct element reference to close the native popover on Escape. The Tailwind compiler suggested no replacements. Both BL-095 and BL-072 passed strict OpenSpec validation.

| Evidence                                 | Status                                                            |
| ---------------------------------------- | ----------------------------------------------------------------- |
| Basic proof                              | [Approved for design comparison](#basic-review)                   |
| Design comparison                        | [Approved for integration](#optional-design-review)               |
| App browsers and offline                 | [Dice checks passed](#integrated-and-offline-checks)              |
| Full verification                        | [Audit finding and matrix reruns](#full-verification--2026-12-25) |
| Physical phones and assistive technology | Pending BL-072 rehearsal                                          |
| Final owner review                       | Approved 2026-12-25                                               |

For a failure, preserve the original build, setup, fixture, steps, expected and observed result, then append the fix and dated retest. Carry deferred work into the [backlog](../../../../docs/backlog.md).
