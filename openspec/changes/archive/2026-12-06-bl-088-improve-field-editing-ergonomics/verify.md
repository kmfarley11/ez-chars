# BL-088 verification

**Final review · task 6.2.** Run `npm run dev -- --host 0.0.0.0`. Use the [ordinary 2014 saturated sheet](http://localhost:5173/ez-chars/charsheets/5e?id=char-5e-2014-saturated) or [Mira’s 2024 sheet](http://localhost:5173/ez-chars/charsheets/5e2024?id=char-5e-2024-representative).

- **Skill or save · either edition.** On Mira, hover **Roll modifier: +6** beside Arcana. Open Arcana and check that the modifier heading starts with “(Optional)” and its value reads +6. Both explain that this is the optional total added to the d20. In Stealth, save a modifier, cancel a second edit and reopen to check the saved value.
- **Ability score and modifier.** Mira’s Intelligence reads **18** and **+4** on the sheet and in Detail. Edit the modifier to see the numeric input **4**, then cancel.
- **2024 · on your phone.** Toggle Heroic Inspiration, then open Notes. In Level 1 spell slots, tap Used, type a temporary number and cancel. Check that the controls stay beside the input. For native selection, long-press Appearance text in Detail and copy a word before tapping to edit.

**Rollout evidence · 2026-11-29.** Ordinary routes and canonical stories now share the same field controls and edition adapters. Initial Chromium failures exposed a changed accessible name on collection commands and obsolete group-dialog expectations. The shared label now honors caller-supplied names. A catalog run also exposed an opening-frame focus race when an edit started immediately. The dialog now yields focus to an interaction already underway. The early-edit and row-alignment checks passed 12 repeated runs across both themes.

The final smoke run passed diagnostics, lint, 407 unit tests, 111 Chromium app checks (5 project skips), and 115 Storybook checks. The production build, all 52 catalog checks, Chromium scroll baseline and strict change validation passed. The targeted cross-browser rollout run passed 41 checks (4 project skips). After the focus fix, 12 focused checks passed across Firefox, WebKit and emulated mobile Chrome. Physical-phone native selection and keyboard feel remain owner evidence.

**2026-12-06 · Skill and save wording.** During 2024 Stealth review, the owner read “1 Bonus” as a possible extra proficiency entry. Both sheets now call the value **Roll modifier**. Mira’s Arcana is a concrete example: her recorded 6 already includes her +4 Intelligence modifier and +2 proficiency bonus. Hover the recorded total or open the skill to read the explanation. Leaving the total empty still lets a player record proficiency.

The smoke gate passed with clean diagnostics and lint, 407 unit tests, 111 Chromium app tests (5 project skips), and 115 Storybook checks. Both editions also passed the focused Stealth checks in Firefox, WebKit and emulated mobile Chrome (6/6). The light/dark catalog reset checks passed (6/6), as did strict change validation.

**2026-12-06 · Optional modifier and sign.** Both editions prefix the dialog heading with “(Optional)” and display a positive roll modifier with a plus sign on the sheet and in Detail. Chromium verified that +8 reopens as the numeric input 8 and survives reload. Unit coverage includes zero, negative and absent values. The smoke gate passed (408 unit, 111 Chromium with 5 project skips, 115 Storybook), plus all 6 targeted catalog checks.

**Archived 2026-12-06.** The owner approved the normal-sheet rollout after reviewing the signed modifiers. The final smoke gate passed (408 unit tests, 111 Chromium app checks with 5 project skips, and 115 Storybook checks). The editing capability and all 22 active OpenSpec items passed strict validation.

## Historical proof B instructions

The owner approved the opt-in proof on 2026-11-29. The proof switch and notice have since been retired. The following original steps identify what was reviewed.

**Proof B · task 4.1 · real-sheet review.** Run `npm run dev -- --host 0.0.0.0`. Open the [2014 saturated sheet](http://localhost:5173/ez-chars/charsheets/5e?id=char-5e-2014-saturated&fieldEditingProof=1) and [Mira’s 2024 sheet](http://localhost:5173/ez-chars/charsheets/5e2024?id=char-5e-2024-representative&fieldEditingProof=1). Look for the orange **Field editing proof** notice. Remove `&fieldEditingProof=1` for the ordinary sheet. On your phone use Vite’s Network address.

- Open **Stealth** by its label. Can you see its proficiency and bonus immediately? Save a bonus, cancel a second edit, then close. Check your sheet position and open a different skill.
- **Tint and Clear retest:** On Mira, compare Current HP, the Species value inside Detail, and its expanded note row with the surrounding read-only content. In Species, delete the text and Cancel; “Human” should remain. Repeat and Save on a disposable example; the value should be absent and the species note should still open.
- **Polish retest:** In Mira’s Species dialog, check that the pencil is centered beside “Human.” Toggle **1 note** with a tap or Space. The chevron points down when hidden and up when shown. Tap the note text, cancel, then follow its source and return.
- On Current HP and inside Appearance, tap the empty space before the right-hand pencil. Check that Save and Cancel match in size and that a long Appearance keeps its pencil near the first line.
- Open **DEX Save** and tap its proficiency value. Its native editor should open, keeping the recorded value until Save. In **Level 1 spell slots**, tap Used and Max in turn at phone width. Save and Cancel should fit beside each input. In Live state, tap the shaded space beside Inspiration to toggle it, then tap Notes and confirm the flag stays put.
- On Mira, try **Species → 1 note** and **Quarterstaff strike → View source → Back**. On your phone open **Appearance**, edit a long value, scroll with the keyboard open, and cancel. Watch for unwanted scrolling or a lost selection.

For disposable data, run `npm run storybook -- --host 0.0.0.0` and open [2014 Saturated](http://localhost:6006/?path=/story/systems-d-d-2014-character-sheet--saturated&args=fieldEditingProof:true) or [2024 Representative](http://localhost:6006/?path=/story/systems-d-d-2024-character-sheet--representative&args=fieldEditingProof:true). The `fieldEditingProof` Control toggles the same Page option. **Reset example** restores the fixture. App URLs use saved character data, and edits there persist.

## Proof A — approved adjacent cue

**Long Name retest (2026-11-22).** The owner reported having to hunt horizontally for the end of a wrapped name after entering Edit. Open the Tier 2 link below at phone width, open Name, tap the long value and change its last word (“road”). Save, reopen and try Cancel. The same lines should stay visible on entry, with no sideways scroll. A pasted line break becomes a space in Name. Conditions accepts real newlines.

**Adjacent cue comparison (2026-11-24, owner selected adjacent).** [Open adjacent](http://localhost:6006/?path=/story/design-system-organisms-read-first-detail--independent-edits&args=cue:adjacent;longText:true) · [Compare surface](http://localhost:6006/?path=/story/design-system-organisms-read-first-detail--independent-edits&args=cue:surface;longText:true).

- On desktop, hover Name and then each number in **Load**. Its field-specific hint should appear within half a second. Hover the hint, dismiss it with Escape, then open **Capacity** using its label and hover the editable number for “Edit Capacity.”
- On a phone, try changing Capacity before Quantity using the visible labels alone. Decide whether the adjacent treatment is discoverable enough to take into the real-sheet proof.

**Hover-delay report.** In the adjacent proof, the owner reported that hovering a value took seconds to reveal its hint. The previous proof used native HTML titles. Retest at the same story link using the steps above. The accepted maximum is under 500 ms from pointer entry.

### Try these two stories

- [Tier 1 · annotated multiline](http://localhost:6006/?path=/story/design-system-molecules-edit-first-fields-tier-1--annotated&args=cue:surface;kind:multiline). Drag across a few words and copy. Then tap the value, add a line and cancel. Try the separate notes button. Switch `kind` to `number` or `boolean`, and compare the two cues. Look for a jump in height or a second activation on tap.
- [Tier 2 · supply details](http://localhost:6006/?path=/story/design-system-organisms-read-first-detail--independent-edits&args=cue:surface;longText:true). Try “change the name, then change the quantity” before reading any instructions. Open a field, edit its value, then select another value while the draft is dirty. Try Keep editing and Discard. Save or Cancel should leave you in Detail with focus on that field. Enable **Reject example saves** before opening Detail to try recovery.
- **Keyboard and phone.** Tab to the same actions and use Space or Enter. On your phone, scroll starting over the value, long-press to select and copy, then tap a different value. Report any unexpected editor, jump, lost selection, or hard-to-find action. If a new reviewer was available, distinguish their first impression from yours.

**Decision for 2.1.** The owner chose the adjacent pencil and the fast hover tooltip for both real-sheet examples.

Run `npm run storybook -- --host 0.0.0.0`. On a same-network phone, replace `localhost` in either link with the computer's LAN address from network settings. For a missing value or rejected runtime save, use the Tier 1 `absent` and `rejectSaves` Controls. [Tasks](tasks.md) · [Editing requirements](specs/character-sheet-editing/spec.md).

## Original report and reproduction — Stealth visibility

**Owner report, 2026-11-06:** clicking Stealth opens a broader dialog, highlights Stealth, but places it at the bottom, making the surrounding editing task hard to follow. Exact edition/character, device, OS, browser, viewport, and timing were not supplied for this report. There was no reported error message. Do not substitute earlier iPhone PDF-report details for this report.

**Agent source inspection, 2026-11-06:** `small-edit-dialog.svelte` reveals the registered field heading with `scrollIntoView({ block: 'nearest' })` and then focuses without scrolling. This supports the placement hypothesis; it is not an agent browser reproduction.

**Suggested reproducible setup, to confirm during apply:**

1. Run `npm run dev -- --host 0.0.0.0`. On a same-network phone, use Vite's printed Network address; otherwise use localhost. Record the actual device/browser/version and viewport, without committing a private IP.
2. Open `/ez-chars/` and load a maintained example via the existing application fixture workflow if needed. For the 2014 saturated example, use `http://<dev-host>:5173/ez-chars/charsheets/5e?id=char-5e-2014-saturated`. For 2024 Representative use `/ez-chars/charsheets/5e2024?id=char-5e-2024-representative`. These are proposed fixtures for retest, not an assertion about the owner's original character. Do not clear valuable local characters to seed a test.
3. Navigate to Abilities & Proficiencies, scroll until Stealth is visible, and activate its read-first label. Observe the selected heading, value, local edit action, unrelated fields, and underlying sheet position.
4. Record whether the selected field lands at the lower edge, requires additional scrolling, or moves the sheet. Repeat at desktop and phone widths, then with the proposed proof enabled once its option exists.
5. **Post-fix expectation:** Stealth opens its relevant context. A fitting selected region is centered where scroll limits permit. A tall field opens at its beginning with the selection highlight and an accessible local edit action. Close restores the invoking context. Repeat in a long record to exercise the reveal behavior even when the narrower skill dialog fits entirely.

Append dated agent reproduction and owner retest results here; preserve the original report if navigation later changes. Physical iPhone selection, native copy menus, and keyboard effects require actual-device review. Unavailable Android hardware remains an explicit coverage gap, not a claimed pass.

## Entry/context coverage inventory

| Sheet entry                                                 | Ordinary-sheet context and retained access                                                                                                                                                                                                                         |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Skills and saves, both editions                             | The selected check’s proficiency and authored bonus. 2014 skills retain a separate Expertise editor. 2024 uses its combined proficiency control and preserves existing legacy Expertise notes in a note-only row. Neighbouring checks have their own sheet labels. |
| Ability score/modifier and spell-slot used/max              | One ability or one slot level. Each leaf retains its editor, note binding and existing validation. Missing values stay absent until saved.                                                                                                                         |
| Profile, roleplay and reference stats                       | The selected ordinary scalar with its notes and edit permissions. 2014 roleplay entries resolve through their existing virtual keys. Existing derived-only values keep their read-only contract.                                                                   |
| Classes and scratchpad                                      | 2014 keeps its guarded class model with Add/Remove and its scratchpad model with note-specific entry keys. 2024 keeps individual ID-backed class and quick-note records and their collection controls.                                                             |
| Spell, equipment, feature, trait and runtime-action records | The complete record retains its eligible remove, note, source inspection, refresh and Back actions. Selection does not split these records.                                                                                                                        |
| Remaining entries and fallback                              | Casting, currency, class/record operations and other unmapped entries retain the existing model. Section-level requests and unrecognized keys fall back to the full model. Entry-key resolution and validation remain with the edition adapter.                    |

## Proof B evidence · 2026-11-25

- The same Stealth entry opened the broad ability group on ordinary routes and its own proficiency/bonus context with the query enabled. Both editions retained a saved bonus after cancelling a second edit and reloading. Keyboard Close returned focus to the invoking label at the original sheet position.
- A 60-line Appearance field opened at its first line with the pencil visible. Dragging across the text selected it without starting an edit. The lower-field catalog check measured centering against the dialog body and its actual scroll limits. A review iteration moved the pencil up from the middle of the wrapped value.
- `npm run verify:smoke` passed on Node 22.23.4 with clean diagnostics and lint, 407 unit tests, 107 Chromium application passes (5 project skips), and 115 Storybook checks. The Storybook runner emitted its SvelteKit transform-hook advisory and exited successfully.
- All 16 focused application journeys passed in an isolated single-worker run across Chromium, Firefox, WebKit and emulated mobile Chrome. An earlier overlapping run lost two Firefox journeys during dev-server reconnects. The isolated rerun used the same assertions. Catalog browser checks passed 52/52 (activation, runtime types, canonical hosts), with all 14 activation checks repeated after final alignment. Strict BL-088 validation passed.
- Physical-phone keyboard movement, native touch selection and perceived cue density remain human observations for task 4.1.

**2026-11-25 · Trailing controls and editable notes.** The owner reported a larger Cancel icon in the Tier 2 text editor and requested trailing pencils once the row supported activation. At 390px and 1000px, the catalog test measured equal Save/Cancel dimensions and verified that tapping blank space before the pencil starts editing. On Mira, tapping the note, cancelling, editing with the keyboard, saving, inspecting its source and returning focus passed across Chromium, Firefox, WebKit and emulated mobile Chrome. All 20 focused app journeys passed. All 16 light/dark activation checks passed in an isolated rerun after an earlier catalog reload interrupted one case. The smoke gate passed (407 unit, 108 Chromium app with 5 project skips, 115 Storybook).

**2026-11-25 · Tint and optional-value retest.** Mira’s Species value survived Cancel; saving it empty removed the value and preserved its source note after reload. The Quarterstaff test verified zero, No, and Not set separately and rejected an incomplete numeric token. Both journeys passed in Chromium, Firefox, WebKit and emulated mobile Chrome. The smoke gate passed (407 unit, 110 Chromium app with 5 project skips, 115 Storybook), as did all 16 light/dark activation checks and strict change validation. Tint strength on a physical phone remains for owner review.

**2026-11-25 · Pencil alignment and notes disclosure.** Light and dark catalog checks measured the short value and pencil centers within 1 CSS pixel at 390px and 1000px. The tall-field and note disclosure journeys passed in Chromium, Firefox, WebKit and emulated mobile Chrome, including keyboard collapse and focus retention. The smoke gate and strict change validation passed.

**2026-11-25 · Proficiency, spell slots and Inspiration.** The owner found pencil-only proficiency rows, spell-slot actions appearing below the input, and a partly shaded Heroic Inspiration field. With the proof enabled, the app checks opened Stealth proficiency by value in both editions, measured Used and Max within 1 CSS pixel of their reading height at 360px, and toggled Inspiration from beside its Notes button while preserving separate note access. All four journeys passed in Chromium, Firefox, WebKit and emulated mobile Chrome. All 16 light/dark field-activation catalog cases, the full smoke gate and strict change validation passed.

## Evidence and approvals

| Date       | Evidence                                                    | Result                                                                                        |
| ---------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 2026-11-06 | Owner exploration + source inspection                       | Report and hypothesis recorded above; no agent browser reproduction or new implementation yet |
| 2026-11-06 | Proposal validation: `npx openspec validate --all --strict` | 23 specs/changes passed; validates artifacts, not application behavior                        |

**2026-11-21 · Proof A**

- `npm run verify:smoke` passed on Node 22.23.4 with zero Svelte diagnostics, clean lint, 405 unit tests, 103 Chromium application passes (5 project skips), and 115 Storybook checks. Two earlier development-server runs timed out in different flows while other work was in progress. An affected trace showed Vite reconnecting during interaction. The isolated full rerun passed with the original assertions and timeouts.
- `npx playwright test --config playwright.catalog.config.ts field-activation runtime-types` passed all 28 Chromium light/dark cases. The four new interaction cases also passed in each installed desktop Chromium, Firefox and WebKit engine (12/12). The agent visually inspected the rendered Firefox Tier 2 and narrow WebKit Tier 1 examples. Native Safari, physical iPhone/Android selection menus, pinch/scroll gestures and first-time human discovery remain unverified.
- All five edited Svelte components passed the official autofixer and strict BL-088 change validation passed. See the [verification guide](../../../../docs/verification.md) for the repository gates.

**2026-11-22 · Long Name revision.** At a simulated 360px width, the wrapped Name value and editor matched in width, height and vertical position. Editing the final word, growing/shrinking, Save, Cancel and line-break handling passed in Chromium, Firefox and WebKit. The focused Chromium catalog run passed 30/30 and the three-engine geometry run passed 9/9, including Tier 1 Conditions at 390px and 1280px. The repository smoke gate passed (405 unit, 103 app, 5 project skips, 115 Storybook), and strict change validation passed. A physical phone retest remains pending.

**2026-11-24 · Adjacent hints.** All 12 Chromium catalog cases passed across light and dark. The paired-value check verified the individual native title text, selectable reading surface, keyboard Detail entry and focus, and direct Edit action inside Detail. Browser-rendered tooltip timing and phone discoverability remain owner review items. The smoke gate passed (405 unit, 103 app, 5 project skips, 115 Storybook). Strict change validation passed.

**2026-11-24 · Hover-delay retest.** With a 120 ms timer, the browser-frame check on Name measured 241 ms in Chromium, 233 ms in Firefox and 227 ms in WebKit. All three met the under-500-ms criterion in that run. All 12 light/dark field-activation cases and the full smoke gate passed (405 unit, 103 app with 5 project skips, 115 Storybook). The owner subsequently approved the adjacent cue and fast tooltip at task 2.1.

| Human checkpoint                     | Status                                                                |
| ------------------------------------ | --------------------------------------------------------------------- |
| Proof A — task 2.1                   | Approved 2026-11-24. Owner selected adjacent pencil and fast tooltip. |
| Proof B — task 4.1                   | Approved 2026-11-29 after owner verification                          |
| Final normal-sheet review — task 6.2 | Approved 2026-12-06 after final modifier review                       |
