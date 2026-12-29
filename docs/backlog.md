# Prioritized Backlog

This is the prioritized engineering backlog for ez-chars.

Use this file with:

- [../AGENTS.md](../AGENTS.md)
- [active-goals.md](active-goals.md)

Treat [active-goals.md](active-goals.md) as the boundary document defining product scope, and this file as the prioritized queue of candidate work.

## Backlog Triage & Refinement Workflow

We expect to ideate and triage backlog items through the following workflow:

1. **Ideation Sandbox (Unsorted Ideas)**: Dump rough thoughts, refactor ideas, or feature wishes directly into the `## Ideation Sandbox` at the bottom of this file. This provides a low-friction space for human and agent brainstorming.
2. **Refinement Sessions with AI**: Before implementing a sandbox item or new request, engage in a refinement session with an AI agent (e.g., in a chat thread or via the `/opsx-explore` thinking workflow / `openspec-explore` skill). The goal is to move from rough ideas to a structured backlog item.
3. **Structured Refinement Outputs**: Refinement sessions must output the following standardized fields to define new backlog items (transitioning away from the legacy Size, Scope, Slices, and DoD structure):
   - **Purpose:** What user problem are we solving?
   - **Included behavior:** What is the smallest useful capability?
   - **Excluded behavior:** What tempting features should remain out of scope?
   - **Ambiguities:** What decisions must be made before implementation?
   - **Success:** What observable scenarios would convince you it works?
