# Design

## Context

The [comparison](../bl-072-harden-playtest-readiness/verify.md#compact-review) uses a single 2014 Page and in-memory characters. The current production baseline is [d36cf4e](https://github.com/kmfarley11/ez-chars/commit/d36cf4eb0e19adbed35e20b0be2724751eed1455). The approved proof still uses the old section parents. The new grouping affects collapse, deep links, slot and source jumps, and the lifetime of open editors.

## Goals / Non-Goals

Keep one 2014 Page, one edit session and one active outline. Reuse the [system-owned sheet](../../../docs/decisions/2026-07-17-sheet-architecture-adapter-vs-registry.md), [typed edits](../../../docs/decisions/2026-07-18-use-typed-5e-sheet-edit-intents.md) and [interaction tiers](../../../docs/decisions/2026-09-12-use-three-tier-read-first-sheet-interactions.md). No new persistence, dependency or cross-system abstraction. No ADR is expected while these boundaries hold.

## Decisions

### Prove the grouping on the existing Page

Use the existing Compact Comparison story and its Doran, Tamsin and Bryltin fixtures for the first review. Use Play and Full sheet as the eventual switch labels. Keep the selection local to the mounted character. In Play, show identity in Overview, then Quick Reference and Actions in Runtime. Move the next region boundary above Abilities and label it Character details. In Full sheet retain the existing boundary and labels. Each section has a single mounted editing surface. Two parallel sheets would duplicate controls, identifiers and edit state.

Use the existing reversible focus experiment only for comparison. Ordinary jumps reveal their target and leave unrelated panels alone. Retain the explicit Full sheet escape route and obvious empty-section disclosures. Do not ship the experiment switches or trip counter. Keep the book in the Play rail and its labeled outline, with the existing full-sheet tab in Full sheet.

**Stop before route integration.** The owner compares the regrouped Page with the control, especially finding a skill, spending a slot under collapsed Character details, returning to a draft and locating empty setup. Revise the grouping in the story if those journeys regress.

### Resolve one current path per destination

Use the 2014 landmark definitions to derive both view hierarchies with unchanged fragment IDs. Preserve the third region ID when its label changes. Keep rendered parents, outline order and collapse ancestry in agreement. The current navigation session captures an array at setup. Resolve the current hierarchy on each jump and restoration, preserving static callers for the other systems. Avoid retaining a stale initial array or adding another history subscription.

Replace fixed parent assumptions in the proof controller, source section routing, focused-section lookup and slot jumps. Keep View source on the exact record. Reveal its group only on a section jump. Explicit outline selections and Back/Forward use the existing history host. Local shortcuts retain a return target without pushing history. Clear stale return state on another explicit destination or a view change. Restore the invoking control after rendering, falling back to the visible section heading when necessary.

### Keep pending work with the editor

Use the existing 2014 edit session and typed edits. Retain mounted content during collapse so Live state, Conditions, and currency keep their input, errors and cancellation values. The sections that move across region boundaries use modal editors. Their existing dialog guard requires resolution before a layout switch. Hold filter and disclosure choices on the mounted character Page. The temporary inline draft registry served the comparison host’s fixture picker and reset actions. Remove it with the host. The route already keys the Page by character ID.

Respect existing dirty-dialog guards and character-switch boundaries. Keep Quick Notes and its full-sheet location bound to the same scratchpad. A local switch never commits or serializes a draft. If a focused dialog blocks navigation, resolve it through its existing Save, Cancel or discard flow. Preserve independently saved changes when cancelling another field.

### Reuse existing values in Play

Promote the tested defense, modifier, skills and live-state presentations in the 2014 component directory. Use existing calculations and selected-field editors for read-first values. Preserve inline editing for live fields, including the active-field focus fix. Keep Conditions, the two-command quick note path and the Gear & coins shortcut. Keep complete action descriptions, the existing phone preview, pins and filters.

Derive slot visibility from record presence and annotations. Keep stored zeroes and spent levels. Show remaining counts only with meaningful inputs. Use the existing level editor for Used and Max. Derive filter choices from effective levels in the complete spellbook plus active selections, independently of slot levels and filtered results. Full sheet retains all levels. Applying or clearing a view filter never writes a character.

## Risks / Trade-offs

- Moving section parents can drop local state → test a dirty field inside a moved section, an invalid value and a pending Quick Reference edit through both switches.
- A sparse spellcaster can lose setup or notes → test missing levels, explicit zero, notes without usage, empty spellbooks and the all-level reveal.
- Hidden panels can add work on saturated sheets → use the existing performance check and compare keyboard order and scroll distance at both review widths.
- BL-072 also touches editing and dense collections → keep requirement headings disjoint, recheck both deltas before either sync and repeat affected readiness checks on the combined revision. BL-072 owns refused writes, schema and release readiness.

## Migration Plan

After proof approval, promote accepted components and tests, remove unused proof paths and make Play the initial 2014 view. Reuse existing Page stories for continued review. Publish only with separate authorization. The previous full-sheet release can be restored without converting character data if the storage epoch is unchanged. If BL-072 has since changed the epoch, revert presentation only on a compatible reader and follow its rollback decision.
