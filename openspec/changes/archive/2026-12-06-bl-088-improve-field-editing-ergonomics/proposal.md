## Why

Players can edit individual fields safely, but finding the edit action and navigating a broad detail dialog still interrupt quick character-sheet updates. BL-088 improves discoverability and task focus across the 2014 and 2024 sheets while retaining the accepted distinction between runtime editing and read-first detail.

## Non-Goals

- Making every field edit-first, adding a global edit mode, or restoring bulk forms.
- Custom right-click/long-press menus, gesture-only commands, or new clipboard infrastructure by default.
- Changing character schemas, persistence, validation, note ownership, source ownership, or independent save boundaries.
- Redesigning collection browsing, introducing contextual rules content owned by BL-087, or requiring a broad responsive-layout overhaul.

## What Changes

- Let players click or tap a runtime text or numeric value, or any editable scalar value inside Detail, to start its local editor. Keep explicit Save/Cancel for those drafts. Runtime booleans toggle directly. Activating a proficiency value inside Detail opens its native choice editor.
- Clarify read-first label entry with a compact visible cue. Opening Detail remains distinct from starting an edit; cues must work for phone and keyboard users without repeated instructional text or redundant controls.
- Preserve deliberate text selection/copy, scrolling, zooming, and independent notes/pin/source commands around enlarged activation targets.
- Open task-focused Detail: a field with its relevant context, a coherent group such as score/modifier, or a complete collection record. A visual sheet section need not force all its unrelated fields into the same dialog, and every supported field and note must remain reachable.
- Reveal and highlight the selected field with its value and edit action comfortably visible, rather than leaving its heading at the bottom edge of a long dialog.
- Evaluate activation/cue choices first, then dialog scope and saturated-sheet density, before applying the approved treatment broadly. If the preferred interaction cannot preserve selection or usable context, reconcile a bounded alternative explicitly before rollout; a universal editing redesign remains deferred.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `character-sheet-editing`: Discoverable field-surface activation, task-focused read-first context, selection-safe interaction, and reliable selected-field visibility while preserving existing save and ownership contracts.

## Impact

Shared field presentation and focused-detail interactions, the two edition-owned context compositions, reusable component sandboxes, and production-backed sheet examples are affected. The work needs browser and physical-phone interaction evidence as well as edit-contract regression coverage. No new dependency or persisted-data migration is planned. This remains an owner-selected P1 improvement preferred before playtest, not an additional invitation prerequisite.
