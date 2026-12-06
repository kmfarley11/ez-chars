## Context

BL-085 established independent field/note edits inside Detail; BL-089 added direct runtime booleans and stable text editors. The owner wants faster, clearer activation while retaining these tiers. The current code supports a bounded extension:

- `src/lib/ui/atoms/detail-label-button.svelte` already provides semantic label buttons, accessible dialog entry, and a dotted-underline treatment.
- `src/lib/ui/molecules/grid-primitive-field.svelte` owns runtime text/number drafts and the accepted immediate boolean path.
- `src/lib/ui/organisms/small-edit-dialog.svelte` owns one active draft, dirty-navigation resolution, notes, source navigation, and local Edit actions. Its value/pencil row uses `justify-between`; its reveal function scrolls only a heading with `block: 'nearest'`.
- `src/lib/ui/organisms/small-edit-scope.svelte` resolves selected entry keys into model fields. Edition adapters construct the field list independently of the shared dialog: `src/lib/systems/dnd5e-2014/editing/small-edit-adapters.ts` and `src/lib/systems/dnd5e-2024/editing/sheet-edit-session.ts`.

The owner reports that Stealth opens highlighted at the bottom of a broad dialog. Source inspection supports a nearest-heading explanation, but the exact edition, viewport, and browser remain unconfirmed. Preserve that distinction and the retest in [verify.md](verify.md).

## Goals / Non-Goals

**Goals:** Improve field discovery and local activation, reduce unrelated dialog content, show the selected field comfortably, and share behavior across both editions. Keep native selection/copy and the existing data-safety contracts. Judge both generic controls and their density on real sheets before rollout.

**Non-Goals:** See [proposal.md](proposal.md). In particular, no universal edit-first conversion, custom gesture menus, new save coordinator, new persistence shape, automatic derivation of authored values, or duplication of domain mutations in proof hosts. BL-087's new contextual rules content remains separate; existing notes/references/source commands must survive.

## Decisions

### 1. Share activation behavior while retaining the existing editor owners

Runtime text/number and all writable scalar read surfaces inside Detail open the existing local draft on deliberate activation. Detail entry on the sheet continues to open a reading context first. The runtime primitive and SmallEditDialog keep their respective commit, cancel, validation, and dirty-navigation responsibilities.

In Proof B, the same Detail row reserves space for the trailing pencil and the Save/Cancel pair across text, numbers, booleans and choices. Activating a choice opens its native editor without changing its value. For runtime Inspiration the shaded area extends the native checkbox label across the row, with Notes independently accessible.

Inspect existing base buttons, IconButton, read-field renderers, and scalar input components before extracting a small shared activation presentation/helper. Prefer a narrow reuse seam over two parallel event implementations, but do not force native checkbox/select inputs, record commands, or draft ownership into a universal field engine. The visual hit region is one field's displayed surface, excluding notes, pins, source links, and nested controls. Preserve the native runtime boolean exactly-once toggle contract.

Proof candidate A combines field-surface activation with a tiny persistent cue within the existing entry; candidate B compares a quieter field treatment and a pencil immediately adjacent to the value. For a Tier 2 sheet label, accessible wording explains that it opens details to edit; inside Detail or Tier 1 it identifies direct editing. A decorative cue adds no duplicate tab stop. Compare the candidates in existing story Controls, and do not pile an icon, underline, border, and repeated help text onto every field. A custom pencil cursor is not required.

Candidate B adds a shared hover hint (120 ms delay, visible within 500 ms) to selectable sheet values that have a Detail label. Each paired value names its own label. An activatable value inside Detail or Tier 1 identifies its local Edit action. The existing label and pencil supply keyboard and touch access.

**Proof B review refinement.** The selected cue retains its fast tooltip and visible keyboard action. Place the pencil at the trailing edge of the value row in Tier 1 and inside Detail. The value and intervening space accept a deliberate tap. Reserve equal room for reading and editing wrapped text, and match the Save and Cancel buttons. In the expanded notes disclosure, each existing note gets its own editable row and named pencil; Add note remains explicit. Source links, text selection and nested controls keep their own interactions.

**Tint and optional-value refinement.** Give the tappable reading area a quiet theme tint at rest, strengthened on pointer hover or keyboard focus. Keep it off plain selectable sheet values whose label opens Detail. Inside the proof's Detail editor, Save confirms an emptied optional text/number field. Optional choices and optional booleans offer a native Not set choice; zero and No retain their own meanings. Required fields retain their validation, and Cancel discards the draft. This replaces the separate Clear action in the proof.

**Proof A implementation seam.** The two story hosts provide a reactive cue choice. Outside those hosts it defaults to the existing controls. The shared pointer attachment observes completed gestures on selectable reading text. A sibling native Edit button provides the keyboard action and focus-return target. Notes and commands sit outside the attachment. The read-field renderer keeps its Detail label button, and ScalarEditInput only renders a draft after its existing owner starts one. This keeps both write paths and the native boolean control intact.

