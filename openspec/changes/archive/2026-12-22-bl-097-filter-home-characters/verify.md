# BL-097 review guide

## Starting point

On 2026-12-22 the owner anticipated confusion when every participant sees the same mixed examples. No participant failure, timing, device or browser was reported. The current Home list shows 11 examples without search or system choices. Use a disposable profile with the current examples for the checks below. Keep personal backups out of the test.

## Story sandbox

Run `npm run storybook` and open **Application / CharacterList / Responsive**. This single story uses the maintained examples. Its callbacks do not navigate or persist changes.

### Interactions

- Select D&D 2014 and Shadowdark. Type `WiZ` with a space on each side. Look for Theren Vael and Ira Cairn. Mira should appear only after resetting systems while keeping the query.
- With Shadowdark selected, search for `NELL`. Nell Reed should appear despite having no class. Replace the query with `zz-no-match`. Check that the message explains the filter result. Clear search and confirm Shadowdark stays selected.
- Switch between desktop and 360 × 800 with a filter active. Check the same names and order, readable wrapped labels, visible keyboard focus and no horizontal page scroll.

## Running app

Run `npm run dev` and open `/ez-chars/` on the printed origin for connected checks. Use a separate prepared build for offline checks.

- **Desktop** — Use the keyboard to choose D&D 2014 and search for `bryl`. Open Bryltin Brewhammer, return using Home and check that all systems are visible, all choices are clear and the search is blank. Find Zindra Winterbow with `winter` and repeat with browser Back. Note any repeated work that slows switching.
- **Backup** — Filter down to Nell Reed. Confirm Export Characters counts the full roster. Compare the downloaded character identities with an unfiltered export. Repeat with zero matches.
- **Phone** — Follow [Offline cold launch](../../../../docs/verification.md#offline-cold-launch) for the static build. For interactive review, run the new Home case with Playwright’s `--debug` option and step through the offline transition. In a disposable browser session at 360 × 800 with touch, wait for **App ready offline** in **Offline & Install**, disconnect and reopen Home. Select Shadowdark, search for `fight`, open Vale Flint and return to the full list. Check the controls are easy to tap individually. Record emulation and physical device evidence separately.

## Evidence

- **2026-12-22 planning** — Reviewed the existing Home list, summaries, control, story and test coverage. No new behavior has been exercised.
- **2026-12-22 automated verification (agent)** — All checks ran after formatting and building the BL-097 implementation; no physical-device checks were performed:
  - `npm run verify:smoke` — Passed: `svelte-check` (0 errors, 0 warnings), `lint:cached` (Prettier + Tailwind + ESLint clean), Vitest unit suite (65 files, 538 passed, including 21 tests in `characterSummary.test.ts` and 2 in `CharacterList.test.ts`), Playwright Chromium smoke (134 passed, 5 existing project-specific skips, covering `tests/homeFilters.smoke.spec.ts` and filtered full-collection export in `tests/characterSheet.smoke.spec.ts`), and Storybook Vitest/a11y checks (46 files, 119 passed, including `Application / CharacterList / Responsive`).
  - `npx playwright test tests/mobileAccessibility.smoke.spec.ts --project="Mobile Chrome"` — 3 passed (emulated Pixel 5 coarse pointer), verifying non-overlapping `>= 44 × 44` CSS pixel targets across the Home search box, Clear search, all three system chips, and Reset systems alongside existing controls.
  - Static offline cold-launch checks (`npm run build`, `node_modules/.bin/tsc --noEmit -p src/service-worker`, `node_modules/.bin/playwright test --config playwright.offline.config.ts --project=chromium`) — Passed: static build emitted `build/` cleanly, service-worker TypeScript check exited 0, and 19/19 offline Chromium tests passed, including `prepared Home filters by touch offline and clears filters on return` (360 × 800 touch emulation, Shadowdark + `fight` -> Vale Flint -> both explicit Home and browser Back while disconnected).
  - `node_modules/.bin/openspec validate bl-097-filter-home-characters --strict` — Valid.
  - Automated checks exercise the listed interactions (multi-system + trimmed case-insensitive `WiZ`, sparse `NELL`, `zz-no-match`, independent resets, 1024 × 768 ↔ 360 × 800 layout switch with zero horizontal overflow, Home/Back/bfcache reset, filtered delete cancel/confirm/recovery, partial and zero-match full export, and disconnected 360 × 800 touch flow) under Playwright/Storybook Chromium emulation; human visual, keyboard-focus ergonomics, physical-phone tap comfort, and NPC-switching friction checks remain for owner review.
- **2026-12-22 review revisions & retest (agent)** — Addressed all four Codex review recommendations: restored keyboard focus to the search input after confirming filtered deletion (via an optional `$bindable` `searchInputEl` prop on `CollectionQuickfilters`), simplified Home history reset (removed `querySelector`, `syncSearchInputValue`, and `flushSync`, keeping `resetFilters()` on Open plus `onpageshow` for `event.persisted`), consolidated Home filter locators and touch-target/overlap checks into `tests/fixtures/homeFilters.ts`, and removed the unused `matchesCharacterSummary` export.
  - `npx playwright test tests/homeFilters.smoke.spec.ts --project=chromium --project=firefox --project=webkit` — 11 passed, 1 expected Firefox desktop `isMobile` skip (confirms keyboard-confirmed filtered delete restores focus to `Search Characters` and real browser Back clears filters across all three engines).
  - `npx playwright test tests/mobileAccessibility.smoke.spec.ts --project="Mobile Chrome"` — 3 passed.
  - Static offline checks (`npm run build`, `node_modules/.bin/tsc --noEmit -p src/service-worker`, `node_modules/.bin/playwright test --config playwright.offline.config.ts --project=chromium`) — 19/19 passed.
  - `npm run verify:smoke` — Passed (`svelte-check` 0 errors/0 warnings, `lint:cached` clean, Vitest 65 files / 538 passed, Playwright Chromium smoke 134 passed / 5 existing skips, Storybook 46 files / 119 passed).
- **2026-12-22 owner review & approval** — Owner vetted and approved user-verifications, requested the four Codex review adjustments above, and explicitly approved all updates for archive (`2026-12-22 20:44 EST`). Carry any repeated GM NPC-switching friction into BL-072 rehearsal.
