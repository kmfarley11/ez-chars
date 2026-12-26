# Proposal

## Why

The fourteen one-shot examples now let the owner try a turn without preparing a game. The dense sheets can hide usable actions, and players need to know when an edit will survive a restart.

## Non-Goals

- No new system, character builder, alternate NPC format, compendium, expanded source rights, cloud service or PDF interchange.
- No blanket support for experimental layouts, downgrade guarantee, automatic publication or product-v1.0 declaration.
- No scheduled game, recruited group or full adventure is required for this solo rehearsal. BL-081 prepares feedback before invitations. BL-096 reconciles evidence after external play. Optional editor references and a general dialog redesign remain separate. This rehearsal does not introduce a second sheet mode, persistent layout preferences or automatic section collapse.

## What Changes

- Start with a short solo test drive of the playable roster. Make the primary action’s target, roll and effect readable where applicable, and make it clear how to reach choices beyond a preview.
- Use the December 25 phone feedback to improve the D&D 2014 turn. Let players read and open actions, inspect the exact linked source and reach Other Gear search while browsing. Check for clipped information, inaccessible modifier explanations and reader interruptions before widening the work.
- Compare less spacing and a shorter action preview with the current sheet, then separately assess whether a compact view helps a first-time player. Optional improvements can be deferred while the existing readiness criteria still apply.
- Give players and GMs a measured route to current state, a primary action or capability and quick notes on each sheet. Let them record a freeform note within two activations including confirmation, even on a sparse character.
- Follow with six scripted player and GM scenarios plus three saturated cases across all three systems. Record what worked, where the owner hesitated and what still blocks handoff. Correct demonstrated blockers in retrieval, editing, accessible operation, source navigation, offline updates and isolated restore. Communicate supported environments and any remaining Firefox limitation based on observed behavior.
- Protect the previous collection when a write fails. Explain the failure and let the player retry without losing a draft or treating an import as successful.
- **BREAKING** — Adopt independent, durable v1 character layouts for D&D 2014, D&D 2024 and Shadowdark at external handoff. Carry forward records that pass each system's final strict v0 checks, including mixed backups. Older builds may reject new saves. Incompatible originals remain recoverable.
- Explain the compatibility promise and local backup limits while keeping pre-release status visible.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `character-data-evolution` covers durable layouts, bounded transitions, recovery and failed local writes.
- `import-export-workflow` makes successful import conditional on saving the reviewed collection.
- `character-sheet-editing` sets a common runtime readability, access and quick-note standard and protects drafts on write failure.
- `runtime-action-inference` distinguishes viewing the linked record from jumping to its section or resyncing, and protects the link through the transition and future supported saves.
- `dense-collection-interaction` covers readable 2014 action previews, card activation and reachable Other Gear search on phones.

## Impact

Players keep their characters, authored choices and working references across the supported upgrade. Existing accessibility, reference, offline and system-specific requirements supply the rest of the rehearsal criteria. The owner will review a mixed collection dry run and recovery results before the application starts writing durable characters. Publication and invitations require separate owner action.