4. **Triaging to the Backlog**: Assign the refined item a durable priority-neutral ID (e.g., `BL-065`), create its detailed definition once in the refined backlog catalog, and add a link to that definition in the appropriate P0/P1/P2 queue.
5. **Recommending an Execution Path**: End every exploration or refinement with an explicit recommendation, using [the repository change-classification and ADR thresholds](../AGENTS.md#change-classification--adr-triggers): direct/ad hoc implementation, an ADR-only update, a compact OpenSpec change, or a full OpenSpec change. State separately whether an ADR is triggered, whether a durable spec delta is likely, and whether the coding or architectural scope benefits from OpenSpec's proposal, design, and task artifacts. Include a short rationale and identify any unresolved decision that blocks implementation. Human-authored and agent-assisted direct coding follow the same classification.
6. **Executing the Chosen Path**: Fast-track work may proceed directly without an OpenSpec change. ADR-only work may create or update the decision record directly. For compact or full OpenSpec classifications, run `/opsx-propose` (or trigger the `/opsx:propose` workflow) to generate the planning artifacts (`proposal.md`, `design.md`, `specs/`, and `tasks.md`) within the change workspace, adding an ADR when separately triggered. The refined backlog item forms the input template for the proposal.
7. **Proof-Before-Propagation Gate**: During exploration and proposal, look for consequential interaction, visual, data-shape, generated-output, or developer-ergonomics decisions that can be tested through a small isolated proof before broad rollout. When human feedback could materially change later work, plan a pre-gate proof batch, a named unchecked human review/approval task, and a dependent rollout batch. Storybook coverage alone does not require a gate; the proof must expose a meaningful choice. Apply agents stop at the named gate and resume only after explicit approval.
8. **Post-Apply Human Gate**: Every OpenSpec change must end its apply checklist with a user review and explicit approval task. Agents may finish implementation and verification tasks, but must leave this gate unchecked, present the resulting scope, verification, and material fallout, and wait for approval before treating the change as done or archiving it. A request to start apply work or a passing test suite does not satisfy this gate.

### Backlog ID Rules

- Existing `p0-*`, `p1-*`, and `p2-*` IDs are grandfathered durable identifiers. Do not rename them merely because their priority changes.
- Assign new refined items the next unused priority-neutral `BL-NNN` identifier. Keep three zero-padded digits through `BL-999`; expand only when that capacity is actually exhausted.
- Treat the numeric suffix as identity, not ranking or execution order. Priority belongs in the P0/P1/P2 queue and the "Next recommended sequence."
- Before allocating an ID, scan current backlog entries and active or archived OpenSpec changes; consult Git history if the candidate may have been removed. Never reuse a completed, removed, or abandoned ID.
- Leave raw sandbox ideas unnumbered until they are refined and promoted. Do not create hierarchical variants such as `BL-065a`; implementation slices belong in OpenSpec tasks.
- Name the corresponding OpenSpec change `bl-NNN-short-slug`, preserving the backlog identity in lowercase kebab-case.

### Priority Classes

These are roadmap priorities, not permanent properties of an item:

- **P0 — Product prerequisite:** Work necessary to satisfy the current product goals and call the scoped product the product we intend to deliver. Active P0 work takes precedence over improvements and feature expansion.
- **P1 — Priority improvement:** High-value product, UX, developer-UX, reliability, or maintainability work that should generally be addressed before broadening the product with lower-priority features. The current product may remain usable without it.
- **P2 — Future feature work:** New or expanded product capability generally deferred until the relevant P0 prerequisites and selected P1 improvements are complete.

Priority may change as goals and evidence change. Reprioritize an item by moving only its ID link between the queues below; never rename its ID or cut and paste its detailed definition. Priority is also distinct from readiness: a blocked or trigger-deferred item may retain its strategic priority while being omitted from the next recommended sequence.

The owner may intentionally pull forward a P1, P2, or ad hoc task. Agents should surface dependency, scope, and resequencing consequences, but must not reject work solely because a higher-priority item exists.

Pre-playtest stretch goals are P1 improvements to pursue if time permits. They must leave time for rehearsal and cannot delay invitations. If rehearsal uncovers a blocker, address the specific problem and repeat the affected checks before handoff.

## Current Priority Queues

These lightweight queues record priority membership only. Detailed definitions live once in the [refined backlog catalog](#refined-backlog-catalog).

### P0 — Product Prerequisites

- [`BL-072` — Harden the three-system external-playtest matrix](#harden-the-three-system-external-playtest-matrix)
- [`BL-081` — Prepare playtest feedback collection](#prepare-playtest-feedback-collection) _(final prerequisite before external invitations)_
- [`BL-096` — Reconcile external playtest evidence](#reconcile-external-playtest-evidence) _(after sessions, required for the product-v1.0 decision only)_

### P1 — Priority Improvements

#### Desired before the cruise playtest if time permits

- [`BL-104` — Make compact Play the default 2014 sheet](#make-compact-play-the-default-2014-sheet)
- [`BL-100` — Test short section descriptions on phones](#test-short-section-descriptions-on-phones)
- [`BL-101` — Resume the last Rules page during play](#resume-the-last-rules-page-during-play)

#### Deferred until after the first playtest

- [`BL-087` — Bring contextual rules references into focused editing](#bring-contextual-rules-references-into-focused-editing)
- [`BL-092` — Keep dialog dismissal controls in a consistent position](#keep-dialog-dismissal-controls-in-a-consistent-position)
- [`BL-103` — Edit or remove one scratchpad note](#edit-or-remove-one-scratchpad-note)

#### Other priority improvements

- [`BL-091` — Shorten local verification while preserving regression coverage](#shorten-local-verification-while-preserving-regression-coverage)
- [`BL-066` — Prove bounded fillable-PDF interoperability](#prove-bounded-fillable-pdf-interoperability)
- [`BL-083` — Investigate scene-aware runtime guidance and focus](#investigate-scene-aware-runtime-guidance-and-focus) _(trigger-deferred and omitted from the recommended sequence until multi-system navigation evidence exists)_
- [`p1-010` — Add GitHub Actions for quality gates](#add-github-actions-for-quality-gates-and-release-orchestration) _(trigger-deferred and omitted from the recommended sequence until CI needs justify it)_

### P2 — Future Feature Work

- [`BL-105` — Search 2014 inventory across categories](#search-2014-inventory-across-categories)
- [`BL-080` — Connect user-owned rules PDFs locally](#connect-user-owned-rules-pdfs-locally)
- [`BL-079` — Consolidate inline SVGs into a unified Icon atom](#consolidate-inline-svgs-into-a-unified-icon-atom)

## Next Recommended Sequence

_Goal: First External Playtest_

The queues above record strategic priority membership; this list records the dependency-aware action order and may omit blocked or trigger-deferred items.

1. [BL-072](#harden-the-three-system-external-playtest-matrix) — [Gate 2.3](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#mixed-system-compatibility-proof) approved. Rehearse the integrated v1 candidate in [short sittings](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#owner-rehearsal). Verify the [save fix](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#suspected-failures), offline upgrade and compatible rollback on the release candidate before external handoff.
   - **Next phone pass.** Check the [approved layout](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#ergonomics-review) for adjacent taps, outline and Rules discovery, physical Safari behavior and Other Gear search with the keyboard open. On [2014 Play](../openspec/changes/bl-104-adopt-2014-play/verify.md#short-phone-pass), include a sparse NPC and watch the scrolling needed to reach Actions.
   - Prioritize any confirmed loss of information, touch access, reference lookup or draft return.
   - Keep BL-072 open through [owner test drives and triage](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#feedback-and-triage). Review priorities together before fixes or a pivot. Track independent changes under their own IDs, record where to resume and retest the affected journeys on the combined build.
   - **Play review.** On the deployed 2014 sheet, check draft visibility and keyboard activation after a tap away. See [F29–F30](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#december-27-phone-feedback).
   - **Readiness work.** After approval, verify successful retries and mixed restores on the integrated build. Complete the [owner rehearsal](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#owner-rehearsal), physical devices, offline upgrades and final review on the handoff candidate.
   - **Cruise stretch goals, in order** — [BL-100](#test-short-section-descriptions-on-phones) a phone heading experiment if players hesitate, then [BL-101](#resume-the-last-rules-page-during-play) session-only page resume. Skip any that would delay the final offline rehearsal or feedback path. Repeat affected BL-072 checks on the handoff build.
2. [BL-081](#prepare-playtest-feedback-collection) — Use rehearsal findings to finalize the survey and verify the feedback path before invitations.

Defer [BL-087](#bring-contextual-rules-references-into-focused-editing), [BL-092](#keep-dialog-dismissal-controls-in-a-consistent-position) and [BL-103](#edit-or-remove-one-scratchpad-note) until after the playtest unless rehearsal reveals a blocker. Once participants have played, [BL-096](#reconcile-external-playtest-evidence) owns the findings.

The three sheets now share navigation, focused editing, collection controls and reference access. Each system owns its data and vocabulary. Use rehearsal evidence to decide whether to open the scene-aware investigation (`BL-083`). The separate 2014 PDF export proof (`BL-066`) remains P1 and depends on exact-template processing and output rights.

## Refined Backlog Catalog

Each active refined item has one stable detailed definition in this catalog. Queue entries and the recommended sequence point here; reprioritization must not relocate or duplicate these definitions. When an item is completed and archived, remove its queue link and catalog definition, then retain only the bounded summary required by [Done Recently](#done-recently).

### Add GitHub Actions for quality gates and release orchestration

ID:

- `p1-010`

Refinement outputs:

- **Purpose:** Provide a cloud-backed CI verification safety net specifically for release milestones, avoiding redundant compute waste on routine daily commits, while providing a local script to orchestrate release tagging and CI triggering.
- **Included behavior:**
  - Create a `.github/workflows/verify.yml` workflow file.
  - Trigger the CI workflow ONLY on specific release branch prefixes (e.g., `release/*`) or explicit git tags (e.g., `v*`).
  - The workflow executes `npm run check`, `npm run lint`, and `npm run test` in sequence.
  - Add an `npm run release` script to `package.json` that facilitates standard versioning, tagging, and branch creation to seamlessly trigger the CI pipeline.
- **Excluded behavior:**
  - Running CI on every push to `main` or arbitrary feature branches.
  - Automated CD deployment steps (we continue to use local `npm run deploy` to GitHub Pages when ready).
- **Ambiguities:**
  - What versioning/tagging scheme should `npm run release` follow? (e.g. semantic versioning, standard-version)
  - Does the release script push the tag automatically, or just create it locally for manual push?
- **Success:**
  - Pushing routine commits to `main` does not trigger CI.
  - Running `npm run release` creates a tagged release commit/branch.
  - Pushing that release tag/branch triggers the GitHub Action which correctly runs the quality gates in the cloud.

### Prove bounded fillable-PDF interoperability

ID:

- `BL-066`

Sequencing context:

- The three-system form audit is complete in `docs/fillable-pdf-interoperability-audit.md`. The proposed [export-first change](../openspec/changes/bl-066-export-supported-character-pdf/proposal.md) targets the existing 2014 schema after exact-template processing/output rights are resolved. This P1 proof can proceed independently of playtest readiness.

Refinement outputs:

- **Purpose:** Make it easier to move between ez-chars and publisher-provided fillable sheets without allowing a lossy page layout to become canonical character storage.
- **Included behavior:**
  - Export one selected 2014 character into one exact user-selected official blank form, without bundling, automatic fetching, or retention. Resolve processing and filled-output permission first; user selection is not a rights workaround.
  - Keep original form fields editable; review Included / Continued / Not represented before download, with acknowledgment for omitted authored content or meaningful game information. Internal IDs and app-only presentation state receive a compact limitations disclosure rather than forcing acknowledgment. JSON remains the full-fidelity backup.
  - Preserve mapped overflow on readable, app-authored continuation pages, explicitly non-fillable, with clear originating-section references. Move overflowing prose in full and continue excess records intact without duplicate content; disclose that later PDF edits do not regenerate continuations. Reject output that cannot be faithfully rendered within documented, proof-measured limits instead of silently clipping or substituting text.
  - Keep the mapping system-specific and export all mapped data regardless of sheet filtering, density limits, or pinning. Unknown/revised templates and failed/cancelled export leave stored characters unchanged.
  - Require an actual sparse/saturated PDF proof, including edit/reopen, print, and phone download checks before app rollout. Defer 2024's opaque field map and Shadowdark's separate rights gate.
- **Excluded behavior:**
  - PDF import in this change; reviewed scalar import is captured separately in raw ideation below.
  - Bundled/fetched publisher forms, hidden embedded character backups, arbitrary user-upload processing, and server processing.
  - Treating PDF as the full-fidelity persistence or backup model.
  - Arbitrary, homebrew, scanned, image-only, or unrecognized PDF layouts; OCR and inferred extraction.
  - Pretending annotations, references, source links, unlimited collections, or stable IDs can round-trip when the form cannot represent them.
- **Ambiguities:**
  - What exact permission basis clears this bounded local filling/output workflow under the resource policy? This remains an execution prerequisite, not an assumption.
  - Which exact fields, glyphs, resource limits, and viewer combinations pass the real-output proof? Material coverage reductions require explicit reconciliation.
- **Success:**
  - A representative character exports to the exact supported form and remains usable in the project's declared PDF viewers, with every lossy field disclosed.
  - Export does not mutate or reduce the validated system document or JSON backup.
  - Sparse and saturated output remains useful and original fields remain editable; continuation pages and unsupported data have explicit, reviewed limits.
  - Automated fixtures detect field-map or template-signature drift.
- **Recommended workflow:** Full OpenSpec change because it adds durable PDF-export requirements and needs coordinated mapping, UI, privacy, and output-verification work. Record an ADR for the projection/dependency boundary. Named human PDF proof precedes rollout, followed by separate final integrated approval.

### Connect user-owned rules PDFs locally

ID:

- `BL-080`

Sequencing context:

- Defer until `BL-069` establishes and playtests the resource catalog, source identity, locator integrity, and in-app viewer. This is a P2 product expansion rather than a first-external-playtest prerequisite and is intentionally omitted from the Next Recommended Sequence until a supported user-owned source and privacy/rights review are selected.

Refinement outputs:

- **Purpose:** Let a user connect a lawfully possessed rules PDF on their own device so known references can open inside the established viewer without ez-chars distributing, uploading, syncing, or granting access to that document.
- **Included behavior:**
  - Add a user-local source connection workflow for an explicitly supported registered source and edition, using plain language such as `Connect your PDF`, `Connected on this device`, and `Reconnect your copy` rather than implying a server upload.
  - Show `Requires your copy · not connected` before activation, then offer a just-in-time connection action plus a proactive Manage Local Sources path; once connected, reuse the `BL-069` in-app viewer and locator experience.
  - From the Shadowdark sheet’s right-edge Rules button, keep the publisher link and reviewed Player Quickstart page references available without a file. After the source review, offer **Connect your PDF** there for supported copies. Open a verified copy in the reader with page navigation and Find. Distinguish the Quickstart from the full rulebook and use only the matching edition’s page map. Coordinate saved locations and player notes with the viewer bookmark exploration in the Ideation Sandbox.
  - BL-071 registers the owner’s reviewed V4-8 core-book copy as a link-only alternate for six topics. Its [source record](../THIRD_PARTY_NOTICES.md#shadowdark-rpg-core-rulebook) identifies the copy and page basis. Reuse those identities if it becomes a supported local source; preserve printed/PDF differences and recheck the selected file before enabling page jumps.
  - Read only a file the user deliberately selects, keep its bytes on the current device/browser profile, and state accurately whether the source is session-only or remembered locally. Never include source bytes in character persistence, JSON backup/export, telemetry, or network requests.
  - Verify the selected document against the supported source/edition before enabling curated exact-page locators. A mismatch must not inherit another edition's page map silently; retain source guidance and a safe reconnect or limited-view path.
  - Make remembering a source explicit and optional, use a storage boundary suitable for PDF-sized blobs rather than `localStorage`, report quota/persistence/eviction limitations, and recover through a non-destructive Reconnect flow when bytes or permissions disappear.
  - Let the user inspect connected source identity, local-only status, storage use where available, and remove/forget the document without affecting characters, annotations, locators, or other sources.
  - Re-review rights, privacy, security, untrusted-PDF handling, supported-browser behavior, and local-storage lifecycle before public implementation.
- **Excluded behavior:**
  - Server upload or processing, cloud or cross-device sync, sharing a connected source, bundling or redistributing protected content, bypassing authentication or DRM, vendor-account integration, or implying ownership verification beyond the selected file/source match.
  - Arbitrary unknown-document ingestion, user-authored locator-map tooling, OCR, semantic processing, generated excerpts, normalized compendium records, or a persistent cross-document full-text index.
  - Storing document bytes inside character schema data, localStorage, application exports, committed fixtures, source control, logs, screenshots, or agent-visible processing artifacts.
  - Treating a filename, display title, purchase assertion, or user possession alone as sufficient proof that a curated locator map matches the selected edition.
- **Ambiguities:**
  - Which one supported user-owned source/edition supplies the first lawful proof, and what stable evidence may the public app retain to verify that edition without redistributing protected expression?
  - When a PDF is valid but does not match the known edition, should the baseline permit unlocated session viewing or reject it until a supported locator map exists?
  - Should the first cross-browser persistence proof copy bytes into origin-private storage, retain a permissioned file handle where supported, or offer remembered copying only with a session-only fallback?
  - What size, quota, persistence-request, private-browsing, eviction, and device-change language is understandable enough that `remembered locally` does not promise durable backup?
  - Which encrypted, malformed, scripted, or otherwise unsupported PDFs must be rejected before the viewer processes them?
- **Success:**
  - A user with the supported edition can connect it without network transmission, open a known reference at the verified locator, close/reopen the app according to the selected persistence mode, and understand that availability is device/browser-local.
  - A different or changed edition never receives an incorrect exact-page locator silently, and reconnecting or removing a source leaves character data and annotations unchanged.
  - Browser quota, permission loss, storage eviction, private browsing, invalid files, and viewer failures produce clear non-destructive recovery paths.
  - No connected PDF bytes or extracted source content enter application exports, source control, server requests, logs, or another user's/browser's storage.
- **Recommended workflow:** Full OpenSpec change after `BL-069` because this adds durable source-connection behavior plus substantial local file identity, PDF security, privacy, quota, persistence, eviction, removal, and cross-browser architecture. An ADR is triggered for the selected device-storage/file-handle boundary and its privacy/retention guarantees; qualified rights review may be a separate gate depending on the first proof source.

### Harden the three-system external-playtest matrix

ID:

- `BL-072`

Sequencing context:

- BL-071 completed the third sheet on 2026-12-14. Use the existing fixtures across all three systems for rehearsal and address readiness gaps here. Keep new product features separate.
- **First-use feedback** — Rehearse [Home filters and search](../openspec/specs/character-list-presentation/spec.md) with the completed [BL-098 roster](../openspec/changes/archive/2026-12-23-bl-098-prepare-one-shot-characters/verify.md) from a fresh installation as well as a supplied backup. Focus participant tasks on finding and reading information during play. Keep creation, reset, edited examples, mixed restore and stress fixtures in owner and automated regression coverage.
- **Offline dice rehearsal** — On physical phones, prepare only Home online and restart offline before the first roll. Try [Dice](../openspec/specs/dice-rolling/spec.md) on Home and all three sheets. Check thumb reach, swipe scrolling, artwork, the last outline item, Rules, reading dialogs and spoken results. During repeated turns check that motion and the pinned reminder help. Retest Conditions, Undo and grouped class focus on the combined build.
- **[December 26 owner review](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#december-26-owner-feedback)** — Keep wrapped actions, exact linked Detail with independent section jump and resync, sticky Other Gear search, quick notes and Conditions. Preserve the [December 25 checks](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#december-25-mobile-triage) for badge clipping (F05), Safari Rules and draft return (F06), touch modifier explanations (F07) and card activation (F08). Recheck the corrected badge clipping and escalate any lost information or inaccessible operation to P0.
  - **P1 spacing and filters (F16, F26).** Keep the wider phone layout and accepted slimmer filter pills with full targets. Check the [2014 Detail label exception](accessibility-control-audit.md#evidence) on a phone for accurate neighboring taps, focus and enlarged text. Preserve tablet and desktop layouts.
  - **P1 discovery (F27, F28).** Put a counted Browse and search command above Other Gear’s phone preview. Promote the scratchpad and Add quick note to the beginning of Background, Roleplay, & Notes. Retain two-command note creation.
  - **Deferred** — F12 belongs to [BL-092](#keep-dialog-dismissal-controls-in-a-consistent-position). F19 is a P2 density observation. F20–F23 and F25 remain in the [Ideation Sandbox](#ideation-sandbox-raw--rough-ideas). F24 stays with trigger-deferred [BL-083](#investigate-scene-aware-runtime-guidance-and-focus).
- **Runtime Actions readability and discoverability across mobile and desktop (2026-12-23, BL-098)** — Populating comprehensive Runtime Actions on casters (16 entries on Tamsin and Maren) exposes presentation and discoverability limits across both viewports while automated `toContainText` checks still pass:
  - **Original mobile evidence (360 × 800)** — Exceeding 5 entries activated compact preview rendering in `src/lib/systems/dnd5e-2014/components/runtime-actions-collection.svelte` (`compact = true`), where side-by-side Pin and Source controls claim over half the row width, squeezing action names into clipped wrapping, hiding attack/damage notes behind single-line truncation (`C…`), and omitting Target lines. The initial 5-row phone preview also hides 11 of 16 actions behind **Browse all 16 items** or filtering, making a complete kit feel incomplete at a glance.
  - **Desktop (1280 × 800)** — The earlier Maren review showed 352 px of a 2,020 px list at once (~17%). Different spell and action pins added to the impression of missing actions. BL-098 aligned her initial pins. Retest the shipped roster with Lesser Restoration, which starts unpinned, and record whether the remaining choices are easy to find.
  - **Further exploration** — Revisit spell-level quick filters within Runtime Actions, desktop list height or coordinated pinning only if choices still seem missing after the proof. Preserve independent pins and defer automatic action sync.
  - **First-turn check** — Four of five 2014 heroes exceed the five-action threshold. Compare Rowan’s Longsword and Tamsin’s Fire Bolt with Doran’s shorter list at 360 × 800. Ask the player to name the target, roll and effect aloud. Record what was readable before opening Detail. Watch for missed pinned spells and excessive scrolling before promoting new cues or spacing changes.
  - **Owner decision (F04, F10)** — Keep full 2014 action descriptions and preview three when the list exceeds five. Retire the temporary URL variant. The [collection delta](../openspec/changes/bl-072-harden-playtest-readiness/specs/dense-collection-interaction/spec.md) trials the same length for Spells, Weapons, Armor & Shields and Other Gear. Keep five or fewer inline and the seven-record Supporting Collection limit. Recheck Mira and Vale after 1.4 approval.
  - [Concise roll summaries](#concise-roll-summaries) remain a P2 candidate outside the readiness work.
- **Home rehearsal** — Switch between two NPCs with both filters clearing on return. Record repeated selections or searches that slow the GM down before considering retention. Revisit a dedicated level filter only if players repeatedly need it, then resolve multiclass totals and missing levels.
- **2026-12-22 refinement** — The [December 21 full run](../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/verify.md#integrated-review) passed with zero audit findings. The [October 29 retest](verification.md#node-runtime-mismatch) also recorded the peer placement repair. Treat the older dependency observations below as history. Record a fresh candidate audit and reconcile the overdue exception review without inferring a patch or renewing an exception.
- **Save checks** — The first 2014 scratchpad proof reduced clue entry to two commands. Repeat on empty and populated scratchpads through reload. [F31](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#suspected-failures) confirmed a P0 failure on December 27. Under simulated quota refusal, seven ordinary operations lost changes on reload, including both import modes reporting success. Sections 3.3–3.6 added checked writes and in-place retry. Local Chromium retests passed. Retain failure checks through release rehearsal.
- **2014 Play on phones** — [F29–F30](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#december-27-phone-feedback) are owner-reviewed P1 findings. Make changed drafts recognizable after the floating controls disappear and compare title and value taps with the real keyboard, including when resuming a draft. Preserve explicit confirmation. Keep behind the save investigation.
- **Runtime Action failure coverage** — The BL-086 sandbox warning now has production-path evidence in F31. Preserve the previous action and any creation draft, explain failure locally and verify retry commits once after reload.
- **Shadowdark rehearsal:** Check swipe scrolling on a gear row, short-screen dialog footers, source switching and the Source notices link on a physical phone and with assistive technology. Confirm the published build opens the correct notice sections. The [F32 filtered rename retest](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#story-interactions) passed in Chromium. Repeat with assistive technology, including Browse and a viewport change during Detail. Check for a visible row or active list heading on return.
- **Browser timing watch:** Several BL-071 Chromium checks timed out during setup or on D&D journeys and passed unchanged on rerun. If failures recur, capture traces and compare worker counts before attributing a cause or adjusting timeouts.
- **Chromium reset reopening (2026-12-21, BL-094)** — One serial matrix run restored focus after Cancel but timed out waiting for the dialog to reopen on Enter. The smoke run and three isolated reruns passed. If repeated, preserve the trace before another test run and compare dialog close and keyboard event order. See the [reproduction and retest](../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/verify.md#chromium-reset-retest). On December 25, desktop Chromium and Mobile Chrome [reproduced the timing failure](../openspec/changes/archive/2026-12-25-bl-095-offline-dice-roller/verify.md#full-verification--2026-12-25). Traces were saved and all six isolated reruns passed. At the next focused reset check compare the native close handler with immediate keyboard reactivation before changing focus or timing.
- **Development dependency check (2026-12-25, BL-095)** — On `fb68199` with the local dice integration and unchanged manifests, `npm run verify:all` stopped on one moderate [selector parser finding](https://github.com/advisories/GHSA-67xj-gfww-g738). `npm ls postcss-selector-parser` identified the existing 7.1.6 override through Tailwind typography and Svelte lint tooling. `npm audit --omit=dev` reported zero. Reassess the [pinned override](decisions/2026-10-10-bound-development-security-overrides.md) in isolated dependency maintenance before external handoff. Run the dependency gates and record the outcome. The older exceptions do not cover this advisory.
- **Offline phone rehearsal (BL-094)** — The owner accepted the automated evidence and confirmed a one-book iPhone Safari restart. On physical iOS/Safari and Android/Chrome, repeat the [integrated checks](../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/verify.md#integrated-review) in the browser and from the Home Screen. Record OS and browser versions, first-tab guidance, setup time, both books and Find, interrupted setup, three-system edits and JSON transfer. Include an edited example and a new character to check merge and replacement behavior.
- **Pages release (BL-094)** — On 2026-12-23 the main worker returned JavaScript and the old proof worker URL returned 404. After separate publication approval, verify [scoped worker retirement](verification.md#retire-the-temporary-bl-094-site) on a returning profile, then confirm main-site characters, deep links and offline restart. Retain the cleanup endpoint until returning clients are verified.
- **Desktop Offline & Install (owner report, 2026-12-23)** — The menu appeared absent on desktop. Check the [reproduction and retest](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#desktop-offline-menu) on the deployed release. Record URL, browser, release and viewport if it recurs. Distinguish the production navigation entry from the browser’s optional installation prompt.
- **Firefox PDF timing (BL-094)** — One concurrent run timed out waiting for selectable text on page 8 during the 2014 offline draft test. All 20 Firefox cases passed unchanged in isolation. If it recurs, retain the trace and compare isolated and concurrent runs before changing timeouts.
- **Offline upgrade (2026-12-21, BL-094)** — The owner reported the same stale release in Safari seen during the [Chromium Pages upgrade](../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/verify.md#pages-upgrade). Rehearse **Update & reload** from a version with the new controls. Verify cancellation, another tab with a draft and switching without quitting Safari. Retest automatic activation after an interrupted install in WebKit. Record release IDs and book readiness and investigate repeated stale launches before external handoff.
- **WebKit reset focus (agent reproduction, 2026-12-19, BL-091)** — On macOS with Playwright 1.66.0 desktop WebKit, run `npx playwright test tests/characterSheet.smoke.spec.ts --project=webkit --grep 'resets example characters' --workers=1 --repeat-each=2`. Playwright starts or reuses Vite. On Home with the seeded E2E Test Adventurer, click **Reset example characters**, then **Cancel**. The trigger remained unfocused for the full five-second assertion in the two-worker matrix and both isolated runs. Failure traces are under `test-results/` until the next run. Cause unknown. Retest with the same command and across projects. Confirm focus returns, cancellation leaves the list unchanged and the subsequent confirmed reset survives reload.
- **Reset focus fix and retest (2026-12-19)** — Home now explicitly focuses the invoking button after the dialog closes. The [reset regression](../tests/characterSheet.smoke.spec.ts) passed twice in serial WebKit and once each in Chromium, Firefox, WebKit and Mobile Chrome with two workers. It checks Cancel, keyboard reopening and Escape, confirmation, and reload. The routine smoke suite passed. The full 520-case matrix was not repeated.
- **Physical-phone field editing:** During rehearsal, try selecting and copying text inside a long Appearance entry, then editing it with the native keyboard open. Check for accidental edit activation or a scroll jump when the keyboard opens or closes. Record the device and browser. The [BL-088 verification record](../openspec/changes/archive/2026-12-06-bl-088-improve-field-editing-ergonomics/verify.md) distinguishes automated checks from physical-device observations.
- **Production packaging regression guard (resolved 2026-10-30):** Both asset plugins now copy into the client bundle before SvelteKit adaptation. Final `build/` files match the adopted SRDs and PDF.js support sources; local-only documents remain excluded. All focused production-preview checks pass, including reader/search and both system routes. Retain [production routing and final-artifact checks](verification.md#static-deployment-routing) during release/toolchain verification: dev-server success alone previously hid missing deployment assets. Reopen if these checks fail or a deployed Rules reader cannot fetch its PDF/support files. Live GitHub Pages confirmation remains part of the next deployment smoke check, not a claim made by local preview.
- **Reader readiness watch (2026-10-23, BL-070 proof revision):** One Chromium smoke run timed out waiting for page-1 selectable text immediately after opening Rules in `tests/referenceReaderProof.smoke.spec.ts`; the same check passed on the unchanged rerun. This failed before any Close/Back assertion, so it is not evidence of the separate WebKit scroll-reset issue. If it recurs, capture the trace and reader/worker readiness under serial versus normal suite execution before attributing a cause or changing timeouts. Keep the assertion enabled.
- **Monitored reader scroll reset — owner-accepted deferral (2026-10-10):** One automated WebKit run jumped from sheet scroll 2972 to 0 after opening Classes references, navigating the sheet to Inventory, scrolling until the invoking button was offscreen, and pressing Home on the reader resize handle. Closure, URL, and restored focus were correct. The owner has not observed it manually and explicitly accepts moving on; no production fix is claimed. Subsequent unchanged repetitions and instrumented comparisons passed, including the full WebKit project. **Reopen investigation if the owner/player reports any reader-close jump or automation fails again.** Capture browser/OS, sheet/source, scroll context, and dismissal method (Close, drag, Home, Escape, or browser Back); distinguish an unwanted Close jump from intentional Back navigation. Start with `tests/referenceReaderProof.smoke.spec.ts` and the bounded `reader-scroll-diagnostic` attachment; compare focus, cancelled keydown, keyup, and reader removal at the first scroll divergence. The [BL-082 verification record](../openspec/changes/archive/2026-10-10-bl-082-refine-mobile-rules-reader/verify.md#intermittent-webkit-resize-dismissal-scroll-failure) preserves reproduction and evidence. Keep tests enabled without retries or weakened assertions; remove temporary logging only after a reproduced cause has appropriate regression coverage. This is non-blocking by explicit owner acceptance, not an audit exception or a declaration that future failures may be ignored.
- **Accepted temporary dependency-audit exception (2026-10-10):** The owner explicitly approved GHSA-vfj7-8cjw-p6xm only after the [reachability assessment](decisions/2026-10-10-bound-development-security-overrides.md#2026-10-10--advisory-reachability-and-proposed-temporary-exception). At that checkpoint, six high package findings came from this single unpatched braces advisory; full audit and `verify:all` visibly failed while production-only audit was clean. The October 27 reassessment below supersedes that audit result, not the accepted constraints. Current OpenSpec/deployment patterns are fixed and brace-free; review changed schema/CLI/deployment inputs before use and do not process untrusted patterns. This permits BL-082 closure with an exception, not a clean-audit claim. BL-072 owns reassessment **by 2026-11-09 or before external playtest, whichever comes first**, and earlier on patched releases, input/toolchain changes, observed exploitation, or new advisories. No automatic monitoring, blanket suppression, forced downgrade, or automatic renewal is authorized.
- **Dependency-tree hygiene (2026-10-10):** Clean lockfile installation also reproduces a pre-existing optional-peer mismatch: svelte-check's nested fdir 6.5.0 resolves root picomatch 2.3.2 although it requests 3.x/4.x. The staged baseline has the same placement. Targeted picomatch refresh did not repair it; broad deduplication proposed unrelated upgrades/downgrades and was not applied. Revisit with svelte-check/fdir dependency maintenance; do not introduce a runtime dependency solely to satisfy development-tree placement. Record diagnostics separately from the security advisory and functional check results.
- **Dependency reassessment (2026-10-27, BL-070):** The owner authorized security fixes and the compatibility-assessed Kit 3/Vite 8 migration after the October 24 findings. The refreshed full audit now reports zero; no suppression or new exception is used. The earlier braces finding is not currently reported, which is not proof of an upstream fix or authorization to broaden its historical exception. Keep its original November 9/pre-playtest reassessment and input constraints. See the [security decision refinement](decisions/2026-10-10-bound-development-security-overrides.md#2026-10-27--reviewed-security-maintenance-and-kit-3-migration) and [BL-070 verification record](../openspec/changes/archive/2026-10-28-bl-070-add-2024-system-boundary/verification-record.md) for current versions and actual gate outcomes. The existing picomatch optional-peer placement remains separately observable after the svelte-check upgrade.
- **Accepted bounded tooling exception (2026-10-28, BL-070):** The owner explicitly accepted the [deepmerge assessment and constraints](decisions/2026-10-10-bound-development-security-overrides.md#2026-10-28--deepmerge-assessment-and-proposed-exception). Full audit reports six low affected packages from one unpatched advisory (GHSA-gcqx-w48m-w2h4), superseding October 27's zero-finding checkpoint. Inspected usage is maintainer-controlled Svelte plugin configuration; no character-data/PDF path was found, and production-only audit is clean. This bounded review is not proof of safety. Reassess **by 2026-11-09 or before external playtest, whichever comes first**, and earlier on patches, upstream removal, changed inputs or observed failures. Keep audit/verify:all visibly failing; no public dev servers, untrusted configuration, suppression, forced downgrade or automatic renewal is authorized.
- **Automated WebKit startup watch (2026-10-28):** One final BL-070 cross-browser run timed out at the initial home `page.goto('/')` in `tests/referenceViewer.smoke.spec.ts`; the trace stayed at `about:blank` with no network entries, before any sheet/reader interaction. Three unchanged serialized file repetitions then passed (24 checks; three expected phone-only skips). Cause remains unconfirmed; this is distinct from reader-close scroll reset. If it recurs, retain the trace and inspect browser-process health, initial request/server availability and host contention before changing application logic or timeouts. No fix, retry or suppression was added.
- **Refreshed headless cadence (2026-10-28, BL-070):** Three serialized samples per engine yielded Chromium median 60.00 FPS / 0% over-33.3-ms intervals and Firefox 44.48 FPS / 20%, versus the preceding local report's 60.00/0% and 46.14/20%. Chromium's gate passed; Firefox remains comparative only and within its previously observed headless range. These numbers do not establish painted-frame correctness or close the physical Firefox/macOS issue.
- **Toolchain API maintenance trigger:** Kit 3 currently supports the existing shallow pushState/replaceState API; source imports use explicit Vite/TypeScript aliases rather than deprecated Kit alias configuration. Revisit a supported-API/subpath-import migration when upstream removes those navigation helpers or maintaining the parallel alias maps causes concrete drift. Preserve reader Close/Back, sandbox isolation and both edition routes; do not combine this with gameplay abstraction work.
- **Reader device-evidence gap (2026-10-09):** BL-082 rollout is owner-approved despite unavailable physical Android hardware. The owner reports positive iPhone 16 Pro Max review with latest-installed Safari, Firefox, and Chrome (previously reported iOS 26.6.2; numeric browser versions not captured). At the next available physical-device rehearsal, record actual Android/Chrome and iOS/browser versions; verify painted pages, selectable text, completed `armor` Find, result jumps, keyboard/landscape, and return to an unsaved note. Do not certify Android from the Mobile Chrome viewport project or claim an oldest supported version without evidence. Preserve required in-app reading/Find; fallback alone is not a pass. This is an explicitly accepted coverage gap, not a known unresolved Android defect.
- **Evidence already available (2026-09-26):** The serialized Playwright comparison produced two stable headless Chromium medians of approximately 60 FPS with no intervals over 33.3 ms, while headless Firefox produced medians of 43.18 and 44.92 FPS with 21.67% and 23.33% over-33.3-ms intervals. A same-machine headed comparison materially changed the result: after one cold sample in each engine (Chromium 40.91 FPS; Firefox 51.43 FPS), the next two samples reached approximately 60 FPS with no dropped-frame intervals in both engines. This supports treating the headless Firefox delta as automation-environment and refresh/compositor-scheduling evidence rather than a demonstrated end-user application regression. It does not close the owner-observed rapid-scroll black-region issue: `requestAnimationFrame` cadence cannot prove that Firefox painted or composited every presented frame correctly, and Playwright uses its patched Firefox build rather than branded release Firefox. Retain the compatibility notice and the headed macOS/non-macOS profile, Paint Flashing, screen-recording, and saturated-sheet comparison below until that separate rendering question is resolved.

Refinement outputs:

- **Purpose:** Turn three independently implemented system proofs into one reliable external-playtest build and make the durable compatibility decision deliberately.
- **Included behavior:**
  - Start with the fourteen playable examples for the short UX review. For the [six PRD scenarios and three stress cases](vision/PRD-v1.md#playtest-scenario-matrix), use selected current heroes, sparse records including a minimal 2014 sidekick, and stress copies with deterministic supplements. Include long or repeated notes and a known annotation in the saturated 2024 and Shadowdark cases. Preserve the canonical examples. Exercise creation/opening, runtime access, focused edits, quick notes, dense collections, annotations, contextual references, reload, JSON export and isolated restore.
  - Rehearse at the representative mobile and desktop viewports; verify keyboard order, touch targets/exceptions, focus/modal context, scrolling, assistive semantics, and no document-level mobile overflow.
  - Resolve cross-system import/export, invalid-data recovery, mixed-system list/search, system labeling, and source-unavailable behavior.
  - Record performance and accessibility evidence for the supported browser matrix.
  - Reproduce the owner-observed rapid-scroll black-region artifact in headed Firefox on macOS and at least one non-macOS Firefox environment, compare an equivalent saturated sheet without the persistent Rules control, and use a Firefox profile plus screen recording to distinguish application paint pressure from a browser/platform rendering defect.
  - Decide whether Firefox on macOS belongs in the initial supported browser-platform matrix, then retain, revise, or remove the temporary pre-release compatibility notice and fallback-browser recommendation according to that evidence.
  - Preserve the approved final-v0 transition for each system. A single incompatible record still protects the whole collection. Verify the release swap through first save, restart and compatible rollback. A v0-only downgrade cannot read v1 saves.
  - Run owner solo-play rehearsals, record findings, and identify the external feedback topics that `BL-081` will turn into the final checklist, survey questions, and collection path.
  - Audit the intentionally representative locator sets from the three system proofs against the actual playtest tasks, then add or correct only the high-value curated rules landmarks needed for class or character setup, runtime play, equipment, spells or system equivalents, and recurring table lookup. Keep the review bounded to document navigation rather than pursuing exhaustive compendium coverage.
  - Observe whether contextual references, empty states, focused editing and transparent aids provide enough guidance during play. Record spontaneous requests for creation help separately from runtime findings.
  - Record whether combat prominence obscures exploration, roleplay, or other system-native scene information and whether the `BL-073` landmark baseline remains sufficient; use that evidence to decide whether to promote `BL-083`.
- **Excluded behavior:**
  - Survey delivery and invitations belong to BL-081 and the owner. [BL-096](#reconcile-external-playtest-evidence) owns post-session synthesis. Deployment requires separate authorization.
  - Adding another system, a builder, a compendium, cloud storage, OCR, or broad automation to improve the milestone cosmetically.
  - Declaring product v1.0 solely because automated checks or owner rehearsals pass.
- **Ambiguities:**
  - Which performance budgets and supported browser versions are appropriate once all three real sheets exist?
  - Is the rapid-scroll black-region artifact specific to Firefox on macOS, reproducible in Firefox elsewhere, or evidence of application paint pressure shared by other browser/platform combinations?
  - <a id="compact-sheet-proof"></a>**Compact sheet proof** — The owner approved pursuing [2014 Play](#make-compact-play-the-default-2014-sheet) separately on December 26. Keep the current production layout during the handoff.
    - When retesting, compare Doran’s first turn, a second choice on Tamsin and switching to Bryltin. Keep identity, HP, defenses, Conditions, abilities, modifiers, actions, resources, inventory, coins and quick notes in reach. Preserve one character document, edits, drafts and full-sheet return.
    - **P1 comparisons** — F13 outline discovery and F14 reversible focus are separate from heading hints or changing defaults. F17 tries configured slot levels with a route to every level and editing. F18 offers spell filters based on the spellbook, including cantrips and spells without slots. Keep spent slots, explicit zeroes, notes and unconfigured casters usable.
    - The [compact review](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#compact-review) approved Quick Reference and Actions as the two Runtime sections for the proposal. Recheck source links, ability and slot jumps and draft return when the parent groups change.
  - With the `BL-073` outline and `BL-078` quick filters available, where do players still struggle to find something? Record the words they try and whether they know which section to open. Use that evidence to revisit [whole-sheet search](#raw-human-ideation-unsorted) or other navigation aids.
  - Which curated rules landmarks are necessary for each playtest scenario, and which lower-value sections should remain reachable through document outline or Find instead of becoming maintained application metadata?
  - Does the mixed-system proof justify adopting all three final shapes, including the cost of preserving their readers and a compatible rollback?
- **Success:**
  - All [PRD readiness gates](vision/PRD-v1.md#playtest-readiness-gates), six owner-run scenarios and three saturation fixtures pass with no critical blocker. Record 360 × 800 and desktop evidence, one activation for runtime access, two through quick-note commit and 30 seconds to identify a relevant indexed section. Verify failed writes never produce false success.
  - Each external-playtest schema/version promise and recovery path is explicit and tested.
  - Remaining findings have owners and backlog destinations, and external sessions can begin without relying on undocumented setup.
  - The supported browser-platform matrix and any retained compatibility notice accurately reflect headed cross-platform evidence, including the Firefox/macOS rapid-scroll observation, without attributing an unverified root cause to the browser.
  - Each playtest system's curated locator set has an owner-reviewed coverage rationale, verified source/version destinations, and no known high-frequency lookup gap in the rehearsed scenarios.
- **Recommended workflow:** Full OpenSpec change. Coordinate the rehearsal, compatibility proof and rollout in the [BL-072 plan](../openspec/changes/bl-072-harden-playtest-readiness/proposal.md). Update durable character evolution, linked action, collection interaction, persistence, import and quick-note requirements. Refine the existing versioning ADR for the approved transition and write policy. Record any material change to platform policy in the reader ADR.

### Investigate scene-aware runtime guidance and focus

ID:

- `BL-083`

Sequencing context:

- Split from `BL-073` and keep P1, trigger-deferred, and outside the next recommended sequence. Revisit if owner or external rehearsal across the three systems reveals persistent navigation friction.
- **December 25 mobile feedback (F24)** — If retrieval still fails across systems, compare a calculated view of quick stats, proficiencies, searchable and pinnable actions, coins and inventory with the existing sheet. Keep one source of character data. A 2014 layout comparison alone does not trigger this work.

Refinement outputs:

- **Purpose:** Determine whether navigation alone is insufficient and whether system-native scene cues, summaries, emphasis, filters, or focused views would keep relevant character information close without flattening game identity or making overlapping information disappear.
- **Included behavior:**
  - Compare the accepted `BL-073` landmark baseline with observed retrieval and orientation problems on the 2014, 2024, and Shadowdark sheets.
  - Preserve combat as legitimately prominent where the system warrants it while evaluating faster access to exploration, roleplay, travel, downtime, or other system-native concerns.
  - Compare small scene-relevant summaries or cues, temporary emphasis, explicit filters, and an optional focused view only where evidence shows ordinary navigation is insufficient.
  - Evaluate whether a compact persistent identity summary or another computed projection improves orientation without relocating canonical fields merely to reclaim space.
  - Keep categories and projections system-native; do not force every game into 5e's combat, exploration, and roleplay framing or generalize action-economy records into a universal runtime container.
  - Require any focus or emphasis to be explicit, reversible, accessible, and compatible with search results, quick notes, urgent state, and continued access to the full sheet.
- **Excluded behavior:**
  - Automatically inferring the current scene, synchronizing a mode from a GM tool, or changing modes without explicit user action.
  - A universal scene taxonomy, universal sheet renderer, or persisted scene state before evidence demonstrates a shared need.
  - Hiding information by default, requiring a selected scene before the sheet is usable, or making combat and non-combat regions consume equal space by policy.
  - Reopening the accepted landmark navigation solely to make scene behavior possible.
- **Ambiguities:**
  - What measurable friction remains after `BL-073`, and is it missing synthesis, content organization, density, or merely unfamiliarity with the navigation surface?
  - Are lightweight system-native cues sufficient, or does any system benefit from an explicit filter or focused view?
  - Which information legitimately belongs to more than one scene, and which identity details must remain continuously visible?
  - If a focused view proves useful, should it remain ephemeral, persist only for the session, or ever become a character preference?
  - Is the correct outcome to add no scene-aware behavior at all?
- **Success:**
  - Evidence distinguishes navigation from missing scene-relevant synthesis, organization, and density problems across at least two materially different systems.
  - The investigation either closes with no new feature or yields one bounded behavioral direction that preserves system-native vocabulary and full access to character information.
  - Any proposed focus, filter, or emphasis is demonstrably more useful than the landmark baseline, explicit and reversible, and compatible with phone, keyboard, touch, and assistive-technology use.
- **Recommended workflow:** Begin with OpenSpec Explore only after the evidence trigger. Use a full OpenSpec change if the evidence supports new observable scene-aware behavior; no durable specification delta or ADR is justified before that direction exists. An ADR is warranted only if the result establishes a durable cross-system scene ownership, persistence, or projection contract.

### Prepare playtest feedback collection

ID:

- `BL-081`

Sequencing context:

- Execute after every other P0 implementation and owner-readiness rehearsal. This is the final prerequisite before external playtest invitations: it turns the questions exposed by `BL-072` and the PRD gates into a discoverable, verified feedback path without delaying earlier product work on a form integration.

Refinement outputs:

- **Purpose:** Give external playtesters one clear, voluntary, low-friction way to report what worked, what obstructed play, and what should change, while giving the owner responses that can be compared and synthesized after sessions.
- **Included behavior:**
  - Center the first playtest on veterans and newcomers using seeded characters. Ask what they could read at a glance, where they looked for an action or item, and whether they could change HP and record a clue. Keep participant character creation and level-up evaluation for a later study.
  - Draft the short survey collaboratively with the owner, map each question to a playtest task, PRD gate, or explicit learning goal, and obtain owner approval of the final wording before invitations are sent.
  - Establish a minimum baseline of one clearly named in-app feedback action that opens an owner-controlled external survey, such as a manually created Google Form, with truthful external-destination language and no automatic character-data transmission.
  - Keep the destination configurable or otherwise straightforward to replace before release; a missing or placeholder destination must not ship as a dead feedback action.
  - Decide where the action remains discoverable during playtest use, such as the pre-release notice, application navigation, or an equivalent persistent help/about location, and verify the chosen placement on desktop and phone with keyboard and touch.
  - Include concise participant context, task-success, usability, confidence, failure, accessibility/device, and open-comment prompts only where each answer will inform a product decision; keep optional identifying or follow-up information visibly optional.
  - Include a bounded annotation question and facilitator observation prompt that distinguishes “I did not need a note” from “I could not find the right attachment point” and “I could not re-find a note later.” Use that evidence to evaluate whether field-level attachment is appropriately selective, too granular, or missing a character-level discovery path rather than assuming every field should accumulate notes.
  - Provide a facilitator-facing checklist for qualitative observations that do not fit the participant survey, including interrupted tasks, workarounds, confusion, and requests made aloud during a session.
  - Record how the owner will export and preserve an anonymized response snapshot for [BL-096](#reconcile-external-playtest-evidence). Keep identifying data outside Git.
  - Evaluate an in-app guided form as an optional higher-cost path. If selected, disclose the external recipient before submission, provide understandable success/failure/retry behavior, and ensure the client contains no reusable email, API, or service credential.
- **Excluded behavior:**
  - Mandatory survey completion, behavioral analytics, session replay, automatic telemetry, automatic screenshots, character exports, or hidden collection of character, browser, device, account, or contact data.
  - Building a general support inbox, CRM, account system, custom survey platform, or broad feedback dashboard solely for the first playtest.
  - Shipping client-side email credentials or implying that an in-app form remains local when it transmits responses to Google, an email service, a serverless endpoint, or another processor.
  - Requiring completed survey responses or post-playtest synthesis before invitations can be sent; readiness means the questions, destination, disclosure, placement, and submission path are prepared and verified.
- **Ambiguities:**
  - Which learning goals and questions are essential, which are facilitator observations, and what completion time is short enough for participants after a session?
  - Is the minimum external Google Form link sufficient, or does the first playtest benefit enough from an in-app guided flow to justify third-party submission, error handling, abuse prevention, privacy disclosure, and operational ownership?
  - Where should the feedback action live so it remains easy to find without competing with character-sheet runtime controls or becoming permanent product chrome?
  - Should responses be anonymous by default, and should optional contact permission or follow-up scheduling be collected in the same instrument or separately?
  - Which external processor and account owns the form and response retention, and what disclosure or deletion language is proportionate for the selected questions and tester group?
  - Do players naturally attach notes to a small set of meaningful fields or records and later rediscover them, or does the current per-field model expose implausible destinations while failing to provide the retrieval path they expect?
- **Success:**
  - Before the first invitation, the owner has approved the question set and can follow the in-app action on desktop and phone to a live survey with no placeholder URL, broken navigation, or accidental loss of application state.
  - A keyboard, touch, or assistive-technology user can identify that the destination is external, open it, complete the voluntary survey, and understand what information will be sent.
  - A representative test response reaches the owner through the selected processor without exposing a client credential or transmitting character data, and failure or cancellation leaves the app usable.
  - The owner can export an anonymized snapshot and has a documented synthesis path that maps evidence to decisions and backlog destinations after the playtest.
- **Recommended workflow:** Resolve the external-link-versus-guided-submission ambiguity during refinement. Prefer a compact OpenSpec change and no ADR for the minimum external-form link because it adds a narrow durable feedback requirement with modest UI, configuration, accessibility, and browser-navigation work. If an in-app form submits through a new external service or introduces retention, secrets, abuse handling, or backend/serverless infrastructure, use a full OpenSpec change and add an ADR for the processor, transport, credential, privacy, and operational boundary. A proof-before-propagation checkpoint is unnecessary for a normal external link; an in-app guided form should prove one real success and one recoverable failure against a non-production test destination before the live endpoint is enabled.

### Reconcile external playtest evidence

ID: `BL-096`

- **Purpose** — Give the owner a traceable basis for the [product-v1.0 decision](vision/PRD-v1.md#product-v10-decision-gates) after external sessions.
- **Included behavior** — Combine the anonymized BL-081 survey snapshot with session observations. Record question wording, counts, system and scenario coverage, limitations, themes, workarounds and guidance gaps. Reconcile findings into goals, backlog, specs and decisions where applicable. Record whether creation guidance or scene-aware navigation merits promotion.
- **Excluded behavior** — Invitations, hidden telemetry, raw responses or identifiers in Git, and automatic release or feature approval.
- **Ambiguities** — Which scenarios lack external evidence and which observations require another session? Keep unknowns visible when response counts are low.
- **Success** — Before a release decision, document at least one external session per system and all six scenarios collectively. Reverify critical fixes, record explicit owner disposition and backlog destinations for high-impact findings, and assess the remaining PRD gates. The owner decides whether to release.
- **Recommended workflow** — Direct evidence synthesis using the existing PRD and product-scope requirements. No new durable behavior, coordinated implementation or ADR is anticipated for the synthesis itself. Classify resulting changes separately.

### Bring contextual rules references into focused editing

ID: `BL-087`

- **Evidence and scheduling** — During rehearsal on 2026-10-25, the owner found section-level references useful but wanted the relevant PDF details alongside the active class editor. Revisit after the first playtest unless the existing path blocks a rehearsal task.
- **Purpose:** Let a player consult the correct system's rules while maintaining character data without losing their editing context.
- **Included behavior:**
  - Begin with class editing and one other representative target, such as equipment or a spell, using reviewed system/version-specific catalog locators. Expand mappings only where they genuinely help the task; do not add a reference button to every leaf.
  - Offer quiet, clearly identified system-provided guidance within focused Detail/editing. Keep it distinct from player-authored notes and character-record source links; reuse catalog ownership and existing rights-classified navigation.
  - Prove simultaneous PDF reading and editing where desktop space permits, and a deliberate, reversible reader/editor switch on narrow screens. Preserve unsaved input, independent save/cancel semantics, validation, targeted-field context, and predictable focus and Close/Back behavior.
  - Retain truthful external-link, unavailable, and stale-locator handling when in-app rendering is not supported. Missing guidance must never prevent manual editing.
- **Excluded behavior:** Persistently seeding references into ordinary character notes/exports; rules ingestion or a compendium; automatic class/build validation; user-owned PDF import (BL-080); arbitrary new document rights; a whole-sheet reflow/docking redesign; broad tutorial or first-use onboarding.
- **Ambiguities / recommended starting points:**
  - Which class and secondary-target locators are sufficiently precise for each supported system? Audit existing catalog coverage before promising per-class rules coverage; do not infer a licensed destination from a display name.
  - Can the existing reader and dialog coordinate safely within one editing workspace? Prefer coordinated desktop panes and a phone return path over competing modal layers; prove focus, draft retention, and usable minimum widths before choosing the layout.
  - Where should guidance live without adding clutter? Start with one compact target-level Rules action rather than repeated field-level actions; compare it in the actual sheet host, not only an isolated viewer.
- **Success:** From a class edit, open the appropriate rules location, read it, return to or continue the pending edit, and save/cancel without losing input or unexpectedly navigating the sheet. The same flow remains comprehensible on a phone and with keyboard navigation; user notes stay distinguishable and exports acquire no catalog-generated annotations.
- **Recommended workflow:** Full OpenSpec change: durable contextual-reference behavior changes plus interacting reader/dialog, focus, navigation, and draft boundaries merit coordinated proposal/design/tasks. Require a named human proof before broader target/system rollout. Amend the existing viewer/dialog ADR if the workspace or focus-ownership policy changes; merely reusing an established contract does not require a new ADR. Resolve catalog coverage and the workspace alternative during planning/proof before propagation.

### Shorten local verification while preserving regression coverage

ID: `BL-091`

- **Purpose:** Reduce the time contributors and coding agents spend waiting for reliable feedback, especially during comprehensive runs.
- **Status (2026-12-19)** — Initial optimization pass completed and accepted. Routine verification remains approximately two minutes, with Chromium accounting for most of the elapsed time. Revisit broader suite changes if repeated browser timings or reruns continue to slow routine work. Preserve existing regression coverage and require explicit approval before changing default test selection or pruning scenarios.
- **BL-090 evidence (2026-12-20)** — Chromium ran 128 app checks in about 90 seconds. Three other browser projects took 6.8 minutes with four workers. A Firefox PDF text timeout and its serial successor passed in isolation. One static Storybook build hit a file-watch limit and passed with polling. Check for recurrence when reassessing verification time. Keep the existing test selection and timeouts.
- **BL-104 evidence (2026-12-26)** — Concurrent catalog and application Playwright runs shared the default output directory. Both lost trace files during browser teardown. Use separate output directories or run the suites in sequence when comparing timings. The same run also hit the ten-second phone wizard limit.
- **Delivered** — [Routine smoke](verification.md#routine-smoke-gate) uses separate content caches for both formatting passes and ESLint. Comprehensive verification runs the unit suite once with coverage. Browser checks skip redundant navigation, use smaller fixtures where possible and capture six review screenshots on request. Worker defaults and all 520 project/test combinations stayed unchanged.
- **Measured results** — On Node 22.23.4, smoke took 118.7 s before cleanup, 122.0 s with empty caches and 115.4 / 118.5 s warm. Each run passed 432 unit, 125 Chromium and 118 Storybook checks with five Chromium skips. Warm lint took 2.3 s versus 12.5 s uncached. Browser variation leaves the overall gain uncertain. Coverage ran the same 432 tests in 57 files with 97.6% line coverage in the configured boundary, saving a separate 3.7 s unit pass.
- **Worker comparison** — Eight journeys across four projects passed in 48.3 s with one worker and 33.9 s with two. Reproduce with `npx playwright test --grep '2014 coverage fields|selective centered currency|saturated collection keeps query|2024 saturated spells|produces zero horizontal|direct reference entry|notes preserve the flag' --workers=1`, then change to `--workers=2`. The two-worker browser matrix took 9m 35s with 492 passes, 27 skips, no retries and one [WebKit reset focus failure](#harden-the-three-system-external-playtest-matrix). The focused retest passed after the fix. The full serial `verify:all` duration remains unmeasured.
- **Included behavior if resumed** — Compare full serial and two-worker runs on the same revision. Separate cold and warm timings and include reruns, skips, failures and traces. Map each unique assertion to retained coverage before proposing changes to focused, smoke or comprehensive runs. Start with Athletics persistence, creation after recovery, Inspiration reloads and request-only asset checks.
  - **Storybook pruning and tiering (2026-12-20 direction)** — Measure `test:storybook` duration by bucket (Design System `src/lib/ui/`, D&D 2014 component proofs, Application stories, and the nine canonical full-sheet Pages whose serial axe audits run under `fileParallelism: false`). Keep Design System stories as the core catalog. Under [Evidence-Preserving Prototype Retirement](../openspec/specs/component-sandbox/spec.md#requirement-evidence-preserving-prototype-retirement), audit the 13 historical D&D 2014 `components/*.stories.ts` files (and their 8 story-only harnesses), the 3 `src/routes/components/*.stories.ts` files, and the unused `playwright.storybook.config.ts` for retirement after mapping any unique edge-case states to Design System stories, Vitest or Playwright. Evaluate splitting `test:storybook` so `verify:smoke` runs fast Design System checks while full-sheet Page axe audits run in `verify:all` or an on-demand command, and gradually prune opt-in `tests/catalog/` assertions that duplicate app E2E coverage.
- **Ambiguities** — Does a second worker still save time after reruns? Which journeys belong in each suite? Should canonical full-sheet Page stories stay as interactive proof sandboxes (such as for `BL-092` and `BL-087`) while moving their serial axe scans out of routine smoke, or should redundant per-system fixtures (such as keeping both Bryltin and Zindra alongside Saturated) also be trimmed? Planning targets are 5–20 seconds focused, 30–60 seconds for smoke and under 10 minutes comprehensive. The [existing five-second requirement](../openspec/specs/browser-interaction-testing/spec.md#requirement-fast-chromium-local-smoke-testing) applies specifically to Chromium against a running server.
- **Excluded behavior** — Replacing the test stack, introducing CI, relaxing thresholds or reducing browser and accessibility coverage.
- **Success** — Comparable runs show shorter median times without new failures, skips or missed regressions. Preserve all three systems, backup and recovery, PDF compatibility, WebKit dismissal regressions and isolated performance checks.
- **Recommended workflow** — Direct measurement can continue without a spec change. Use a compact OpenSpec change for suite selection, command boundaries, catalog-retirement deltas in [component-sandbox](../openspec/specs/component-sandbox/spec.md), [component maintenance](component-maintenance.md) and [verification guidance](verification.md). Amend the [testing strategy ADR](decisions/2026-07-17-testing-strategy.md) for a lasting verification-policy change, and the [composition ADR](decisions/2026-07-25-classify-ui-component-composition.md) if canonical Page or catalog-ownership boundaries change.

### Keep dialog dismissal controls in a consistent position

ID: `BL-092`

- **Purpose** — Let players return to play without hunting for Close. On a phone, Shadowdark puts Close at the bottom left of item Detail and Close Gear at the bottom right of Browse. Players cross the screen to dismiss two consecutive dialogs.
- **Included behavior** — In ordinary dialogs on Home and all three sheets, keep Close or the dialog’s Cancel at the bottom left, even when it stands alone. Keep actions such as Edit, Save, Add, Remove and Confirm on the right. When Remove reveals Cancel and Confirm, keep that pair together on the right and leave Close in place.
- **Excluded behavior** — Keep Back at the top left, the rules reader’s Close in its header and inline editing controls beside their fields. Preserve labels, dismissal behavior, draft protection and confirmation steps.
- **Ambiguities** — Check whether long collection names and unsaved-change choices fit on short phones. Decide how the actions wrap while keeping dismissal visible and easy to reach.
- **December 25 mobile feedback (F12)** — Compare Browse → Detail → Back → Close with a filter and draft. Distinguish one level back from exiting to the sheet. Check focus and retained search. Revisit a duplicate exit only if the existing left-side controls still cause confusion.
- **Human checkpoint — Dialog footer review** — Use the existing Shadowdark and D&D 2014 Character Sheet / Saturated stories at phone and desktop widths. Review the following before extending the layout to the remaining dialogs.
  - In Shadowdark on a phone, open Browse, open a record, then close Detail and Browse in succession. Check that both exits stay on the left. At both widths, reopen a record and start removal. Close should stay in place.
  - In D&D 2014, edit a field and try to close with unsaved changes. Verify that every choice remains reachable and Keep editing retains the draft.
- **Success** — Repeat the dismissal checks on Home and all three sheets with touch and keyboard. Verify that scrolling and wrapping leave the footer usable, Escape respects unsaved changes, and focus returns to the invoking control or a stable fallback.
- **Recommended workflow** — Use a compact OpenSpec change to add a placement requirement to [accessible sheet interactions](../openspec/specs/accessible-sheet-interactions/spec.md). A short proposal, design and task list can coordinate the shared layout, exceptions and review. Reuse the existing split footer. No ADR is needed.

### Test short section descriptions on phones

ID: `BL-100`

- **Purpose** — Help a newcomer predict where to find HP or record a clue when a 2014 section is collapsed. Use BL-072 observations to identify ambiguous headings.
- **Included behavior** — Try a short, static hint under one existing heading, such as “HP, armor class, speed” under Quick Reference. Use system-specific language and retain the current heading, icon, outline and expansion behavior.
- **Excluded behavior** — No new controls, automatic collapse, compact mode, persisted settings, reduced touch targets or changes to other systems.
- **Ambiguities** — Which destination was missed? Does the hint help only when collapsed, or does it also help scanning the expanded sheet? Distinguish a misunderstood heading from a missed outline control (F13).
- **Owner checkpoint — Phone section discovery** — Compare the existing and hinted heading on Tamsin at 360 × 800. Ask where to check HP and where to save a clue without naming sections. Check first choices, wrapping and scrolling. Wait for owner review before extending hints to other headings.
- **Success** — Keep a hint only if the player finds the intended section more easily without obscuring controls, changing focus or making the expanded sheet harder to scan. An unhelpful proof can end with the original headings.
- **Recommended workflow** — Direct presentation experiment. No durable spec delta, coordinated OpenSpec artifacts or ADR needed for wording alone. Keep navigation policy separate.

### Resume the last Rules page during play

ID: `BL-101`

- **Purpose** — Avoid repeatedly finding the same passage after returning to the sheet. The October BL-082 review showed that reopening Rules resets the book to page one.
- **Included behavior** — Within one running app tab, remember the last viewed page for each included book and version across reader closes. Reopen that book from general Rules at its remembered page. Explicit references take precedence. Fall back to the normal start for a missing or invalid page. Release rendered pages and workers on close.
- **Excluded behavior** — No saved searches, retained PDF text, cross-reload storage, character data, bookmarks, export changes or new browser history behavior.
- **Ambiguities** — Which visible page counts when two share the viewport? Confirm when an explicit jump updates the remembered page.
- **Success** — Offline, visit different pages in the two books, close each and reopen from Rules. Each returns to its own page. Open a specific reference and confirm its destination wins. Verify Close, Back, sheet position and draft preservation. Reload and check the session has reset.
- **Recommended workflow** — Compact OpenSpec change to revise [reference navigation](../openspec/specs/contextual-reference-navigation/spec.md) and coordinate reader lifecycle and regression checks. No new ADR for transient page recall. Revisit the viewer decision if history or persistence policy changes.

### Edit or remove one scratchpad note

ID: `BL-103`

- **Purpose** — In the BL-072 compact review, the owner found Quick Notes easy to add and read but awkward to correct or remove. Make the selected note easy to act on during play.
- **Included behavior** — Start from a displayed 2014 scratchpad note, reach that record’s editor or confirmed removal directly, then return to the list with predictable focus. Preserve quick capture, ordering, note identity and unrelated drafts.
- **Excluded behavior** — Bulk editing, search, reordering, field annotations and changes to stored data.
- **Ambiguities** — Does tapping a note to open its details suffice, or would a visible action on each row improve discovery without crowding the preview?
- **Success** — With two similarly titled notes, edit one, cancel a second edit, cancel removal and then confirm it. Check the surviving note and order after reload. Repeat with keyboard and touch.
- **Recommended workflow** — Compact OpenSpec change to revise [character sheet editing](../openspec/specs/character-sheet-editing/spec.md). Prove a short list on Tamsin before extending the interaction to longer lists. Reuse the existing editor and confirmation pattern. No new ADR expected.

### Make compact Play the default 2014 sheet

ID: `BL-104`

- **Purpose** — Bring the [BL-072 compact comparison](../openspec/changes/bl-072-harden-playtest-readiness/verify.md#compact-review) into ordinary 2014 play. Let players run turns and GMs switch sparse NPCs without searching the full sheet.
- **Included behavior** — Keep identity in Overview. Limit Runtime to Quick Reference and Actions / Runtime Summary. Group Abilities & Proficiencies, Features & Traits, Spells, Inventory / Equipment and Background, Roleplay, & Notes under Character details. Preserve the full sheet, existing edits, stable destinations, Rules, resources, notes and a clear return to the originating control.
- **Excluded behavior** — No new character format, creation or leveling workflow, persistent layout preference, automatic rules actions, [combined inventory](#search-2014-inventory-across-categories) or changes to the other systems.
- **Ambiguities** — Test how newcomers find Character details and return after spending a slot. Compare reversible focus with ordinary jumps separately. Keep intentional zeroes, configured levels and spellbook filters discoverable.
- **Success** — Run Doran’s turn, choose Tamsin’s second action and switch to Bryltin at phone and desktop widths. Verify keyboard and touch navigation, drafts, save and reload, direct links, offline access and full-sheet return. Remove comparison controls and replace draft detection based on DOM inspection.
- **Recommended workflow** — Full OpenSpec change for presentation, navigation and editing. Review a regrouped Page before routing production traffic to it. Reuse the existing sheet, document, session and navigation boundaries. No ADR expected unless those boundaries change.

### Search 2014 inventory across categories

ID: `BL-105`

- **Purpose** — Find gear without guessing its category or repeating the same search in three lists.
- **Included behavior** — One offline inventory search with optional Weapons, Armor & Shields and Other Gear filters. Identify each result’s category. Open the original item and return to the filtered results with focus, position and drafts preserved.
- **Excluded behavior** — Keep existing category-specific records, editors, pins, action links and coinage. No schema migration, automatic recategorization, new purchase workflow or replacement of the three editors.
- **Ambiguities** — Compare a single Browse destination from Gear & coins with a combined on-sheet list. Decide how mixed-category results are ordered and whether multiple filters help. Check the [coin shortcut trigger](#roughly-prioritized-and-vaguely-refined) alongside this proof.
- **Success** — On a phone, find two similarly named items in different categories, narrow, clear, open and edit one. Confirm the intended item changed after reload and its linked action still resolves. Check no matches, keyboard return and a sparse pack.
- **Recommended workflow** — Compact OpenSpec change for dense collection retrieval. Prove the combined view on a saturated 2014 sheet first. No ADR expected with existing record ownership.

## Ideation Sandbox (Raw / Rough Ideas)

This content is a work in progress to dump rough thoughts, brainstorms, and refactor wishes before prioritizing or organizing them.

### Roughly Prioritized and Vaguely Refined

- Explore guided character creation, management and optional direct modifier rolling after [2014 Play](#make-compact-play-the-default-2014-sheet).
  - _Context_ — Watch how users populate hidden sections and level up. Preserve access to the full sheet and avoid a second character model.
  - _Related work_ — [BL-104](#make-compact-play-the-default-2014-sheet) owns the Runtime grouping and proof cleanup. [BL-105](#search-2014-inventory-across-categories) owns unified inventory retrieval.
  - _Inventory and coin access_ — The owner found coinage and gear slightly buried in 2014 Play. Try the current Gear & coins shortcut with the sparse NPCs. If paying repeatedly interrupts turns, compare a balance readout or direct shortcut to the existing coin editor. If adding loot causes friction, evaluate a separate Add entry. Keep these experiments independent of BL-105.
  - _Quick Reference spacing_ — At BL-104 review the owner noticed repeated gaps between the four boxed Play groups. If the extra scrolling slows a turn, compare a single outer panel and thin horizontal dividers on Tamsin and Bryltin at phone width. Check whether Actions moves up without losing subgroup recognition, tap area or room for floating edit controls. Keep Full sheet unchanged.
  - _Spell slot access_ — The owner accepted the 2014 Quick Reference slot links and existing Used and Max editors for the playtest. If the trip to Spells & Slots repeatedly slows play, consider a direct spend or restore action in Play. Keep maximums and configuration in the detailed editor, distinguish remaining from used, and reuse the existing slot record and validation.
  - _Other systems_ — Gather 2024 and Shadowdark table evidence before broadening the presentation or introducing shared modifier controls.
  - _Constraints_ — Retain one canonical character document and shared calculation and editing contracts.
  - _Refinement trigger_ — Repeated configuration, leveling or rolling friction in BL-072 or BL-096. Coordinate scene-specific guidance with [BL-083](#investigate-scene-aware-runtime-guidance-and-focus).

- Explore Nimble 5e support after the first playtest, separately from BL-072.
  - _Purpose_ — Let a group run a lightweight game with familiar characters and the rules they actually use. [Author desires](vision/author-desires.md#horizon-c--character-building-and-broader-system-support) places Nimble among later systems.
  - _Refinement trigger_ — A planned game or recurring player request identifies the version and a representative character. Distinguish the [original 5e supplement](https://nimblerpg.com/pages/nimble-5e) from [standalone Nimble](https://nimblerpg.com/collections/nimble/products/nimble-hardcover-books). Compare one encounter and one inventory change with the existing sheets. Record which facts or calculations would be misleading or impossible to express.
  - _Scope_ — Keep the three-system playtest intact. If a native sheet is warranted, refine a separate full OpenSpec change for system identity, versioned data, offline play, source boundaries and mixed backups. Record the schema decision in an ADR. A preference for fewer fields alone belongs with the compact-view rehearsal.

- Explore selective warnings and manual overrides beyond [BL-090](../openspec/changes/archive/2026-12-20-bl-090-explain-dnd-modifiers/design.md).
  - _Shadowdark warning density_ — Keep the BL-093 warnings on untouched scores through playtesting. Reconsider quiet empty pairs if the owner finds that repeated warnings distract from a specific task. Record the character, viewport and interrupted task.
  - _Possible uses_ — Flag missing maximum HP or explain manual to-hit and damage values if those calculations are introduced. A future character creation flow could reuse the distinction between an unset value and a recorded zero.
  - _Constraints_ — Keep sparse characters usable and agree on each important field individually. Preserve player-entered values. Avoid a blanket requirement to fill in the sheet.
  - _Refinement trigger_ — Revisit a specific field when the modifier proof or playtest shows a missed input or confusion about where a number came from, or when character creation work needs that distinction.

- Explore importing a player’s ShadowDarklings JSON into a new Shadowdark character. Its [resources page](https://shadowdarklings.net/resources) lists several consumers. A [January 2025 export example](https://github.com/Muttley/foundryvtt-shadowdark/issues/995) shows a useful overlap in identity, abilities, HP/AC, coins, gear slots and spell names, alongside generator-specific data such as language choices, item quantities and bonus history.
  - _Trigger_: A player wants to bring an existing character, or the owner supplies a current export for a mapping proof. Preview mapped and skipped fields before creating a character. Check bundle costs against the exported slot total and preserve unknown values. Keep ez-chars JSON as the lossless backup.
  - _Outbound follow-up_: Identify a receiving tool and verify its current accepted format with an import test before offering compatible export. Use player-provided files and original test fixtures within the existing source policy. Scope a compact OpenSpec change once the supported mapping is known. No ADR is needed for this exploration.

- Revisit the read-first/edit-first boundary only if focused contexts and clearer activation still impede real editing tasks.
  - _Evidence and direction (2026-11-06)_: The owner wonders whether all fields could eventually become edit-first, with compact/large/priority variants and explicit copy support. For now the owner accepts the tier distinction and wants BL-088's bounded proofs to expose remaining friction rather than force a full redesign.
  - _Constraints_: Retain existing piecewise validation, independent saves/notes, text selection, and system-owned semantic groups. Do not turn every field inline-editable, add clipboard infrastructure, or adopt custom long-press menus as incidental BL-088 work. The existing quick-action/gesture sandbox entry owns optional gesture acceleration.
  - _Refinement trigger_: After BL-088 proof or playtest, record concrete tasks still slowed or confused by Detail entry despite clear cues, narrower contexts, and useful field positioning. Compare a bounded in-place read-first variant with the existing path before considering a universal edit-first layout; absence of that evidence leaves this latent.

- Refine structured 2024 Hit Dice resources without expanding the sheet unnecessarily.
  - _Owner review (2026-10-26, BL-070)_: the current single text field is both schema and UI. A compact display is acceptable, but independently represented resource counts are desired. See the [coverage decision](decisions/2026-10-26-bound-2024-character-sheet-coverage.md).
  - _Direction_: explore optional per-denomination maximum/spent pools for multiclass characters with one compact read-first summary; maintain independent edits and explicit handling of old text/notes, without parsing arbitrary notation or adding rest automation.
  - _Trigger / next step_: refine before implementing resource tracking, preferably during owner rehearsal before playtest if needed. Use a compact OpenSpec change after settling pool identity and old-data handling; amend the schema ADR and prove single-/mixed-die cases before propagation. This is not a new P0 gate.
- Revisit accepted D&D sheet coverage gaps only on concrete need.
  - _Passive scores (F23)_ — Check whether a GM finds authored 2014 Passive Perception in Quick Reference → Reference stats. Identify a specific missing passive and its use before proposing additional calculations.
  - _2014 companion review (2026-10-26, BL-070)_: the bounded parity pass exposes authored save/skill bonuses, Expertise, Passive Perception, Inspiration, Player Name and subclass. The paired coverage ADR also records deferred 2014 XP, dedicated armor/weapon proficiency fields, portrait/symbol assets, separate appearance metrics and casting-class display. Reopen only when an owner/player workflow needs structured access beyond notes. Preserve existing 2014 total/remaining Hit Dice strings; consider this edition during future structured-pool refinement rather than treating it as the 2024 one-string model. A unified 2014 proficiency-level editor can be refined if separate flag editing proves confusing; do not silently normalize existing combinations or move leaf notes.
  - _XP_: add a manual experience field if an XP-based group requests it or a level-up/form-filling effort needs it. Its earlier absence was not deliberate, but the owner accepts deferral.
  - _Attunement_: use item annotations for now; consider a dedicated field if owner/player use cannot reliably find or maintain attuned items. Do not enforce rules limits automatically.
  - _Other deviations_: prose attack/spell metadata, text armor training and existing casting/shield context are accepted in the [coverage decision](decisions/2026-10-26-bound-2024-character-sheet-coverage.md), not an unapproved completeness expansion.

- **[Priority 3] evaluate a Svelte-compatible form library such as TanStack Form or Felte after the first field-binding proof surface lands; prefer reuse for draft state, validation display, dirty tracking, and array editor ergonomics if it keeps local source smaller than custom form infrastructure**
  - _Best Guess_: Evaluate if an external library handles card-wide value validation, dirty checking, and array/nested list mutations more concisely and safely than our custom `FieldDraft` implementation.
  - _Critical Question_: Will introducing a third-party form helper conflict with our "platform-native first" preference or cause unnecessary bundle size increases, given we only have local-first state storage?

### Offline download preferences

Keep automatic preparation of both D&D books for the first playtest. The owner confirmed the one-book Safari restart and favored preparing everything in one visit for travel. The two-book BL-094 proof measured about 1.6 MB before the reader, 9.1 MB through the first usable book and 15.1 MB through both in cumulative response bodies. A Shadowdark-only player may spend most of this transfer on unused files. Compare actual phone setup times and player feedback during BL-072. Revisit after playtesting or before adding more books.

If players report unwanted downloads, delays or data costs, consider selecting systems or respecting device Data Saver for automatic transfers. Keep one **Download all** action and reuse completed files on retry.

### Raw Human Ideation, Unsorted

- <a id="concise-roll-summaries"></a>**Concise roll summaries (P2 candidate)** — The December 26 review favored full descriptions for now. Revisit if players lose the next action or struggle to find the roll. Compare target, dice, modifiers and conditional damage at a glance with complete authored narrative in Detail. Avoid inferring mechanics from arbitrary prose. Refine separately when a concrete example warrants it.

- **December 25 mobile ideas** — Revisit the Runtime icon (F20) only if players misread the destination after trying its label. Compare the lightning bolt with a running figure. Recheck Features and Traits bullet alignment (F22) after badge clipping is resolved.
- Separate authored descriptions from player or generated notes (F25) if mixing them obscures meaning in an actual Feature or Trait. Compare editing, search, source refresh and backup round trips before proposing schema changes.

- Revisit **the same adventurers across systems** after the 2014 party works well in rehearsal. If familiar characters would help players switch games, try one independently authored 2024 or Shadowdark counterpart first. Preserve personality and role, use system-native abilities and a distinct identity, and check whether duplicate names confuse Home searches. Avoid automatic conversion or linked edits.

- Revisit **switching between prepared rosters** if GMs repeatedly struggle to restore a clean party or load stress characters using separate profiles and JSON backups. Compare clearly labeled roster choices or filters with a dedicated loading action. Distinguish whole-list replacement from restoring matching examples and keeping unrelated characters. Never discard personal data as a side effect of filtering or installing an update.

- Explore a **portable self-hostable static bundle (`.zip` download and configurable `BASE_PATH`)** for GMs or technical users who want to host `ez-chars` on their own server or a private zero-internet LAN (for example a laptop + pocket travel router).
  - _Why_: `sveltekit.config.js` currently pins `base: '/ez-chars'`, and browsers block ES modules, Web Workers, WASM and PDF.js fetches over `file://`, so downloading raw build files cannot be double-clicked and does not work standalone on phones.
  - _Current direction_: Keep [offline play](../openspec/specs/offline-app-availability/spec.md) available in a phone browser without installation. If self-hosting demand emerges later, support a root-portable static build (`BASE_PATH=""`) plus a packaged `.zip` release artifact with a brief HTTP-server quickstart (`npx serve` / `python3 -m http.server`).
  - _Constraints_: Never imply `file://` double-click works or that phones can self-host a zip; include `THIRD_PARTY_NOTICES.md` attribution whenever CC BY 4.0 SRD PDFs are bundled; preserve strict exclusion of `docs/ext/local-only/`; disclose that a LAN/self-hosted origin keeps separate `localStorage` from GitHub Pages (bridged via JSON Export/Import).
  - _Refinement trigger_: Revisit if GMs or playtesters need zero-internet LAN onboarding for players who never visited the hosted site beforehand, or request a downloadable self-host archive.

- Explore **whole-sheet search** for players who know what they want but don’t know where it lives.
  - _Skill lookup (F21)_ — Ask for Animal Handling without naming Wisdom. Repeated misses justify comparing search with skill-first ordering and ability cues while retaining saves and ability grouping.
  - _Direction_: Try a search box centered beside the character name in the title area, with a compact phone layout. Match partial text, ignoring case, across headings, labels and displayed values on the current sheet. Show each match with its contents and parent headings, hiding unrelated branches. For example, “gear” could show the whole Carried gear section, while “rope” could show just that item under Carried gear.
  - _Questions for a proof_: Can players find a match inside a collapsed section or beyond a collection preview? What if a local filter hides it, or editing it removes the match? Make filtering obvious, offer a clear way back even with zero results, and preserve drafts, local filters and prior expansion state. Keep ordinary browsing and editing available without search.
  - _Refinement trigger_: During [BL-072](#harden-the-three-system-external-playtest-matrix), watch for newcomers hunting across sections or missing entries on dense sheets. Compare filtering in place with jumping to a match on a saturated phone sheet. Measure time to find and edit a value, typing responsiveness and layout shifts, including when clearing the query. Test whether players know enough of the sheet’s vocabulary for partial matching to help.

- Explore **optional character and rules Q&A** separately from whole-sheet search.
  - _Direction_: A player might ask “What can I do as a reaction?” and follow the answer back to their own entries or a relevant rules citation. Search could supply named fields and destinations if useful. Keep ordinary search local and independently useful. Preserve the player’s and GM’s role in deciding how to play.
  - _Refinement trigger_: Revisit if players repeatedly ask questions that keyword lookup cannot answer. First compare simpler vocabulary aids, then assess answer accuracy, source permissions, privacy and explicit consent before sending any character data to a service. Distinguish recorded facts from rules guidance and make missing evidence clear.

- Reviewed scalar import from a supported fillable PDF after BL-066 export is proven.
  - _Direction_: Preview reliable mapped values and create a new validated character only; do not overwrite or match an existing character. Generate fresh identities through existing domain creation paths, with deterministic allocation in tests.
  - _Constraints_: No arbitrary/scanned forms, OCR, inferred prose-to-structured-data conversion, or claim of full-fidelity round-trip. Filled PDFs differ from the blank template hash, so import needs separately reviewed structural recognition and validation; filenames or a future manifest are not trusted identity. Recheck processing rights for import and preserve JSON as the canonical backup.
  - _Refinement trigger_: The supported export and mapping are accepted, and an actual user need for inbound PDF data warrants a separate proposal. Review reliable scalar coverage and a non-destructive preview before expanding to collections or additional systems. Keep this outside BL-066's current export-only scope and the P0 playtest gate.

- Explore additional collection facets and optional badge-to-filter shortcuts after BL-078.
  - _Context_: The 2026-10-02 owner refinement approved explicit Runtime Action timing and Spell level/Prepared-only controls while recognizing that category/source badges could invite similar retrieval. The first proof deliberately keeps row badges passive to avoid restoring per-row action clutter.
  - _Direction_: Reuse collection-owned metadata for labels and matching, without inferring facets from arbitrary badges. Consider category/source filters, explicit unprepared retrieval, or limited timing/level badge shortcuts only when they solve observed retrieval friction; consider other searchable collections individually rather than applying every facet everywhere.
  - _Constraints_: Preserve direct primary timing controls, composable text/filters, global matching pins, stable row/detail focus, touch targets, and system-owned semantics. Notes and provenance are not automatically filterable because they use badges. Do not add this as another playtest prerequisite without evidence.
  - _Refinement trigger_: Repeated owner/playtest attempts to filter via a badge, searches that approved facets cannot express, or a concrete later-system/collection need. Refine with a compact proof; use a compact OpenSpec change for a narrow settled retrieval addition, or a full change if multi-surface state or ownership expands. No new ADR is triggered merely by adding an option; amend the existing decision if the ownership or persistence boundary changes.

- Explore optional automatic section collapse only if [BL-100](#test-short-section-descriptions-on-phones) or playtest evidence shows players still lose their place on an expanded phone sheet. The F14 comparison tests reversible focus first. Record which sections must stay open together, extra taps and lost place before revisiting defaults.
  - _Evidence (2026-10-08)_ — The owner found the fully expanded sheet overwhelming. Compare independent sections with an explicit, reversible single-section mode that can keep companion sections open. Check travel between Runtime Actions and source records, editing and return. Do not infer activation from scrolling.
  - _Trigger_ — Record the interrupted task and sections needed together. Preserve current defaults until an owner-reviewed phone proof supports changing them. A navigation policy change merits full OpenSpec planning. Reassess the ADR if navigation or preference ownership changes. Keep spacing and scene-aware guidance separate.

- Explore responsive sheet density from narrow phones to wide desktop windows.
  - _December 26 mobile feedback_ — F16 now matches desktop spacing for representative 2014 phone labels. Revisit the exception if real-device taps miss the intended field. Carry remaining retrieval problems into the isolated compact comparison. If Hit Dice Remaining still looks inconsistent beside HP, compare size, weight and alignment in read and edit states (F19, P2).
  - _Shadowdark (2026-12-13)_: The saturated sheet stacked two long lists beside Abilities. BL-071 gives Talents and Spells separate columns when space permits and keeps one outline entry. Revisit separate landmarks if players need to jump straight to Spells or independently collapse either list. Coins lead Carried gear so players can see funds and equipment together. Revisit Live state placement if frequent spending interrupts play.
  - _Evidence (2026-10-02, BL-085 final review)_: The owner finds large vertical gaps around ability/skill checkboxes on the narrowest layout, despite comfortable desktop spacing; on 2K/4K displays, ability and spell-slot columns feel unnecessarily far apart. These are separate density concerns, not evidence that touch targets should shrink. The current shared field grid adds an 8px row gap while clickable labels grow to at least 44px on coarse pointers or widths below 768px; ability/slot compositions stop at three columns. Actual available CSS/container width and browser zoom matter, not physical display resolution alone.
  - _Explore_: Measure label hit areas separately from inter-row gaps, nested panel padding, and text wrapping. Compare tighter non-interactive spacing on phones, container-aware column counts/minimum track widths, and bounded content widths or additional columns on roomy layouts. Use real Abilities/Skills, slots, currency, and mixed prose/collections at sparse and saturated data sizes, with navigation expanded/minified and Rules open/closed. Keep the BL-085 selective centered-stat presentation independently reversible; alignment is not a density solution.
  - _Constraints_: Preserve the 44px touch-owner policy, non-overlapping targets, visible labels/focus, reading/tab order, default-expanded content, text zoom, stable read/edit geometry, and system-native grouping. Do not solve whitespace by adding undisclosed activation, hiding fields, or spreading global breakpoint overrides through the route.
  - _Priority / refinement trigger_: Deferred polish, not a new P0 prerequisite. Refine when the owner requests a dedicated viewport review or playtest evidence shows excessive scrolling/scanning; promote any actual clipping or unreachable-control defect separately as a blocker.
  - _Execution recommendation_: Refine the viewport/region scope, then use a full OpenSpec change if coordinating responsive behavior across these shared layouts, with an in-sheet desktop/phone proof before propagation. That work likely modifies durable sheet-layout requirements and benefits from design/task sequencing. No ADR is triggered yet unless it changes the existing layout or touch-policy decision; a subsequently isolated gap-only CSS correction can remain direct/ad hoc with no spec delta.

- Explore device-local settings for theme appearance and field editing hints.
  - _Evidence_: During BL-085 proof approval, the owner noticed that system dark mode gives checkboxes unexpectedly different coloration from light mode. This is a visual exploration request, not a confirmed browser defect.
  - _Direction_: Compare explicit light/dark choices with following the device preference; refine whether the preference is remembered per theme or globally. Include native checkbox/input color-scheme and accent consistency, readable contrast, and keyboard focus in the proof.
  - _Field editing hints (BL-088)_: The owner likes the fast adjacent hints and anticipates that experienced players may find them distracting. If that happens during rehearsal or playtest, trial a default-on **Show field editing hints** preference alongside theme controls in a small Settings menu. Remember it across characters and themes in the same browser. Either preference can be explored independently.
  - _Implementation check when triggered_: All BL-088 value hints use the shared hover attachment. Apply the preference there, including dismissing an open hint and cancelling a pending one when switched off. Verify that players can still identify status indicators, use accessible field labels, select text, and edit with pointer or keyboard. Keep character exports separate from these preferences and retain existing saved theme selections.
  - _Priority / trigger_: Lower-priority optional polish, not a playtest prerequisite. Refine when the owner requests it (possibly before or during playtest), or when playtest feedback demonstrates a theme-mode usability problem. Preserve system-following behavior and accessibility while evaluating alternatives.

- Revisit batch collection organization only when more-than-pinning needs are demonstrated.
  - _Why_: The `BL-077` Organize Collection proof produced a clean add/remove/reorder interaction, but adopting it across collections now would add a competing collection-level action, partially duplicate established Pin/Unpin priority, and prematurely assume that general, class-owned, source-owned, and minimal records share lifecycle and ordering rules.
  - _Current direction_: Preserve the working interaction in `Concepts / Deferred Collection Organizer / Deferred Batch Organization` as Storybook-only design evidence (relocated by BL-086 to `src/lib/storybook/concepts/`). For the BL-077 rollout, use first-class record-level Pin/Unpin for priority, direct collection-level Add for creation, and focused eligible Remove for one record. Keep the reusable batch pin manager dormant rather than exposing a competing action. Do not add generic reorder or Organize Collection production UI.
  - _Explore_: If triggered, compare the preserved batch organizer and dormant batch pin manager with domain-specific multi-select removal, batch creation, canonical-order editing, and repeated record-level priority changes. Resolve ownership-specific removal, generated/source-owned records, destructive recovery, keyboard/touch ordering, and whether any domain actually needs canonical manual reorder beyond pinning.
  - _Constraints_: Do not conflate player priority with canonical order, expose system-owned records to unsupported deletion, reintroduce rich-record or annotation bulk editing, or scale one 5e collection's structure into a cross-system contract.
  - _Refinement trigger_: Promote only if owner or external-playtest evidence shows repeated multi-record add/remove/reorder work that direct Add, focused Remove, and individual Pin/Unpin actions make materially slow or confusing, or before a specific domain requires authored canonical ordering that pinning cannot represent.

- Explore cross-record note review only if record-scoped discovery stops scaling.
  - _Why_: `BL-077` deliberately uses quiet per-record note counts plus focused detail instead of a collection-wide `Annotated Items` surface. The proof showed that the overview duplicated navigation without displaying the note content and made its count ambiguous between annotated records and total notes.
  - _Current direction_: Keep annotation review attached to the record that gives it context. Do not retain collection-wide annotation editing or add a read-only overview for the first rollout.
  - _Explore_: If evidence triggers follow-up, compare a genuine cross-record note reader, filtered collection view, and note search that expose useful note context rather than merely listing record names. Use consistent `note` vocabulary and navigate back to the owning record without creating a second editing model.
  - _Constraints_: Preserve record identity, provenance, collection query/scroll context, keyboard and phone usability, and the atomic focused Edit boundary. Record lifecycle and priority actions must not absorb note editing.
  - _Refinement trigger_: Promote only if owner or external-playtest evidence shows that users accumulate enough notes that per-record indicators and focused detail make cross-record review materially slow or undiscoverable.

- Explore whether `Quick Reference` remains a distinct Runtime landmark or becomes part of top-level character information after the navigation baseline has real use evidence.
  - _Why_: Armor Class, Hit Points, Speed, and similar frequently consulted values may feel like an at-a-glance identity summary rather than a separate retrieval destination. Folding them into Overview could shorten the landmark rail, but it could also mix relatively stable character identity with mutable table-time state and make a valuable direct jump less precise.
  - _Current direction_: Preserve the existing distinct, default-expanded `Quick Reference` region through `BL-073`; changing the landmark and sheet organization during icon review would exceed its approved bounded split. Use the navigation proof and first playtest to observe whether users deliberately jump there, confuse it with Meta / Top-level Info, or expect those values to remain visible alongside identity.
  - _Explore_: Compare the current Runtime landmark, a compact persistent identity/runtime summary, and a merged Overview composition; determine whether the right answer varies by game system rather than becoming a universal sheet rule. Coordinate with `BL-083` only if evidence calls for scene-aware or persistent computed summaries.
  - _Constraints_: Keep canonical values single-owned, preserve default-expanded access and responsive density, avoid turning Overview into another oversized mixed-purpose panel, and do not generalize 2014 information architecture across systems.
  - _Refinement trigger_: Promote only if owner or external-playtest evidence shows that Quick Reference is rarely used as a destination, is consistently mistaken for top-level information, or that separating it materially worsens at-a-glance play.

- Explore exact-match highlighting in the app-controlled PDF viewer after page-level Find has playtest evidence.
  - _Owner feedback (2026-10-04, BL-082 proof)_: The improved reader was reported solid with no bugs detected; the owner requested highlights in both PDF content and contextual results. Agreed split: add preview highlighting within BL-082, retain in-PDF highlighting here for separately planned text-layer/resize/remount integration. Preview highlighting does not complete this follow-up.
  - _Why_: `BL-069` Find reports matching pages, occurrence counts, and previews, then navigates to the selected page. A user may still spend time locating the phrase on a dense page, especially on a phone.
  - _Current direction_: Keep page-level Find as the first-playtest baseline. If evidence triggers follow-up, start with one active match highlighted on the selected rendered page and prefer PDF.js find/highlighter integration over bespoke text-span rewriting; expand to previous/next occurrence navigation or multiple visible highlights only if the bounded proof remains usable.
  - _Explore_: Compare one active highlight, all matches on the current page, previous/next occurrence controls, result counts, and automatic match scrolling. Verify behavior across PDF text spans, normalized whitespace, line breaks, hyphenation, ligatures, Unicode, zoom, nearby-page remounting, and nested viewer scrolling.
  - _Constraints_: Remain document-scoped and ephemeral; do not create a persistent or cross-document source-text index. Preserve selectable text, screen-reader behavior, visible focus, page and zoom performance, browser fallback, and compatibility with a later `BL-080` user-local source. Avoid a naive matcher that silently misses common PDF text layouts.
  - _Refinement trigger_: Promote only if owner or external-playtest review repeatedly finds exact phrases difficult to locate after selecting a Find result, or if another viewer-navigation change needs occurrence-level wayfinding. Treat a current-page active-match proof as medium effort; require a separately planned broader viewer integration for browser-grade find behavior.

- Explore viewer-side navigation for references authored on the active character.
  - _Why_: A character annotation can point into the currently open rules document, but the viewer navigation currently exposes only application-curated sections and the publisher's PDF outline. When several character fields cite the same source, a user may benefit from seeing where that document is used on this character while they read it.
  - _Current direction_: Keep `BL-069` navigation document-owned for the first playtest. If evidence supports a reverse view, add a distinct disclosure such as `From this character` rather than mixing mutable annotations into `Curated sections` or `PDF outline`; include only references for the active character and open resource, and keep annotation editing in its existing focused workflow.
  - _Explore_: Compare page-jump-only entries with entries that can also return to the originating sheet field; deduplicate repeated page references without hiding distinct authored context; determine how unsaved annotation drafts, stale locators, deleted fields, and references without exact pages should appear.
  - _Constraints_: Do not persist a second reverse index, mutate annotations from the document outline, expose another character's content, or couple the generic PDF parser to character schema shapes. Preserve source identity/version checks, stable focus and Back behavior, phone density, and the distinction between application-curated navigation and user-authored references.
  - _Refinement trigger_: Promote only if owner or external-playtest use shows repeated need to rediscover character-authored citations while inside a source, or if `BL-077` focused reference editing needs a document-side return path.

- Explore viewer-authored pins/bookmarks as source-aware character annotations.
  - _Shadowdark request (2026-12-14)_: After connecting a local book through `BL-080`, a player wants to find a passage, bookmark the page with a personal note and reopen it from the sheet’s Rules button. Keep the note and locator readable if the file is disconnected, then offer to reconnect the matching copy.
  - _Why_: During ordinary play, a user may discover a useful rule while browsing or using document Find and want to retain that exact location without the application normalizing the rule into a compendium record. Turning the location into user-authored reference metadata aligns with ez-chars' role as an annotation facilitator.
  - _Current direction_: Offer a viewer action such as `Save reference` or `Pin this location` that captures the verified source identity/version and current supported locator, then lets the user add a short label or note. Reuse the existing annotation model and reference resolver where practical instead of creating a second document-bookmark system.
  - _Explore_: Decide whether a saved location belongs to the active character, a particular character field, a character-level references collection, or a device-wide source library; compare immediate save with a small annotation step; determine how users list, search, rename, unpin, and return to saved locations; and test how this composes with a future `From this character` viewer section and `BL-080` user-local sources.
  - _Constraints_: Do not persist source text or generated excerpts, treat a bookmark as canonical rules data, overload collection-priority Pin/Unpin semantics, or accept an unverified source/version locator silently. Link-only sources may retain lawful user-authored locators but cannot be processed in-app unless a later rights-approved user-local connection exists. Preserve character export clarity, stale-locator feedback, mobile density, keyboard/touch access, and user control over deletion.
  - _Refinement trigger_: Revisit after the first external playtest if users repeatedly rediscover the same rules locations, create scratchpad links as a workaround, or ask to retain a location discovered through viewer Find. Coordinate with `BL-077`, the `From this character` exploration, and `BL-080` before choosing persistence ownership.

- Revisit duplicate closed-reader history entries only if they cause observed navigation friction.
  - _Accepted baseline (2026-10-09)_: The owner accepts BL-082's in-place Close: dismissing Rules preserves the current sheet section and scroll position, while browser Back retains invocation-context navigation. Opening adds a history entry; explicit Close replaces it with a closed entry. Repeated open/Close without sheet movement can therefore accumulate same-location closed entries, making some Back presses appear to do nothing. See the [viewer navigation decision](decisions/2026-08-30-control-self-hosted-pdf-navigation.md) for rationale.
  - _Latent trigger_: Revisit only when the owner or a player reports annoyance, confusion, or repeated apparently ineffective Back presses attributable to this sequence. Record the opening location, any sheet jumps/manual scrolling, open/Close repetitions, browser/device, and expected versus observed Back/Forward behavior. This is not a P0 prerequisite or automatically scheduled cleanup; without that evidence, retain the accepted behavior.
  - _Candidate investigation_: Compare keeping the baseline with conditionally consuming the reader entry on Close only when the original sheet context, scroll position, and history ownership remain safely unchanged. URL equality alone is insufficient. This is an option to evaluate, not an approved implementation; avoid Back-then-restore races or private router-history indexes merely to tidy the stack.
  - _Constraints_: Close and resize-to-close must not undo independent sheet navigation or scrolling, focus restoration must not pull an offscreen invoker into view, and browser Back must still dismiss an open sheet-invoked reader. Preserve direct-locator behavior, drafts, and normal closed-sheet navigation; do not couple this to reader resume-position persistence.
  - _Execution recommendation_: Capture only now; investigate after the trigger. A settled narrow history-policy revision would likely merit a compact OpenSpec change with regression coverage and a human navigation proof, plus an amendment to the existing viewer ADR rather than a new decision record. Reassess scope if shared navigation ownership must change.

- Revisit Rules query recall and cross-visit page memory after [BL-101](#resume-the-last-rules-page-during-play).
  - _Direction_ — The October 2026 BL-082 follow-up included session query recall. Revisit if players repeatedly retype searches or lose their place across launches. Decide query lifetime, rerun behavior and whether a longer-lived local preference is warranted. Never imply restored results are current.
  - _Constraints_ — Keep preferences separate from characters, exports, authored references and PDF bytes. Handle unavailable storage and version changes safely. Retain no extracted text, results or index.

- Explore a reflowing desktop sheet/reference split workspace after playtest evidence.
  - _Related bounded work_: BL-087 addresses rules access alongside a focused editor; it does not promote this broader whole-sheet reflow/docking exploration.
  - _Why_: The `BL-069` overlay now supports bounded width adjustment, but it still covers part of the character sheet instead of letting the sheet and reference share a coordinated workspace. Simultaneous comparison may be valuable for rules-heavy edits, especially on wide displays.
  - _Current direction_: Keep the resizable non-modal overlay for the first playtest. Later compare an app-shell split that reflows the sheet, dock/undock behavior, a movable divider, and whether a remembered allocation is worth the state complexity. Reuse the accessible horizontal-resize contract where it fits without assuming that viewer-local widths define whole-app layout.
  - _Constraints_: Preserve phone full-screen navigation, sheet and draft state, browser Back/Close behavior, readable minimum widths, keyboard and coarse-pointer operation, and a simple default for users who never resize. Do not persist a layout in character data or let either pane become unreachable.
  - _Refinement trigger_: Promote only if owner or external-playtest use shows repeated need to read the sheet and rules document simultaneously, or if the fixed overlay still obstructs core desktop work after bounded resizing.

- Explore catalog-derived sheet guidance if contextual References remain insufficiently discoverable.
  - _Refined dialog slice (2026-10-25)_: BL-087 now owns system-provided references within focused editing and reader/editor coexistence. This remaining sandbox concerns first-use, empty-sheet, and tutorial discoverability outside that scope; do not duplicate the dialog work here.
  - _Why_: `BL-069` will place focused References actions near character/class, equipment, and spell content, but a newly created character may still leave a player unsure that relevant SRD guidance exists or what a particular action will open. Persistently seeding the same locators as annotations on every character would duplicate global catalog knowledge, pollute exports, and create unclear refresh/removal semantics when the catalog changes.
  - _Current direction_: First test `BL-069` on a newly created empty character. If its contextual actions are not self-explanatory, prefer version-aware, non-persisted hints projected from the resource catalog near the relevant sheet sections. Reserve authored example annotations for an explicitly identified tutorial or sample character rather than ordinary character factory defaults.
  - _Explore_: Compare clearer References labels or nearby source summaries, quiet first-use cues, catalog-derived section hints, and one or two tutorial/sample-character examples. Determine whether guidance should appear only on empty sections, until first use, or whenever a relevant locator exists.
  - _Constraints_: Keep system/catalog guidance distinct from editable user annotations; do not clone catalog locators into character storage or JSON exports; preserve catalog ownership of source identity, version, and locator health; do not introduce re-seeding, synchronization, or deletion semantics unless a later persisted-guidance proposal explicitly justifies them.
  - _Refinement trigger_: Promote only if the `BL-069` owner review or external playtest shows that users miss the Class, Equipment, or Spell References action, cannot predict its destination, or need more guidance than its label and local context provide.

- Explore desktop collection scrolling and longer scratchpads.
  - _Why_: Bounded inline lists control sheet height, but mouse-wheel input over a still-scrollable collection can interrupt top-to-bottom sheet scanning. The saturated fixture also demonstrates that Misc. Notes & Scratchpad can grow beyond the short/simple case even though `BL-064` intentionally limited its first rollout to equipment and spells.
  - _Current direction_: Keep normal scroll chaining at collection boundaries as the narrow `BL-064` mitigation. Do not adopt collapse-by-default yet: hiding collection contents may trade scroll friction for weaker at-a-glance runtime access. [BL-103](#edit-or-remove-one-scratchpad-note) owns direct edits and removal from a short list.
  - _Explore_: Compare bounded inline scrolling, an explicit expand state, focused browsing on every viewport, compact/collapsed previews, and wheel delegation where technically reliable. For notes, evaluate title/body search, stable row Detail and note indicators, note-kind context, empty behavior, ordering, and whether the complete collection should use the proven dense-list boundary.
  - _Constraints_: Preserve full item reachability, authored order, stable IDs, annotations, keyboard/touch access, source navigation, and sheet landmarks. Avoid scroll-jacking scripts and do not force every non-target collection into the dense pattern.
  - _Refinement trigger_: Revisit desktop scrolling if rehearsal shows repeated interruptions. Consider a separate searchable list proof using the existing collection controls if players struggle to locate notes in longer scratchpads.

- Explore responsive collection-row quick actions and optional gestures after the focused-detail baseline has real use evidence.
  - _Related bounded work_: BL-088 owns immediate read-first field edit-affordance refinement. It does not promote this broader domain-command, context-menu, or gesture exploration.
  - _2026-11-06 field-gesture context_: The owner suggested click/tap to activate a field and right-click/long-press for edit/copy choices, while retaining drag/long-press-drag selection. BL-088 first tests direct activation with native selection. Revisit optional field context menus only if its proof or playtest shows an unmet copying/command need; distinguish native selection from custom long-press activation on physical devices before adopting either as an accelerator.
  - _Why_: `BL-077` replaces ordinary row Edit/Notes menus with adjacent first-class Detail and Pin/Unpin controls while retaining explicitly labeled menus only for genuinely distinct commands such as Runtime Action source navigation and resync. Other frequently used domain commands may eventually merit one-step access on larger screens or optional mobile acceleration, but adding them prematurely could overwhelm dense rows.
  - _Current direction_: Keep visible Detail plus state-sensitive Pin/Unpin as the canonical repeatable-record path, focused detail as the value/annotation path, and source-specific menus only where their command family is distinct. Treat additional shortcuts, platform context-menu enhancements, and optional gestures as future exploration; do not make right-click, long-press, or another hidden gesture the only path for any command.
  - _Explore_: Inventory which remaining domain commands merit selectively surfaced desktop actions or mobile acceleration; compare direct quick actions, platform context-menu enhancement, and optional gestures; evaluate responsive command priority, discoverability, touch density, tab-order cost, and whether the accepted BL-077 Detail/Pin grammar is already sufficient.
  - _Constraints_: Every gesture has an equivalent visible/menu command; destructive actions require confirmation or a recoverable undo path; responsive shortcuts must not create an excessive tab order or make the same command appear ambiguously in multiple places; a shared command presentation must not imply shared domain mutations.
  - _Refinement trigger_: Revisit in Horizon B after the row-level Pin/Unpin and dense-collection baseline have been used on touch, pointer, and keyboard workflows, or earlier if owner rehearsal shows that individual priority changes materially obstruct frequent reprioritization and justify restoring a batch surface.
- Explore discoverability cues for globally pinned spells after playtest evidence.
  - _Why_: Completed `BL-075` moves each pinned spell into one global tier and renders it only once. A player who forgets that they pinned a spell may browse its former level group or alphabetical position and incorrectly conclude that it is missing.
  - _Current direction_: Keep the accepted once-only global tier, visible level/preparation context, and one cross-level search workflow. Do not duplicate actionable spell rows solely as a precaution because duplicate counts, focus destinations, search results, and row actions would become ambiguous.
  - _Explore_: If evidence warrants it, compare a lightweight per-level notice such as “2 pinned spells shown above,” a jump-to-pinned-spells link, and other non-duplicating wayfinding cues. Check whether search and the visible pinned tier already resolve the confusion before adding another control or label.
  - _Constraints_: Preserve one actionable row per spell, one spell-search workflow, accurate counts, stable focus restoration, compact phone previews, and visible spell-level/preparation context. Do not introduce a second search bar or silently return pinned spells to their former groups.
  - _Refinement trigger_: Promote this into a refined backlog item only if repeated owner or external-playtest evidence shows that players overlook pinned spells while browsing their expected level groups, or if another spell-navigation change needs to resolve the same wayfinding problem.
- Explore action-economy categorization on items, weapons, and spells for seamless projection into Runtime Actions (character management/creation follow-up).
  - _Pre-playtest owner observation (2026-12-23, BL-098 Wizard proof)_: Players likely want to rely heavily on the Runtime Summary during play rather than hunting across spells and inventory, but keeping Runtime Actions comprehensive currently requires manually adding and syncing each item, weapon, or spell. Categorizing action economy directly on items, weapons, and spells could project them seamlessly into Runtime Actions and let users enrich entries instead of manually curating and syncing duplicates.
  - _Playtest boundary_: This is primarily a character management and creation ergonomics concern rather than a table-usage blocker. Keep the upcoming local rehearsal and cruise playtest focused on vetting **table usage** with pre-populated Runtime Actions on the seeded characters; do not add sync automation before playtest evidence.
  - _Constraints_: Coordinate with the adjacent override-aware source-backed action model below so projected entries preserve player-authored additions, stay system-native (do not force 5e action economy onto Shadowdark or other systems), remain offline-owned, and never require a rules engine or compulsory compendium.
  - _Refinement trigger_: After local and cruise playtest sessions confirm whether players actually live in Runtime Actions versus Spells/Inventory during play, revisit alongside character management/creation work if maintaining Runtime Actions proves to be a recurring upkeep burden.
- Explore source-backed runtime actions as source content plus explicit player overrides rather than fully materialized snapshots.
  - _Why_: Under the current snapshot contract, ordinary edits change the same `name` and `notes` fields that explicit resync later replaces, so resync can erase intentional player detail even though the action remains linked.
  - _Playtest decision (2026-07-25)_: Retain snapshot-and-explicit-resync semantics for the multi-source expansion, with a required overwrite warning before resync. An override-aware persisted model remains a future refactor.
  - _BL-070 decision (2026-10-23)_: The owner selected bounded 2024 source-assisted snapshots with explicit overwrite warnings and detach-on-delete, alongside custom actions. This sandbox owns richer inherit/override/refresh semantics, not the included snapshot workflow. Refine if owner/player rehearsal reveals repeated loss of useful player-customized copied text or avoidance of refresh because the warning is too coarse; preserve independent action notes and timing in the meantime.
  - _Explore_: Separate source-derived base values from player overrides; per-field modes such as inherit, replace, or append; a resync review that lets the user choose which base or effective fields may be replaced; and a deliberately shallow link that computes effective display content without weakening offline ownership.
  - _Constraints_: Never discard player-authored content silently, preserve deterministic data evolution and source-deletion fallback, keep current 5e behavior usable offline, and avoid a generic cross-system override framework until concrete spell/feature cases justify one.
  - _Open questions_: Which fields are source-owned, how normal editing creates or clears an override, whether annotations are always action-owned, how source deletion materializes the effective action, and whether the persisted model stores base values, override operations, or both.
  - _Refinement trigger_: Revisit after inventory, spell, and feature snapshots have broader playtest evidence, or before a schema change that needs per-field source provenance.
- Explore common actions for beginners and optional system-specific action assistance.
  - _Why_: BL-070's 2026-10-16 refinement distinguishes actions created from existing character-owned records from common rules actions a player may otherwise need to transcribe. Neither a manual baseline nor source templating automatically supplies those defaults.
  - _First-time player prompt (BL-072)_ — In 2014, ask a new player what they could do when a nearby enemy moves away. Watch whether they find Opportunity Attack without the GM naming it. If they miss it, try a labeled **Common actions** disclosure beside Runtime Actions, with a short offline explanation and a Rules link. Make it discoverable through the Reaction filter even when the character has no authored reactions. Keep common examples separate from the three character-specific previews.
  - _Current direction_: Start with system-owned guidance. Offer an explicit way to copy a common action into editable character data only if players repeatedly recreate it. Keep timing, source/version and eligibility specific to the system.
  - _Constraints_: No silent population, compulsory rules engine, or normalized compendium. Do not conflate this with BL-070's current source-assistance decision or automatically copy 2014 terminology/mechanics into 2024.
  - _Refinement trigger_: Repeated GM prompting, players overlooking an available option or repeatedly recreating the same action. Test a small 2014 set before prioritizing wider coverage.
- Explore retrospectively linking an existing custom runtime action to an on-sheet source.
  - _Why_: Quick custom entry is useful when the player knows the action before organizing its source record, but requiring deletion and recreation later would discard action identity and authored detail.
  - _Current direction_: Attaching a source should preserve the existing action snapshot by default. Explicit resync remains the operation that replaces source-owned fields, with its normal overwrite warning.
  - _Explore_: A source-selection command on custom actions; whether linking should offer an optional reviewed "Use source text now" choice; how field differences are previewed; and whether changing an existing link belongs in the same interaction.
  - _Constraints_: Preserve action identity and authored fields, validate the source at commit time, never link directly to external-provider records, and do not blur linking with silent resync.
  - _Refinement trigger_: Revisit after the completed multi-source picker and source-specific resync behavior have playtest evidence.
- Reconcile canonical feature storage and explicit feature provenance before external compendium integration.
  - _Why_: General features have richer top-level records while ancestry, background, class, and subclass features currently live as nested lightweight references. The completed source expansion projects the selected collections coherently, but long-term provider enrichment and provenance-aware editing need a deliberate canonical model.
  - _Current direction_: Keep Traits visually separate, present general/manual plus class/subclass entries through Features, preserve current storage locations, and derive available source context from those locations.
  - _Explore_: Canonical feature content versus feature grants/references; explicit manual, ancestry, background, class, subclass, and external-provider provenance; duplicate grants; source deletion; and migration from existing top-level and nested records.
  - _Constraints_: Preserve stable identities and annotations, avoid duplicating editable content across canonical records and grants, retain offline ownership, and do not add provider-specific fields to generic core records prematurely.
  - _Refinement trigger_: Refine before background features become action sources or before an external compendium begins adding or enriching character-owned features.
- Reconcile existing OpenSpec specifications with OpenSpec 2.x `--strict` validation warnings in an isolated spec-hygiene pass.
  - **2026-12-25 after BL-095 archive** — Standard validation passed 26/26. The new `dice-rolling` spec and BL-072 passed strict validation. The same seven older main specs and BL-066 retain warnings, leaving strict validation at 18/26.
  - **2026-12-25 after BL-099 archive** — All 26 items passed standard validation. The updated `character-sheet-editing` spec passed strict validation. The same seven unrelated main specs and BL-066 still fail strict validation.
  - **2026-12-23 after BL-098 archive** — Both affected main specs (`dense-collection-interaction` and `multi-system-characters`) now pass `--strict` validation with zero warnings. Seven unrelated main specs and `bl-066` retain pre-existing warnings.
  - **2026-12-22 BL-072 proposal** — Regular validation passed 25/25 and strict validation passed 16/25. The existing long mixed-backup requirement in `import-export-workflow` affects strict archive validation independently of the BL-072 import success delta.
  - _Why_: Upgrading `@fission-ai/openspec` to `2.4.1` keeps `openspec validate --all` passing (`22/22`), but `openspec validate --all --strict` now warns on 12 existing specs/changes (requirements exceeding 500 characters and the placeholder `## Purpose` in `openspec/specs/developer-workflow/spec.md`). Rewriting approved normative specs during a dependency upgrade would add unnecessary churn and risk drifting requirement meaning.
  - _Current direction_: Keep non-strict `openspec validate --all` as the baseline for existing specs until a dedicated, isolated spec-hygiene pass splits overly long requirement statements into focused requirements/scenarios and fills in `developer-workflow`'s Purpose without changing behavior. Keep future new specs concise enough to satisfy `--strict`.
  - _Constraints_: Perform in isolation from feature work or dependency upgrades; preserve all approved behavioral intent and scenarios without weakening normative coverage.
  - _Refinement trigger_: Revisit when a clean `--strict` gate becomes valuable for automated spec checks or when touching the affected capabilities during a dedicated documentation/spec-hygiene pass.

### Consolidate inline SVGs into a unified Icon atom

ID:

- `BL-079`

Purpose:

- The codebase currently houses several custom SVG icons (e.g. `OpenCloseToggleButton` arrows/hamburgers, `IconPin`, `IconBullet`) duplicated as inline templates or standalone atoms. Consolidating these into a single `<Icon variant="pin" />` atom will centralize common SVG attributes (`xmlns`, `viewBox`, accessibility tags) and ensure structural consistency across the design system.

Included:

- Create a central `Icon` atom with an explicit variant enum/type for all existing icons.
- Port existing SVGs (like hamburger, chevron, kebab, pin, bullet) to use the new unified atom.
- Update references in `OpenCloseToggleButton`, `GridContentActionMenu`, `IconPrefixedListItem`, etc.
- Update Storybook atom stories.

Excluded:

- Altering the visual design or color mapping logic; this is an internal structural refactor only.
- Modifying complex application-specific illustrations (if any exist) that don't fit the 1em/24px icon square pattern.

Ambiguities:

- Should `GitButton` and `HomeButton` rely on the generic icon atom, or stay independent due to their specialized shapes/responsibilities?

Success:

- Existing standalone icon atoms and inline icon templates are removed, and the single `Icon` atom is used in their place with zero visual regression in Storybook.

## Done Recently

- `2026-12-25 23:47 EST` completed `BL-095`. Tap a die to roll offline on Home, all three sheets and reading dialogs. The owner approved matching die animations, quantity selection, the pinned result and a tray that floats over the outline. [Archived verification](../openspec/changes/archive/2026-12-25-bl-095-offline-dice-roller/verify.md#evidence-and-handoff) records the checks and BL-072 handoff.

- `2026-12-25 09:54 EST` completed `BL-099`, including `BL-102`. The 2014 sheet now supports individual Conditions with Undo in Live state. Each grouped class opens Detail from anywhere on its button. [Archived verification](../openspec/changes/archive/2026-12-25-bl-099-track-2014-conditions/verify.md) records owner approval and offline, keyboard and touch checks. BL-072 retains physical device rehearsal.

- `2026-12-23 22:50 EST` completed `BL-098`. First use and confirmed example reset now supply a fourteen-character playable one-shot roster with explicit `(Player)` and `(NPC)` designations across D&D 2014 (5 level 3 heroes + 3 sparse GM NPCs), D&D 2024 (`Mira`), and Shadowdark (4 level 2 heroes + sparse `Nell Reed`), while isolating the eleven original review examples and frozen canonical digests in `src/fixtures/historical-examples.ts` and supplying an archive-safe three-system stress backup (`src/fixtures/rehearsal-stress-backup.json`). [Archived verification](../openspec/changes/archive/2026-12-23-bl-098-prepare-one-shot-characters/verify.md) records Wizard proof and final owner approval; `BL-072` owns mobile/desktop Runtime Actions readability and discoverability follow-ups, and automatic action-economy sync remains deferred in the Ideation Sandbox.

- `2026-12-22 20:44 EST` completed `BL-097`. Home now combines multi-system quick filters with case-insensitive name and class-summary search across the desktop table and mobile cards, clears on return from a sheet (including offline), restores focus to search after filtered deletion, and preserves full-collection exports. [Archived verification](../openspec/changes/archive/2026-12-22-bl-097-filter-home-characters/verify.md) records owner approval and cross-browser/offline results; BL-072 retains the rehearsal checks for filter retention and level filtering.

- `2026-12-21 21:31 EST` completed `BL-094`. Offline play covers all three sheets, both searchable D&D books, retry and safe updates. The owner approved the [isolated proof and automated results](../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/verify.md#owner-decision). BL-072 retains the physical-phone checks and release follow-up.
