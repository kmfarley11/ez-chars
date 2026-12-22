# BL-094 implementation plan

Follow the [offline requirements](specs/offline-app-availability/spec.md) and [design](design.md). The first proof checks feasibility. Final owner approval is separate.

## 1. Offline cold launch

- [x] 1.1 Record two lightweight ADRs in [decisions](../../../../docs/decisions/) covering web installation without added dependencies and the service worker's release, reader and book lifetimes. Link both here and check their trade-offs against the two design diagrams. Create or update the [review record](verify.md) with build identity and device setup. See [web installation](../../../../docs/decisions/2026-12-21-keep-offline-installation-web-native.md) and [cache lifetimes](../../../../docs/decisions/2026-12-21-separate-offline-release-and-rules-caches.md).
- [x] 1.2 Emit the release inventory and base-scoped worker through the static production build. Verify `npm run build` includes all four HTML entries, lazy chunks, the hashed PDF.js pair, reader support files and both approved SRDs. Record measured sizes and add Vitest checks for missing output, provenance mismatches and excluded paths.
- [x] 1.3 Register and stage the complete app independently of books. Implement scoped request matching, failure reporting and initial retry. Test incomplete installs, cache ownership, direct links with different IDs and preservation of wrong-system and missing-character handling. Confirm no live registration in dev or Storybook.
- [x] 1.4 Start preparation automatically on the first connected visit. Prove the shared download action and progress states with the reader and SRD 5.1. Test rejection of HTML, partial and truncated responses, and require the complete reader before reporting readiness. Record transferred bytes and time to first usable book during the proof.
- [x] 1.5 Add a production-only Playwright cold-launch test using a fresh profile, Home only, offline restart, saved note and completed Find. Document and run its exact command in [verification](../../../../docs/verification.md). Run `npm run verify:smoke` and record results in [verify.md](verify.md).
- [x] 1.6 **Offline cold-launch proof.** Repeat the [proof](verify.md#offline-cold-launch) on an iPhone over HTTPS, record evidence and correct failures before expanding the matrix or polishing installation. No separate mid-apply approval is required.

## 2. Complete downloads and upgrades

- [x] 2.1 Extend preparation to SRD 5.2.1 and finalize the measured reader file set. Verify both editions offline through readable distant pages, completed Find, navigation and return to a draft. Record the range decision and measured online impact in the worker ADR.
- [x] 2.2 Route automatic setup, **Download all**, **Finish download**, reconnect and relaunch through one bounded download process. Cover concurrent callers, lost worker state, missing files and refused writes in Vitest. Verify the [interruption cases](verify.md#interruptions-and-upgrades) with server counts showing one failed file costs one repeat transfer. Prove that opening Rules mid-download shares the in-flight PDF with preparation. See the [duplicate transfer](verify.md#review-findings).
- [x] 2.3 Implement isolated candidate installation, natural activation and scoped cleanup. Test a changed reader, an unchanged book, a changed digest and an unrelated origin cache. Exercise failed and successful A-to-B upgrades with a draft in another tab and record the observed versions and transfer counts. Reject missing release dependencies and recover from an invalid saved inventory on retry. Repeat the [inventory failures](verify.md#review-findings) before deployment.
- [x] 2.4 Document build output, actual static preview, release checks and scoped rollback in the [verification guide](../../../../docs/verification.md). Rehearse rollback on the controlled origin and confirm characters survive. Keep public deployment separate. Plan retirement of the nested Pages proof and its scoped worker before the next full deployment. Preserve main-site caches and character data.

## 3. Installation and player guidance

- [x] 3.1 Add the manifest, icons and browser prompt handling. Refresh inventory coverage and test base-relative Home launch, prompt dismissal and standalone behavior. Verify iOS instructions cover separate readiness, edited examples and destructive replacement.
- [x] 3.2 Integrate the dialog with desktop and phone navigation using shared controls. Preserve external links and Source notices with visible online guidance. Add the [single story sandbox](verify.md#storybook-sandbox) and check keyboard, focus return, outside dismissal, phone sizing and status announcements in the real host. Update the control audit if needed. Distinguish next-launch readiness on the first uncontrolled sheet or make the reader available immediately. Retest the [first-tab failure](verify.md#review-findings) without forcing reloads.
- [x] 3.3 Verify all systems, direct links, create and save, offline mixed backup and restore, unavailable sources and both readers in production browser tests. Record the one-book iPhone result and limitations. At final approval the owner accepted automated coverage for closure. The remaining physical iOS and Android [integrated checks](verify.md#integrated-review), including installation and JSON transfer, moved to [BL-072](../../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix).
- [x] 3.4 Add player-initiated update checks, a waiting indicator and confirmed reload. Block activation while another game is open. Rehearse failed checks, cancellation, multi-tab safety, reuse of both books and switching without quitting the browser. Record the [Pages upgrade](verify.md#pages-upgrade) outcome.

## 4. Integrated verification

- [x] 4.1 Run `npm run verify:smoke`, then `npm run verify:all` for audit, diagnostics, lint, coverage, builds, Storybook, cross-browser E2E and performance. Run remaining gates individually if a command stops early. Run the dedicated production suite across Chromium, WebKit and Firefox. Record dated results, failures and retests in [verify.md](verify.md).
- [x] 4.2 Compare results with the [requirements](specs/offline-app-availability/spec.md), reconcile the ADRs and diagrams with actual behavior, and run `openspec validate bl-094-offline-pwa-support --strict`. Confirm all evidence and unresolved limitations are visible for review.

## 5. Backlog Updates & Reconciliation

- [x] 5.1 Review automatic downloads against measured transfer cost and player feedback. Record the outcome in [the offline download follow-up](../../../../docs/backlog.md#offline-download-preferences). Reconcile BL-072 rehearsal coverage and other deferred work, update [active goals](../../../../docs/active-goals.md) as applicable and verify no unresolved trigger exists only in the change.
- [x] 5.2 **Post-apply user review and explicit approval.** The owner accepted the reported test results and requested archival on 2026-12-21. See the [owner decision](verify.md#owner-decision).
- [x] 5.3 **Archive only after approval.** Sync the delta to the main capability, preserve the archived delta and repair relative links after the move. Validate the affected main spec strictly and run `openspec validate --all --strict`.
- [x] 5.4 **At archive** remove BL-094 from its queue and catalog, add a dated Done Recently summary and retain only the latest three to five entries. Re-sequence Next recommended sequence, check active goals and confirm follow-ups remain reachable. Supply a commit suggestion including BL-094.

## Executor Recommendation

Minimum capability tier — Advanced.

| Working phase            | Boundary   | Reasoning | Complexity | Rationale                                                         |
| ------------------------ | ---------- | --------- | ---------- | ----------------------------------------------------------------- |
| Initial proof            | 1.1–1.5    | High      | Complex    | Align emitted files, scope, first control and offline navigation. |
| Evaluate phone evidence  | 1.6        | Medium    | Moderate   | Distinguish setup and device limits from implementation failures. |
| Ordinary proof revisions | 1.6 retest | Medium    | Moderate   | Correct feedback and rerun the same journey.                      |
| Complete delivery        | 2.1–2.4    | High      | Complex    | Protect active sessions across interruptions and deployments.     |
| Integrate installation   | 3.1–3.3    | Medium    | Moderate   | Reuse existing presentation and transfer contracts.               |
| Strategic review         | 4.1–5.2    | High      | Complex    | Weigh cross-platform results and data safety before owner review. |
| Approved closure         | 5.3–5.4    | Medium    | Moderate   | Preserve spec history, links and rehearsal scope.                 |

Escalate to High if a revision affects activation, storage isolation, draft safety, source ownership or an unexplained device regression. Reopen the affected phase if final feedback changes behavior.