In the activation proof, Detail uses the same content-sized text editor as Tier 1 Conditions. A shared text layout aligns its reading value and draft. The long Name example keeps its compact sheet ellipsis. Its editor wraps by available width, keeps explicit Save/Cancel and replaces pasted line breaks with spaces. Multiline fields retain authored line breaks.

### 2. Selection safety is an explicit proof boundary

Use completed activation, not pointer-down, to begin editing. The implementation must distinguish deliberate selection, scrolling, cancellation, and independent descendant commands from activation. Scope any selection check to the relevant field and current interaction; unrelated or stale document selection must not disable editing elsewhere. Avoid global click handlers, blanket `preventDefault`, disabled text selection, pointer capture that impedes scrolling, or broad `touch-action` restrictions. Use real keyboard semantics and conforming shared touch targets; a visually tiny glyph is not a tiny interactive target.

Do not assume wrapping selectable text in a button makes text selection portable. Establish the native/semantic composition in the first proof and test real touch selection before propagation. Existing input behavior after edit entry, IME handling, multiline newlines, optional values, and explicit Save/Cancel remain intact. Switching to a second Detail editor must still pass through the existing dirty-work guard.

W3C's [pointer cancellation guidance](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) favors completed activation; [Pointer Events](https://www.w3.org/TR/pointerevents3/#compatibility-mapping-with-mouse-events) leaves gesture recognition and context-menu ordering partly browser-dependent. These support treating custom long-press/context-menu composition as deferred work, not a prerequisite for copying.

If native selection/copy cannot coexist reliably with the preferred hit region, stop at the first proof gate. Present the adjacent-control alternative; a visible Copy action is another possible scope decision, not automatic authorization to add clipboard infrastructure. Update proposal/spec/design/tasks coherently and obtain approval before adopting a behavior that differs from the proposed field-surface contract. Do not silently weaken selection requirements or call a failed preferred candidate complete.

### 3. System-owned context selection, shared rendering

Use existing model construction and entry-key mapping to select meaningful field contexts. First inventory each sheet entry, its model fields, notes, and commands. Add only the metadata or adapter composition needed to choose a subset or coherent group. Shared UI must not infer RPG relationships from labels, path prefixes, field count, or edition identity.

| Entry family                                                      | Starting context                                                                                                       | Preservation boundary                                                                     |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Individually displayed skill/save                                 | That skill/save's authored values, proficiency state, and notes; useful related read-only context if already available | Preserve edition-specific proficiency semantics and note attachments; no unrelated roster |
| Ability score/modifier                                            | The pair together                                                                                                      | Co-presentation does not create a collective Save or imply either value is computed       |
| Singular profile/background or reference value                    | Selected field plus meaningful related context/notes                                                                   | No lost optional-field or note-only entry                                                 |
| Coherent pairs such as spell slots                                | The existing logical pair                                                                                              | Retain supported independent or genuinely coupled validation contracts                    |
| Spell, equipment, class, feature, trait, or runtime-action record | Coherent record Detail                                                                                                 | Keep identity, record notes, eligible lifecycle/source commands, and special editors      |

This table is a starting composition policy, not permission to split every dialog. Inspect both edition implementations before mapping a family. Existing special class/scratchpad models, absent values, record IDs, derived displays, and source navigation must not be reduced by a generic array slice. In particular, the 2024 combined proficiency field can coexist with retained notes on an earlier Expertise field: narrowing must preserve that route even when it has no value editor.

Any field omitted from one context still needs a reachable sheet entry or an explicit justified fallback. Record note-only and command-only access in the coverage inventory. Unknown/unmapped contexts retain their complete current model until mapped; do not guess a destructive subset. Before normal rollout, resolve all in-scope entry families and record intentional broad record contexts. No mandatory new navigation level or universal schema registry is introduced.

### 4. Reveal the whole selected field within the dialog scroll owner

Measure the selected field region, not only its heading. After the dialog layout is ready, center a fitting region within the visible scroll body, clamped to its scroll limits. For a taller region, show its beginning and reachable local edit action. Account for sticky dialog chrome and available phone space rather than using the document viewport as the scroll owner.

Move focus to the relevant named context with `preventScroll` after placement. Keep field highlight and dirty-navigation behavior. Perform reveal on deliberate entry/target changes, not on every input, validation update, or resize; subsequent user scrolling and typing win. Preserve underlying sheet position and the dialog's existing source/reference Back restoration. Do not stack a second modal or add a second competing focus trap. Physical keyboard-open behavior belongs in the proof, not an assumed headless result.

### 5. Two proofs before normal-sheet propagation

**Proof A — activation and discoverability:** Extend the existing Tier 1 and Tier 2 sandboxes through opt-in shared behavior. Include real drafts, rejected saves, notes, and long/selectable text. Compare the two cue treatments while keeping ordinary routes unchanged. Owner approval of task 2.1 selects the interaction treatment and unlocks context work, not normal rollout.

