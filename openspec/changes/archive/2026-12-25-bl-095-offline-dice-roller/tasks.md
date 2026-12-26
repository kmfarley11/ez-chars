# BL-095 tasks

Read and maintain [verify.md](verify.md) throughout. Keep BL-072 approvals independent. Use the [design](design.md) and [dice requirements](specs/dice-rolling/spec.md) for implementation.

## 1. Prove instant rolls in isolation

- [x] 1.1 Check the [current sequence](../../../../docs/backlog.md#next-recommended-sequence), record the BL-072 resume point and inspect roll visibility on Tamsin, Mira, Vale and a Browse-only choice. Record where the information is visible and any dialog-only case in [verify.md](verify.md#basic-review).
- [x] 1.2 Implement the single-die helper. Add nearby Vitest contracts with controlled samples for every die, both endpoints and identical consecutive results. Verify exactly one draw per activation.
- [x] 1.3 Build the interactive Dice Tray Playground with the shared buttons, scrollable content and plain numbers. Include any necessary read-only host proof. Test repeated feedback, rapid switching and dismissal. Run Svelte checks and `npm run verify:smoke`. Record phone and keyboard evidence. Leave production mounting and optional designs untouched.
- [x] 1.4 **STOP — Human review and approval of the basic tray.** Present [the proof](verify.md#basic-review), placement, reading access, results and limitations. Keep revisions here. Record explicit owner approval for either section 2 experiments or direct integration of the plain tray in section 3. The second choice explicitly waives section 2. No approval means stop.

## 2. Compare optional designs

Only an explicit plain-tray decision at 1.4 disposes of both conditional items below. Record that decision as waived in [verify.md](verify.md#optional-design-review) and mark the items resolved by waiver without claiming the experiments ran.

- [x] 2.1 Compare the requested variants in the same story using controls. Try size, labeled dice, result feedback, quantity and the collapsed reminder. Add deterministic tests for selected behaviors including sum, reset, interrupted motion and reduced motion. Record checks and the interaction trade-offs before integration.
- [x] 2.2 **STOP — Human review and approval of the enhanced tray.** Show the [comparisons](verify.md#optional-design-review) and record the owner's explicit selection. Return revisions to 2.1. Only approval of the final selection unlocks section 3 on this path.

## 3. Integrate and verify the approved tray

- [x] 3.1 Mount the chosen version on Home and all three sheets. Reset temporary state on navigation. Resolve demonstrated reading conflicts with the approved approach. Check short-screen reach, end-of-page clearance and shared touch sizing. Update the [control audit](../../../../docs/accessibility-control-audit.md) if a control falls outside a conforming pattern.
- [x] 3.2 Add black-box Playwright coverage for two-tap and repeat rolls, scroll, Escape, outside dismissal, focus, dialog coexistence where needed, Home filters and changing characters. Verify Conditions drafts and Undo, grouped class focus return, short-screen clearance and unchanged backup data. Run `npm run verify:smoke` and repeat the affected journeys on WebKit, Firefox and Mobile Chrome.
- [x] 3.3 Extend the [offline launch suite](../../../../tests/offline/launch.spec.ts) for first use after preparing only Home. Run the [static build, worker and disconnected browser checks](../../../../docs/verification.md#offline-cold-launch). Record results and pending physical checks separately in [verify.md](verify.md#integrated-and-offline-checks).
- [x] 3.4 Run `npm run verify:all` before archive for audit, coverage, builds, cross-browser E2E and performance. Record dated evidence and any blockers. Hand the combined-build checks back to BL-072 with its original approval status.

## 4. Backlog Updates & Reconciliation

- [x] 4.1 Check the final behavior against the delta, record deferred choices or unresolved findings in the backlog, and run `node_modules/.bin/openspec validate bl-095-offline-dice-roller --strict`. Confirm evidence and links are current.
- [x] 4.2 **STOP — Post-apply user review and explicit approval.** Present the integrated tray, verification, remaining limitations and deferred work. Leave this unchecked for the owner. Record their decision in [verify.md](verify.md#evidence-and-handoff) before archive.

### Archive only after approval

- Sync the dice capability and preserve the delta. Repair links after the move. Validate the affected main spec and run strict validation across OpenSpec.
- Remove BL-095 from the P1 queue and refined catalog in [the backlog](../../../../docs/backlog.md), add a dated Done Recently entry and retain the latest three to five completions.
- Re-sequence Next Recommended Sequence, reconcile [active goals](../../../../docs/active-goals.md) and check references from BL-072 without advancing its gates.

## Executor Recommendation

Minimum capability tier — Standard.

| Phase              | Boundary     | Reasoning | Complexity | Rationale                                                         |
| ------------------ | ------------ | --------- | ---------- | ----------------------------------------------------------------- |
| Basic proof        | 1.1–1.3      | Medium    | Moderate   | Coordinate reading, scrolling and feedback                        |
| Evaluate feedback  | 1.4 and 2.2  | Medium    | Moderate   | Distinguish placement issues from lost access                     |
| Design experiments | 2.1          | Medium    | Moderate   | Keep variants isolated and results deterministic                  |
| Ordinary revisions | 1.3 or 2.1   | Low       | Simple     | Adjust spacing, labels or timing and repeat focused checks        |
| Approved rollout   | 3.1–3.4      | High      | Complex    | Exercise modal focus, navigation and offline restart across hosts |
| Strategic review   | 4.1–4.2      | Medium    | Moderate   | Reconcile evidence with the handoff scope                         |
| Approved closure   | Archive only | Low       | Simple     | Sync the spec and reconcile links and queues                      |

Escalate to Advanced with High reasoning if an active dialog loses focus, a character switch leaks state or the offline inventory misses a required asset.
