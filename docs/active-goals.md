# Active Goals

This document defines the active delivery boundary and records what is actually implemented. Use it with [the prioritized backlog](backlog.md) for day-to-day coding decisions. [PRD v1](vision/PRD-v1.md) defines the target first external playtest, while [author desires](vision/author-desires.md) preserve longer-term intent.

## Product Statement

Prepare a local-first, mobile-friendly character-data companion for a first external playtest across D&D 5e 2014, D&D 5e 2024, and Shadowdark. A user should be able to create, open, edit, reopen, use at the table, annotate, export, and import system-native characters without needing an account.

The current application preserves the D&D 5e 2014 baseline and includes the BL-070 authored 2024 sheet, owner-approved on 2026-10-26 and archived on 2026-10-28 with the explicitly accepted tooling-audit exception recorded below. The owner approved the Shadowdark rollout on 2026-12-14. All three sheets are available for rehearsal. External playtesting and durable schema decisions remain ahead.

The [recommended sequence](backlog.md#next-recommended-sequence) resumes the BL-072 three-system readiness proposal now that Home filters and search (`BL-097`) and the fourteen-character playable one-shot roster (`BL-098`) are complete. BL-081 remains the final feedback gate before invitations. Defer contextual rules inside editing (BL-087) and dialog footer alignment (BL-092) until after the playtest unless rehearsal reveals a blocker.

The owner approved BL-089 on 2026-11-06. Shared boolean and text controls support both editions’ live-state Inspiration and 2024 Conditions on ordinary sheets, with optional-value protection and consistent mobile sizing. On 2026-12-25 the owner approved the integrated [BL-099](../openspec/changes/archive/2026-12-25-bl-099-track-2014-conditions/verify.md) changes to the 2014 sheet. Gridded Collection supports manual Conditions, and each grouped class button opens Detail from anywhere in its summary.

The owner approved BL-088’s ordinary-sheet rollout on 2026-12-06. Both D&D editions use direct field activation and focused Detail contexts. See the [archived review and verification](../openspec/changes/archive/2026-12-06-bl-088-improve-field-editing-ergonomics/verify.md).

Character data created during this phase is experimental and is not guaranteed to survive schema changes. The 2014 pre-playtest schema uses an explicitly unstable v0 epoch. Immediately before external handoff, each supported system must receive an explicit durable schema decision; only then does the migration policy in the [character-data versioning decision](decisions/2026-07-18-version-and-normalize-5e-character-data.md) become a product compatibility promise.

## Active Delivery Scope

- focus the first external sessions on runtime use and sheet readability for newcomers and experienced players using the delivered [playable one-shot roster](../openspec/specs/multi-system-characters/spec.md) and [Home filters and search](../openspec/specs/character-list-presentation/spec.md). Keep blank character creation and historical stress fixtures in owner and automated checks. Participants can begin with an existing character in their local list.
- preserve and polish the implemented D&D 5e 2014 sheet as the first system proof;
- maintain explicit D&D 5e 2024 support for the adopted SRD 5.2.1 release, with provenance rechecked before public handoff and any later-version upgrade requiring an explicit owner decision;
- maintain the system-native Shadowdark sheet using user-authored data and the conservative external-source locator baseline; separately gate any bundled, excerpted, ingested, transformed, branded, or official-form behavior;
- maintain a local character list with authoritative system selection, creation, opening, deletion, and recovery;
- keep scene-relevant runtime sections and flexible quick notes useful across exploration, roleplay, and combat for both representative player characters and intentionally sparse sidekick/NPC records;
- provide system-native schemas and sheets without forcing 5e root fields onto other systems;
- validate local persistence and JSON backup/restore at system and I/O boundaries;
- provide rights-classified resource and curated-section discovery, lawful document navigation, and contextual locators without requiring a normalized compendium;
- provide a clear voluntary external-playtest feedback path with owner-approved questions before inviting participants, without adding hidden telemetry or transmitting character data;
- establish a heuristic baseline for dense collections, focused row editing, annotations, and whole-sheet navigation under saturated data before external testing;
- meet the mobile, keyboard, touch, assistive-technology, empty-state, and error-handling gates in PRD v1;
- use Storybook and black-box browser tests for isolated and end-to-end evidence where appropriate.

**Cruise playtest** — [Offline dice rolling](../openspec/specs/dice-rolling/spec.md) is available on Home and all three sheets. Include first rolls and reading dialogs in the final offline phone rehearsal. The 2014 sheet now opens in [Play](backlog.md#make-compact-play-the-default-2014-sheet) with a reversible Full sheet switch. The owner approved the [integrated review](../openspec/changes/bl-104-adopt-2014-play/verify.md#integrated-review) and authorized deployment. Resume readiness checks at BL-072 task 1.6 and protect physical phone rehearsal. For the remaining [stretch goals](backlog.md#desired-before-the-cruise-playtest-if-time-permits), try short phone section descriptions first, then session-only Rules page recall. The [required playtest contract](vision/PRD-v1.md#explicit-non-goals) and invitation criteria stay unchanged.

## Out Of Scope

- systems beyond 2014 D&D, the one adopted 2024 D&D release, and Shadowdark, unless the owner explicitly amends PRD v1; Cairn v1 is the leading optional fourth-system candidate rather than implicit scope
- accounts or backend storage
- shared editing or multiplayer
- durable backward compatibility for character layouts created before the first real external playtest
- dice expression engines, automatic rolls from character data or heavy rules automation
- hosting premium or copyrighted rules text
- a complete character builder, normalized rules compendium/API, arbitrary PDF ingestion, OCR, or image-sheet import
- making fillable-PDF import/export a first-playtest readiness prerequisite; the [interoperability audit](fillable-pdf-interoperability-audit.md) keeps it as an early complementary proof

## Success Criteria

- all six player-character and sparse-GM scenarios plus each system's saturation stress fixture in [PRD v1](vision/PRD-v1.md) pass an owner solo-play readiness rehearsal;
- external participants complete at least one session in each target system before a product-v1.0 decision;
- data survives reload and JSON backup/restore without corruption, silent shape drift, or loss of meaningful absence;
- runtime information and flexible quick notes meet the measured mobile interaction gates;
- configured rules topics can be found and opened through the rights-approved reference path;
- critical data-safety, accessibility, table-use, and content-rights blockers are resolved before external handoff;
- the dated anonymized pre-playtest survey synthesis remains traceable to readiness priorities, and post-playtest feedback is synthesized before a product-v1.0 decision;
- local verification passes according to [docs/verification.md](verification.md).

## Current Status

### Done

This summary covers the three implemented systems. The backlog, archived OpenSpec changes and Git history record delivery dates and verification details.

- Completed `BL-098` (2026-12-23). First use and confirmed example reset now provide a fourteen-character playable one-shot roster with explicit `(Player)` and `(NPC)` labels across D&D 2014, D&D 2024, and Shadowdark, while preserving the eleven original review examples, frozen canonical digests, and an archive-safe three-system stress rehearsal backup (`src/fixtures/rehearsal-stress-backup.json`) separately. See [multi-system-characters](../openspec/specs/multi-system-characters/spec.md), [dense-collection-interaction](../openspec/specs/dense-collection-interaction/spec.md), and [archived verification](../openspec/changes/archive/2026-12-23-bl-098-prepare-one-shot-characters/verify.md).
- Completed `BL-097` (2026-12-22). Home now supports multi-system quick filters and case-insensitive name/class-summary search across desktop and mobile layouts, including offline, while keeping filters temporary on return and preserving full-collection backups. See [character-list-presentation](../openspec/specs/character-list-presentation/spec.md) and [archived verification](../openspec/changes/archive/2026-12-22-bl-097-filter-home-characters/verify.md).
- BL-094 adds [offline play](../openspec/specs/offline-app-availability/spec.md) for all three sheets, local JSON backup and restore, and both searchable D&D books. The first connected visit prepares the app and books automatically. Installation is optional. The owner approved the implementation on 2026-12-21 after a Safari cold launch and automated browser checks. The main Pages site now serves a worker. Use the [production menu check and proof retirement guide](verification.md#check-the-menu-on-desktop-and-phone) for rehearsal.
- Completed `BL-093` (2026-12-21). Shadowdark shows calculated and manual modifiers for all six abilities. Both D&D editions show provisional totals even on untouched skills and saves. Include sparse characters in the [rollout rehearsal](../openspec/changes/archive/2026-12-21-bl-093-explain-shadowdark-ability-modifiers/verify.md#integrated-review) to assess warning density.
- Completed `BL-090` (2026-12-20). Both D&D sheets calculate ability, skill and saving throw modifiers, explain missing inputs and preserve manual overrides across edits and backups. See the [approved rollout](../openspec/changes/archive/2026-12-20-bl-090-explain-dnd-modifiers/verify.md#integrated-rollout).

- Completed `BL-071` (2026-12-14). Shadowdark supports equipped crawlers and sparse hirelings on one sheet with authored capabilities, quick notes and carried-slot totals. All three systems share example reset, mixed JSON backup and access to source notices. See the [archived verification](../openspec/changes/archive/2026-12-14-bl-071-add-shadowdark-sheet/verify.md).

- completed `BL-070` (2026-10-28): minimal system-owned lifecycle/dispatch, protected rejected-storage recovery, mixed-edition JSON workflows and the authored 2024 sheet now use shared interaction, navigation and source-detail controls. Both unstable v0 schemas support sparse and detailed characters; deliberate source refresh is not a rules engine. The [paired official-sheet coverage decision](decisions/2026-10-26-bound-2024-character-sheet-coverage.md) records intentional omissions and follow-ups.

- completed `BL-086`: shared UI and system-owned composition now back both the application and isolated Bryltin/Zindra/Saturated catalog Pages. Generic Tier 1/2/3 sandboxes, evidence-preserving prototype retirement, and [component maintenance guidance](component-maintenance.md) establish reuse and navigation boundaries without a universal system renderer; final approval and archival recorded 2026-10-16.
- completed `BL-078`: owner-approved collection quickfilters compose text with Runtime Action timings or Spell levels/Prepared-only through shared chips, independent resets, no-match recovery, and matching phone previews. Global action pins survive source resync/detachment and JSON round trips; filters remain session-local. Final integrated approval and archival recorded 2026-10-03.
- completed `BL-085`: owner-approved label-targeted Detail and independently saved field/note edits across the 2014 sheet, with shared UI, full candidate validation, dirty-work protection, compact read-first spell slots, and explicit class/scratchpad lifecycle; final integrated approval recorded 2026-10-02
- SvelteKit application, theme, local character management, validated localStorage recovery, and versioned JSON import/export are established.
- The substantial D&D 5e 2014 sheet covers runtime and organizational regions, direct and structured editing, annotations, features/traits, spells, inventory, notes, and action-economy summaries.
- Strict `dnd5e-2014.schema.v0` validation, typed feature-local projections/edit intents, deterministic persistence boundaries, and non-destructive unsupported-data handling protect the intentionally unstable pre-playtest epoch.
- Runtime actions support custom creation plus searchable inventory, spell, feature, and trait snapshots with stable source identity, source navigation, confirmed resync, and source-deletion fallback. The next 2014 phone revision uses three fully described actions when more than five exist. Keep shorter lists inline and retain access to the complete collection.
- Weapons, Armor & Shields, Other Gear, and Spells provide searchable responsive dense-collection browsing, focused row editing and notes, sparse spell-slot setup, and repeatable saturated-sheet verification without making every short collection adopt the same density controls.
- Features, Traits, Languages, and Tools retain compact bullet presentation and focused record Detail/Edit while seven-item previews, search, and bounded or focused browsing keep saturated supporting collections manageable.
- Inventory, spells, Features, Traits, Languages, and Tools support stable first-class row-level Pin/Unpin priority with deterministic priority-first alphabetical presentation, reload and JSON round trips, and durable Language/Tool identities. The familiar presentation and mutation boundary are reusable while identity, validation, mutation, and persistence remain system-owned; the reusable batch manager is dormant. Completed BL-078 extends that priority boundary to Runtime Actions with independent source commands and timing/name order for unpinned matches.
- Focused field-group, structured-form, annotation, dialog, responsive-layout, panel, collapsible-panel, dense-list, and domain-owned card boundaries support the implemented sheet without claiming a universal cross-system rendering contract.
- The home-to-sheet accessibility and verification baseline includes keyboard, touch, modal/popover context, mobile geometry, unit/component coverage, and black-box browser checks.
- Official SRD 5.1 and SRD 5.2.1 PDFs are self-hosted with centralized attribution and provenance. Shadowdark offers publisher links and six curated topics in the free Quickstart and the reviewed core book, with independent page references and ownership guidance.
- Rights-classified resource discovery, an app-controlled self-hosted SRD viewer, persistent general Rules access, class/equipment/spell locators, explicit external source states, and annotation reference routing are complete for the 2014 sheet. The accepted playtest baseline carries a temporary Firefox/macOS rapid-scroll compatibility notice; `BL-072` owns cross-platform classification, completed `BL-082` adds the shared compact reader and stream-text compatibility correction, while `BL-080` retains user-local PDF connection.
- The 2014 sheet now provides an owner-approved, system-owned landmark hierarchy through a responsive expanded outline and compact icon rail. Explicit jumps reopen collapsed ancestors, focus visible headings, participate in deduplicated Back/Forward history, coexist with Rules navigation, and keep Abilities & Proficiencies separate from Features & Traits without imposing 2014 vocabulary on later systems.
- Core mobile viability is established across the application: the home route adapts cleanly between a desktop data table and touch-friendly mobile card list with formatted summary projections and 44px touch targets; menu popovers use a centralized close seam that immediately resets trigger disclosure before dialog display; and a 16px mobile input typography baseline prevents involuntary iOS Safari focus zoom while preserving user pinch-to-zoom.
- The 2014 sheet now follows an owner-approved three-tier read-first interaction language: frequent runtime values retain stable inline editing, richer fields and records use focused atomic Detail/Edit with record-local Notes, and scan-first collections provide direct Add, focused eligible Remove, and row-level Pin/Unpin through shared field, group, and workflow components while domain adapters retain validation and mutation ownership.

### Partial

- 5e sheet route still does not expose every optional schema field or deeper 5e detail
- the current field interaction and binding/mutation contracts are documented in [docs/field-interaction-model.md](field-interaction-model.md) and [docs/field-binding-contract.md](field-binding-contract.md); the component-composition ADR owns the current field/card boundaries, while [docs/field-rendering-api.md](field-rendering-api.md) is retained only as historical rationale
- the completed `BL-074` refactor retired the legacy `GridContent` and `GridContainer` boundaries after decomposing them into focused field-group, structured-form, annotation, dialog, responsive-layout, surface, collapsible-panel, and domain-owned card responsibilities; completed `BL-076` exercised those seams for Runtime and supporting collections, completed `BL-075` layered reusable Pin/Unpin UX over domain-owned identity and persistence, and completed `BL-077` established shared read-first field/group/workflow behavior without claiming a universal collection or system model

### Missing

- polished empty states
- BL-072 three-system readiness rehearsal, including physical-device and assistive-technology checks, plus a durable schema decision for each system. Include offline restart, Home Screen installation, JSON transfer and update behavior on iOS and Android.
- BL-072 must reconcile the October development advisory exceptions whose review was due November 9. The [December 21 full verification](../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/verify.md#results-and-decision) passed with zero audit findings. Recheck the handoff candidate and record the outcome without automatically renewing either exception. Keep the WebKit scroll and startup checks enabled. Physical Android evidence remains outstanding.
- an owner-approved external-playtest question set and verified in-app feedback path; the final P0 `BL-081` gate owns delivery before invitations are sent
- owner rehearsal across the PRD matrix under BL-072. Preserve the earlier saturated 2014 evidence and include quick-note activation counts, failed saves and mixed backup recovery. The proposed final-v0 transition across all three systems awaits owner review. After external sessions, [BL-096](backlog.md#reconcile-external-playtest-evidence) owns evidence synthesis before a product-v1.0 decision.

### Deferred

- durable character-data migration support begins when the first external playtest activates explicit system schema-v1 decisions; no general v0 migration is promised, and BL-070 rebased the unstable 2014 v0 without promising migration of earlier experiments; rejected data stays protected and downloadable
- CI; local verification in [docs/verification.md](verification.md) remains the current source of truth until contributor count, release cadence, or branch-protection needs justify GitHub Actions.
- Broader Firefox-specific dense-sheet scroll optimization remains deferred. Final `BL-069` review supplied evidence against both the original translucent sticky row and compositor-forcing hints on its compact replacement; the bounded control now avoids blur, layout containment, and forced transforms, but rapid scrolling still produces black/unpainted regions in the owner's Firefox-on-macOS environment. The pre-release notice recommends another current browser when this disrupts play. `BL-072` owns headed Firefox comparison on macOS and a non-macOS environment, profiling, supported-platform classification, and the decision to retain, revise, or remove that notice.
