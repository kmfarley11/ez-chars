# 2026-07-17 Keep sheet adapters feature-local while preserving a registry direction

- **Status:** Approved
- **Author:** Codex with project owner direction
- **Date:** 2026-07-17
- **Last reviewed:** 2026-12-13
- **Latest refinement:** BL-071 uses explicit three-system dispatch and shared controls for a Shadowdark-owned sheet.

## Context & Problem Statement

The D&D 5e 2014 page currently combines Svelte route orchestration with system-specific projection and compatibility-patch logic. The project needs a maintainable boundary for the current sheet while preserving the long-term goal of adding TTRPG systems quickly without duplicating complete route implementations.

## Decision Drivers

- Keep the active single-system MVP easy to change and test.
- Avoid treating 5e-shaped presentation and patch rules as universal.
- Preserve a clear direction toward schema-registry-driven, dynamic Svelte rendering.
- Give future systems a reason to identify reusable seams instead of drifting independently.

## Considered Options

### Define a universal registry and adapter contract now

This would make the future direction concrete, but one implemented system does not provide enough evidence for stable projection, rendering, routing, or mutation signatures.

### Leave all logic in the route until another system exists

This avoids premature abstraction, but keeps the current route difficult to test and makes later comparison harder.

### Extract feature-local modules and defer the universal contract

This provides independently testable 5e boundaries now. A future system can compare against real modules and generalize only the seams that actually repeat.

## Decision Outcome

**Current refinement:** BL-070 now provides the second-system evidence. The feature-local boundary lives under `src/lib/systems`, not beside the route; neutral interaction/navigation seams are shared. A universal system registry remains deferred.

Keep 5e sheet metadata, projections, and compatibility patch translation in feature-local modules near the 5e route. Do not introduce a registry, adapter class, dynamic route, generated layout, or mandatory cross-system TypeScript signature as part of this extraction.

The desired long-term direction remains a system/schema registry working with dynamic Svelte rendering so new TTRPG systems can reuse loading, editing, annotation, persistence, and layout infrastructure with limited duplication. Future system proposals must evaluate the existing feature-local boundary, identify reusable seams, and document intentional deviations.

The registry location, registration mechanism, route shape, rendering model, and shared adapter API remain undecided until at least one additional system supplies concrete requirements.

### Consequences

- The current route becomes smaller and its calculations become directly testable.
- Feature-local APIs may later move or be reshaped when a second system exposes real commonality.
- Future system work has a durable architectural direction without inheriting guessed 5e-specific signatures.
- Some short-term duplication between the first two systems may be acceptable as evidence for the correct shared contract.

## Refinements & Follow-Ups

### 2026-10-24: BL-070 two-consumer boundary

The 2014 and 2024 routes select and validate their own documents before mounting edition-owned Pages. Creation, summaries, sheet destinations and I/O dispatch explicitly over the supported union; there is no permissive unknown-system renderer. Shared UI owns fields, bounded collections, chips, source/Back/dirty dialog navigation, landmarks, reader hosting and Quick Reference panel layout. Schemas, grouping, stable identities, source eligibility/refresh ownership and full-candidate validation stay edition-owned.

The 2024 session uses one field-definition source for new records and focused independent edits; its Page and isolated stories share that production session. It does not borrow 2014 class calculations or item/action heuristics. 2014 typed intents remain intact; forcing both into a generic reducer would hide meaningful semantic differences. Shared legacy structured forms are retained for explicit creation and other existing consumers, not as a parallel bulk-edit path for supported read-first groups. This narrows the registry direction to evidence-backed interfaces without mandating a new plugin architecture.

### 2026-07-17: `p1-045` implementation

The extraction produced three feature-local seams: static 5e presentation metadata, pure grouped sheet projections, and compatibility-patch translation for virtual editor paths. The route retains reactive character selection, page layout, validation, and save dispatch. Generic grid path, annotation, descriptor, and RFC 6902 application helpers remain in `src/lib/` rather than being duplicated in the feature modules.

These seams are directly testable and useful evidence for a future adapter contract, but their current aggregate projection result, virtual paths, and patch-normalization signature remain 5e page-composition details. They must not be promoted unchanged into a registry API without comparison against another system. Broader module ownership work remains under `p1-050`.

