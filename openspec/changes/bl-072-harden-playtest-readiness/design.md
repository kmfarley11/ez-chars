# Design

## Context

[BL-072](../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix) brings together three independent v0 sheets. The [store](../../../src/lib/storage/store.ts) starts with mixed examples and subscribes immediately to the current collection. Ordinary updates discard the save result. Reset already checks the result before replacing the visible list. The [collection parser](../../../src/schema/storedCharacters.ts) rejects a whole list on one invalid entry. Only 2014 has a separate hydration step.

The [December offline evidence](../archive/2026-12-21-bl-094-offline-pwa-support/verify.md#results-and-decision) covers two builds of compatible data. It does not establish that a v0-only build can reopen a collection after the first v1 write. See the [proposal](proposal.md) for scope.

## Goals / Non-Goals

Keep per-system validation and edit ownership, make save outcomes observable to the caller, and distinguish the installed release, backup envelope, rules release and character layout. Reuse the current storage key, version 1 storage and JSON envelopes, browser projects and local-only story hosts. Avoid a universal schema, a second database, new dependencies, automatic repair and background version rewrites.

## Decisions

### Prove the first turn on v0

Use two distinct inputs. A fresh disposable profile gets the [fourteen playable examples](../../../src/fixtures/characters.ts) and Home search. The later [nine-case rehearsal](verify.md#owner-rehearsal) combines representative examples with deliberately sparse and saturated fixtures. Keep the first check free of imports, character creation, encounter preparation and device setup. A short sitting can expose a bad interaction before the owner spends time on the larger matrix.

The agent prepares the URL, named characters and before/after evidence. Compare the short list on Doran with Rowan, Tamsin and Maren at 360 × 800 and 1280 × 800. Inspect rendered names, targets, rolls and effects, the space taken by Pin and Source, the scroll boundary and the route to an unpinned choice. Text presence alone cannot show clipping. Distinguish absent source links from entries outside the preview. Maren’s starting pins now agree across both collections. Preserve independent user pinning.

**Runtime ergonomics proof.** Isolate the smallest effective change on the 2014 sheet using existing controls. Try giving the action text space before secondary controls and exposing the rest of the list clearly. Use the [short script](verify.md#first-sitting) to judge readability and clue capture. Show the owner both widths and the shorter-list comparison. Record explicit acceptance or requested revisions. Approval permits wider work on demonstrated v0 issues and preparation of the compatibility proof. Shared rollout, other systems and compatibility work wait for this review. The decision carries no approval for production format or persistence changes.

**Task 1.4 revision — [inline roll readability](verify.md#inline-roll-readability).** Compare the current one-line preview with full wrapping of the existing action notes in the [2014 Runtime Actions collection](../../../src/lib/systems/dnd5e-2014/components/runtime-actions-collection.svelte). Reuse the full list's text treatment within the same five-row phone preview. Preserve the authored wording, target, controls and access to Detail. Keep desktop and Doran's shorter list as comparisons. This isolates the cost of taller rows without parsing prose, changing fixtures or adding dice controls. Assess visibility before opening Detail separately from the one-command readiness limit.

After 1.4 approval, use the 1.5 player and sparse GM observations to shape the [compact sheet comparison](../../../docs/backlog.md#compact-sheet-proof) ahead of optional dice work. Compare the same 2014 document and edits in both views, including which roll information remains visible. Keep the comparison isolated pending owner review. Defer a production toggle, wider rollout, automated summaries and source synchronization.

### Rehearse all three systems in short sittings

For the separate disposable backup take Tamsin, Mira, Vale and Nell from the playable roster, Pip from the [historical fixtures](../../../src/fixtures/historical-examples.ts), a synthetic minimal 2014 sidekick and the [three stress examples](../../../src/fixtures/rehearsal-stress-backup.json). Use exactly one version of each identity. Historical Mira and Vale share IDs with current heroes. Keep historical and stress inputs intact and add missing long or repeated notes and known annotations only to rehearsal copies. Give supplements fixed identities, timestamps and representative source links. Use controlled clocks and ID providers or test doubles for edits, export time and releases. Measure real elapsed time separately.

The agent owns preparation, fault injection, comparisons, technical checks, reproduction notes and the running evidence log. The owner tries the tasks and judges usability, with one system per sitting or smaller chunks as time permits. Group exports by sitting and verify every edited record on isolated restore. Record unfinished rows and the next prompt. Keep first impressions separate from candidate results and actual participant feedback. Repeat affected rows after changes.

Use [verify.md](verify.md) to pair specific owner journeys with automated evidence. A wholesale copy of nine long scenarios into every browser project would repeat existing coverage and put pressure on the [BL-091 budget](../../../docs/backlog.md#shorten-local-verification-while-preserving-regression-coverage). Extend focused tests for gaps, with explicit 360 × 800 coverage alongside the configured phone project. Keep the routine suite and its assertions intact. Separate operating-system checks, assistive technology and headed paint observations from browser automation.

Count navigation and confirmation commands through the first saved new note. Record amendment separately. The [2014 scratchpad test](../../../tests/smallEdits.smoke.spec.ts) suggests a third command. If confirmed, reuse the existing creation action and validation from a compact direct Add entry near the scratchpad, retaining Detail for existing records. Prefer the established collection Add and dialog controls over a new editor or implicit blur save. Keep 2024 and Shadowdark paths that meet the limit. Use existing Page stories for density and actual routes for persistence.

### Keep readiness open across review rounds

BL-072 owns the [record of findings and retests](verify.md#feedback-and-triage) until the owner accepts the handoff candidate. At the first proof and after apply, give the owner a specific build to try at their own pace. The owner can deploy it for their own review or test locally. Distinguish an owner deployment from a request for the agent to publish and from an invitation to external players. Keep the relevant review open through as many rounds as needed.

Triage each report by the effect on the playtest. Separate the observed problem from a proposed remedy. For example, a hidden primary action can block a turn even if adding a new filter remains optional. Present inferred priorities and destinations together for owner review before implementing responses. Preserve the original report when a diagnosis or priority changes.

Keep fixes to existing readiness requirements in BL-072. Route independent work through the [backlog workflow](../../../docs/backlog.md#backlog-triage--refinement-workflow). Each separate OpenSpec change owns its scope, spec deltas, approvals and archive. Record the paused task, last tested build, affected checks and return point here in [verify.md](verify.md#feedback-and-triage). Another change can finish while this one stays open. Resume BL-072 explicitly, compare any overlapping requirements with the latest main specs and repeat affected checks on the combined build. A side change cannot approve a paused checkpoint.

For example, after the first review and initial device checks the owner may choose [BL-095](../../../docs/backlog.md#roll-dice-offline-from-home-and-any-character-sheet). On return, check the Dice control against the outline and Rules on short screens, focus and scroll after dismissal, and offline launch on Home and all three sheets. Keep unrelated evidence linked to its original revision. Revisit compatibility approval if a change affects the reviewed layouts, writes or rollback assumptions.

### Mixed-system compatibility proof

Before production wiring, run an isolated dry run with copies of final v0 and candidate v1 documents. Show the owner a readable before/after comparison by system and stable ID, the unchanged original on rejection, a failed first save and retry, and what a v0-only reader does with v1 output. Include an edited example, a newly created character, custom and linked actions, overrides, zeroes and omissions. A valid record changes only its layout tag. Repeat hydration and restore to expose accidental allocation or drift.

The owner decides whether each final layout, the bounded migration and the rollback limit are acceptable. Keep production readers, writes, examples, compatibility copy and release behavior unchanged until explicit compatibility approval. If the proof changes the policy, revise affected artifacts and rerun it before rollout. Rehearsal and isolated corrections can proceed on the existing v0 baseline.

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

1. Review the v0 runtime proof, complete the isolated mixed-system proof and obtain each named approval in order. Resolve evidence-based blockers before stamping a candidate. Amend the versioning ADR with the selected transition, write behavior and compatibility limits.
2. Exercise the approved v1 candidate locally against a real v0 predecessor under one origin. Retain a backup from before the switch. Verify read-only opening, first successful write, mixed export, clean restore, rejected input and a compatible rollback. Keep a separate compatible pair for the ordinary automated upgrade suite.
3. Freeze the reviewed definitions for external handoff. Retain a rollback build that reads v1, deployed under a fresh release ID if needed. A v0-only binary can reject newer saves. Never downgrade documents or clear characters to recover a release.
4. Keep publication separately authorized. Follow the [scoped proof retirement plan](../../../docs/verification.md#release-and-rollback-rehearsal). Check the deployed base, deep links, Source notices, release ID and offline restart when authorized. BL-081 still precedes invitations. A public playtest activates the compatibility promise independently of product v1.0.
