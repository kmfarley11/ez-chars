# Design

## Context

The [2014 combat schema](../../../../src/schema/zod/system.5e2014.ts) accepts optional strings in an ordered array. Names have no IDs. The shared Quick Reference live grid presents scalar fields.

## Goals / Non-Goals

Keep state changes inside the existing validated 2014 edit session. Keep system vocabulary out of shared UI. No new storage boundary, generic collection editor or ADR.

## Decisions

- Supply an optional snippet after the live grid. The owner approved the isolated interaction on 2026-12-25 and requested extraction before rollout. [Gridded Collection](../../../../src/lib/ui/molecules/gridded-collection.svelte) combines activation, wrapping input and button atoms for one focused inline editing job. This fits the [molecule definition](../../../../docs/decisions/2026-07-25-classify-ui-component-composition.md). A delimiter-based scalar would lose punctuation and duplicate boundaries. A dense record browser would add unnecessary navigation.
- The shared model accepts labels, a reactive list reader and a synchronous save callback. It handles ordered string edits and guards Undo. The 2014 edit session alone maps Conditions to combat data and validates the full candidate.
- The owner folded the BL-102 visual proof into BL-099 on 2026-12-25 and approved one button per 2014 class. Use an opt-in grouped presentation of GridContentList with BaseButton and passive metadata. One native trigger avoids nested actions and redundant keyboard stops. Retain existing class projection, Add, Detail, note handling, source reconciliation and confirmed removal. Gridded Collection remains for editable strings. Other lists and editions keep their existing presentations.
- Capture the ordered values including absence when editing starts. Compare against the current list before applying an operation by position to the latest character. Checking just a name could target a shifted duplicate. Reject blank new names and preserve any imported strings untouched.
- Hold the last removal locally through cancellation and failed saves. Undo restores the previous list through the same validation boundary. A timer would disadvantage keyboard users. Successful subsequent changes replace or clear that opportunity.

## Risks / Trade-offs

- Narrow screens can put Remove too close to Edit. Keep independent touch areas and wrap names. Review the layout in context.
- A competing list update can invalidate even an independent name edit. Prefer asking the player to reopen over guessing which duplicate they meant.

## Migration Plan

Prove density, focus and removal recovery in the isolated Quick Reference story first. Wait for explicit owner approval before mounting on ordinary sheets and checking persistence. Removing the optional content rolls back the UI without transforming stored characters.
