## Context

The [rough sheet](../../../../docs/vision/ez-chars-sd-1e-rough.excalidraw) groups identity, HP/AC/XP, six ability pairs, gear/coins and talents/spells. Its compact ability pairs translate well to a phone. Its five tiers of preallocated spell lines consume space even on a hireling. The [two required playtest scenarios](../../../../docs/vision/PRD-v1.md#playtest-scenario-matrix) also need an attack or capability that a GM can retrieve quickly. Give it a named home near HP.

## Goals / Non-Goals

One authored sheet serves a crawler and a sparse hireling. Preserve the feel of the existing field, note and collection controls while letting Shadowdark own the grouping and vocabulary. A separate NPC mode, generated characters, rules-derived stats and official PDF integration are outside this slice.

## Decisions

### Test carried slots before exposing a third production system

The preferred option A stores an optional capacity on the character and an optional total slot cost on each carried gear row. The row represents whatever the player names, including a bundle. Entering 0 explicitly means free to carry. Start with nonnegative whole slots; the proof asks whether real bundles can be represented comfortably. A missing cost means unknown. Sum known costs on read and disclose any missing costs; only compare a complete total against a known capacity. Show the overage and allow saving. An absent capacity never implies zero. An empty list need not take up space on a hireling, but its Add action stays reachable. Coins are independently authored; the app never invents a gear cost for them.

Use an isolated crawler and hireling in one production-backed Page story with a fixture selector, or two story entries sharing one host if simpler. Build just enough of the final gear model, edit adapter and mobile layout to try adding, removing and editing gear. Include HP, one capability and quick notes for context. Keep the proof out of creation choices, normal routes, local storage and backup dispatch until owner approval. Exercise reset through the isolated host. No disposable duplicate of the slot calculation or story-driven mutation logic.

At the gate the owner should be able to explain a change from 3/4 to 5/4 slots and distinguish a free item from a missing cost. If typing row costs is more work than the total saves, revise and re-prove this decision; the bounded alternative is player-entered used/capacity. Avoid shipping parallel accounting modes without a separate need. The [review card](verify.md) separates fixture setup, interactions and approval.

### Give Shadowdark its own document and Page

Keep the existing meta/system/systemData envelope. Assign an edition-owned system ID, rules identity and distinct unstable v0 schema identifier; the reviewed quickstart artifact identifies a source, separately from the character layout version. Keep the two D&D document formats intact. A factory may assign internal identity and timestamps while leaving unknown gameplay values absent. Stable per-record IDs keep notes and edit targets attached across add/remove, reload and backup. Validate each proposed write against the current character and preserve dirty-draft and deletion protections. Never persist the computed slot total as a second authority.

Compose identity and progression (including optional class, level, title, ancestry, background, deity, alignment and XP), live HP, max HP/AC, six authored ability pairs, attacks/capabilities, talents/optional tiered spells, carried gear/coins and quick notes. Keep current HP direct-edit, related scalar values in focused Detail and growing lists in shared collection controls. Use system-owned landmarks and short empty states with Add access. Reuse BL-088 activation and text selection. Try bounded search/pins where they help a long list; D&D timing, preparation filters and source-resync have no automatic counterpart. Verify these choices against a saturated fixture after the gate.

All three Pages use the same two-line heading beside the left-edge navigation rail. Each Page supplies the system label and the current character name. Shadowdark keeps Title immediately after Name in the editable identity group.

### Dispatch explicitly, reuse the shared lifecycle

The factory switch in `src/lib/characters/character-dispatch.ts` already has an exhaustive guard. Its route helper currently sends every non-2014 document to 2024, and `src/routes/characterSummary.ts` reads D&D classes in its non-2014 branch. Cover creation, summary, routing, schema parsing/serialization, validation, recovery and example registration with explicit third-system cases. Use existing shared components, storage and reviewed import operations. Keep Shadowdark editing and projections in its own system folder. Let concrete duplication justify any new shared helper.

### Offer citations wherever the source is external

The right-edge Rules shortcut selects Gameplay. Each contextual entry selects its own topic. Lead with the publisher link or offline status, then show the shared Document outline in book order. Mark the selected printed page in place. The same component renders page buttons for hosted documents and plain citations for external guides. Keep the source availability and affiliation notice visible independently of the disclosure. Follow the [source policy](../../../../docs/rules-resource-policy.md#shadowdark--quickstart-and-official-character-sheet) for metadata and stale-source handling. Local PDF connection is tracked in BL-080.

Keep the free Quickstart preferred. The existing topic/source resolver supplies the reviewed core book under Other sources. Selecting it changes the active locator through the shared navigation host, closes the source disclosure and focuses the source heading. It retains the topic, return target and character state. Each source has independent locator IDs and page order. The shared catalog’s optional printedPage records a verified printed number when it differs from the canonical one-based PDF position; the outline and external citations share its formatter. The book’s front quick reference has no printed page number and uses PDF page 2. Do not declare the book’s numbering aligned or infer an offset for an unreviewed copy. Source identity and review evidence live in [Third-Party Notices](../../../../THIRD_PARTY_NOTICES.md#shadowdark-rpg-core-rulebook).

The shared reference controller places a compact Source notices link in a footer outside document/list scrolling. Reuse the About dialog’s Git-revision-pinned destination through one helper. Recognized attribution anchors select the active source’s section; library browsing and unknown references use the full file. Open it in a new tab with noopener/noreferrer and disclose that behavior to assistive technology. The anchor inherits the coarse-pointer target policy. In local development, unpublished notice edits will appear on GitHub only after committing and pushing the change.

## Risks / Trade-offs

- A neat gear total can hide incomplete data. Prove positive, zero, unknown, unknown capacity and over-capacity cases before wiring production persistence.
- A sparse sheet can hide the path to its first entry. Compare the same phone layout with both fixtures. Revisit a lite presentation only if the hireling task still fails.
- A third system can accidentally inherit D&D fallback routes or preferred SRDs. Test all three in a single local collection, including wrong-route links and rejected imports. Review public assets and fixtures for source scope.
- Record the accepted data ownership and dispatch findings as refinements to the existing [sheet architecture](../../../../docs/decisions/2026-07-17-sheet-architecture-adapter-vs-registry.md) and [versioning](../../../../docs/decisions/2026-07-18-version-and-normalize-5e-character-data.md) decisions. The existing rights decision already covers this source use.

## Rollout and open questions

The first owner gate settles the gear interaction and sparse presentation. Only then expose the new system in production and verify the whole lifecycle. Before publishing, an unsuccessful rollout can be held back as a unit. An older build may reject stores containing Shadowdark records; retain the existing non-destructive recovery/export path. BL-072 owns the external-playtest readiness matrix and durable schema decision. No rules or device compatibility claim follows from the isolated proof.
