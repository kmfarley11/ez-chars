# BL-095 review guide

**Planning only.** No roller has been built or approved. Record each run with date, revision, viewport, browser or device, observed behavior and retest. Keep owner decisions separate from agent checks.

## Switching between changes

At proposal time `7b82ebd` contains the BL-072 F04 phone revision. Its owner review is still open. Before implementation, check the [current sequence](../../../docs/backlog.md#next-recommended-sequence) and [BL-072 round log](../bl-072-harden-playtest-readiness/verify.md#round-log). Record the actual paused task, build and next prompt when switching. Do not infer approval from a switch. The compact sheet comparison takes priority over dice.

## Story sandbox

- **Application / Dice Tray Playground** (planned). Run `npm run storybook`. Use this one story at 360 × 800, short landscape and desktop widths. Provide scrollable action examples and a way to repeat the same result.

## Basic review

- Scroll to Tamsin's Fire Bolt. Open Dice and tap d20. Can you see the +5 attack and read the result? Tap d10 for the 1d10 damage. Apply the modifier yourself.
- Leave the tray open. Scroll to another move and bring the last row above the tray. Check the outline, Rules and the bottom edge. Try a short screen and check for missed taps.
- Roll the same number twice. Confirm visibly and by announcement that the second tap worked. Try each die, then rapidly switch from d20 to d6.
- Tab to Dice, open and roll by keyboard. Escape should return focus to Dice without a page jump. Reopen and tap outside. Distinguish a scroll gesture from dismissal.
- Inspect Mira's Fire Bolt, Vale's Longsword strike and an action outside the preview on the current sheets. Note any information found only in Browse or Detail. In that case, try the matching reading context in the proof. Confirm the roll stays readable and Escape closes the tray first.

**Owner decision — pending.** Record revisions or explicit approval to explore options or to integrate the plain version directly. Record any dialog-only case and its proposed resolution before rollout.

## Optional design review

Reuse **Application / Dice Tray Playground**. If the owner chose direct integration, record the waiver here and skip these comparisons.

- Compare the plain labels with labeled silhouettes and the compact tray with a larger result area. Which leaves the move easiest to read?
- Try instant results, a number reveal and a short spin or tumble. Roll several times in quick succession. The last tap wins. Repeat with reduced motion and check for immediate feedback.
- Try 3d6, check the individual faces and sum, then roll a single d20. Close and reopen to check the count. Try a reminder of the last result on the closed button. Can you still identify Dice?

**Owner decision — pending.** Record selected variants, rejected variants and any revisions, or the explicit waiver. A request to experiment does not authorize integration.

## Integrated and offline checks

- With fresh examples, use Home search and two system filters. Roll, dismiss and confirm the results list and search stay intact. Switch characters within one system and across systems. No old result should follow.
- Repeat the reading checks on D&D 2014, D&D 2024 and Shadowdark. Try the last landmark and Rules, outside taps, Escape and keyboard focus. Check the tray cannot cover a required operation. Check notes and edits survive. Compare character data before and after rolling.
- Follow [offline cold launch](../../../docs/verification.md#offline-cold-launch). In a fresh profile, visit only Home online. Wait for **App ready offline**, never open Dice, disconnect, close and reopen in the same installation. Roll on Home and each sheet without relying on either book. Check the selected artwork too. Record physical phone observations separately from emulation.
- On returning to BL-072, record the combined revision, any overlapping changes and affected retests in its round log. Repeat inline readability, short-screen clearance, focus, scrolling and offline first use on the handoff candidate.

## Evidence and handoff

| Evidence                                   | Status                 |
| ------------------------------------------ | ---------------------- |
| Vitest, Storybook and smoke                | Pending implementation |
| Browser, offline and physical phone checks | Pending integration    |
| Final owner review                         | Pending                |

For a failure, preserve the original build, setup, fixture, steps, expected and observed result, then append the fix and dated retest. Carry deferred work into the [backlog](../../../docs/backlog.md).
