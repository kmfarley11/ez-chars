# Component and Catalog Maintenance

Use this map to find an existing component before creating another one. The [composition decision](decisions/2026-07-25-classify-ui-component-composition.md) owns the rationale; this guide owns everyday navigation and contribution practices.

## Source and Catalog Map

| Responsibility                                   | Source                                                                                                         | Storybook                                        |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Shared controls, focused groupings, workflows    | [ui](../src/lib/ui/README.md): `atoms/`, `molecules/`, `organisms/`                                            | Design System / Atoms, Molecules, Organisms      |
| Game-specific presentation, projection and edits | [systems](../src/lib/systems/README.md): each edition's `components/`, `editing/`, projection/metadata modules | Systems / D&D 2014 or D&D 2024                   |
| Actual sheet composition with canonical data     | `src/lib/systems/dnd5e-2014/pages/`, `src/lib/systems/dnd5e-2024/pages/`                                       | Systems / D&D 2014 or D&D 2024 / Character Sheet |
| App navigation, list, import/export              | `src/lib/components/`, `src/routes/components/`                                                                | Application                                      |
| Explicitly deferred experiments                  | `src/lib/storybook/concepts/`                                                                                  | Concepts                                         |

Stories and wrappers live beside their component; contract tests live in nearby `__tests__/` directories. For example, start with `ui/atoms/icon-button.svelte` and `icon-button.stories.ts`, or `ui/organisms/read-first-detail.stories.ts` for a composed independent-edit workflow. The responsive CharacterList story exercises the shared table presentation in its actual application owner.

The 2014 Bryltin/Zindra/Saturated and 2024 Representative/Sparse/Saturated Pages mount their edition's **same** `character-sheet.svelte` as the app route, with isolated cloned data, local navigation and reset. They are authoritative composition examples, not persistence or browser-history demonstrations. Their visible Canvas introduction explains rejected-write coverage and host limits. System section/error stories retain smaller useful boundaries. Generic organisms instead use small schema-light data to demonstrate reusable behavior, not a parallel 5e renderer.

The 2014 Page stories open in Play. Use **Bryltin** and **Zindra** for the current sparse NPCs, **Theren** for grouped classes and Conditions, and **Saturated** for dense data. Use **Edit identity →** to reach classes, **Gear & coins →** for equipment, or **Full sheet** for the expanded editor. Reset returns to Play. The comparison host has been retired. Check real Home entry, history, local return, saved drafts across view switches and backup behavior in [the Play route suite](../tests/play2014.smoke.spec.ts).

## Ownership and Dependencies

### Find the interaction pattern

An **interaction tier** describes how the player reaches or edits a value. The [interaction decision](decisions/2026-09-12-use-three-tier-read-first-sheet-interactions.md) explains the three tiers. Component size and composition are independent of tier.

| Familiar term       | Current pattern                                                 | Smallest useful catalog example                                                                                                                                         |
| ------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tier 1 / edit-first | Boolean activation; number/text Save/Cancel; independent notes  | Design System / Molecules / Edit-first (Tier 1 Field); implementation: `grid-primitive-field.svelte`                                                                    |
| Tier 2 / read-first | Label opens focused detail; fields save independently within it | Design System / Organisms / Read-first Detail (Tier 2 Field)                                                                                                            |
| Tier 3 / collection | Search, bounded rows, priority and focused record entry         | Design System / Organisms / Collections (Tier 3 Field); implementation: `grid-content-list.svelte`; system stories cover domain-owned Add/Remove and grouping/filtering |

Use [Gridded Collection](../src/lib/ui/molecules/gridded-collection.svelte) for an edit-first list of simple names such as 2014 Conditions. It groups atoms into one inline control. See [the shared UI guide](../src/lib/ui/README.md) for the model and **Design System / Molecules / Gridded Collection / Independent Lists** for wrapping and per-list Undo.

Use FieldGroupView for mixed-field layout and the canonical Pages for these patterns together. A collection record can itself use read-first detail; tiers are not mutually exclusive component classes. Do not create a duplicate organism just to mirror a tier name. The molecule's existing Default, Annotated and QuietAffordance fixtures retain distinct primitive states; QuietAffordance is not the current read-first workflow.

