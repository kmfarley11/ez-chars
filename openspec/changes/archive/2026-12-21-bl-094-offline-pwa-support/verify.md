# BL-094 review record

## Owner decision

**2026-12-21 — Approved for archive.** After reviewing the update controls and test results, the owner accepted the automated evidence and explicitly requested archival. The owner had confirmed the one-book Safari restart on [the Pages proof](#prepare-the-iphone-test). The physical two-book installation, restart and JSON transfer matrix remains with [BL-072](../../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix). No physical Android result or main-site release is claimed.

**Archive checks.** The [main capability](../../../specs/offline-app-availability/spec.md) preserves all six requirements and 19 scenarios. It passed strict validation and all 23 main specs passed ordinary validation. Repository-wide strict validation after archive passed 15 items and flagged nine unchanged items. These were BL-066 and the accessible-sheet-interactions, character-sheet-landmark-navigation, collection-priority-management, component-sandbox, contextual-reference-navigation, dense-collection-interaction, developer-workflow and import-export-workflow specs. The warnings concern long requirements and a placeholder purpose.

## Diagram review

**2026-12-21 — Owner report.** Long labels were cut off in the Mermaid preview. The original viewer and width are unknown. Open [First download](design.md#first-download) and [Upgrades](design.md#upgrades) in Markdown preview and check that every node, message and note is visible.

**2026-12-21 — Retest.** Shortened labels and added explicit line breaks. Both diagrams rendered without clipped text in local Chromium with Mermaid 11.12.0 at 420 and 680 CSS pixels per diagram. The original preview remains unverified.

**2026-12-21 — Update controls.** Rendered the amended upgrade diagram at the same widths. The confirmation, other-tab check and natural activation paths fit the narrow preview.

## Offline cold launch

**Test Safari first.** Can a player visit only Home on Wi-Fi, quit Safari and then edit a character and search the 2014 rules without a connection? The original check covered one book. The [integrated review](#integrated-review) adds SRD 5.2.1 and installation. See the [automated reproduction](../../../../docs/verification.md#offline-cold-launch).

### Prepare the iPhone test

Open the [Pages proof](https://kmfarley11.github.io/ez-chars/dl-proof/) online in a regular Safari tab. Check for build `1797905912391` and **⋮ → Offline & Install → All ready offline**. Older builds lack the button. If needed, let the update download online, save changes, close every proof tab and reopen the link. If Safari still shows the earlier release, quit Safari and reopen the link online. No Mac or certificate setup is needed.

**Check for updates** should report current on this build until a new version is available. The [manual switch](#pages-upgrade) needs a later candidate. The two-build local rehearsal covers that path now.

The proof is public. Use disposable examples only. It shares an origin with the main site but uses separate character and theme keys and a worker scoped to `/ez-chars/dl-proof/`. Do not clear Safari website data to reset this test, since doing so can remove your main collection too.

### What to try

1. Visit **Home only**. Bookmark its exact URL. Open **⋮ → Offline & Install**. Wait for **All ready offline** with the app and both books ready without pressing download. If an interruption occurs, record the message, reconnect and use **Finish download** if needed. Do not open a sheet or book yet.
2. Turn on Airplane Mode and explicitly turn Wi-Fi off. Close the tab and quit Safari from the app switcher. Relaunch Safari in the same profile and open the bookmark in a new tab. Expect Home with the example characters.
3. Open **Theren Vael**. Open the notes control beside **Current HP**, add a note with **Deck 7** in **Text (optional)**, save and close notes. Reload the sheet and confirm the note survived.
4. Tap **Rules** for the first time. Confirm page 1 is readable. Tap **Find**, enter **armor**, submit and wait for the final count of matches and pages. Tap the last result and check the distant page is readable. Close Rules and confirm Theren and the saved note remain.
5. Report iPhone model, iOS version, build, approximate time to both ready states, whether the note survived, and the final Find count and destination page. On failure, give the first failing step and exact message. Keep the installation intact. No network inspector or byte count is required on the phone.

During BL-072, time the same milestones through both books on a fresh visit. Compare the extra time and bytes for a player using only Shadowdark. Ask whether automatic preparation helped or wasted limited connectivity. Record the owner's recommendation in the [backlog follow-up](../../../../docs/backlog.md#offline-download-preferences). Use local observations only.

## Review findings

**2026-12-21 — Agent reproduction.** These observations used desktop Chromium through Playwright on macOS at 390 × 844 CSS pixels. The test server served release `1797857321589` under `/ez-chars/` with fresh contexts. Use [the production suite and slow-link command](../../../../docs/verification.md#offline-cold-launch) to reproduce the transfer timing. The remaining cases initially used temporary test fixtures.

- **Slow download.** Open Home and leave **Offline & Install** open. Send 16,000 bytes of the PDF every 250 ms. Despite steady progress at 512 kbps, setup stopped after 45.26 seconds and 2,880,000 of 3,158,713 bytes sent. The dialog reported a download interruption. Retrying restarted the file. Expect continuous transfers to finish.
- **Duplicate transfer, task 2.2.** Hold the first PDF response during Home preparation. Open Theren Vael and tap **Rules** before releasing it. The server received a second request. Releasing both sent 3,158,713 bytes twice. Retest with the same order and require a readable first page and one complete transfer.
- **First tab, task 3.2.** Start directly at `/ez-chars/charsheets/5e?id=char-001`, wait for both ready indicators, disconnect browser and origin, then tap **Rules** in that tab. The viewer reported “Failed to fetch dynamically imported module” for PDF.js. Closing and reopening the same URL in a fresh offline tab restored page 1. Retest both paths and ensure the player can tell when reopening is needed. Keep unsaved edits intact.
- **Incomplete inventory, task 2.3.** The build check accepted a file list missing the application entry module. Separately, remove the 2014 sheet HTML entry from the served inventory at the correct release version. Home reported ready but the direct sheet failed offline with `net::ERR_FAILED`. Finally, substitute a 64-zero digest for the first book, restore the server inventory and retry. The worker fetched the PDF twice but the inventory only once and remained stuck. Retest rejection of incomplete output, honest readiness and successful retry after correction without clearing characters.

**2026-12-21 — Timeout fix and retest.** Release `1797863099484` resets the worker timeout on incoming data and resets the page timeout on worker activity. The 512 kbps check finished in 50.8 seconds without retry. A separate transfer stalled after one KiB, left the app ready and completed on a PDF-only retry (46.3 seconds for the test). All four ordinary offline Chromium checks passed again, including the cold restart, saved note and completed search. The loopback ready check took 271 ms and 8,925,733 cumulative body bytes.

The 192 kbps check also finished automatically in 2.2 minutes, beyond the previous page timeout. The slow tests pace only the PDF. That run did not cover physical Safari or actual travel Wi-Fi. The worker type check, strict OpenSpec validation, 30 focused unit tests and `npm run verify:smoke` passed (521 unit tests, 129 Chromium checks with five skips, 118 Storybook checks). The other three findings were still open at that point.

**2026-12-21 — Integrated retest.** Each reader now joins the active transfer. Opening Rules mid-download cost one request per PDF. On a first direct sheet visit the dialog now says **Ready on your next launch**. After reloading with the server disconnected, that message disappeared and page 1 opened. The original tab still needs a new navigation for worker control. No automatic reload interrupts an edit. The build rejects an absent entry module. Both damaged inventory cases now remain unready and recover on retry with a valid inventory. These checks passed in the [production suite](../../../../docs/verification.md#offline-cold-launch).

## Interruptions and upgrades

Use a controlled server at one stable origin for interrupted transfers and release swaps. Hold or fail requests on the server and record request counts there so worker traffic is included. Keep ordinary browser assertions focused on visible behavior.

| Exercise                                                                                                           | Evidence to record                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Interrupt one required app file, then restore it and retry                                                         | No premature ready status. Cold launch succeeds without deleting site data.                                                                                                                                                                         |
| Return a successful HTML sign-in response for one PDF, then truncate a transfer                                    | Affected book stays retryable. The app and completed book still work. Restore the response and reconnect, then repeat with a closed and reopened app. Only missing files transfer.                                                                  |
| Leave Home open until both books finish without input. Repeat with **Download all** before automatic setup starts. | Both runs prepare the full set without choosing a system, opening a book or installing an icon. No duplicate transfers.                                                                                                                             |
| Fail only the second PDF while still online. Restore it and tap **Finish download** twice in quick succession.     | Server counts show exactly one more request for that PDF and none for the completed app, reader or first PDF. The action disappears when everything is ready.                                                                                       |
| Start with available books and simulate a missing reader file or refused write                                     | Affected readiness falls back honestly. Existing characters and unaffected files remain.                                                                                                                                                            |
| Install A, reopen under A and edit a note without saving. Serve B with a missing shell file and open another tab   | A retains the draft. Save it, close all tabs and relaunch offline. A and its books still work.                                                                                                                                                      |
| Restore B on the same origin. Keep a draft open on A while another tab triggers the update                         | Confirm B finishes staging. Close the second tab. Save the draft on A, close the last tab and reopen offline. Identify B by its release ID in Offline & Install. Verify the note and Find. Server logs show no repeated download of unchanged PDFs. |

## Storybook sandbox

Use **Application / Offline & Install / Readiness**. Adjust the `phase`, `mode`, `firstVisit` and `update` controls. Run `npm run storybook`. Use the viewport toolbar for desktop and phone. Keep actual registration and downloads disabled.

### Interactions

- **Readiness** — Compare idle, preparing, app-only, one ready book, failed and complete states at phone width. Check that **Download all** becomes progress, **Finish download** resumes outstanding work and the three status rows never require individual selection. Keep **Install app** distinct.
- **Readiness** — Tab through visible actions, try Escape and inspect focus return. Check touch spacing, scrolling, light and dark themes, and whether progress announcements interrupt reading.
- **Readiness** — Switch between browser install available, iPhone guidance and already installed. Check that unsupported actions disappear and transfer warnings remain understandable.
- **Readiness** — With `phase` set to ready, try checking, downloading, blocked and retry states. Follow **Check for updates → Update & reload**. The story only previews labels. Verify actual confirmation and reload with the two-build rehearsal.

## Integrated review

- With both books ready, repeat the offline restart and try **Mira — 2024 Representative → Rules → Find → armor**. Follow the last result, then return to the sheet. On iPhone use **Share → Add to Home Screen** from Safari. Open the new icon online and wait for its own **All ready offline** before testing a restart in Airplane Mode.
- In the live navigation menu, verify outside click and tap, Escape, dialog handoff, focus return and coarse-pointer targets. Check that the sheet stays uncluttered.
- Repeat the cold launch on physical iOS/Safari and Android/Chrome, both in the browser and from Home Screen. Record exact versions, start URL, icon appearance, installation choices and any OS-specific limits.
- On iPhone, edit Theren and create a new character in Safari. Export to local Files. Open a fresh Home Screen installation online and check its separate readiness. Import with **Merge New** and verify the edited example was skipped and the new character added. Only in this disposable destination, review the destructive warning and try **Replace All** with the original export. Verify both transferred edits after offline restart.
- In Airplane Mode, create, edit and reload all three systems. Exercise saved links, a wrong-system ID and a missing ID. Export and restore a mixed local backup. Read and search both editions. Check external links and Source notices remain identifiable as online-only.
- After an authorized Pages release, refresh each direct link under the deployed base and repeat the offline restart. Record hosting differences separately from preview evidence.

## Results and decision

- 2026-12-21 — Across 60 production browser cases including both upgrade paths, 59 passed on the first run. In Firefox, with other browser suites running, the 2014 draft test timed out after five seconds waiting for the selectable text on page 8. Cause unknown. The entire Firefox project passed unchanged in isolation (20/20). Reproduce with the [production suite](../../../../docs/verification.md#offline-cold-launch) and select the Firefox project. Check for text on page 8, completed **armor** search and the original note after returning.

- 2026-12-21 — Update controls. The revised worker passed its separate TypeScript check. `npm run verify:smoke` passed with 532 unit tests, 129 Chromium tests (5 skips) and 119 Storybook checks. Full lint and strict change validation passed. The nested build passed all 19 Chromium checks. The comprehensive run below predates the controls.
- 2026-12-21 — [Two-build checks](../../../../docs/verification.md#release-and-rollback-rehearsal) on A `1797905824984` and B `1797905828856` passed in Chromium, Firefox and WebKit. An offline check reported failure, reconnect allowed retry and an unchanged release reported current. Cancel kept A. Confirmation with another Theren tab holding **Safe in another tab** blocked the switch. Saving and closing that tab allowed the original window to switch to B offline. Both books were ready, the note survived and the server received two PDF requests total. Automatic activation after a failed B and rollback also passed in each engine.

- 2026-12-21 — `npm run verify:all` passed. Audit found zero vulnerabilities. Diagnostics, lint, 531 unit tests with 96.36% statement coverage, both builds, 119 Storybook tests, 509 browser tests (27 skips) and the performance check passed. The earlier Chromium reset timeout did not recur in this run. Strict change validation passed.
- 2026-12-21 — With `EZ_CHARS_DL_PROOF=1 OFFLINE_SLOW_TESTS=1`, all three Chromium slow-link tests passed on the two-book proof. Throttling the first PDF to 512 and 192 kbps took 50.7 seconds and 2.2 minutes respectively for the full test. Stalling that PDF preserved app readiness and only the interrupted file transferred on retry (45.8 seconds for the test).

- 2026-12-21 — The first integrated smoke run flagged formatting. A second run found the new connection message had displaced the opening owned-book warning in Shadowdark. Restored that warning first. The rerun passed diagnostics and lint, 531 unit tests, 129 Chromium tests (5 skips) and 119 Storybook tests. Worker TypeScript passed separately.
- 2026-12-21 — On release `1797903026207` all 54 production checks passed across Chromium, Firefox and WebKit. Coverage includes offline creation, saved edits, mixed JSON restore, source guidance, both readers, menu dismissal, focus and installation guidance. The final A → B (`1797903052515`) → A rehearsal passed both inventory failures and the update/rollback case with two PDF requests total. Browser tests cannot confirm physical installation or OS data transfer.
- 2026-12-21 — The nested release `1797903086580` passed 19 Chromium tests, including isolation from a broken main collection. Loopback cumulative response bodies before the first reader response, through 5.1 and through both books were 1,599,208, 9,071,490 and 15,102,865 bytes. The first reader response arrived at 285 ms. One book was ready at 609 ms and both at 614 ms. These times exclude travel Wi-Fi and phone storage delays.

- 2026-12-21 — Chromium recovered a truncated 5.2.1 transfer via double-click, reconnect and closed-tab relaunch. Each path requested only the second PDF again. A malformed inventory with either the sheet missing or an incorrect book digest left the app unready and recovered once the server was corrected. Vitest exercised refused writes, missing reader assets, changed digests, concurrent callers and unrelated cache names.
- 2026-12-21 — The [two-build rehearsal](../../../../docs/verification.md#release-and-rollback-rehearsal) used A `1797902360314` and B `1797902380226`. A failed B shell left A, the saved note and both books usable offline. A complete B waited for the draft tab to close. The first test used an ambiguous Find button locator at desktop width. The phone-width retest passed completed Find and both saved notes through A → B → A, with two PDF requests total. The dialog release ID distinguishes builds from one Git revision.

- 2026-12-21 — Local build `1797902099871` prepared both editions from Home. Uncompressed cumulative response bodies totaled 1,455,196 bytes before the reader, 8,927,478 through 5.1 and 14,958,853 through 5.2.1. The first 2014 draft test timed out locating the reader button inside the source row. Choosing page 8 and using the dialog button fixed the test. In Chromium, both offline draft tests completed Find for **armor**, followed the last result and returned to the original unsaved note. Holding each PDF while opening Rules resulted in one request per edition.

- 2026-12-21 — Owner report on iPhone Safari. After confirming the app and SRD 5.1 had downloaded, the owner closed the tab and Safari, enabled Airplane Mode with Wi-Fi off, reopened the URL and could access characters and rules. SRD 5.2.1 was unavailable as expected for this proof. The owner explicitly approved continuing. Device model, OS version, timing, note persistence, completed Find and result navigation were not reported. Retain these checks for integrated review.

- 2026-12-21 — Live Pages check passed. The main site still served release `1797853429365` and the nested proof served `1797900709408`. After publication propagated, both version URLs returned 200. A fresh Chromium profile opened the public proof, reported both ready states, went offline and reopened Home in a new tab. Theren's **Deck 7** note survived reload and closing Rules. **armor** completed and the last result showed matching text. The owner's subsequent Safari result covers Home, characters and 5.1 access.

- 2026-12-21 — [Pages proof commit](https://github.com/kmfarley11/ez-chars/commit/ac6cf44586806cfff36093e33c7455b669617d42) added only `dl-proof/`. The generated site matched the tested directory. All five Chromium checks passed against the nested build, including a main collection containing invalid test data, proof character navigation and offline Find. An early storage test read the proof key in the ordinary test environment. Requiring the boolean flag explicitly fixed this. All 54 storage and offline unit tests, worker type checking, uncached lint, strict change validation and smoke checks passed (522 unit, 129 Chromium with five skips, 118 Storybook).

- 2026-12-21 — `npm run verify:all` passed audit (zero findings), diagnostics, uncached lint, coverage (518 tests), production and Storybook builds and 118 Storybook checks. The single-worker development browser matrix ended with 508 passes, 27 skips and one Chromium failure described below. The combined command exited with failure. The remaining `npm run test:perf` passed separately. Strict validation of BL-094 passed.

- 2026-12-21 — Handoff build `1797857321589` passed all four production Chromium checks again. The server sent 1,452,760 bytes before the first reader response at 156 ms. SRD 5.1 was ready by 319 ms after 8,925,042 cumulative bytes. See the measurement limits below.

- 2026-12-21 — Production build `1797857170328` passed worker type checking and all four [Chromium checks](../../../../docs/verification.md#offline-cold-launch). Home alone prepared SRD 5.1. The test disabled the browser network and disconnected the origin, closed the page and opened a new one at phone width. **Deck 7** persisted across reload, **armor** finished searching and the last result showed selectable matching text. Closing Rules preserved the note. The server recorded 1,452,760 bytes before the first reader response at 134 ms and 8,925,042 total bytes by the ready check at 267 ms.
- 2026-12-21 — Tested the HTTPS preview with a temporary certificate on loopback only. Home, worker, versioned release inventory and direct sheet URL returned 200 with the expected media types. A path outside the site returned 404. The preview was stopped. Physical Safari and trust on the owner's network remain untested.
- 2026-12-21 — An earlier smoke run during implementation reported four failures in reader and sheet navigation tests. Cause undetermined. A full `npm run verify:smoke` rerun passed diagnostics, lint, 518 unit tests, 129 Chromium tests (five skips) and 118 Storybook tests. Svelte autofix checks and Tailwind canonical class checks were clean for the layout and navigation.

- 2026-12-21 — Chromium on local build `1797856854258` passed four checks. A missing app file blocked readiness and recovered on retry. Offline links selected two IDs and preserved wrong-system and missing-character handling. A missing reader file and a 200 HTML sign-in response kept the app ready and the book unavailable. **Finish download** then transferred only the PDF. Vitest also rejected partial, truncated and altered bytes.
- 2026-12-21 — From a fresh Home visit, the server sent 1,451,689 body bytes before the first reader response at 130 ms (an upper bound for app preparation). The visible SRD 5.1 ready state appeared by 269 ms with 8,923,971 cumulative bytes. This includes normal page requests and verified downloads. Uncompressed loopback timings exclude phone and network constraints. Search completion is checked separately after disconnecting.

- 2026-12-21 — Inventory build `1797856599301` after correcting directory enumeration. The app contained 32 files (1,037,521 bytes), including all four HTML files and route chunks. The initial reader set contained 24 files (4,313,569 bytes). Both approved documents matched the [source inventory](../../../../THIRD_PARTY_NOTICES.md), totaling 9,190,088 bytes. These are uncompressed file sizes. Only the first book participates in the early proof. All 17 build inventory tests and the worker type check passed.

| Evidence                                                                          | Status                                             |
| --------------------------------------------------------------------------------- | -------------------------------------------------- |
| Initial build, Chromium cold launch and retry, smoke and strict change validation | Passed                                             |
| Physical iPhone Safari cold launch                                                | Owner confirmed restart, characters and 5.1 access |
| Both books, mixed restore and upgrades                                            | Passed in automation                               |
| iOS and Android installation, transfer and integrated restart                     | Carried into BL-072                                |
| Final owner decision                                                              | Approved for archival on 2026-12-21                |

### Pages upgrade

**2026-12-21 — Controls release.** Pages commit `866b89e` changed only `dl-proof/`. The proof reports `1797905912391` and the main site remains on `1797853429365`. In a persistent Chromium profile starting on `1797903086580`, waiting for the update, closing the proof tab and opening a new tab in the same browser brought up the new release with both books ready. A fresh profile verified the online current-version message, the offline check failure, cold launch, saved note and completed **armor** search in both editions. The manual switch itself was tested between local production builds. There is no newer public release to apply yet.

**2026-12-21 — Live two-book proof.** Pages commit `838f2fb` changed only `dl-proof/`. The hosted proof now reports `1797903086580`. The main site stayed on `1797853429365`. All three sheet URLs, the worker, inventory, manifest and icons returned 200 with the expected media types. A fresh Chromium profile at 390 × 844 reached **All ready offline** from Home, disconnected and reopened the URL in a new tab. Theren's **Deck 7** note survived reload. **Find → armor** completed in both Theren's and Mira's rules, with matching text on the last result.

**Upgrade observation.** Before publication, open the previous proof in a persistent Chromium profile and wait for 5.1 readiness. Close the browser. After publication, open the same URL online in that profile. The prior build `1797900709408` initially appeared. With the new worker waiting, closing the proof and immediately navigating a pre-opened blank tab to the URL still showed the previous build after five seconds. A full browser close and relaunch in the same profile showed the new build and both ready books. The reason for the extra launch is unknown. Repeat both paths during [BL-072](../../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix). Verify the release before going offline. Never clear website data to switch releases.

**2026-12-21 — Owner report, Safari.** The owner encountered the same stale-version symptom during the one-book to two-book Pages upgrade. Exact device and OS, open tabs, observed build IDs, elapsed time and recovery steps were not reported. The original proof lacked the waiting-update message. The cause of the extra launch on Safari remains unconfirmed.

**Owner decision.** The owner reported otherwise expected behavior and approved adding a manual switch to BL-094. This report does not establish which installation, transfer or device checks were performed.

**Next phone retest.** Begin on a release with the controls. After a newer build is published, open **⋮ → Offline & Install → Check for updates**. Verify the menu indicator, record the release and cancel **Update & reload** once. Leave a note unsaved in another proof tab, confirm the update and expect both tabs to stay on the original build. Save the note, close that other tab and confirm again. Check the new release, both books and saved edits without quitting Safari. Also retest automatic activation separately. If the old release persists, record timing and whether restarting Safari resolves it.

### Interrupted WebKit update

**2026-12-21 — Agent reproduction.** In [the release rehearsal](../../../../docs/verification.md#release-and-rollback-rehearsal), WebKit on macOS loaded A `1797905035723`, rejected B `1797905062729` with a missing Shadowdark sheet and successfully reopened A offline. Restore B, reconnect, wait for **Update ready**, save the draft, close all tabs and reopen Home offline. Expected B. Instead the first navigation failed with `FetchEvent.respondWith received an error: TypeError: Load failed`. Three isolated repeats failed at the same step. A diagnostic run saw an empty B cache after the interruption. Only one entry remained on retry even though all files were requested. This was a separate observation from the owner's stale Safari launch.

**Fix and retest.** Recreate only an empty candidate cache before installing. Check for the complete saved shell before accepting an install, switching manually and retiring old files. With A `1797905824984` and B `1797905828856`, three consecutive WebKit retries passed through automatic upgrade, offline Find, saved notes and rollback with two PDF requests each.

### Chromium reset retest

**2026-12-21 — Agent observation on macOS, desktop Chromium.** During `npm run test:e2e:all` with one worker, the [reset example characters test](../../../../tests/characterSheet.smoke.spec.ts) opened the seeded Home page through Playwright's Vite server. After clicking **Reset example characters**, then **Cancel**, focus returned to the trigger. Pressing Enter should reopen **Reset example characters?**. The visibility assertion at line 40 timed out after 5,000 ms because the dialog was absent. This was the development host with offline registration disabled. Cause unknown.

**2026-12-21 — Retest.** The four-worker Chromium smoke run passed. Three isolated reruns passed unchanged with `node_modules/.bin/playwright test tests/characterSheet.smoke.spec.ts:32 --project=chromium --workers=1 --repeat-each=3`. The serial matrix passed this case in the other projects. Track recurrence in the [playtest matrix](../../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix). Keep the original timing and check focus, Enter, Escape, confirmation and reload together.
