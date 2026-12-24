# Tasks

## 1. First playable Wizard

- [x] 1.1 Author only the level 3 D&D 2014 Wizard in isolation. Include first-turn actions, a prepared subset of the spellbook, useful equipment and searchable curios including the brass key. Add nearby Vitest coverage for document validity, stable IDs, linked actions and backup round trip. Confirm the current default list is unchanged.
- [x] 1.2 Supply a reproducible one-character backup using the current export format. Import it in a disposable profile, exercise the [flooded archive scene](verify.md#try-the-flooded-archive) on the real sheet and record the exact reproduction steps and dated `npm run verify:smoke` results in [verify.md](verify.md).
- [x] 1.3 **STOP — Human review and approval of the first playable Wizard.** Present the proof at 360 × 800 and desktop width. The owner reviews first-turn clarity, prepared choices, gear search and clue entry. Keep revisions here. Only explicit owner approval recorded in [verify.md](verify.md) unlocks the remaining characters, fixture separation and rollout.

## 2. Preserve review coverage and author the roster

- [x] 2.1 Isolate the existing eleven historical examples from player roster membership. Target the original five 2014 characters explicitly in parity checks. Keep the frozen digests, Storybook examples and dense collection assertions intact. Verify all three stress sheets can be opened in the production app using a separate, reproducible rehearsal backup documented in [verify.md](verify.md).
- [x] 2.2 Finish the four other level 3 heroes and the three sparse 2014 NPCs. Pre-populate each playable hero’s Runtime Actions comprehensively with all usable actions, bonus actions, reactions, castable rituals, and explicitly actionable equipment (pinning opening choices), while keeping the three NPCs intentionally sparse. Check each hero’s first move, abilities, defenses, gear and clue against the approved wording. Use shared Vitest contracts to verify compatible hero levels, valid action sources, prepared options where applicable and the Barbarian’s usable opening action. Check Bryltin’s Warrior and Zindra’s Expert levels agree with their overall level of 3. Verify all three NPCs have HP, AC, a usable action and a hook with unused details omitted.
- [x] 2.3 Finish Vale, three additional Shadowdark heroes, Nell and Mira using original material. Pre-populate Mira’s Runtime Actions and each Shadowdark hero’s actionable capabilities comprehensively (keeping sparse Nell intentionally minimal). Verify each hero has actionable information, matching gear and a note. Test sparse companion omissions and system-native backup round trips.
- [x] 2.4 Assemble and connect the fourteen examples to first use and confirmed reset. Assert exact roster membership, unique identities, stable IDs for returning examples, valid full exports and absence of artificial stress entries. Update the user guide for offline preparation and exact restoration in a disposable profile.

## 3. Verify delivery

- [x] 3.1 Exercise fresh, saved-empty and previous-roster profiles in storage and browser tests. Verify upgrades, cancellation and failed reset preserve saved level 8 Bryltin and Zindra and any edits. Confirm reset restores each as level 3 under the same ID exactly once while preserving retired and personal characters. Compare IDs and authored values after reload and JSON restore.
- [x] 3.2 Update Home, navigation, reset and offline Playwright cases that assume old defaults. Use current names and IDs in first-use tests and explicit fixtures for historical cases. Preserve real cold launch, wrong-system recovery, filtered full exports and update coverage. Confirm a player can find, open and edit an agreed hero offline.
- [x] 3.3 Run `npm run verify:smoke` and the [static offline and release checks](../../../../docs/verification.md#offline-cold-launch), including affected upgrade cases. Record dated results, limitations and manual steps in [verify.md](verify.md). Rehearse switching among Bryltin, Zindra and Bram on desktop and confirm the phone and GM scenarios work without a scheduled game.

## 4. Backlog Updates & Reconciliation

- [x] 4.1 Check [active goals](../../../../docs/active-goals.md) and [backlog](../../../../docs/backlog.md) against the delivered roster. Reconcile findings, preserve BL-072’s separate rehearsal inputs and run `node_modules/.bin/openspec validate bl-098-prepare-one-shot-characters --strict`. Record outstanding main-spec validation issues separately.
- [x] 4.2 **STOP — Post-apply owner review and explicit approval.** Present the roster, regression coverage, offline evidence, reset consequences and open findings from [verify.md](verify.md). Leave this task unchecked for the owner. Wizard approval alone does not authorize archive.

### Workflow follow-up after approval

- Sync both deltas, validate each affected main spec and run repository-wide strict validation. Resolve affected-spec warnings before completing archive. Verify links after moving the artifacts.
- Prune BL-098 from the queue and catalog and add a dated Done Recently summary. Confirm all deferred work remains represented.
- Re-sequence Next recommended sequence with BL-072 first, reconcile active goals and repair references to the completed item.

## Executor Recommendation

Minimum capability tier **Standard**.

| Phase              | Boundary           | Reasoning | Complexity | Rationale                                                             |
| ------------------ | ------------------ | --------- | ---------- | --------------------------------------------------------------------- |
| First character    | 1.1–1.2            | Medium    | Moderate   | Reconcile authored details with actual sheet behavior.                |
| Evaluate proof     | 1.3                | Medium    | Moderate   | Separate confusing prose from interaction gaps.                       |
| Ordinary revisions | Repeat 1.1–1.2     | Low       | Simple     | Adjust wording or inventory and replay the scene.                     |
| Approved rollout   | 2.1–4.1            | Medium    | Moderate   | Keep separate rosters, identity checks and offline exercises aligned. |
| Final review       | 4.2                | Medium    | Moderate   | Weigh usability and preservation evidence with the owner.             |
| Approved closure   | Workflow follow-up | Medium    | Moderate   | Sync two capabilities and check existing validation warnings.         |

Escalate to High for a change to saved identities, reset semantics, recovery or migration, or an unexplained loss of canonical data. Reassess implementation feedback before resuming closure.
