# BL-090 review record

**2026-12-20 — Owner approved both editions for archive (5.2).** After approving the proof at checkpoint 2.1, the owner reviewed the integrated sheets and final presentation changes, accepted the result and requested a separate Shadowdark follow-up. See the [integrated results](#integrated-rollout) for rollout evidence. The earlier entries describe the preview at each review date.

## Modifier breakdown and overrides

Run `npm run storybook`. Open **Systems / D&D 2024 / Character Sheet** and navigate to **Abilities & Proficiencies**. Reset each story before starting. Use the same two stories on desktop and at a narrow phone width such as 375 × 600. Edits stay in the sandbox.

| Story          | Starting point                                                                                        |
| -------------- | ----------------------------------------------------------------------------------------------------- |
| Representative | Mira, Intelligence 18, recorded modifier +4, proficiency bonus +2, Arcana +6 and Intelligence save +6 |
| Sparse         | Pip, no recorded scores, ability modifiers, proficiency bonus or checks                               |

The [presentation table](design.md#3-use-existing-focused-edits) records the current choices. Earlier retest entries below describe the iterations.

### Try these first

- **Representative** — Open **Legend** at the right edge of the Prof. Bonus card by keyboard or touch. Check the centered content, then collapse it. Hover Arcana’s boxed P before the label and the pen nib immediately before +6. Check that each explains its own meaning. Hover _+6 mod_ to compare Manual +6 with Calculated +6. Open Arcana and check that Additional modifier precedes Roll modifier. Choose **Use calculation**. The nib disappears while P and _+6 mod_ remain. Restore manual +6 to bring the nib back.
- **Representative** — Open INT and save an ability modifier of 3. Change the score from 18 to 20. The active value stays **Manual +3** and the comparison changes to **Calculated +5**. In Arcana, choose **Use calculation** to see +5 with the manual ability. Switch INT to calculation and Arcana becomes +7. Check that restoring either override is easy to find.
- **Sparse** — At phone width, look for **!** immediately before the blank score and bonus placeholders. Check the spacing between the score and its label. INT shows **+0**. Open Detail to see the assumed 10. Enter 10, then clear it. Check that only the warning and provisional explanation return while the modifier stays +0. Open Arcana. Check the INT, Proficiency and Other mod rows. Each should show +0 with its own explanation. Choose Proficient and enter a bonus of 2. Look for **Provisional +2** in Detail with the missing score explained.

### Additional checks after resetting the stories

- **Representative** — Open Intelligence. Switch from manual +4 to calculation, then do the same with Arcana and the Intelligence save. The numbers stay the same and the three manual markers disappear independently. Check that the explanation alone makes the change clear.
- **Representative** — With Arcana and the Intelligence save both set to calculation, set a manual Intelligence modifier of +3. Both checks now calculate +5. Override Arcana with +8, then return Intelligence to calculation. The save becomes +6. Arcana stays manual +8 with a +6 comparison. Switch Arcana back to calculation and restore the manual +8 once.
- **Representative** — Reset, select calculation for Arcana, add +1 and choose Expertise. Follow +6 to +7 to +9. Restore the original manual +6. Check that the comparison still shows +9 and that notes remain reachable.
- **Sparse** — Check the empty Intelligence score and proficiency bonus cues. Arcana and the Intelligence save start quiet. Give Arcana proficiency and set proficiency bonus +2. With no score, Arcana shows provisional +2. Enter Intelligence 9, then 10. Check for −1 then +0 on the ability and +1 then +2 on Arcana.
- **Sparse** — Clear the bonus, compare unrecorded proficiency with None and then choose Proficient. The first two contribute zero without a warning on the choice. The last explains the missing bonus in Detail. Record bonus 0. Only the source warning and provisional explanation should change.
- **Sparse** — Clear the score and enter a manual ability modifier. Confirm that the score stays visibly unset and the dependent calculation uses the override exactly once.
- **Either story** — Use keyboard activation, Escape and Keep editing with a dirty draft. Try the same paths by touch. Check focus return, readable explanations without hover or color, short-screen scrolling, optional clearing and independent note access. In Canvas use Accessibility → Run test.

Record whether the owner could identify the active source, find missing inputs and understand partial results without repeated warnings. Capture any revisions and the owner’s explicit rollout decision with its date.

### Initial verification on 2026-12-19

- The first Sparse check in Chromium at 375 × 600 showed the empty modifier wrapping below INT. Shortening the label to Mod fixed the wrap. The first smoke run then flagged a mismatch between visible Mod and the accessible name View Modifier details in both stories. Both used Mod for the initial proof. The focused 2024 Storybook rerun passed all three stories.
- `MODIFIER_SCREENSHOTS=1 npx playwright test --config playwright.catalog.config.ts` passed 76 checks with light and dark browser preferences. Inspected both examples at 1280 × 720 and 375 × 600. INT fit one line in each. The phone test checked a minimum 44 × 44 CSS pixel Mod target. Keyboard focus, touch emulation, dirty adjustments, independent note saves, source switching and reset passed. No physical device was tested.
- `npm run verify:smoke` passed on rerun with clean diagnostics and lint, 448 unit tests, 125 Chromium app checks and 118 Storybook checks. The desktop Chromium project skipped five phone-specific cases. The separate `npm run lint` pass and Tailwind canonical class check were clean.
- `openspec validate bl-090-explain-dnd-modifiers --strict` passed at proposal time after shortening the requirement on meaningful absence and again at proof handoff.

### Owner feedback and retest on 2026-12-19

- The owner found the boxed M easy to confuse with P and E and noticed that only INT abbreviated Modifier. The revised preview separates Checks from Values and places an unboxed pen nib beside manual numbers. The smaller cue and tighter spacing let both stories show Modifier on one line at 375 × 600.
- **Owner report** — In Representative, open Mira’s STR, set Modifier to +5 and save. The expected manual marker was absent. Original device, browser and timing were unspecified.
- **Agent reproduction** — In Chromium, STR retained +5 after reopening without showing a marker. STR still uses the original editor in this limited preview. A note under the key now names the preview fields. In the same test, changing Arcana to calculation removed only the nib, and restoring the override brought it back.
- **Checks** — `npm run verify:smoke` passed with 448 unit tests, 125 Chromium app checks, five phone-specific skips and 118 Storybook checks. `npm run lint` and Tailwind class checks passed. `MODIFIER_SCREENSHOTS=1 npx playwright test --config playwright.catalog.config.ts` passed all 76 checks. Inspected desktop and emulated phone layouts. No physical device was tested.

### Collapsed key and signed zero on 2026-12-19

- **Owner request** — Keep the key available on demand, move the markers beside labels and explain P, E, the pen nib and ! individually. Leave missing scores unset while showing a provisional +0. A recorded zero and a manual zero also read +0.
- **Agent reproduction and retest** — Open the stories above at 375 × 600 in Chromium. During layout work, Indicators overlapped Prof. Bonus and Mira’s INT wrapped. Reserving space for the card and using the label’s existing padding for the adjacent number restored a single row in both stories. The focused browser checks passed after the fix, including tap and keyboard disclosure, all four hints, switching and recording a zero bonus. No physical device was tested.
- **Automated checks** — Corrected Svelte template placement errors found in the first targeted and diagnostic runs. All 17 focused unit checks then passed. The first complete Chromium app run timed out after 10 seconds while clicking Create New 2014 5e Character after a storage reset. The full `npm run verify:smoke` rerun passed with unchanged timeouts, clean diagnostics and lint, 449 unit tests, 125 Chromium app checks, five phone-specific skips and 118 Storybook checks.
- **Catalog and review** — `MODIFIER_SCREENSHOTS=1 npx playwright test --config playwright.catalog.config.ts` passed all 76 checks with light and dark browser preferences. Inspected 1280 × 720 and 375 × 600 captures, including the expanded phone key. Separate `npm run lint`, Tailwind class checks and strict BL-090 validation passed. The owner’s review remains open.

### Value markers and Legend on 2026-12-19

- **Owner request** — Right-align the collapsed Legend, add space between the score and its label, and try the nib and ! immediately before the values. This revises the label placement tried above.
- **Agent reproduction** — At 375 × 600 in Chromium, the extra spacing initially pushed Mira’s modifier below the score. Adjusting the gap after INT kept both fields on one line. The browser checks now cover Mira’s nib on the INT row and Pip’s warning before the score label.
- **Retest** — Inspected both examples at 1280 × 720 and 375 × 600 in Chromium. Legend sits at the right edge, the nib precedes the manual number and the warning precedes the empty placeholder. Both INT rows fit on one line. Phone checks used emulation. `npm run verify:smoke` passed with 449 unit tests, 125 Chromium app checks, five phone-specific skips and 118 Storybook checks. All 76 light and dark catalog checks passed. `npm run lint`, Tailwind class checks and strict BL-090 validation also passed. Awaiting owner review.

### Check totals and contribution labels on 2026-12-19

- **Owner feedback** — The expanded legend felt heavy and the running explanation in Roll modifier could leave a standalone “Not recorded” without a source. The revised proof centers the expanded legend, keeps the button at the right edge and omits the duplicated preview note. The Storybook introduction still identifies the preview fields.
- **Review** — Compare Mira’s Arcana and INT save with Pip’s blank checks. Populated check totals use italic _+X mod_ with a nib for overrides. In Pip’s Arcana Detail, enter a proficiency bonus and toggle proficiency between Not recorded, None and Proficient. Verify that the label stays in place and the amount and explanation follow the choice.
- **Retest** — Inspected Chromium at 1280 × 720 and an emulated 375 × 600. All three terms fit on individual lines for the unrecorded and provisional +2 examples. `npm run verify:smoke` passed with 449 unit tests, 125 app checks, five phone-specific skips and 118 Storybook checks. All 76 catalog checks passed with light and dark browser preferences. Lint, Tailwind class checks and strict BL-090 validation passed. Owner review remains open.

### Roll total tooltip and field order on 2026-12-19

- **Representative** — Set INT to use calculation with a score of 20. Keep Arcana manual at +6. Hover _+6 mod_ and compare the manual total and calculated +7 with Detail. Expect INT +5, Proficiency +2 and Other mod +0. Press Escape to dismiss. The nib still explains the override separately.
- **Sparse** — On a phone, open Arcana by touch. Verify the order of Proficiency, Additional modifier and Roll modifier. Enter an additional modifier of −1 and compare the final provisional result with the three contributions. Repeat with the INT save. The same breakdown stays available without hover.
- **Retest** — Inspected the manual +6 and calculated +7 tooltip at 1280 × 720, and the reordered provisional +2 dialog at an emulated 375 × 600. Checked Escape dismissal and the calculated +5 tooltip after switching sources. The shared hover hint now preserves line breaks. `npm run verify:smoke` passed with 450 unit tests, 125 app checks, five phone-specific skips and 118 Storybook checks. All 76 light and dark catalog checks, lint and strict BL-090 validation passed. Owner review remains open.

### Phone spacing on 2026-12-19

- **Owner feedback** — The skill and save rows felt too far apart on smaller viewports. The spacing on wide screens felt right.
- **Representative and Sparse** — Compare Abilities & Proficiencies at 1280 × 720 and 375 × 600. On the phone, scan from the INT save through Religion. Tap Save, close it and tap Arcana. Check that each opens its own Detail and that adjacent ability cards remain easy to distinguish. The layout adjustment applies to the ability cards in these two previews. Calculation and editing scope stays unchanged.
- **Retest** — At an emulated 375 × 600 in Chromium, removing the 8px row gap shortened the INT card by 48px. The space between cards decreased from 28px to 16px. Save and Arcana retained targets at least 44 × 44 CSS pixels and opened independently. The first desktop assertion expected exactly 8px between buttons. Their rendered bounds were 8.5px apart, so the check now allows the extra half pixel. The desktop grid retains its 8px gap. No physical phone was tested.
- **Checks** — `npm run verify:smoke` passed with 450 unit tests, 125 Chromium app checks, five phone-specific skips and 118 Storybook checks. All 76 catalog checks passed with light and dark browser preferences. Lint, Tailwind class checks and strict BL-090 validation passed. Owner review remains open.

### Self-review on 2026-12-19

**Completeness** — 5 of 16 tasks complete. The four deltas cover eight requirements and 38 scenarios, including the added score-edit and full-label examples. The first five tasks cover the preview. Integrated verification and both owner decisions remain open.

**Correctness** — Reviewed the two calculation stages in `src/lib/systems/dnd5e-modifiers.ts:12–49`, the guarded writes in `src/lib/systems/dnd5e-2024/editing/sheet-edit-session.ts:273–329` and the shared explanation in `src/lib/systems/dnd5e-2024/modifier-readings.ts:41–138`. Added regression checks for clearing a manual +0, editing Expertise and adjustments under an equal override, and preserving unusual flags without doubling a save.

**Coherence** — Two assumptions could break as more rows become active. Extending the old list of preview keys alone would route new checks to the Intelligence save. The sheet and Detail now share explicit targets in `modifier-readings.ts:9–20`. Identical numbers and repeated labels could also select the wrong row. The preview now names related controls and `tests/catalog/modifier-proof.spec.ts` locates Intelligence, Intelligence Save and Arcana by name.

**Release risk** — The 2024 schema accepts source choices and adjustments in `src/schema/zod/system-5e2024.ts:29–39,137–141`. The ordinary session still reads the authored number outside the preview at `sheet-edit-session.ts:506–520`. An imported calculated choice with a retained manual value could therefore display the inactive value in this intermediate build. Before release, verify the active value and restoration after import and reload on both ordinary sheets. Keep the rollout and mixed-backup checks in BL-090.

### Verification completed on 2026-12-20

| Dimension    | Evidence and limits                                                                                                                                                                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Completeness | 5/16 tasks complete. Task 2.1 awaits explicit proof approval. Tasks 3.1–5.2 remain open for rollout, integrated checks and final review.                                                                                                                                     |
| Correctness  | The four editing requirements and one 2024 proficiency requirement have preview coverage. The two data evolution requirements and one lifecycle requirement still need integrated evidence. Existing 2014 fixture checks and 2024 schema tests cover only part of that work. |
| Coherence    | The preview follows the [presentation table](design.md#3-use-existing-focused-edits). Full-roster density, ordinary sheet behavior, 2014 absence and mixed restore await rollout.                                                                                            |

- **2026-12-19** — All 21 focused modifier tests passed. `npm run verify:smoke` passed with 453 unit tests, 125 Chromium app checks and 118 Storybook checks. The five phone-only cases skipped by desktop Chromium ran separately below. `npm run lint`, Svelte diagnostics, the Tailwind class check, strict change validation and whitespace checks passed.
- **2026-12-19** — All 76 catalog tests passed with light and dark browser preferences using `MODIFIER_SCREENSHOTS=1 npx playwright test --config playwright.catalog.config.ts`. Reviewed Mira and Pip at 375 × 600 and the restored Arcana tooltip on desktop. Confirmed the full Modifier label, spacing, value markers, compact rows, signed totals and explanation lines.
- **2026-12-20** — All five remaining app checks passed using `npx playwright test --project="Mobile Chrome" tests/mobileAccessibility.smoke.spec.ts tests/denseCollections.smoke.spec.ts:545 tests/referenceViewer.smoke.spec.ts:379`. This covered touch targets, focus, hidden controls, collection bounds and the reference viewer. Phone checks used browser emulation. No physical device was tested.
- **2026-12-20** — `openspec validate bl-090-explain-dnd-modifiers --strict` passed. `openspec validate --all` passed 24/24. With `--all --strict`, 11 passed and 13 failed on existing length and placeholder-purpose warnings in 12 untouched main specs and BL-066. The [backlog](../../../../docs/backlog.md) tracks this separately. At archive, validate each synced capability individually, especially the existing warnings in `character-data-evolution`, `character-sheet-editing` and `dnd5e-2024-sheet`.

## Integrated rollout

### Review on the ordinary sheets

Use the ordinary app with `npm run dev` and the Home route on the local origin Vite prints. Use disposable browser storage for import tests. For isolated visual review run `npm run storybook` and reuse **D&D 2014 / Character Sheet / Bryltin** and **D&D 2024 / Character Sheet / Representative** and **Sparse** under Systems.

- **Mira, 2024 Representative** — Enter STR +5, change the score to 14 and confirm that the nib stays and the comparison shows +2. Choose calculation, then verify Athletics and the independent restore command. Hover Arcana's P, nib and _+6 mod_ separately.
- **Pip, 2024 Sparse** — At phone width check all six scores and the bonus for local warnings. Expect six +0 ability modifiers and quiet unused checks. Try Arcana proficiency and +2 bonus, then enter INT 9. Compare Detail and the tooltip. Check the collapsed Legend and compact save and skill rows.
- **Bryltin, 2014** — Switch an existing manual +0 to calculation. Toggle Athletics proficiency and Expertise independently. Verify a missing proficiency can be distinguished from No and Expertise alone gives no bonus. Try a note and a signed adjustment. Confirm the final reading updates last.
- **Ordinary app** — Create a 2014 character and compare its absent scores and bonus with Bryltin’s recorded values. Clear a score after a manual override. Reload and check the override, focus return, note ownership and ability to restore calculation. Repeat a source switch on 2024. Use a disposable profile for any replacement import.

### Ordinary sheets on 2026-12-20

- Enabled every ability, skill, save and the bonus on both editions. Reused the proof's Legend, symbols, row spacing, focused controls and live breakdown. The 2014 flags remain independently editable and clearable. The original 2014 examples retain the exact numbers previously supplied by the factory.
- On both routes, set Strength to manual +3 and score 20, record Athletics +8, switch Strength to calculation and reload. Verify the manual skill, calculated +5 comparison and independent restoration commands. Switch the skill to calculation, clear the score and reload. Confirm the warning and provisional +0, then restore +3. Both Chromium routes passed.
- Imported a three-system backup through Home → Import Characters → Replace All. Both saved Intelligence scores of 18 showed calculated +4 despite a retained manual +0. Each manual Arcana stayed +0. The save showed +2 with a −2 adjustment. Open the adjustment’s **1 note** control to read “Shield adjustment”. Restoring the manual ability +0 changed the save to −2. The initial test expected a collapsed note to be visible. The retest opened the note and passed on both editions.
- The first storage test used an array for 2014 annotations. Correcting the fixture to use the edition’s keyed annotation map made all 32 storage, store and import tests pass. The Playwright runner could not import the production export helper outside SvelteKit. The browser test now uploads a public JSON envelope and the Vitest round trip exercises the real exporter.
- The initial unit run caught changed 2014 example defaults, duplicate labels in grouped Detail and obsolete proof assumptions. Explicit fixture values restored the original snapshots. Grouped labels now include the check name. All 460 tests passed after the fixes. The invalid-draft case now uses a fractional adjustment because a blank score is a valid clear. Its error text explains that a whole number is required.

### Integrated gates on 2026-12-20

| Check                                                                              | Result                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run verify:smoke`                                                             | Passed. Svelte reported zero errors and warnings. 460 unit, 128 Chromium app and 118 Storybook checks passed. Five mobile-only checks ran in the Mobile Chrome project. Earlier runs stopped on ADR formatting and the collapsed note assertion described above.                                                                                                                                                                   |
| `npm run lint` and `npm run test:coverage`                                         | Passed. 60 unit files, 460 tests. The configured coverage set measured 96.35% statements, 89.09% branches, 97.29% functions and 97.64% lines. Svelte MCP reported no component issues. Tailwind found no class replacements.                                                                                                                                                                                                       |
| `npm run build` and `npm run build-storybook`                                      | Production build passed. Storybook initially failed with `EMFILE` while watching files. `CHOKIDAR_USEPOLLING=1 npm run build-storybook` succeeded. Vite reported a large chunk warning.                                                                                                                                                                                                                                            |
| `npx playwright test --project=firefox --project=webkit --project="Mobile Chrome"` | Initial run passed 375 with 22 project skips. Firefox timed out waiting for selectable PDF text on page 8 and its serial successor did not run. Both passed with the original timeouts using `npx playwright test tests/referenceReaderProof.smoke.spec.ts:422 tests/referenceReaderProof.smoke.spec.ts:444 --project=firefox --workers=1`. Final counts including that retest were Firefox 126, WebKit 126 and Mobile Chrome 125. |
| Catalog and performance                                                            | All 76 light/dark checks passed using `MODIFIER_SCREENSHOTS=1 npx playwright test --config playwright.catalog.config.ts`. `npm run test:perf` passed. The additional desktop and Mobile Chrome captures for 2014 label targeting and saturated collections passed four checks. Reviewed the 2014 save dialog and 2024 populated and sparse rows, Legend, and empty breakdown. Phone evidence is emulated.                          |

All four browser projects exercised the mixed upload, independent overrides and reload paths. No physical-device or assistive-technology review is claimed.

### Delta review on 2026-12-20

| Capability                                                         | Evidence                                                                                                                                                                                     |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Character sheet editing](specs/character-sheet-editing/spec.md)   | Both rosters, signed adjustments, independent sources, equal totals, dirty navigation, score clearing, unused rows, confirmed zeros, provisional inputs, symbols, tooltip and Detail parity. |
| [2024 sheet](specs/dnd5e-2024-sheet/spec.md)                       | Guarded level selector, save restrictions, preserved unusual flags and notes, separate symbol explanations, keyboard and touch access to the centered Legend.                                |
| [Character data evolution](specs/character-data-evolution/spec.md) | Empty 2014 groups, unchanged canonical fixture snapshots, sparse 2024, old zeros, mixed restore with retained overrides and notes, rejection without replacing healthy data.                 |
| [Multi-system characters](specs/multi-system-characters/spec.md)   | Independent 2014 flags and original note paths, scalar and collection regression suites, mixed home upload, ordinary route reloads and unchanged Shadowdark data.                            |

Strict BL-090 validation and whitespace checks passed. The existing [repository-wide strict warnings](../../../../docs/backlog.md) remain separate. Keep a compatible backup before downgrade. Older v0 builds may reject the new optional fields and absent 2014 inputs. This check preceded archive. No deployment was performed.

### Owner review revision on 2026-12-20

- **Reported** — The bonus label and value had split across lines. The owner also asked for less emphasis on the Modifier label, smaller consistent modifier readings and plainer instructions on the pen nib. The original device and browser were unspecified.
- **Reproduction** — Run `npm run storybook`, open **Systems / D&D 2014 / Character Sheet / Bryltin** and find Prof. Bonus under Abilities & Proficiencies. The 2014 card used the stacked primitive with no colon, bypassing the inline value and missing cue. The original label assertion failed on desktop Chromium and Mobile Chrome. The 2024 card already used the inline presentation.
- **Retest** — Set Prof. Bonus to 3. Check that **Prof. Bonus: +3** stays on one line. Clear it and check that the warning sits beside the placeholder and focus returns to the label. In **D&D 2024 / Character Sheet / Representative**, compare the ability and check values and hover the Arcana nib. It points to the field name. Check the smaller type on desktop and at 375 × 600. Keep the same edit targets, saved overrides and calculation rules.
- **Result** — Both editions now use the inline bonus reading. Smaller semibold italic ability and check values share the same weight. The full Modifier label remains reachable with a lighter weight and the same touch target. Reviewed the final 375 × 600 captures for Mira and Pip. `npm run verify:smoke` passed with 460 unit tests, 129 Chromium checks and 118 Storybook checks. Five desktop skips passed separately alongside the new bonus check in Mobile Chrome. All four light and dark modifier scenarios passed. The 2014 regression verifies the colon, a signed +3, an adjacent missing cue after clearing and focus return. Browser checks used emulation. Final owner review remains open.
- **Pen nib sizing** — The owner found the 16px nib prominent beside the reduced text. Its SVG now measures one em (12px here) inside the original 16px hover area. Checked Mira’s INT and Arcana and Pip’s expanded Legend at 375 × 600. Smoke passed again with 460 unit, 129 Chromium app and 118 Storybook checks. All five mobile-only checks and four light/dark modifier scenarios passed separately. The owner requested a separate [Shadowdark follow-up](../2026-12-21-bl-093-explain-shadowdark-ability-modifiers/verify.md#integrated-review) for BL-093.

### Archive on 2026-12-20

The owner accepted the integrated result and requested closure after the pen nib revision. All 16 tasks were complete. All four main specs passed strict validation after the merge. The eight approved requirements and 38 scenarios match the archived deltas, and the prior scenario headings remain present. Regular validation passed across the repository. The [backlog](../../../../docs/backlog.md#ideation-sandbox-raw--rough-ideas) tracks the unchanged strict warnings in nine other main specs and BL-066.
