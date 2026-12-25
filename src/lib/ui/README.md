# Shared UI

[SheetHeading](molecules/sheet-heading.svelte) places the system label above the character name. Mount it first in the sheet’s main column, beside the flush-left [SheetNavigation](organisms/sheet-navigation.svelte) rail. Use [SheetRulesShortcut](molecules/sheet-rules-shortcut.svelte) for the right-edge Rules action. The system Page supplies the preferred catalog location. Preview these together in the existing system Page stories.

Pass the navigation host’s `homeHref` to SheetNavigation for the Home link above the labeled sections. The app bar and outline share [HomeIcon](atoms/home-icon.svelte). Isolated story hosts omit the destination so a reviewer stays in Storybook.

[DocumentOutline](molecules/document-outline.svelte) displays curated sections in the Rules panel. Supply a page navigation callback for a hosted PDF or a current page for an external guide. Compare the D&D and Shadowdark system Pages to see both presentations.

[SheetReferenceController](organisms/sheet-reference-controller.svelte) owns the shared reference-panel footer. Its Source notices link and the app’s About dialog use [one destination helper](../resources/source-notices.ts), with optional anchors supplied by source records.

[QuickReference](organisms/quick-reference.svelte) composes live and reference data panels for both 5e editions. It accepts projected fields and save callbacks, not a character or system flag. Its evidence is in the existing system Pages and 2014 section-composition story rather than a duplicate sandbox.

[Gridded Collection](molecules/gridded-collection.svelte) is a molecule for short, ordered lists of editable names. Items wrap into rows as space permits. Use [createGriddedCollection](molecules/gridded-collection.ts) once per list with a title, a singular item label, a reactive `read` callback and a synchronous `save` callback. Return `undefined` from `read` for untouched optional data. Validate and publish the supplied array in the owner, returning `{ ok: true }` or `{ ok: false, message }`. The control keeps drafts local, checks for stale edits, and offers Undo on the latest removal. Use the record collections below for identity, notes, search or pins.

Try [Independent Lists](molecules/gridded-collection.stories.ts) under **Design System / Molecules / Gridded Collection**. The [2014 edit session](../systems/dnd5e-2014/editing/sheet-edit-session.ts) supplies Conditions through QuickReference's `afterLiveFields` snippet. See the [model tests](molecules/__tests__/gridded-collection.test.ts) and [catalog checks](../../../tests/catalog/live-conditions.spec.ts).

For records with one Detail action, [GridContentList](organisms/grid-content-list.svelte) supports `presentation="grouped"` with `onOpenRow` and no pin action. [2014 Classes](../systems/dnd5e-2014/components/class-collection.svelte) uses this to group each name and its badges in a single keyboard stop.

Linked-record Detail uses [DetailSource](molecules/detail-source.svelte) and [SmallEditDialog](organisms/small-edit-dialog.svelte) through the neutral `SmallEditModel.source` contract. Both edition adapters supply live source resolution and refresh ownership; the shared dialog handles dirty decisions, one-dialog navigation, Back/Close and focus. Review this composition in the existing Systems Pages rather than a second story-only implementation.

System-neutral components live in [atoms](atoms/), [molecules](molecules/) and [organisms](organisms/). Stories are colocated as `*.stories.ts`; tests use nearby `__tests__/` directories. Find these in Storybook under **Design System**.

Looking for interaction tiers? **Molecules / Edit-first (Tier 1 Field)** covers number, boolean, short-text and multiline controls through the existing Default story's `kind` Control. Booleans commit on activation; number/text use explicit Save/Cancel. Opt in with `interaction.tier: 'runtime'`, set `inputKind` explicitly (especially absent booleans), and derive add/replace binding from source presence. Domain adapters own conflict/schema validation; read-first indicators remain non-interactive.

**Organisms / Read-first Detail (Tier 2 Field)** covers focused detail; **Organisms / Collections (Tier 3 Field)** covers generic collection rendering, search, pinning and row edits.
These are interaction patterns, not additional composition levels. Collection creation/removal and system-specific filters are demonstrated in Systems; the deferred organizer is not the collection baseline. **Molecules / Table**
shows the shared row/cell/header primitives together.

Start with the [component maintenance guide](../../../docs/component-maintenance.md) for naming, reuse, dependency boundaries and contribution checks. Game rules and character-sheet composition belong in [systems](../systems/README.md), not here. Neutral data/edit contracts may remain in `src/lib/utils/`.