**Proof B — dialog scope and sheet density.** Use one temporary Page option in the production-backed canonical stories and both application routes. Storybook Controls and an explicit app query enable the same option. Opening a route without the query uses the ordinary baseline. The query lets the owner try the proof on a phone and lets application Playwright projects verify saves across reloads. Keep the option out of character data. Document the exact URLs and identify the active treatment using the existing compact proof notice.

Use representative and saturated 2014/2024 examples to check Stealth, an ability pair, long profile text, and a spell/item record in context. The cue may need density refinement after proof A; substantive changes must be rechecked against proof A's selection/accessibility evidence. Approval of task 4.1 unlocks normal rollout only for the accepted design. Concrete story names, task prompts, and evidence live in [verify.md](verify.md); no Storybook play functions or stories per gesture/device.

Both proofs can reject a candidate. Revise the bounded plan or explicitly defer a broader design; do not expand into all-fields-edit-first to satisfy a checklist. Reconcile continuing friction into the backlog with its observed trigger.

### 6. Preserve data and test at the owning layer

Keep full-candidate validation, latest-state/stale-target checks, independent note/value commits, optional absence, creation boundaries, and source identity in existing edition adapters. An activation or context change must not introduce domain writes. Use stable maintained fixtures and existing test scaffolding; no new time, random ID, or gesture-duration service is required. Browser checks should wait on observable state rather than fixed sleeps; stub existing ID allocation only where a creation regression actually needs it.

Use Node Vitest for pure activation decisions, draft transitions, adapter context membership, and note/command reachability. Existing server-rendering tests can check initial markup. Exercise live pointer events, selection, keyboard focus, dirty switching, and single activation in the opt-in stories with Playwright under `tests/catalog`. Use application Playwright projects for proof B and rollout, including persistence after reload, sheet-position restoration, notes/source navigation, and relevant Chromium, Firefox, WebKit, and mobile flows. Record physical iPhone results separately. Run the existing Chromium performance baseline at final rollout for saturated sheets.

The existing catalog Playwright configuration is Chromium-only (light/dark). Before proof A, use that for repeatable opt-in sandbox behavior and manually inspect the stories in Firefox/Safari; label any unavailable evidence. Automated cross-browser coverage of the new behavior begins with proof B's opt-in app composition through the existing application projects. Do not expand the catalog test infrastructure solely to make the first proof appear cross-browser automated.

### 7. Durable rationale and ownership

This is a full OpenSpec change because activation, selection, focus, and context composition interact. It changes the existing `character-sheet-editing` capability; accessibility requirements remain inherited rather than duplicated. Amend [the three-tier interaction ADR](../../../../docs/decisions/2026-09-12-use-three-tier-read-first-sheet-interactions.md) with the proposed direction now and the accepted result after proof review. Preserve approved behavior as operative until rollout; the new policy is proposed, not retroactively implemented. It fits the author vision of shared interaction ergonomics with system-owned nuance and creates no new playtest prerequisite.

## Risks / Trade-offs

- **Larger targets interfere with selection or scrolling** → prove gesture separation first on native controls and physical phone; use the explicit revision path instead of fragile hidden gestures.
- **A pencil on every label creates visual noise or implies immediate editing** → compare compact cues, preserve accurate action names, and judge saturation in proof B.
- **Narrow contexts lose notes, sibling values, or source commands** → entry-to-context coverage inventory and adapter tests; preserve coherent records and intentional fallback access.
- **Centering moves the sheet or fights the mobile keyboard** → constrain the scroll owner, avoid repeated reveal, and verify selected-region visibility and focus on physical hardware.
- **Owner familiarity masks discoverability problems** → use task-oriented prompts without explaining the gesture first; record prior familiarity and seek a new-user check if available, without making recruitment a new gate.
- **Proof-only code diverges from production** → shared opt-in implementation, real edition adapters, baseline/proof parity checks, and removal of temporary flags at rollout.

## Migration Plan

No stored-data migration. Build opt-in shared controls, obtain proof A approval, compose opt-in canonical contexts, obtain proof B approval, then enable the accepted default across both editions. Remove proof switches, temporary comparison code, and disclaimers while retaining useful generic and canonical stories. Rollback returns activation/context defaults to the existing presentation without data conversion; never revert already committed user edits. Final integrated review and explicit owner approval precede spec sync and archival.

## Open Questions

These are proof decisions, not blockers to starting the first batch:

1. Which compact visible cue is understood without clutter on phones and saturated sheets? Start with the small in-target cue; compare the quieter adjacent-pencil treatment.
2. Can expanded text activation preserve native selection on actual iPhone browsers? Prefer native selection; failure triggers an explicit alternative/spec revision at proof A.
3. Does the skill-local context preserve enough useful related information? Start with the skill's own values/proficiency/notes, keep score/modifier together, and assess additional context at proof B.
4. Does centering remain comfortable for long fields and keyboard-open phone layouts? Start with clamped whole-region centering and tall-region start alignment; adjust within the visibility contract.

Custom gesture menus and a universal edit-first layout remain backlog hypotheses. A later design is triggered by observed residual friction after these bounded changes, not by uncertainty alone.
