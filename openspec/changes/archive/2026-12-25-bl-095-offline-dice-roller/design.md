# BL-095 — Offline dice tray design

## Context

See the [proposal](proposal.md) and [dice requirements](specs/dice-rolling/spec.md). The [BL-072 F04 comparison](../../bl-072-harden-playtest-readiness/verify.md#inline-roll-readability) showed full 2014 action descriptions on phones at the cost of taller rows. The [left outline](../../../../src/lib/ui/organisms/sheet-navigation.svelte) can itself scroll. [Rules](../../../../src/lib/ui/molecules/sheet-rules-shortcut.svelte) occupies the right edge. One more floating control can obscure the last action on a short screen.

## Goals / Non-Goals

Keep one app-owned roller independent of character schemas, sheet calculations and saves. Reuse the same tray in the proof and product. Leave action wording, compact sheet work and the BL-072 decision log with their owners. No new dependency, persistent preference, remote embed or service worker strategy is needed. No new ADR is proposed.

## Decisions

### One local result per activation

Keep a small pure roll function and the tray in `src/lib/dice/`. Restrict side counts to the seven supported values. Take a random sample function defaulting to the platform's `Math.random`. Map each sample in [0, 1) to one of the equal intervals for faces 1 through N. Call once per die. Keep the die, values and increasing roll number in component memory. Never wait for animation events to commit or generate a result.

After basic review, keep the sequence number in the polite accessible status only. Show “Rolled d20” beside the value and alternate the shaded facets of a small die on each activation, including with motion disabled. Key only the result content by roll number so a newer roll replaces any active CSS animation without moving button focus. Use a die icon on the trigger, an X while open and a second close control inside the tray. Both controls use BaseButton directly because OpenCloseToggleButton supports menu icons and chevrons but has no slot for dice artwork or a reminder.

Inject scripted samples in Vitest and the playground for endpoints, repeated faces and rapid die changes. Use fake timers or controlled animation completion for interruption tests. Browser tests assert ranges and visible state without assuming successive numbers differ. A library or physics engine would add offline weight without improving these checks.

### A tray beside the reading surface

Mount [DiceSurface](../../../../src/lib/dice/dice-surface.svelte) on Home and inside each valid sheet's existing character key. The route already guards the system and ID. Reusing that boundary avoids repeating the lookup and resets temporary state when the player changes characters, even within one system. The [shared layout](../../../../src/routes/+layout.svelte) exposes the visible header height using Svelte's window scroll position and the measured header. Use that space to bound the sticky outline above the lower-left trigger. Reserve enough end space for the final row to scroll above the tray.

Use [BaseButton](../../../../src/lib/ui/atoms/base-button.svelte) and a labeled native auto popover with ordinary die buttons. Follow [MenuButton](../../../../src/lib/ui/molecules/menu-button.svelte) and its [stories](../../../../src/lib/ui/molecules/menu-button.stories.ts) for light dismissal, positioning fallback and Escape focus recovery. [MenuItemButton](../../../../src/lib/ui/molecules/menu-item-button.svelte) closes on every command, which prevents repeated rolls. A modal tray would block sheet scrolling. Keep controls at least 44 by 44 CSS pixels on coarse pointers. Avoid scroll listeners, page dimming and scroll locks. Check that a swipe scrolls and a deliberate outside tap dismisses.

### Resolve dialog-only reading in the proof

Try Tamsin, Mira and Vale against the latest BL-072 build. Inspect a choice found only through Browse as well as the primary move. Prefer existing inline access, including filtering to an action whose complete roll is then visible. Do not assume the 2014 fix covers the other systems. For example, [Shadowdark capabilities](../../../../src/lib/systems/shadowdark/pages/sheet-contents.svelte) currently pass descriptions as search text.

Vale's Longsword strike and the Browse-only moves confirmed the need for a reading host. [DialogShell](../../../../src/lib/ui/molecules/dialog-shell.svelte) confines modal focus, so raising the page button's stacking order cannot provide access. The sheet supplies a [reading tool](../../../../src/lib/ui/molecules/reading-tool.ts) through Svelte context. Browse and read-only Detail request it. The page trigger hides behind a modal and the active reading dialog renders its own copy with the same pin preference. Results stay local to each tray. Escape dismisses the tray first and returns focus inside the dialog. Editors, confirmations and the PDF reader keep their existing controls.

On portrait phones, place the tray above the footer and let the filters scroll with the list so the player can bring the final action into view. On short landscape screens, place the tray and dialog side by side. The [review guide](verify.md#integrated-and-offline-checks) records the obstruction that prompted this adjustment.

### Prove interaction before styling

1. **Basic review.** One Dice Tray Playground story uses representative scrollable action content, the navigation footprint, plain die labels, instant single rolls and no quantity controls. Compare a lower-left trigger on phone and desktop. Verify context and clearance before changing the visual treatment. Stop for explicit approval.
2. **Optional review.** On request after the first approval, use controls in the same story for compact versus expanded footprint, text versus labeled local SVGs, instant versus number reveal or brief spin/tumble, and an optional last-result reminder on the collapsed button. Try a bounded same-die count starting at one, for example 1–10, reset on dismissal. Show each face and the sum. Test rapid rerolls and reduced motion. Stop for the owner to select what ships. Keep experiments out of the product unless chosen.
3. **Rollout.** The owner can explicitly choose the plain version at the first review and waive the second round. Record that decision in [verify.md](verify.md). Otherwise wait for the second approval. Remove unused experimental branches from production. Bundle art and styles through the app build so the [offline inventory](../../../../src/lib/offline/build-inventory.js) includes them without a separate download.

## Risks / Trade-offs

- **Obscured text or navigation** → Check the last action, outline, Rules and keyboard focus with the tray open. Use the smaller footprint if needed.
- **Stale or ambiguous feedback** → Cancel earlier effects on reroll, dismissal or navigation. Bypass motion for reduced motion and keep the numeric feedback intact.
- **Competing playtest work** → Keep [BL-095](proposal.md) separate. Follow the [current sequence](../../../../docs/backlog.md#next-recommended-sequence) for actual scheduling. Preserve the compact sheet comparison's priority and the final offline rehearsal.

## Migration Plan

No character or storage migration. Integrate the selected version through the normal static release process. For rollback remove the tray mounts and related layout allowances in a compatible build. Preserve the current character readers and offline update policy. Rehearse the combined build before handoff. Neither this proposal nor either proof authorizes deployment or approves BL-072.
