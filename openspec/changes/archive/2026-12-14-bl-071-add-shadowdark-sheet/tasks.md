## 1. Bounded gear and sparse-sheet proof

- [x] 1.1 Map the rough sketch, PRD crawler/hireling scenarios, two-system fallback branches and shared interaction families identified in design.md. Record which landmarks, Tier 1/2/3 controls, dense-list behavior, quickfilters and references to adopt, adapt or decline. Use only the reviewed bibliographic metadata and original fixture content.
- [x] 1.2 Build a Shadowdark-owned gear slice with stable row identity, optional whole-entry cost and optional authored capacity. Unit-test add, edit, remove, zero/free, unknown cost, absent versus zero capacity, exact capacity, overage, invalid cost and cancellation. Derive the summary from committed entries.
- [x] 1.3 Compose the actual gear controls and edit adapter in one isolated canonical Page host with Crawler and Hireling fixtures. Include working HP, capability and quick-note interactions sufficient for the [review card](verify.md). Keep production routes, supported storage formats and public creation choices untouched through this gate.
- [x] 1.4 Run the smoke gate and targeted catalog browser checks for proof isolation/reset, keyboard operation and phone layout. Use ordinary stories and manual interaction bullets; keep repeatable assertions in Vitest or Playwright. Add actual story links and dated evidence to verify.md.

## 2. STOP — Human gear proof review and approval

- [x] 2.1 STOP for explicit owner review of the [gear and hireling proof](verify.md). Record whether free/unknown/over-capacity states are clear, whether player-entered costs work for bundles, and whether a sparse hireling is usable. Approval authorizes section 3. If option A needs revision, update the proposal/design/specs as applicable and repeat the bounded proof before registering the third system.

## 3. Approved system rollout

- [x] 3.1 Complete the edition-owned strict v0 schema, factory, identity, validated edits and original representative, sparse and saturated fixtures. Cover stable IDs, field/record notes, absent versus zero, invalid records, version mismatches and idempotent round trips in nearby contract tests.
- [x] 3.2 Extend explicit system dispatch for creation, list summaries, guarded routes, local load/save and reviewed JSON backup. Replace binary fallbacks. Test correct, wrong and missing routes; mixed three-system reload/restore; duplicate ID policies; whole-import rejection; and protected recovery. Preserve both current D&D formats.
- [x] 3.3 Complete the production Page using the approved gear slice, shared field/collection controls, system-native landmarks, progression, abilities, live state, capabilities, talents/spells, currency and notes. Keep first-entry actions reachable on sparse records and bound the large collections. Reuse the same Page and edit session in canonical stories and the real route.
- [x] 3.4 Register the six curated topics for the Quickstart and reviewed core book in the shared document outline and place the publisher link first. Verify topic-preserving source selection, printed/PDF numbering, ownership and unofficial/source-not-included wording, stale/offline states, return to editing and absence of automatic D&D fallback. Inspect production assets and fixtures for source-boundary regressions.
- [x] 3.5 Exercise ordinary crawler, hireling and saturated scenarios through black-box Playwright journeys. Include mobile HP/notes, gear changes and retrieval, annotation ownership, keyboard/focus return, external destination and mixed backup. Update maintainer navigation, accessibility audit where relevant and the architecture/versioning ADRs with actual findings.
- [x] 3.6 Run smoke, production build, focused Firefox/WebKit/emulated mobile and catalog checks, existing D&D scroll baseline and strict OpenSpec validation. Record results, route links, physical-device coverage and remaining gaps in verify.md; reconcile material follow-ups into the backlog.
- [x] 3.7 Add Source notices to the shared reference panel for all systems, reuse the About destination, and verify section selection, fallback, separate-tab opening, preserved reference context and phone touch sizing. Record the review steps and automated evidence in verify.md.

## 4. Final review and explicit approval

- [x] 4.1 Self-review dispatch exhaustiveness, schema/data recovery, sparse absence, component reuse, fixture isolation, reference scope and evidence for both D&D regressions. Hand off the concise ordinary-route checks in verify.md.
- [x] 4.2 STOP for explicit owner review and approval of the ordinary-sheet rollout. Record the decision and date in verify.md. The gear gate and automated checks do not satisfy this final gate.

## 5. Backlog Updates & Reconciliation

- [x] 5.1 After approval, confirm all deferred findings have backlog owners, sync and archive the change, repair archive-relative links, and strictly validate each affected main specification and the full set.
- [x] 5.2 Remove BL-071 from the active queue and catalog, add a dated Done Recently entry, prune to 3–5 entries, and re-sequence Next Recommended Sequence. Update active goals and distinguish delivered sheet coverage from BL-072 readiness and BL-081 feedback work. Provide a BL-071 commit subject.

## Executor Recommendation

Minimum capability tier: **Advanced**. Use the phase boundaries below for reasoning and review.

| Working phase                     | Boundary                  | Reasoning | Complexity | Rationale                                                                       |
| --------------------------------- | ------------------------- | --------- | ---------- | ------------------------------------------------------------------------------- |
| Build bounded proof               | 1.1–1.4                   | Medium    | Moderate   | Local slot accounting and a narrow production-backed fixture.                   |
| Evaluate owner feedback           | 2.1                       | Medium    | Moderate   | Distinguish unclear labels from a mismatch in the accounting model.             |
| Ordinary proof revisions          | Section 1 before approval | Medium    | Moderate   | Reuse the same controls, fixtures and review card.                              |
| Establish third-system lifecycle  | 3.1–3.2                   | High      | Complex    | Wrong-system fallbacks and mixed-store recovery can affect existing characters. |
| Complete approved rollout         | 3.3–3.7                   | Medium    | Moderate   | Production wiring follows established interaction and citation contracts.       |
| Strategic self-review and handoff | 4.1–4.2                   | High      | Complex    | Reconcile both D&D regressions, sparse states and source boundaries.            |
| Approved archival                 | 5.1–5.2                   | Low       | Simple     | Mechanical sync, traceability and validation.                                   |

Escalate to High if proof feedback changes which data is authoritative, a shared abstraction starts enforcing D&D concepts, or an import could discard existing characters. Pause for owner scope review if requested source use goes beyond approved citations.