The Tier 1 Default story's `kind` Control covers number, boolean, short text and multiline text; reuse `absent`, `rejectSaves`, `withAnnotation` and `initialText` for state coverage. Production selection is explicit `interaction.tier: 'runtime'`, not inferred from value type or pencil visibility. Supply `inputKind: 'boolean'` even when absent and derive `binding.valuePatchOperation` from source presence. New system adapters must preserve absent-vs-false/empty, guard stale writes and propagate rejection. Reuse the shared content-sized multiline surface rather than sizing read/edit independently inside sheets. Read-first booleans still use display indicators, not the actionable runtime checkbox.

For tables, Design System / Molecules / Table / Composition demonstrates Table, TableHeader, TableRow and TableCell together. Application / CharacterList remains the responsive integration example. Separate isolated row/cell stories are unnecessary unless they acquire a distinct behavior or state.

### Describe the value state

Use these terms alongside the interaction tier in designs, stories and reviews. For example, Arcana is a **Tier 2** field whether its total is **calculated** or a **manual override**. Both D&D sheets use these states for ability modifiers, skills and saves.

| Term                   | Meaning for the player                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| Unused                 | There is no meaningful result to show yet. Leave the row quiet.                                             |
| Calculated             | The sheet works out the total from recorded inputs and explained defaults.                                  |
| Incomplete calculation | The sheet shows a provisional total. Detail identifies the missing input and the contribution used for now. |
| Manual override        | The player’s total takes precedence, even when it matches the calculation. Mark it as manual.               |

**Not recorded** describes an unset input. **None** is an explicit choice and **0** is a recorded number. A calculation can use +0 without recording either choice. Keep ordinary omissions quiet. Reserve a visible warning for an input explicitly designated as important. Use a distinct, neutral cue for a manual override. Explain both in Detail so the meaning survives touch, keyboard use and loss of color or hover cues.

On Shadowdark sheets, keep Score and Modifier equally prominent. Show the warning immediately before a missing score and the pen nib before a manual modifier. The modifier tooltip and editor explain the active source. Omit inactive arithmetic for a manual modifier. A missing score with calculation selected gives provisional +0.

On D&D sheets, keep boxed P/E before the check name. Put the pen nib or amber warning immediately before its value or placeholder. Use the full Score and Modifier labels. Give ability modifiers and check totals the same smaller, semibold italic treatment. Every D&D skill and save shows a signed total with the _mod_ suffix. An untouched check is an incomplete calculation and shows _+0 mod_. Keep the Modifier label quieter than Score and the proficiency bonus inline. In player guidance, point to the field name that opens the editor. Give each symbol a separate hover hint and keep the optional Legend collapsed initially. Reuse the same signed terms, including +0, for the total tooltip and Detail. Group related controls by accessible name so repeated values stay distinguishable.

### Keep sheet additions compact

Players should spot a new state or action at a glance and still be able to scan the surrounding values. Prefer a short cue beside the relevant value. Keep longer explanations in Detail. Preserve readable labels, visible focus and [touch targets](decisions/2026-07-31-require-coarse-pointer-touch-targets.md).

During a proof, compare the same sheet with and without the addition at phone and desktop widths. Check what happens when the cue repeats across neighboring rows. Can players tell the states apart without hover or color? Can they still read the numbers and reach the controls? Look for avoidable wrapping, taller rows or displaced content.

### Dependency boundaries

Application hosts → system composition → shared UI → neutral contracts/utilities. Production never imports stories or concepts. Shared UI must not choose a game system indirectly through a helper, reference catalog or default provider. Inject domain resolution/mutations at the owning system boundary.

Keep `src/schema/`, `src/lib/storage/`, `src/fixtures/`, `src/lib/resources/` and neutral `src/lib/utils/` in their existing homes. They are not alternative component directories. Route hosts own persistence and browser navigation; story hosts own sandbox state. The concrete 2014 edit session serves both hosts—do not copy its decoding or validation into a story.

Shared semantic table, row and cell presentation does not own columns, responsive cards or record actions. Those remain in CharacterList. Native elements need not acquire wrappers unless reuse or a shared behavior justifies them.

## Naming and Reuse

