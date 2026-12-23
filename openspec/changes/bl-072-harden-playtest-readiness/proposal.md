# Proposal

## Why

All three sheets now support offline play, but the owner has yet to rehearse a full session on each with a sparse companion and a campaign-sized character. A single unsupported example can prevent a mixed collection from opening, and a player who sees a successful save needs to be able to reopen it.

## Non-Goals

- No new system, character builder, alternate NPC format, compendium, expanded source rights, cloud service or PDF interchange.
- No blanket support for experimental layouts, downgrade guarantee, automatic publication or product-v1.0 declaration.
- BL-081 prepares feedback before invitations. BL-096 reconciles evidence after external play. Optional editor references and dialog changes remain separate.

## What Changes

- Give players and GMs a measured route to current state, a primary action or capability and quick notes on each sheet. Let them record a freeform note within two activations including confirmation, even on a sparse character.
- Rehearse six player and GM scenarios plus three saturated cases. Correct demonstrated blockers in retrieval, editing, accessible operation, source navigation, offline updates and isolated restore. Communicate supported environments and any remaining Firefox limitation based on observed behavior.
- Protect the previous collection when a write fails. Explain the failure and let the player retry without losing a draft or treating an import as successful.
- **BREAKING** — Adopt independent, durable v1 character layouts for D&D 2014, D&D 2024 and Shadowdark at external handoff. Carry forward records that pass each system's final strict v0 checks, including mixed backups. Older builds may reject new saves. Incompatible originals remain recoverable.
- Explain the compatibility promise and local backup limits while keeping pre-release status visible.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `character-data-evolution` covers durable layouts, bounded transitions, recovery and failed local writes.
- `import-export-workflow` makes successful import conditional on saving the reviewed collection.
- `character-sheet-editing` sets a common runtime access and quick-note standard and protects drafts on write failure.
- `runtime-action-inference` extends the existing source-link guarantee through the transition and future supported saves.

## Impact

Players keep their characters, authored choices and working references across the supported upgrade. Existing accessibility, reference, offline and system-specific requirements supply the rest of the rehearsal criteria. The owner will review a mixed collection dry run and recovery results before the application starts writing durable characters. Publication and invitations require separate owner action.