### 2026-07-18: `p1-055` typed edit boundary

The compatibility-patch translation seam is now split into a narrow schema-backed decoder and a feature-local typed intent reducer. The decoder alone classifies current generic grid paths and unknown values; the reducer exhaustively applies semantic 5e edits and returns one validated next character or explicit issues. Direct primitive RFC 6902 editing remains route-owned.

The decoder also returns unchanged canonical card patches that do not require 5e semantic translation. This is a thin compatibility responsibility until the generic grid API has a proven system-neutral hook for compound edits. The typed union and reducer remain 5e evidence rather than a registry contract, consistent with this decision.

### 2026-07-18: `p1-060` canonical character data

The feature-local projection and typed reducer now receive only hydrated `dnd5e-2014.v3` characters. Historical action aliases, currency inventory tags, fixed-roleplay note titles, and ancestry/background proficiency ownership are confined to character migration. The steady-state 5e modules read and write explicit semantic groups.

The shared core document intentionally remains less prescriptive: its root collections are still optional, while the current 5e schema requires the structural empty groups supported by this sheet. This preserves the registry direction without treating one system's proven runtime defaults as a universal contract.

### 2026-07-26: v0 and local runtime-action source domain

The feature-local modules now receive only strict `dnd5e-2014.schema.v0` characters; retired experimental layouts are rejected at hydration instead of transformed. A pure 5e runtime-action source module composes inventory, spells, Features, and Traits into one normalized local candidate model and resolves navigation and source-owned text. Inventory grouping was extracted from the route to support that composition.

This remains evidence for a future registry rather than a universal source-provider API. External compendium results must first become character-owned records, and a second system must still demonstrate which projection, identity, and source-lifecycle boundaries genuinely repeat before the repository defines a shared adapter contract.

### 2026-07-31: Concrete second-system trigger and a lighter shared core

PRD v1 makes the earlier trigger concrete: 2024 D&D will be the second system implementation, followed by Shadowdark as the non-5e validation case. The core audit preserved in the active `BL-067` OpenSpec design found that the current shared document persists 5e-shaped identity, feature, inventory, and note concepts in addition to genuinely shared lifecycle data. The current shape is implementation evidence, not the required input to a future registry.

The 2024 proposal must therefore evaluate a smaller validated envelope and system-owned character data before freezing durable versions. Shared application consumers should receive narrow computed views—initially a character-list summary, sheet destination, backup/recovery description, and contextual reference topics—rather than read gameplay fields from the generic root. Reusable annotation, reference, item, feature, and note schemas may remain opt-in primitives without requiring identical root placement.

This refinement does not approve an exact envelope, registry API, route mechanism, component loader, or universal edit/render contract. Those decisions need implementation evidence. The first multi-system slice should extract only creation, dispatch, parsing/serialization, summary, and navigation seams required by both D&D systems; any 5e-family helpers must remain labeled as family-specific. Shadowdark must then validate or revise those seams before they are treated as general TTRPG architecture.

Each playtest system retains an explicit system ID, rules version, validated schema, projections, edit behavior, and layout. Short-term duplication remains acceptable when it supplies evidence more honestly than a guessed universal abstraction.

### 2026-08-01: Shared interaction language without a universal renderer

System-owned layouts do not imply unrelated page monoliths. `BL-070` must audit the existing grid/card, binding, focused-edit, annotation, dialog, and navigation primitives against both D&D systems and the repository's rough system-sheet sketches. Reuse or adapt a primitive when its interaction contract fits; record why a new system-specific presentation is necessary when it does not. Shadowdark then tests whether those presentation mechanisms are genuinely reusable or merely 5e-family conventions.

This does not approve a universal rendering-description schema, generic field registry, or repo-wide component reorganization. A focused atom/molecule/organism and route-composition audit is now timely because the second sheet is concrete, but extraction remains evidence-driven and bounded to the systems being implemented.

### 2026-12-13 · BL-071 Shadowdark rollout

Creation choices and sheet paths dispatch by system identity. Shadowdark supplies its own field groups, validators, landmarks, carried-slot accounting and external-only citation catalog. The app route and the isolated canonical stories share the same Page and edit session. A third system needed no universal renderer.