- Use kebab-case folders and filenames for new or moved components, helpers, stories and tests; retain PascalCase component identifiers in code.
- Within a system folder, prefer short component names such as `QuickReference`; the folder/import path and Systems / D&D 2014 catalog parent identify the system. Keep qualification for exported domain/schema APIs or alias imports when combining multiple systems. Do not repeat `Dnd5e2014` in every component/story label.
- Preserve framework conventions (`+page.svelte`, `+page.js`) and existing retained subsystem/app filenames. Do not rename unrelated files merely to satisfy this convention.
- First inspect the closest shared component and its stories. Reuse it when its contract fits; extend a focused variant when the requirement is genuinely shared; create a component only for a distinct responsibility. Explain any deliberate bypass.
- Classify by responsibility, not size: atoms are primitives, molecules perform one focused UI job, organisms coordinate a region/workflow. System-owned organisms need not become generic. Pages are concrete compositions; speculative templates remain deferred.
- Use GridPrimitiveField for runtime activation and SmallEditDialog for a scalar draft inside Detail. Use the shared field-activation attachment on selectable reading surfaces, a named Edit button for keyboard access, and the shared hover hint for pointer guidance. Keep checkbox toggles native and note/source commands independent. Edition adapters choose the related fields for a selected entry and retain the full model for unknown keys.
- When rolling out Tier 2 on a new system, exercise label entry through the production Page. For an independent identity field, check that Detail shows only that field and its notes. For an ability score, check that its modifier is still reachable alongside it. A successful save alone cannot verify dialog scope. See the [focused editing contract](../openspec/specs/character-sheet-editing/spec.md).
- Compare the same example on the sheet and in Detail. Pass `showPositiveSign` through both projections for signed modifiers and keep the stored number numeric. For short numeric groups such as GP, SP and CP, `compactColumns` lets GridContentCard fit three fields across a narrow panel. Check wrapping with blank and populated values.
- Keep optional value context, paired fields, independent saves, notes, pinning, density and error behavior in their existing shared boundaries rather than reproducing them in a page.
- GridContentList defaults to `cards`. Use `presentation="compact"` for borderless wrapping summaries. Use `presentation="grouped"` for a single Detail button containing the name and metadata, as in [2014 Classes](../src/lib/systems/dnd5e-2014/components/class-collection.svelte). Supply the open callback and omit the pin callback so all content shares one action. See [Theren](../src/lib/systems/dnd5e-2014/pages/character-sheet.stories.ts) for the multiclass layout.
- FieldGroupView supports boolean leaves through ReadonlyCheckbox and compact paired indicators through `displayLayout: 'indicators'`: checked means true; false and unset both look empty, without changing the underlying optional value. Tooltips/accessibility names and Detail retain full labels and distinguish unset data. Quick Reference's reference panel deliberately uses inline label/value presentation while its live panel retains edit-first controls.
- For one condensed state, supply FieldGroupView's `displayStatus: { mark, label }`; the neutral StatusIndicator atom renders it without pretending to be a checkbox or cycling input. Keep rules/aggregation and multi-value writes in the domain adapter; reuse the existing select editor in Detail. The generic Tier 2 story's Access example covers this variant, while 2024 Pages cover its proficiency adapter. Provide a visible key or text explanation for abbreviated marks; native title attributes are supplementary and static render assertions do not prove hover behavior.
- For linked records, reuse `SmallEditModel.source`, the `DetailSource` molecule and `SmallEditDialog`'s guarded source/Back navigation. Supply live labels, a resolved target model and an optional confirmed refresh from the system adapter. Do not put source-kind switches, game rules, identity resolution or field-ownership decisions in shared UI. The two edition Pages provide integrated source-flow sandboxes; do not duplicate their mutation logic in stories.

## Contribution Checklist

1. Locate the production consumer and closest sandbox; decide ownership before editing.
2. Keep domain rules and state ownership out of generic UI. Story-local controls may simulate rejection/reset, but must not reimplement domain saves.
3. Add a story only for a distinct fixture, render/layout boundary or error state. Reuse its viewport controls for phone review. No Storybook play functions; use explicit manual bullets and the owning Vitest/Playwright layer for repeatable contracts.
4. Label provenance and host limitations visibly when a sandbox could be mistaken for the application. Canonical Pages must retain real values, edit behavior and isolated writes.
5. Before retiring a proof, map unique evidence to retained stories/tests. Preserve intentionally deferred concepts with a backlog trigger; obsolete interaction semantics need not survive as tests.
6. Run the relevant [verification gates](verification.md), including the separate catalog host regression suite for host changes. Render/accessibility checks do not establish manual story-switching or physical-device behavior.
7. Update imports, source/catalog links and any changed ownership guidance in the same change. Put broader follow-ups in the backlog, not only in a proof description.
