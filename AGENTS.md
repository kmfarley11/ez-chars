# Agent Guide

This file is the shortest current-state guide for coding agents working in this repository.

## Start Here

For active implementation work, treat these files as the current source of truth:

- [docs/active-goals.md](docs/active-goals.md)
- [docs/backlog.md](docs/backlog.md)

Do not use [docs/vision/](docs/vision/) as the active backlog unless the task is explicitly about roadmap, future-system exploration, or long-term planning.

For roadmap exploration, PRD work, or promotion of a new feature into the backlog, also consult [docs/vision/author-desires.md](docs/vision/author-desires.md). It is an advisory statement of author intent and product horizons, not an execution gate or a substitute for approved active scope.

## Product Scope Source

For current product scope, in/out-of-scope decisions, and success criteria, use [docs/active-goals.md](docs/active-goals.md). For prioritized work, use [docs/backlog.md](docs/backlog.md). Use [docs/vision/author-desires.md](docs/vision/author-desires.md) to evaluate horizon fit during exploration and proposal work; once a change is approved, do not reopen its scope solely because every advisory decision-filter prompt is not satisfied.

## Current State

- [src/schema/](src/schema/) contains strict, system-owned v0 schemas for D&D 2014, D&D 2024 and Shadowdark under the shared `meta`/`system`/`systemData` envelope. Unsupported systems and incompatible layouts enter rejected-data recovery.
- [`src/routes/+page.svelte`](src/routes/+page.svelte) is the home/list view
- The [character sheet routes](src/routes/charsheets/) guard system identity before mounting their [system-owned production Pages](src/lib/systems/README.md).
- [src/lib/storage/](src/lib/storage/) owns persistence and protected rejected-data recovery; [src/fixtures/](src/fixtures/) owns maintained examples. [store.ts](src/lib/storage/store.ts) is the application store entry point.
- [src/lib/](src/lib/) contains the reusable grid display/editing primitives
- The 2024 authored sheet is completed under BL-070; it shares interaction primitives, not 2014 rules calculations or a universal sheet renderer.
- Vitest covers schema migration, storage, import/export, and typed edit contracts; CI remains deferred
- `immutable-json-patch` is the selected RFC 6902 patch library for the field-binding work; reuse the representative JSON Patch fixture in [src/test-utils/jsonPatchFixtures.ts](src/test-utils/jsonPatchFixtures.ts) for patch/binding tests

## Working Rules

- **Agent Self-Maintenance:** If you are asked to read, review, or modify this `AGENTS.md` file and notice it has exceeded 400 lines, you MUST proactively warn the user that the file is becoming too large and should be pruned or reorganized to maintain optimal AI attention and performance.
- **Path Portability:** All files committed to the repository (documentation, specifications, designs, proposals, task checklists) MUST use repo-relative paths (e.g., `docs/backlog.md` or relative links like `../../src/lib/`) rather than absolute file paths or machine-specific `file://` URIs. This guarantees documents are portable across developer environments, CI systems, and execution machines.
- **Remote Model Disclosure:** Before directly inspecting nonpublic, paid, rights-restricted, or personally sensitive local source content when the agent cannot verify the client/provider's transmission, retention, or training controls, briefly warn the human that selected content or tool output may be sent to a remote model service and ask them to confirm their settings and authorization. Do not claim that provider processing necessarily makes the content public or trains a public model. Once the human accepts that risk for the scoped task, proceed without repeating the warning; sanitized bibliographic metadata does not require a new warning.
- **Tooling Preference:** Coding agents MUST always prefer using built-in agent read/write file tooling (`view_file`, `write_to_file`, `replace_file_content`, `grep_search`, `find_by_name`, `list_dir`) rather than writing or executing one-off scripts (e.g., ad-hoc Python/Node one-liners or shell file manipulation via `run_command`). Reserve shell commands strictly for real environment execution such as running test suites, linters, compilers, builds, or git operations.
- Preserve the approved 2014 baseline while following the explicit multi-system scope and sequence in the active goals and backlog.
- Keep current MVP docs up to date when scope or backlog changes
- Before adding bespoke UI controls or new component patterns, scan [src/lib/](src/lib/) for existing primitives and reuse or extend them where practical; if a local primitive is not reused, call out why
- Keep character-sheet additions easy to spot and compact. Check [sheet density](docs/component-maintenance.md#keep-sheet-additions-compact) in context, especially on phones.
- For overflow/action menus, inspect and reuse `MenuButton`/`MenuItemButton` and their existing stories before composing local markup. Native `<details>` is for inline disclosure, not a replacement for a light-dismiss popover. Verify outside-click/tap dismissal, Escape/focus return, command handoff, and coarse-pointer sizing in the actual host; using a native element alone does not satisfy the shared interaction contract.
- Prefer platform-native interaction primitives where they preserve required behavior, accessibility, and layout; see [the platform-native UI primitives decision](docs/decisions/2026-07-17-prefer-platform-native-ui-primitives.md) for the evaluation and exceptions.
- For touch-oriented home or character-sheet controls, inherit the explicit coarse-pointer target policy in [the touch-target decision](docs/decisions/2026-07-31-require-coarse-pointer-touch-targets.md); update [the bounded control-family audit](docs/accessibility-control-audit.md) when a new control does not inherit a conforming shared pattern or needs an approved exception.
- For Svelte 5 work, follow the Svelte 5 Agent Workflow detailed at the bottom of this document when writing Svelte components, routes, or reactivity.
- If a task touches storage or schema I/O, validate persisted data against the declared compatibility epoch or apply only explicitly supported migrations rather than raw-casting parsed JSON
- Follow [the character-data versioning decision](docs/decisions/2026-07-18-version-and-normalize-5e-character-data.md) when changing persisted character shapes: pre-playtest `dnd5e-2014.schema.v0` may reject earlier experimental data, while `dnd5e-2014.schema.v1` and later identifiers are immutable and require frozen historical schemas plus explicit sequential migrations; do not restore unsupported legacy shapes merely for compatibility coverage
- If a task changes tested behavior or a stable data boundary, add or update the relevant Vitest contract tests in the same change
- If a task affects current goals, update [docs/active-goals.md](docs/active-goals.md) or [docs/backlog.md](docs/backlog.md) in the same change
- Keep redistributed document paths, official downloads, checksums, review dates, modification statuses, licenses, and exact attribution centralized in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md); other docs should link to that user-facing inventory instead of duplicating its metadata.
- When adding or reclassifying components/stories, follow the [component maintenance guide](docs/component-maintenance.md) and [composition taxonomy](docs/decisions/2026-07-25-classify-ui-component-composition.md). Use kebab-case for new/moved files, colocated stories and nearby tests. Shared atoms/molecules/organisms live in `src/lib/ui`; system-owned UI and concrete Pages live in `src/lib/systems`. Keep app-owned controls and neutral subsystems in their documented homes. Templates remain deferred; do not duplicate domain mutations in story hosts or hide system selection inside shared UI.

