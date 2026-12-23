# Design

## Context

[BL-072](../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix) brings together three independent v0 sheets. The [store](../../../src/lib/storage/store.ts) starts with mixed examples and subscribes immediately to the current collection. Ordinary updates discard the save result. Reset already checks the result before replacing the visible list. The [collection parser](../../../src/schema/storedCharacters.ts) rejects a whole list on one invalid entry. Only 2014 has a separate hydration step.

The [December offline evidence](../archive/2026-12-21-bl-094-offline-pwa-support/verify.md#results-and-decision) covers two builds of compatible data. It does not establish that a v0-only build can reopen a collection after the first v1 write. See the [proposal](proposal.md) for scope.

## Goals / Non-Goals

Keep per-system validation and edit ownership, make save outcomes observable to the caller, and distinguish the installed release, backup envelope, rules release and character layout. Reuse the current storage key, version 1 storage and JSON envelopes, browser projects and local-only story hosts. Avoid a universal schema, a second database, new dependencies, automatic repair and background version rewrites.

## Decisions

### Rehearse first with repeatable data

Derive a disposable rehearsal backup from [maintained examples](../../../src/fixtures/characters.ts). Supply one genuinely minimal 2014 sidekick and enrich stress cases where notes, annotations or long text are missing. Keep the default list unchanged in authored content. Give overlays fixed identities, timestamps and representative source links. Use controlled clocks and ID providers or test doubles for edits, export time and releases. Measure real elapsed time separately.

Use [verify.md](verify.md) to pair specific owner journeys with automated evidence. A wholesale copy of nine long scenarios into every browser project would repeat existing coverage and put pressure on the [BL-091 budget](../../../docs/backlog.md#shorten-local-verification-while-preserving-regression-coverage). Extend focused tests for gaps, with explicit 360 × 800 coverage alongside the configured phone project. Keep the routine suite and its assertions intact. Separate operating-system checks, assistive technology and headed paint observations from browser automation.

Count navigation and confirmation commands through the first saved new note. Record amendment separately. The [2014 scratchpad test](../../../tests/smallEdits.smoke.spec.ts) suggests a third command. If confirmed, reuse the existing creation action and validation from a compact direct Add entry near the scratchpad, retaining Detail for existing records. Prefer the established collection Add and dialog controls over a new editor or implicit blur save. Keep 2024 and Shadowdark paths that meet the limit. Use existing Page stories for density and actual routes for persistence.

### Mixed-system compatibility proof

Before production wiring, run an isolated dry run with copies of final v0 and candidate v1 documents. Show the owner a readable before/after comparison by system and stable ID, the unchanged original on rejection, a failed first save and retry, and what a v0-only reader does with v1 output. Include an edited example, a newly created character, custom and linked actions, overrides, zeroes and omissions. A valid record changes only its layout tag. Repeat hydration and restore to expose accidental allocation or drift.

The owner decides whether each final layout, the bounded migration and the rollback limit are acceptable. Keep production readers, writes, examples, compatibility copy and release behavior unchanged until explicit approval. If the proof changes the policy, revise affected artifacts and rerun it before rollout. Rehearsal and isolated corrections can proceed on the existing v0 baseline.

### Keep strict layouts separate from interchange versions

Follow the [versioning ADR](../../../docs/decisions/2026-07-18-version-and-normalize-5e-character-data.md). Snapshot each final accepted input definition with its transitive constraints and frozen examples. Validate before changing the tag, then validate the complete candidate under that system’s immutable v1 definition. Share identical frozen constraints where safe. A mutable current validator must never redefine historical acceptance. Migrations are pure and allocate no identities or timestamps. Distinguish current-only serialization from the read path that accepts history.

| System     | Accepted final input   | First durable output   |
| ---------- | ---------------------- | ---------------------- |
| D&D 2014   | `dnd5e-2014.schema.v0` | `dnd5e-2014.schema.v1` |
| D&D 2024   | `dnd5e-2024.schema.v0` | `dnd5e-2024.schema.v1` |
| Shadowdark | `shadowdark.schema.v0` | `shadowdark.schema.v1` |

A 2014-only transition leaves default mixed lists in recovery. Rejecting every v0 would also discard the normal path to restoring the owner’s recent backups. Shape validation is the only available distinction between records sharing an unstable version tag. An earlier record that fully satisfies the frozen definition qualifies. Do not infer dates or patch missing fields.

Route both storage and [backup review](../../../src/schema/importExport.ts) through the same per-system readers. Validate all entries before applying duplicate policy. Preserve the existing distinction between Merge New skipping matching IDs and Replace All rejecting repeated input IDs. Preserve the recovery write barrier, raw download and confirmed reset. Export current documents without rewriting the stored source during inspection. Preserve the [2014 parity test](../../../src/fixtures/__tests__/canonical-fixtures.test.ts) by comparing its original frozen metadata and asserting the version change separately. Do not regenerate historical digests to mask differences.

### Commit only after local persistence succeeds

Use the reset pattern in [storage](../../../src/lib/storage/characterStorage.ts) for ordinary changes. Validate the candidate, save the entire collection once, then publish the committed state. Replace unconditional subscription writes with explicit operations. Preserve the first-use examples and intentional empty list behavior. Recovery examples remain visibly temporary and isolated. Do not make failure to write a valid edit look like an incompatible stored document.

Return an explicit result through creation, deletion, import and all three route owners. Propagate it through the 2014 edit session and small-edit adapters, the 2024 session and the Shadowdark session. A void callback currently lets callers assume success. Retain drafts, surface accessible errors and reset immediate controls on refusal. Prevent navigation or import success before commit. Reuse existing validation and dialog error areas. Keep story hosts in memory and test them independently. Rolling back an already published list risks clearing a draft and announcing a success that never occurred.

### Bound platform and navigation decisions by evidence

Use the current [verification guide](../../../docs/verification.md) for Chromium thresholds and comparative Firefox cadence. Measure the three saturated sheets separately from the existing baseline. Compare the same warmed headed Firefox release on macOS and another OS with and without the persistent Rules control in a local diagnostic build. Keep the control in the candidate. Use recordings and profiles to classify the observed combination, narrow any fix and decide the notice. Keep inconclusive results visible. Do not infer a platform defect from headless timing.

Limit locator changes to missed tasks in the rehearsal. Check adopted destinations and [source notices](../../../THIRD_PARTY_NOTICES.md) with the existing source policy. Keep Shadowdark external. Retain the existing offline, accessibility and reference contracts. A new feature or changed support promise needs separate scope review.

## Risks / Trade-offs

- **Failure or stale release during transfer.** Record both release IDs and verify saved values after restart. Exercise an interrupted update and a second tab holding a draft. Preserve failure traces before reruns.
- **Nominal success with a skipped example.** Use a clean isolated destination for lossless comparisons. Separately show why Merge New skips an edited example and why Replace All needs a disposable list.
- **A false readiness claim.** Mark unavailable device, assistive or deployment evidence pending. Keep documented historical failures distinct from current results and track owner decisions in [verify.md](verify.md).

## Migration Plan

1. Rehearse v0, complete the isolated proof and obtain the named approval. Resolve evidence-based blockers before stamping a candidate. Amend the versioning ADR with the selected transition, write behavior and compatibility limits.
2. Exercise the approved v1 candidate locally against a real v0 predecessor under one origin. Retain a backup from before the switch. Verify read-only opening, first successful write, mixed export, clean restore, rejected input and a compatible rollback. Keep a separate compatible pair for the ordinary automated upgrade suite.
3. Freeze the reviewed definitions for external handoff. Retain a rollback build that reads v1, deployed under a fresh release ID if needed. A v0-only binary can reject newer saves. Never downgrade documents or clear characters to recover a release.
4. Keep publication separately authorized. Follow the [scoped proof retirement plan](../../../docs/verification.md#release-and-rollback-rehearsal). Check the deployed base, deep links, Source notices, release ID and offline restart when authorized. BL-081 still precedes invitations. A public playtest activates the compatibility promise independently of product v1.0.
