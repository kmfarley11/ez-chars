# BL-099 review

## Original proof sandbox

Run `npm run storybook` and open **Systems / D&D 2014 / Quick Reference / Saturated Character**. Changes live only in this story. Reload to reset.

For the isolated review server run `npm run storybook -- --ci --host 127.0.0.1 --port 6007` and open `/?path=/story/systems-d-d-2014-quick-reference--saturated-character` on that port.

## Review interactions

- At phone and desktop widths check the empty Conditions row below Inspiration. Add Prone, Poisoned and another Prone. Check that HP and Inspiration remain easy to reach.
- Remove the second Prone. Undo should return it after Poisoned. Remove all names and undo the last removal.
- Activate a name, change it and press Escape. Reopen and save a long name with commas using Enter. Check wrapping, keyboard focus and separate touch targets.
- Try a blank name. Then use the rejectMutations control to reject a save. The draft should remain available for correction or cancellation.

## Evidence

- 2026-12-24 — After formatting fixes, `npm run verify:smoke` passed with clean diagnostics and lint, 567 unit tests, 141 Chromium passes with 5 skips and 119 Storybook checks. The Tailwind compiler suggested no canonical class changes.
- 2026-12-25 — The existing port 6006 server failed to load the unrelated read-first detail module. Stopped the run after the first timeout. On a fresh server at port 6007 all 86 catalog checks passed with the same Playwright settings and a temporary local server override. This includes both light and dark runs of [the Conditions checks](../../../../tests/catalog/live-conditions.spec.ts) at 360 × 780 with touch enabled. They cover duplicate removal and Undo, separate 44 px targets, Enter and Escape, focus, long names, blank input and rejected drafts.

On 2026-12-25 the owner approved the proof's appearance and feel and explicitly authorized the 2014-only rollout after extraction as a shared Gridded Collection.

## Integrated review

Use the same Storybook server with these examples.

- **Design System / Molecules / Gridded Collection / Independent Lists** at `/?path=/story/design-system-molecules-gridded-collection--independent-lists`
- **Systems / D&D 2014 / Character Sheet / Bryltin** at `/?path=/story/systems-d-d-2014-character-sheet--bryltin`
- **Systems / D&D 2014 / Character Sheet / Theren** at `/?path=/story/systems-d-d-2014-character-sheet--theren`

### Interactions

- In Independent Lists, remove the second Travel tag, add a place, then undo the tag removal. Check the place survives, focus returns to the restored tag and the unnamed tag can be renamed.
- In Bryltin, find Conditions below Inspiration at phone and desktop widths. Add Prone and Poisoned. Cancel an edit, remove only Prone, then undo. Check the surrounding HP and Inspiration controls remain usable. Reset the example and confirm the changes disappear.
- In Theren, compare Fighter and Wizard under Overview at 360 and 1280 pixels wide. Tap Evocation, add a note to Class 2 Level and close Detail. The count should appear inside Wizard. Try the count, level, name and padding. Each should open the same class. Compare that with editing Prone inline in Live state.
- In Theren, Tab from Fighter to Wizard, open it with Enter or Space and dismiss with Escape. Check that focus returns to Wizard. Use the separate Add button to create a temporary class with a long name. Check wrapping and confirm that removal requires confirmation in Detail.

### Automated results on 2026-12-25

- `npm run verify:smoke` passed with clean diagnostics and cached lint, 570 unit tests, 141 Chromium passes with five skips and 120 Storybook checks. The affected BL-072 paths include the phone action preview and switching among sparse NPCs. The Svelte autofixer and Tailwind compiler found no issues in the rollout components.
- The full catalog suite passed 88 checks on port 6007 with the temporary server override removed afterward. The shared molecule and the 2014 host both passed the light and dark runs.
- `npm run build` and `node_modules/.bin/tsc --noEmit -p src/service-worker` passed. Run `node_modules/.bin/playwright test --config playwright.offline.config.ts --project=chromium --grep '2014 conditions|offline creation|offline links retain'` against that build. All three passed. On Bram, Poisoned and Inspiration survived offline reload after removing Prone. Clearing the remaining condition persisted across reload. Restoring the downloaded JSON brought Poisoned back.

- Full `npm run lint`, `git diff --check HEAD` and strict BL-099 OpenSpec validation passed.

### Class grouping review on 2026-12-25

In the original BL-102 comparison, Theren's two classes occupied two rows at both widths. Evocation stayed beside Wizard and grouping moved Runtime about 14 pixels lower. The owner chose the grouped layout and asked to include the entire button in BL-099. The production example replaces the temporary comparison toggle.

- At 360 and 1280 pixels, the final example still fits each class and its initial badges on one line. The 360 × 780 touch check covers the subclass, saved note count, padding, focus return, Tab, Space and a minimum height of 44 CSS pixels.
- The first Storybook accessibility run flagged four 2014 examples because the button's explicit name omitted the visible badges. The button now takes its name from the class and badges together. The catalog test checks this name before and after adding a note.
- All 121 Storybook checks passed after the fix. All 90 catalog checks passed in light and dark on the isolated server with a separate Playwright output directory. The temporary port override was removed after completion. Earlier overlapping runs encountered missing trace files, an unavailable temporary configuration and application timeouts.
- The sequential rerun of `npm run verify:smoke` and `npm run lint` passed with clean diagnostics, 570 unit tests, 141 Chromium passes with five skips and 121 Storybook passes. [Application coverage](../../../../tests/smallEdits.smoke.spec.ts) includes Add, opening from Level, Escape, focus return, Enter, editing and confirmed removal. Strict BL-099 validation and the Tailwind canonical class check passed.

On 2026-12-25 the owner gave final approval after reviewing the integrated 2014 Conditions and grouped class buttons. Chromium emulation covers the automated phone checks. BL-072 retains the physical device rehearsal.