## Git Constraints

- **CRITICAL:** Do NOT automatically stage (git add) any files, unless explicitly asked to, or unless you are specifically navigating the OpenSpec archive workflow.
- Modifying files requires changing them on the disk only.
- Leave staging and committing entirely to human control.
- **Commit Messages:** When a commit primarily advances, completes, or archives one identified backlog or OpenSpec change, include its stable identifier in the suggested commit subject for historical traceability (prefer the backlog ID, such as `BL-076` or a preserved legacy `p1-*` ID; otherwise use the exact OpenSpec change name). Do not force an identifier onto unrelated maintenance or genuinely multi-item commits. When drafting commit messages, avoid using backticks (\`) or unescaped quotes, as these cause interpolation or syntax errors when passed to `git commit -m "..."` in Bash.

## Repo Map

- [src/routes/](src/routes/): app routes and page composition
- [src/lib/](src/lib/): reusable UI components and grid helpers
- [src/lib/ui/README.md](src/lib/ui/README.md): shared design-system components and colocated stories
- [src/lib/systems/README.md](src/lib/systems/README.md): system-owned composition, editing and canonical Page examples
- [docs/component-maintenance.md](docs/component-maintenance.md): source/catalog navigation and contribution practices
- [src/schema/](src/schema/): shared and system-specific data models
- [src/test-utils/](src/test-utils/): shared Vitest scaffolding such as browser globals and memory-backed `localStorage`
- [src/lib/storage/store.ts](src/lib/storage/store.ts): application character store and recovery-aware persistence wiring
- [docs/active-goals.md](docs/active-goals.md): current active goals definition
- [docs/backlog.md](docs/backlog.md): prioritized implementation backlog
- [docs/verification.md](docs/verification.md): local verification command guide
- [docs/vision/](docs/vision/): long-term human-facing vision docs
- [docs/ext/](docs/ext/): third-party reference docs/assets

## Quality Gates

Place Vitest files in nearby `__tests__` folders, such as [`src/schema/__tests__/`](src/schema/__tests__/), so contract tests stay close to the code they protect without mixing test files into implementation file lists.
Use existing shared test scaffolding from [src/test-utils/](src/test-utils/) for browser-like globals or memory-backed storage; do not duplicate ad hoc `MemoryStorage` or `window` setup inside individual tests.
Use [src/test-utils/jsonPatchFixtures.ts](src/test-utils/jsonPatchFixtures.ts) for representative nested JSON Patch fixture data; it is purpose-built patch scaffolding, not canonical 5e schema seed data.
Use [docs/verification.md](docs/verification.md) as the canonical local command guide, including when to run the full gate set, smaller subsets, and coverage reporting.
For routine source changes, begin with `npm run verify:smoke`; it runs diagnostics, linting, unit tests, the Chromium application smoke suite, and Storybook component checks. It does not replace the full or dependency-change gates in [docs/verification.md](docs/verification.md).
Use `npm run verify:all` only for a deliberately comprehensive automated pass or when directly requested; it includes audit, coverage, builds, cross-browser, and performance checks.

### Testing & Verification Preferences

- **Automated Verification:** Strongly prefer Vitest for pure and component-level contracts and Playwright for application-level black-box behavior over Storybook `play` functions. Keep repeatable behavioral assertions in the test layer that owns their scope.
- **Human Verification in the Task Loop:** Do NOT automate visual/interaction proofs using Storybook `play` functions. Storybook `play` functions are overly verbose, brittle, and not conducive to human review. Instead, write simple, clean Storybook stories and provide the human reviewer with a clear, bulleted list of interactions to manually verify in the Storybook UI.
- **Story Sandbox Economy:** Add or retain a story only when it provides a materially distinct fixture, render state, layout boundary, or error state that is not practical to reach from an existing story. Do not create separate stories for Save, Cancel, Escape, keyboard, pointer, touch, or phone review when those checks can reuse an existing sandbox and Storybook's viewport toolbar. A phone-specific story is justified only by a distinct initial composition or state, not by its viewport preset alone.
- **Manual Proof Mapping:** In proof tasks and reviewer handoffs, separate the smallest necessary story sandbox list from the bulleted interactions to perform against those stories. Name the existing story that covers each interaction, reuse stories across desktop and phone checks where applicable, and keep repeatable application behavior in Vitest or Playwright.

### Dependency Change Smoke Gate

When an agent changes `package.json`, `package-lock.json`, or another dependency or build-tool manifest, it MUST run `npm audit`, the full set in [Main Gates](docs/verification.md#main-gates), and the canonical Chromium smoke suite in [Browser E2E Commands](docs/verification.md#browser-e2e-commands). For changes to SvelteKit, Vite, Playwright, browser-facing dependencies, or build tooling, it MUST also run the applicable cross-browser and performance checks described in that same section. If a browser suite cannot run because its binary or host libraries are unavailable, report the exact environmental blocker and run every remaining executable gate; do not classify it as an application regression without test evidence.

## Browser E2E Boundaries

The [testing strategy decision](docs/decisions/2026-07-17-testing-strategy.md) defines these durable boundaries; use [docs/verification.md](docs/verification.md) for commands, performance thresholds, and profiling response.

- Use `npm run test:e2e` for the fast Chromium smoke suite; use `npm run test:e2e:all` or a named Playwright project only when cross-browser coverage is relevant.
- Keep browser tests in `tests/` black-box: seed fixture data with `page.addInitScript` and assert visible roles, labels, text, downloads, and uploads instead of component internals, CSS classes, or snapshots.
- Do not replace repeatable browser checks with ad-hoc Node browser-control scripts. Start or reuse the Vite server through Playwright configuration and keep the routine Chromium suite small enough for fast local feedback.

## Useful Context

- [README.md](README.md) is the human-oriented repo overview
- [docs/index.md](docs/index.md) is the docs map
- [docs/theme-visual-checklist.md](docs/theme-visual-checklist.md) is the current UI/theme smoke checklist

# OpenSpec Workflow

This repository uses OpenSpec as the preferred workflow for all active, non-trivial engineering changes.

## Workflow Rules & Expectations

- **Durable Knowledge over Chat History**: Architectural decisions and their rationale belong in version-controlled ADRs; behavioral specifications and coordinated change planning belong in OpenSpec artifacts. Neither belongs only in ephemeral chat threads.
- **Backlog is for Prioritization**: The `docs/backlog.md` file serves as a prioritized queue of candidate work, not as the active execution checklist for in-progress tasks.
- **Backlog Refinement Workflow**: Before triaging new request ideas or moving them to active proposal workflows, refine backlog items using the structured refinement template (Purpose, Included/Excluded behavior, Ambiguities, Success) defined in [docs/backlog.md](docs/backlog.md). Create the detailed definition once in the refined backlog catalog, add its ID link to the appropriate lightweight priority queue, and update the "Next recommended sequence" block when it is actionable.
- **Vision Check During Refinement**: For roadmap exploration, PRD work, or promotion of a new feature, compare the proposal with [docs/vision/author-desires.md](docs/vision/author-desires.md) and call out material horizon or product-boundary tension. Treat its decision filter as discussion prompts rather than hard acceptance criteria; the human owner may deliberately override it.
- **Refinement Exit Recommendation**: At the end of every backlog exploration or refinement, explicitly recommend the next execution path using [the change-classification and ADR thresholds](#change-classification--adr-triggers): direct/ad hoc implementation, an ADR-only update, a compact OpenSpec change, or a full OpenSpec change. State separately whether an ADR is triggered. Also state whether the work is likely to add, modify, or remove a durable specification requirement and whether its coding or architectural scope benefits from OpenSpec's proposal, design, and task artifacts; these are the primary OpenSpec triggers. Briefly explain the classification and call out any unresolved decision that must precede implementation. Whether the direct work will be human-authored or agent-assisted does not change the classification.
- **Backlog Identity**: Preserve existing legacy `p0-*`, `p1-*`, and `p2-*` IDs. Assign new refined items the next unused priority-neutral `BL-NNN` ID according to [the backlog ID rules](docs/backlog.md#backlog-id-rules); priority changes never rename an ID, completed or abandoned IDs are never reused, and raw sandbox ideas remain unnumbered. Name a corresponding OpenSpec change `bl-NNN-short-slug`.
- **Backlog Priority Movement**: Apply the P0/P1/P2 meanings in [the backlog priority classes](docs/backlog.md#priority-classes). Reprioritize an item by moving only its ID link between the lightweight queues; do not relocate or duplicate its detailed catalog definition. Treat priority as distinct from readiness and recommended execution order.
- **Follow-Up Reconciliation**: When exploration, proposal work, implementation, verification, or human review identifies deferred work or an evidence-based trigger, reconcile it into [docs/backlog.md](docs/backlog.md) in the same change. Update an existing item when one already owns the concern; otherwise add evidence-dependent or immature work to the Ideation Sandbox with its current direction, constraints, and refinement trigger, or create/refine a numbered item when it is actionable enough to prioritize. Do not leave unfinished follow-up work only in chat, a change-local design, an ADR, or verification notes. Avoid duplicate backlog entries, and preserve accepted rationale in the artifact that owns the current decision.
- **Change-Local Verification Records**: For an OpenSpec change with a named human proof gate, multi-surface manual review, or non-trivial reproduction instructions, keep a supplemental `verify.md` in the change root. It is durable review evidence, not a formal schema artifact: link it explicitly from `tasks.md`, record the smallest unique story sandboxes, bulleted interactions and expected outcomes, dated automated results, material reproduction steps, and human review status, and do not duplicate normative requirements or the task checklist. Skip it for changes whose verification remains clear in a few task bullets. Because supplemental files are not included automatically in OpenSpec `contextFiles`, apply and archive agents MUST read a linked `verify.md` directly.
- **Bug Report Capture**: Recognize reproduction evidence in ordinary user feedback, not only explicitly labeled bug reports. When authorized to update the relevant records, promptly preserve it in the active change's `verify.md` (or an existing relevant verification record/backlog entry when no change exists); in read-only exploration, offer to capture it. Include setup/start commands, portable URL/fixture and entry point, ordered interactions and exact inputs, observed errors/progress and timing when supplied, device/OS/browser context, expected behavior, and a concrete post-fix retest. Distinguish owner reports, agent reproductions, and hypotheses; mark unknowns instead of inventing details or broadening tested coverage. Preserve the original failure sequence and append dated fix/retest evidence, including revised navigation if the UI changes, so the bug remains reproducible after a long gap. Avoid private addresses or sensitive payloads; use placeholders with discovery instructions. Link from tasks and reconcile deferred work into the backlog rather than leaving reproduction details only in chat.
- **Generated OpenSpec Instructions**: Treat `.agents/skills/openspec*` and any tool-specific OpenSpec workflow files as generated output owned by the pinned `@fission-ai/openspec` dependency. Do not hand-edit them for repository policy. Keep project-specific workflow overrides in this `AGENTS.md`; after intentionally updating the dependency or OpenSpec profile, run `openspec update` and review the regenerated files. The overrides below should be a priority to extend the installed skills rather than to update the skills themselves. If a user dictates that instruction wasn't followed, a custom skill-wrapper should be considered. We should never edit the installed skills themselves that come directly from openspec.
- **Workflow Skill Overrides**: When executing OpenSpec workflows (explore, propose, apply, archive), agents MUST follow these repository-specific rules over the generic skill instructions:
  - **Explore**: If a feature idea is refined but no proposal is started, explicitly offer to capture the "Refined feature idea" into the `docs/backlog.md` priority queue. Also look for a proof-before-propagation opportunity: when a small isolated Storybook story, prototype, representative fixture, migration dry run, or sample output could let the human owner validate a consequential shape before broad rollout, recommend a named mid-apply checkpoint and identify what later work should wait. Do not add a checkpoint when review cannot materially change the downstream implementation.
  - **Propose**: When a proof-before-propagation checkpoint is justified, describe its proof and rollout boundary in `design.md`, then structure `tasks.md` as a pre-gate proof batch, a named unchecked `STOP — Human review and approval` task, and the dependent rollout batch. For Storybook proofs, ask for new stories only when each provides a unique sandbox; put Save/Cancel/Escape, input-mode, keyboard/focus, and responsive viewport coverage in manual reviewer steps that reuse the closest applicable stories. When the proof meets the change-local verification-record threshold above, include tasks to create and maintain `verify.md`. The stop task must say what the owner reviews and what explicit approval unlocks; workflow gates do not belong in behavioral specs. Always ensure the final task section separately includes (1) a named post-apply user review and explicit approval task that agents cannot self-complete and (2) explicit archive-time tasks to prune the completed backlog item from `docs/backlog.md` and re-sequence the "Next recommended sequence" priority queue block.
  - **Apply**: When the next pending task is a named mid-apply human checkpoint, present the isolated proof, inspection instructions, decisions under review, and completed verification, then stop without checking the task or starting dependent work. Read and update any `verify.md` linked from the tasks even though OpenSpec does not list supplemental files in `contextFiles`; use it as the durable source for the human handoff instead of leaving instructions only in chat. Only explicit approval of that checkpoint permits the agent to check it and resume; requested revisions remain in the pre-gate batch. Separately, agents may complete implementation, reconciliation, and verification tasks, but MUST leave the named final post-apply user review/approval task unchecked. After presenting the resulting change scope, verification evidence, material fallout, and backlog-reconciled follow-ups, stop for explicit human approval. A request to begin applying the change, a clean self-review, or passing automation is not approval of either checkpoint.
  - **Archive**:
    - Archive only after the human owner has reviewed the post-apply result and explicitly approved it. A direct archive request made after that review may serve as approval; do not require redundant confirmation. Do not infer approval from an earlier request to implement through completion.
    - Before removing a completed backlog item, confirm that every unresolved follow-up and evidence trigger discovered during the change is represented by an existing, updated, raw-ideation, or newly refined entry in `docs/backlog.md`; do not allow archival to bury the only remaining record inside the archived change.
    - Because archival moves a change one directory deeper under `openspec/changes/archive/`, repair and validate repo-relative links in supplemental files and change artifacts when their targets live outside the change directory.
    - If the change includes delta specs, ALWAYS sync them to the main specs directory automatically without prompting the user for permission.
    - Preserve the archived change's delta specs as historical artifacts with their operation headings (`## ADDED Requirements`, `## MODIFIED Requirements`, or `## REMOVED Requirements`).
    - Main specs are durable capability documents, not delta artifacts. Merge each delta into the affected main spec and ensure the result uses a capability title, a meaningful non-placeholder `## Purpose`, and `## Requirements`. NEVER copy delta operation headings into `openspec/specs/`.
    - After syncing, run strict validation for every affected main spec and then run `openspec validate --all --strict`. Do not consider archival complete while an affected main spec is invalid; reconcile or explicitly report unrelated pre-existing validation failures.
    - After performing the archive, reconcile the backlog. Check if the change corresponds to a prioritized backlog item in `docs/backlog.md`. If it does: remove its ID link from the lightweight priority queue, remove its detailed definition from the refined backlog catalog, add a brief, timestamped entry to the top of `## Done Recently`, prune older entries in that section so only the 3-5 most recent items remain (to prevent unbounded file growth), verify the completed change has been removed from the "Next recommended sequence" block and the remaining targets are properly shifted up, and update `docs/active-goals.md` if the change affects goals.
    - During this process also ALWAYS include a useful commit message.
- **Legacy Documentation Policy**: Existing repository documentation (e.g., `docs/field-*.md`, `docs/import-export-json.md`) remains authoritative until an OpenSpec change intentionally supersedes or reconciles it. Do not migrate legacy documentation solely to increase OpenSpec coverage. If a legacy document contains a `> [!WARNING]` or `> [!NOTE]` blockquote at the top indicating it is a historical artifact or has been superseded, agents MUST respect that warning and defer to the linked superseding document for active product direction.

## Change-Classification & ADR Triggers

To maintain engineering agility while preserving architectural rigour, we classify incoming work using the following thresholds:

| Change Type                                                                                                                                            | Workflow                                                                        |
| :----------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| No likely durable spec delta and a local, obvious implementation with no meaningful design trade-off, including typos, styling, fixes, or refactors    | **Fast-track** (bypass OpenSpec changes directory; direct edit; no spec update) |
| Durable architectural decision or meaningful trade-off with no likely spec delta and no implementation scope needing coordinated planning              | **ADR-only** (create or update the decision record directly)                    |
| Likely narrow spec delta with settled behavior and compact implementation scope                                                                        | **Compact change** (Propose -> Approve -> Apply -> Archive)                     |
| Broad or interacting spec deltas, schema or persistence changes, unresolved design questions, or implementation scope that needs coordinated artifacts | **Full change** (Propose -> Approve -> Apply -> Archive)                        |

ADR need and OpenSpec need are independent (but not mutually exclusive) decisions. An ADR records a durable decision and its rationale; OpenSpec records behavioral deltas and coordinates substantial design and implementation work. Do not create an OpenSpec change merely to create or edit an ADR. Use ADR-only when the decision record is the only durable artifact needed. When an ADR trigger coincides with compact or full change criteria, use the appropriate OpenSpec workflow plus the ADR.

Do not recommend OpenSpec solely because an item was explored, refined, placed in the backlog, or will be implemented by an agent. Recommend it when a durable spec change is likely or when the coding or architectural scope justifies coordinated proposal, design, and task artifacts. Generally expect the user to drive the workflow, but use these thresholds to recommend the next step explicitly.

### ADR Triggers & Format

If a change results in any of the following, the agent MUST create a lightweight ADR under `docs/decisions/`:

- A permanent architecture change (e.g., changing Svelte store architecture).
- A design trade-off selection (e.g., choosing `immutable-json-patch` over custom diffing).
- A public API boundary decision.
- A storage/schema evolution or migration strategy.
- A new package or dependency adoption.

#### Suggested ADR Format

ADRs should remain lightweight and action-oriented. Prefer files named `docs/decisions/YYYY-MM-DD-short-title.md` following this structure:

1. **Title**: Short, action-oriented, prefixed with the decision date.
2. **Metadata**: Status (`Proposed` | `Approved` | `Superseded`), Author, original decision Date, and Last reviewed date. When refinements exist, add a concise Latest refinement line naming or linking the change/backlog/implementation context so readers can find the current amendment without scanning the whole file.
3. **Context & Problem Statement**: The background, goals, and user/engineering problem being addressed.
4. **Decision Drivers**: Core constraints and qualities we are optimizing for (e.g. mobile performance, bundle size).
5. **Considered Options**: The alternatives with brief pros and cons for each.
6. **Decision Outcome**: The chosen option, rationale, and a detailed list of consequences (both positive and negative).
7. **Refinements & Follow-Ups**: Chronological sections capturing downstream decisions or changes made during implementation/refinement.

When reviewing or amending an ADR, update **Last reviewed**, refresh **Latest refinement**, and append the durable rationale/outcome under **Refinements & Follow-Ups**. Preserve the original decision as history, but do not leave the opening outcome materially misleading: add an explicit supersession note near it when a later refinement changes the operative rule. If the fundamental decision is replaced rather than narrowed, mark the ADR `Superseded` and link the replacement ADR instead of accumulating contradictory amendments.

## Artifact Responsibility Boundaries

To ensure predictable agent behavior, we enforce strict responsibility boundaries for each OpenSpec artifact. Agents tend to compress these phases into a single generation step; however, they MUST treat each artifact as a separate boundary:

- **Proposal (`proposal.md`)** answers **why**. It defines the purpose, scope, capabilities, and non-goals. It does NOT contain implementation details.
- **Specification (`specs/<capability>/spec.md`)** answers **what**. It defines the observable behavior, normative requirements (SHALL/MUST), and testable scenarios (WHEN/THEN). It does NOT contain implementation details or coding paths.
- **Design (`design.md`)** answers **how**. It defines the architecture, technical approach, decisions, and trade-offs.
- **Tasks (`tasks.md`)** answer **what work**. It is a checkable list of implementation steps, sequencing, and verification gates.

Agents MUST avoid bleeding implementation details into the Proposal or Specification, and MUST NOT introduce new behavioral requirements or scope changes in the Design or Tasks.

### Artifact Quality & Writing Guidelines

- **Mermaid diagrams:** Some Markdown previews clip long labels. Keep nodes, arrows, messages and notes short. Use `<br/>` at natural breaks where supported, and move longer explanations into adjacent prose. When possible, render at the intended reading width and check for clipped or overlapping text. Syntax validation alone can miss layout problems.
- **Proposal and proof handoffs:** Lead with a brief summary of intent, non-goals, what the player will see and any decision needed now. Link the detailed artifacts for reference. For visual decisions, identify the smallest useful interactive proof and what can wait until the owner sees it. At proof review, lead with where to look, what to try and the expected result. Keep the existing approval gates.
- **Focus on Observable Behavior:** Keep `proposal.md` and `specs/` readable and free of technical jargon. Do not list specific filenames, code imports, class properties, or store names in these files. Describe the system requirements in terms of what the user or developer observes and what behavior MUST be preserved.
- **Clearly Delineate Scope Limits:** Explicitly define "Non-Goals" early in the proposal to establish strict boundaries and avoid feature creep during refactoring.
- **Identify Testing Non-Determinism in Design:** If a design involves time, random generation, or UUID/ID allocation, the design MUST specify how these dependencies are injected or mocked so that unit tests remain fully deterministic.
- **Resist Premature Abstraction (YAGNI):** Do not design generic system facades, registry interfaces, or universal adapter signatures when only a single TTRPG system is implemented. If the abstraction is user-requested, document the user's long-term architectural intent in the vision documents (e.g., `docs/vision/system-design-notes.md`) and design roadmap rather than freezing it into premature present-day code API contracts.

### Defensive Architecture & Planning Heuristics

To ensure high-quality proposals and reduce implementation fallout, agents MUST apply the following heuristics during the Proposal and Design phases:

- **Dependency Hygiene:** When introducing third-party tools or dependencies, designs MUST explicitly specify how to avoid auto-generated boilerplate, telemetry, and default onboarding files. Pin versions strictly.
- **Test Environment Isolation:** When adding new testing frameworks or browser-backed tools, designs MUST explicitly define how they will remain isolated from the existing unit test configuration (e.g., separate config files, named projects) to prevent environment pollution.
- **Proof-of-Concept Depth:** When proposing a new pattern or tool, the baseline implementation tasks MUST include at least one stateful, interactive, or error-handling example (not just static "happy path" rendering).
- **Verification Gate Enforcement:** Proposals that touch dependencies, build tools, or E2E boundaries MUST explicitly include tasks to run the full suite of repository verification gates (`npm audit`, E2E, performance, coverage) before archival.

## Proposal Capabilities as Durable Vocabulary

Capabilities defined in the Proposal and Specification represent **durable repository vocabulary**—stable behavioral concepts that the system exposes—rather than implementation features.

- Capabilities identify stable behavioral concepts that future changes introduce, modify, or depend upon.
- Agents MUST NOT use Capabilities for implementation decomposition, source files, modules, APIs, frameworks, or other architectural details.
- Capability names should remain stable even if the underlying code is completely rewritten.

## Provider-Neutral Execution Guidance

Route work by required capability, reasoning depth, tools, and context—not agent name.

- An active agent meeting the task's minimum capability and reasoning recommendation should execute directly.
- Do not delegate solely because another agent is historically preferred.
- Use subagents only for concrete independent work where the benefit exceeds coordination and approval overhead.
- Obtain explicit user opt-in before delegation that may create additional approval prompts.
- If the current model is below the required tier, explain the mismatch and ask whether to switch or proceed.
- The active agent remains responsible for review, verification, reconciliation, and communication.

Use provider-neutral task labels such as:

- Minimum capability tier: Standard | Advanced | Frontier
- Reasoning depth: Low | Medium | High
- Task complexity: Simple | Moderate | Complex (workload assessment, not a model setting)

### Phase-Based Executor Recommendations

- In proposals and task-plan revisions, end `tasks.md` with `## Executor Recommendation`. Give the minimum capability tier and a compact table with working phase, actual task/gate boundary, one default reasoning level, task complexity, and a brief risk-based rationale.
- Map the owner's working sessions: initial apply to proof; discuss/evaluate proof feedback; implement ordinary proof revisions; resume apply after approval; final strategic review; and approved cleanup/archival. Combine or omit phases only when the change genuinely lacks them; do not invent human gates merely to populate the table.
- Recommend once per phase instead of mixing Medium/High across individual subtasks. Calibrate to the actual change: High may suit coupled persistence, ownership, or cross-view integration; Medium usually suits bounded feedback and revisions; Low may suit isolated settled edits. Do not mechanically prescribe High for all implementation or infer required capability from a provider/model name.
- State concrete escalation triggers, such as changed save boundaries, identity/source ownership, persistence, state/focus transitions, or difficult regressions. Ordinary visual feedback must not automatically inherit the highest effort. If final feedback reopens implementation, reclassify it instead of calling it archival cleanup.
- At proof/final-review handoffs, briefly state the recommended effort for the next phase and keep this table current when scope changes. This is advisory routing guidance, not a measured model-quality or quota guarantee; it never authorizes automatic model switching, delegation, or bypassing approval gates.

## Workflow & Communication Style

- **Default to Writing Files**: When updates to planning artifacts or code are needed, write the file updates directly to disk by default so they can be reviewed via git tooling between prompts. DO NOT stage (`git add`) changes yourself unless explicitly asked to (see [the git constraints section](#git-constraints)).
- **Use Structured Edit Tools**: Use the environment’s native structured patch or file-editing tools for ordinary repository changes. Do not use shell redirection, heredocs (`>`, `>>`, `cat <<EOF`), or disposable Python/Node scripts merely to create or modify repository files. If structured editing is unavailable or a large mechanical transformation is materially safer as a script, explain the exception, keep temporary helpers outside the repository when possible, remove any temporary artifacts before completion, and account for every untracked file with `git status --short`.
- **Prefer asking forgiveness over permission**: Do not halt to ask for confirmation or permission first unless there is a specific question about product requirements or architectural clarity that you need resolved.
- **Answer questions directly**: If the prompt is directly a question though, directly answer the question and ask the user if they'd like to proceed based on the answer.

## Review Workflows

The intent of our coding flows is to lean into agentic execution while heavily relying on human review of docs and particular gates. Since agents generate content quickly, you must provide concise, high-value summaries to accelerate the human's review and health checks.

When the user asks you to review changes (or proposal artifacts), specifically:

- Do NOT make any direct edits to the code during the review unless explicitly asked.
- Summarize the unstaged changes (include staged changes WHEN SPECIFICALLY REQUESTED).
- **Classify Findings:** Label each finding as **Blocking**, **Recommended**, or **Nit**. Base pass/fail only on Blocking findings. Recommended improvements may proceed during implementation or reconciliation, while Nits must not delay apply or archival unless they collectively obscure correctness or violate an explicit repository requirement.
- **Review Stability:** Batch reasonably foreseeable findings into the first review. On re-review, verify the requested corrections and resulting fallout without moving the goalposts; classify a newly discovered issue as Blocking only when it materially affects correctness, data safety, accessibility, approved scope, durable architecture, or a required workflow gate. When no Blocking findings remain, explicitly report **Pass** or **Pass with recommendations**.
- **Anticipate Setbacks:** Proactively identify possible execution hiccups. Compare the requested design or vision against the known capabilities and pitfalls of the recommended agent model (e.g., complex Svelte form extractions, scroll-locking, or tricky boundaries), and warn the human of where the agent might struggle.
- **Top 5 Highlights:** Provide a "Top 5" (or fewer, if there are fewer files) highlight list of the changed files. For each, include a brief explanation of _what_ changed and _why_, specifically focusing on files the user may want to review manually.
- Suggest commit message text should the user wish to proceed.

Otherwise, adjust your behavior based on the specific phrasing:

- **"Review the changes"**: Perform a standard code review. Look for correctness, logical errors, standard best practices, and include the Top 5 highlights.
- **"Strategically review the changes"** (or any phrasing indicating another agent wrote the code, or that a thorough analysis is necessary): Act as a strategic reviewer and synthesizer. Do all typical code review exercises but with an eye for scrutiny for cohesion in particular. i.e.:
  - **Assess Alignment:** Evaluate whether the changes remain coherent with the project's vision and the owner's explicit intent (as defined in `docs/vision/author-desires.md`, `docs/backlog.md`, or the specific OpenSpec artifacts).
  - Scrutinize changes for human and agent readability/maintainability foremost.
  - Where applicable (addressing ADR or openspec etc.)...
    - Verify if all proposed objectives and requirements were met.
    - Clarify what the next backlog item is after we finish review/archival.
  - Evaluate whether the current changelist and the next item reflect the short vs. long term vision as maintained by our backlog docs.

### User Feedback Semantics

- "nit": this is a nitpick, the user would like this to get addressed but if theres a good reason not to (code structure overhaul/full rewrite, implicates other parts of the system etc.) then feel free to push back with some rationale
- "pref": this is a subjective preference from the user. similar to a nitpick, but probably intended to change code org. if other parts of the system are significantly implicated then again feel free to push back, but expect that some re-writing could occur for these
- "q": shorthand for a "question". e.g. the user wants clarification or your opinion, please address these directly in the response. If crafting the response makes you think you should adjust the code feel free to do so, but dont feel obligated, particularly in cases where this seeks clarity. This doesn't mean you can't or necessarily shouldn't edit code. It simply means that the user has a question and needs that question answered.
- "d" or "desire": this is likely scope creep, but its a desire of the user. they'd like you to either accomodate it or account for the desire in the backlog as best befits you. You may push back and take no other action, but you will need strong rationale in this case.

Any or all of these may be combined with "/" delimiter in the user's prompt to help preface / categorize particular feedback. They should help you assess action and scope of your review response, but not fully dictate.

## Implementation Fallout & Reconciliation

After implementation, review material decisions, omissions, deviations, and verification discoveries before archive.

- Reconcile technical and workflow fallout into Design, Tasks, and maintainer documentation.
- Update Proposal or Specifications only when product scope, capability boundaries, or observable behavior changed.
- Treat ordinary implementation discretion as implementation detail; do not over-specify it retroactively.
- Keep the final post-apply user review/approval task open until the human has reviewed the resulting implementation and explicitly accepted it; agents may not close this gate through self-review.
- Do not archive while known material fallout remains undocumented or unresolved.
- Run `openspec validate` after modifying OpenSpec artifacts.
- Re-run affected verification after repository or implementation changes.

### Preferred Roles in Reconciliation:

- `codex`: report implementation fallout, apply approved technical reconciliation, update code and focused documentation, and run focused verification.
- `agy`: classify material fallout, review cross-artifact consistency, surface scope or architectural drift, and perform holistic pre-archive review.
- Human: approve changes to product scope, observable behavior, or architectural direction.

## Svelte 5 Agent Workflow

For Svelte component, route, reactivity, lifecycle, accessibility, or performance work, prefer the official Svelte AI tooling before relying on model memory. Svelte 5 differs enough from older Svelte patterns that agents should verify current syntax and recommendations against first-party docs.

- **Svelte MCP Tooling:** Use this repo's dev-only `@sveltejs/mcp` stdio server (also available through `npm run mcp:svelte`) when the client exposes MCP. The human setup steps for Codex CLI and other clients live in [README.md](README.md#optional-svelte-mcp-setup-for-coding-agents); do not assume that a registered server is exposed to the current agent session.

- **Fallback Documentation:** If MCP is unavailable, see if you can start it yourself, otherwise inform the user but read the official first-party docs for LLMs to proceed:
  - Svelte LLM docs: [svelte.dev/llms.txt](https://svelte.dev/llms.txt)
  - Svelte Kit LLM docs: [svelte.dev/docs/kit/llms.txt](https://svelte.dev/docs/kit/llms.txt)
- **Local Validation:** Always pair Svelte-tool findings with this repo's local gates (`npm run check` for Svelte diagnostics and `npm run lint` for formatting/ESLint). Keep Svelte MCP as a dev-only tool; do not move it to runtime dependencies.
- **Tailwind cleanup:** Before handing off edits to a `.svelte` file, check that file for Tailwind IntelliSense `suggestCanonicalClasses` diagnostics. If editor diagnostics are unavailable, use the installed Tailwind compiler’s `canonicalizeCandidates` with `src/app.css`. Apply equivalent suggestions (e.g. `border-(--color-surface-border)`) and explain any retained exceptions. Check generated CSS when the utility type or theme behavior is ambiguous. The standard check and lint commands do not cover this diagnostic.
