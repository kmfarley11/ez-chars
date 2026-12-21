# BL-093 review record

**2026-12-21 — [Integrated review](#integrated-review) approved.** All six abilities support calculation and manual override on ordinary sheets and in Storybook. Reset example discards in-memory story edits.

**2026-12-20 — Isolated proof, approved at 2.1.** The initial Crawler and Hireling preview showed all six readings with reversible source switching on Strength alone. Ordinary sheets and Saturated retained their existing controls until rollout.

## Missing scores and overrides

Run `npm run storybook` or reuse the running server. Open **Systems / Shadowdark / Character Sheet** and navigate to **Abilities**. Reuse these two stories on desktop and at 375 × 600. Reset between checks.

| Story    | Starting point                          |
| -------- | --------------------------------------- |
| Crawler  | Vale Flint, Strength 14 and recorded +2 |
| Hireling | Nell Reed, all six abilities blank      |

### What to try

- **Crawler** — Hover the Strength +2 itself and then the nib. Compare the two hints. Select calculation and enter score 20. Look for the +4 limit in the editor and on the number. Reset and compare the two labels and values at desktop and phone widths.

- **Hireling** — Scan the six empty scores and six +0 readings on a phone. Find HP and the Signal whistle capability, then return to Strength. Does the warning density distract from the task? Keep warnings by default unless they interfere with use.
- **Crawler** — Choose **Use calculation** on Strength. The +2 stays and the nib disappears. Restore +2 and set the score to 16. The nib stays and the editor and tooltip explain that manual +2 ignores the score. Neither shows +3. Switch back to calculation and check that +3 appears immediately.
- **Hireling** — Enter score 10. Only the Strength warning disappears. Clear it, enter manual 0 and add a modifier note. Expect a warning and a nib beside separate values. Switch to calculation and restore manual +0. Clear the override and verify the note remains and restoration is gone.
- **Both** — Hover each cue separately, then inspect the same explanation by touch and keyboard. Check readable spacing, focus return, Escape with a dirty draft, cancellation and recovery from a rejected fractional edit. No hover or color should be necessary to identify the source.

Record the owner’s density decision, any revisions and explicit proof approval before rollout. If a later playtest exposes noise, capture the fixture or setup, task, device, browser, width and what was hard to find.

### Proof verification on 2026-12-20

- **Calculation and edits** — The focused tests cover signed zero, the lower and upper limits, equal overrides, retained values, stale source changes, failed saves and independent notes. Existing earlier documents and mixed collections still load. A record with an unknown source or a missing manual number fails validation.
- **Catalog** — Run `MODIFIER_SCREENSHOTS=1 npx playwright test --config playwright.catalog.config.ts tests/catalog/shadowdark-modifiers.spec.ts`. All four Chromium checks passed across light and dark browser preferences. Inspected both stories at 1280 × 720 and 375 × 600. At phone width about four ability cards fit at once. Phone input and layout used browser emulation.
- **Crawler** — Checked keyboard opening, switching at equal +2, restoring, keeping a dirty score draft of 16, saving it to update the comparison, switching to +3 and returning focus on Escape. The nib explained the override on hover.
- **Hireling** — Counted six warnings and six +0 values. Checked the warning hint, empty manual draft, retained fractional draft, manual 0, switching to provisional +0, saving a note while restoring +0 and clearing the override without losing the note.
- **Retest** — The first phone capture timed out after 60 seconds waiting for a heading named Abilities. The capture now positions the page at the visible Strength heading. Both browser preference runs passed. Sandbox isolation initially prevented access to running servers. Reusing the existing servers outside the sandbox passed all nine ordinary Shadowdark Chromium checks and the focused catalog tests.
- **Smoke** — `npm run verify:smoke` passed with clean Svelte diagnostics and lint, 482 unit tests, 129 Chromium app checks and 118 Storybook checks. The five phone-only skips passed separately with `npx playwright test --project="Mobile Chrome" tests/mobileAccessibility.smoke.spec.ts tests/denseCollections.smoke.spec.ts:545 tests/referenceViewer.smoke.spec.ts:379`. Standalone lint, the Svelte autofixer, Tailwind class review, strict BL-093 validation and whitespace checks passed.
- **Compatibility** — This intermediate build validates source choices, but the ordinary sheet still reads the authored modifier directly. Keep the proof in Storybook until the ordinary sheet can display the active source and the new mixed-backup scenarios pass.

### Owner review revision on 2026-12-20

- **Reported** — Modifier looked smaller and italicized compared with Score. The owner liked the wide spacing and found the gap grew on narrower screens. The original device, browser and widths were unspecified. The owner also asked about explaining the result source and +4 limit.
- **Reproduction** — Open the stories above on Abilities. Compare Vale’s 14 and +2 at 1280 × 720 and 375 × 600, then scan Nell’s six blank scores. The original preview used secondary modifier type and added 8 px between rows even when the controls grew to 44 px.
- **Retest** — Both labels and values now use matching type. The 375 × 600 browser check confirms adjacent controls with at least 44 × 44 CSS pixels each and no overlap. Desktop keeps its gap. Inspected the phone captures and the desktop limit tooltip. All four light and dark browser preference checks passed with manual, provisional and calculated hints. Setting Vale’s Strength to 20 explained the +4 ceiling in both places. The unit test also checks a manual +6 over that limit. Phone checks used emulation.
- **Revision checks** — `npm run verify:smoke` passed with 483 unit, 129 Chromium app and 118 Storybook checks. The five phone-only checks passed separately with the Mobile Chrome command above. All eight catalog cases passed using `npx playwright test --config playwright.catalog.config.ts tests/catalog/modifier-proof.spec.ts tests/catalog/shadowdark-modifiers.spec.ts`. Standalone lint and strict BL-093 validation passed. The Svelte autofixer suggested removing existing lint directives in the shared field group. Running ESLint without them reported seven unused callback parameters, so the directives remain.
- **Owner review** — Pending at 2.1. Keep the revised presentation in the isolated proof.

### Consistent row spacing and manual copy on 2026-12-20

- **Owner report** — Vertical spacing still changed below the widest viewport. The owner also saw score arithmetic or an assumed 10 beside active manual values. Original device, browser and widths were unspecified.
- **Reproduction** — In Crawler, compare 14 and +2 across the 768 px breakpoint. In Chromium the rows were 35 px apart at 768 px and 44 px apart at 767 px. With manual +2 active, change Strength to 16, then clear the score. The editor previously described +3 and then provisional +0 even though neither was used.
- **Retest** — Measured 35 px between the visible values at eleven widths from 320 to 1920 px. The 375 × 600 touch check still verifies separate targets at least 44 × 44 px. The six focused catalog checks passed in light and dark browser preferences, including the cross-width regression. Vale’s manual +2 and Nell’s manual +0 omit the inactive calculation. Selecting calculation restores the score, assumption or limit explanation. Inspected the revised phone cards and manual +0 dialog using emulation.
- **Checks** — `npm run verify:smoke` passed, including Svelte diagnostics, lint, unit tests, 129 Chromium checks and 118 Storybook checks. All five desktop skips passed separately under Mobile Chrome. Standalone lint, Tailwind class review, strict BL-093 validation and whitespace checks passed. The Svelte autofixer reported no issues. Existing lint directives in the shared controls remain necessary under project ESLint.
- **Owner review** — Pending at 2.1.

## D&D checks on a fresh character · 2026-12-20

**Owner report** — With proficiency bonus unset, D&D roll modifiers looked as though calculation had stopped. Specific character, other inputs, browser, device and OS were unspecified. The owner chose a provisional total on every row, including untouched skills and saves.

**Reproduction** — Run `npm run dev`. In a disposable browser profile, open `/ez-chars/`, select **Create Character** and create a 2014 character. Repeat with 2024. Before entering any scores or bonus, inspect Arcana and the Intelligence save. Before the correction, focused tests returned an absent total when no numeric contribution was recorded. With an active ability modifier or adjustment, a missing bonus already contributed zero.

**Retest**

- On each fresh sheet, look for _+0 mod_ on 18 skills and six saves. Warnings belong only at missing scores and proficiency bonus. Hover Arcana’s total and open its label to compare the provisional explanation and three terms.
- In **Systems / D&D 2024 / Character Sheet / Sparse**, select Proficient for Arcana. With no bonus the total remains provisional +0 and identifies the missing bonus. Set the bonus to 2 and expect provisional +2. Record INT 9 and expect calculated +1.
- On either sheet, override a total, change the inputs and switch back to calculation. Clearing inputs should restore the provisional explanation and keep the saved override available.

**Automated results · 2026-12-20** — Eight focused assertions failed against the previous behavior. After the fix, all 63 focused Vitest tests passed. `npm run verify:smoke` passed with 485 unit tests, 129 Chromium checks and 118 Storybook checks. The five phone-only skips passed separately on Mobile Chrome. After extending the creation assertions, reran the two creation and two modifier journeys in `tests/multi-system.smoke.spec.ts` on Chromium and Mobile Chrome. All eight passed, including the count of 24 totals and the desktop tooltip text in both editions. The four light/dark preference runs of `tests/catalog/modifier-proof.spec.ts` passed. Inspected 2024 Sparse and its Arcana editor at 375 × 600 in Chromium emulation. No physical device was used.

**2026-12-20 · Owner approval (2.1)** — The owner approved the revised proof and D&D correction and requested rollout to ordinary sheets. The integrated review remains separate.

## Integrated review

Run `npm run dev` and open an ordinary Shadowdark character from Home. Check all six abilities, then repeat the source changes above. In a disposable profile, export a mixed collection containing calculated Strength 16 with manual +2 retained, a separate standalone manual +0 and notes. Reload, restore the backup and verify the active numbers, retained override, absent score and notes. Check that both D&D characters remain unchanged.

### 2026-12-20 · Ordinary sheets and mixed restore

- All six abilities now use the same editor in the app and catalog. Run `npm run dev` and open `/ez-chars/charsheets/shadowdark?id=char-shadowdark-crawler` with example data. Change Strength from 14 to 16. Manual +2 stays active. Select **Use calculation**, close and reload. Expect +3 and **Restore manual +2**.
- In a disposable profile with example data, open Nell Reed, set Strength to 16 and its modifier to 2, select calculation and add “Rolled at creation” to Score and “Ring effect” to Modifier. Enter Dexterity modifier 0 with no score. Export all three systems, switch Strength back to manual, then import the backup using **Replace All**. Reopen Nell and wait for +3 before reloading. Expect five missing scores, manual Dexterity +0, calculated Strength +3, a restorable +2 and the two texts under their respective **1 note** controls.
- All eight focused browser journeys in `tests/shadowdark.smoke.spec.ts` passed on Chromium, Firefox, WebKit and emulated Mobile Chrome. The first run looked for note text before opening the collapsed notes. After correcting that step, immediate reload during navigation interrupted module loading in Firefox and WebKit. Waiting for the restored +3 before reload fixed the test sequence. Browser error guards remain enabled.
- The 35 storage, import and schema checks passed, including invalid collections, byte preservation and both D&D characters. The focused Shadowdark run passed 38 tests, and 210 focused D&D tests passed. The Svelte autofixer and Tailwind compiler found no issues in the changed components.

### 2026-12-21 · Final checks

- The December 20 rollout passed `npm run verify:smoke` with clean Svelte diagnostics, 491 unit tests, 129 Chromium checks and 118 Storybook checks. All five phone-only skips passed separately under Mobile Chrome. All 82 checks in `playwright.catalog.config.ts` passed in light and dark browser preferences, including compact spacing, touch targets, guarded drafts, the modifier limit and both D&D readings.
- Rebuilt the static app with `npm run build`. All 24 production-preview checks passed across Chromium, Firefox, WebKit and emulated Mobile Chrome. To repeat after building, run `PLAYWRIGHT_PREVIEW=1 node_modules/.bin/playwright test tests/shadowdark.smoke.spec.ts tests/multi-system.smoke.spec.ts --grep 'a hireling keeps|identity labels|modifier choices survive|character creation retains' --workers=2`. This covers both D&D editions and the Shadowdark edit and restore sequences above.
- Uncached `npm run lint`, strict BL-093 validation and `git diff HEAD --check` passed. No physical phone or assistive technology was used. The [playtest follow-up](../../../../docs/backlog.md#roughly-prioritized-and-vaguely-refined) covers whether six missing-score warnings distract from play. Older builds may reject new source choices. Keep a compatible backup before downgrading.

**Final owner review · 2026-12-21** — The owner approved the integrated Shadowdark rollout and D&D correction and requested archival.
