# BL-098 review guide

## First playable Wizard

**Ready for owner review.**

- **Candidate:** Tamsin Fen (`char-5e-2014-wizard`) — level 3 High Elf Wizard (Evocation), Sage background (`src/fixtures/characters-5e2014.ts`)
- **Backup file:** [wizard-proof-backup.json](wizard-proof-backup.json) (1 character, `ez-chars.character-export` v1)
- **Base revision:** `670d3dc` (with isolated BL-098 pre-gate proof changes; default `seedChars` list unchanged)
- **Regenerate backup:**
  ```bash
  WIZARD_BACKUP_OUT=openspec/changes/bl-098-prepare-one-shot-characters/wizard-proof-backup.json npx vitest run --project=unit src/fixtures/__tests__/characters-5e2014.test.ts
  npx prettier --write openspec/changes/bl-098-prepare-one-shot-characters/wizard-proof-backup.json
  ```

### Reproduction steps (disposable profile)

1. Start the app with `npm run dev` and open `/ez-chars/` on the printed origin in a fresh/disposable browser profile.
2. Choose **Import Characters** and select `openspec/changes/bl-098-prepare-one-shot-characters/wizard-proof-backup.json`.
3. Confirm the dialog previews **Ready to import 1 character.** before choosing **Replace All** (which discards that profile’s current list), then select **Done**.
4. Open **Tamsin Fen** (`/ez-chars/charsheets/5e?id=char-5e-2014-wizard`) and rehearse the scene below at both **360 × 800** phone width and desktop width. No Storybook sandbox is required.
   - In **Runtime actions** (16 items), **Fire Bolt**, **Magic Missile**, and **Shield** are pinned at the top, and the full actionable kit is linked: all 4 cantrips, all 6 prepared leveled spells (**Grease**, **Mage Armor**, **Magic Missile**, **Misty Step**, **Shatter**, **Shield**), both equipped weapons (**Dagger**, **Quarterstaff**), actionable equipment (**Retrieve item — Bag of Holding**), and the 3 unprepared ritual spells (**Comprehend Languages**, **Detect Magic**, **Identify**) under **Other**. Unprepared non-ritual spells (**Feather Fall**, **Invisibility**, **Knock**) stay in **Spells** only until prepared.
   - **Mobile readability watch (360 × 800):** Because 16 entries exceed the 5-item threshold, **Runtime actions** enters compact preview mode on phone, where side-by-side **Pin** and **Source** controls squeeze action names/notes into severe truncation and hide **Target** lines. Inspect this directly at 360 × 800 during Checkpoint 1.3; tracked for follow-up under `BL-072` in [docs/backlog.md](../../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix).
   - In **Spells**, **Grease** and **Shatter** are pinned at the top; **Prepared only** narrows the 16 entries (4 cantrips, 8 1st-level, 4 2nd-level) to the 6 prepared leveled spells (excluding the 6 unprepared spellbook spells, 3 of which are ritual-capable while unprepared).
   - In **Other Gear** (14 items), **Ferryman's brass key** sits beyond the 5-row preview: on 360 × 800 select **Browse all 14 items** to open **Search Other Gear**; on desktop search inline.
   - In **Background, Roleplay, & Notes**, open **Misc. Notes & Scratchpad** (**View Misc. Notes & Scratchpad details**) to add a quick note and reload to confirm persistence.

### Try the flooded archive

Read the prompts aloud without pointing to a particular control. A solo rehearsal is enough.

- “A sentry blocks the stairs. What can you do right now?” Find a ready action, identify the target, roll and effect, then look for another prepared choice. Note any detour through the whole spellbook.
- “The landing collapses. Take 2 damage.” Check that current HP drops by two and maximum HP stays put.
- “The ferryman left a locked case. Find the brass key in your bag.” Find it through inventory search and mark it used in its notes. Check whether the other curios helped or got in the way.
- “You see a mark inside the lid.” Record **Three waves beneath the lock** as a quick note. Reload and confirm HP, item edit and clue together.

Record where the player hesitated, which text they needed to read aloud, and whether they could distinguish prepared spells from the rest. The owner decides whether the action wording, prepared choices and inventory density work before the rest of the roster is authored.

## Final roster rehearsal

### Delivered fourteen-character default roster (`src/fixtures/characters.ts`)

| System     | Name                     | ID                            | Role / Level                 | Opening action / signature move                                |
| ---------- | ------------------------ | ----------------------------- | ---------------------------- | -------------------------------------------------------------- |
| D&D 2014   | Rowan Hale (Player)      | `char-5e-2014-fighter`        | Human Fighter 3 (Champion)   | Longsword (`+5`, `1d8+5`, crit 19–20) + Second Wind            |
| D&D 2014   | Sera Vance (Player)      | `char-5e-2014-rogue`          | Halfling Rogue 3 (Thief)     | Rapier / Shortbow (`+5`, `+2d6` Sneak Attack) + Cunning Action |
| D&D 2014   | Doran Crag (Player)      | `char-5e-2014-barbarian`      | Dwarf Barbarian 3 (Berserk.) | Greataxe (`+5`, `1d12+3/+5`) + Rage (4 simple actions)         |
| D&D 2014   | Maren Sol (Player)       | `char-5e-2014-cleric`         | Dwarf Cleric 3 (Life)        | Sacred Flame / Healing Word / Spiritual Weapon (16 actions)    |
| D&D 2014   | Tamsin Fen (Player)      | `char-5e-2014-wizard`         | High Elf Wizard 3 (Evoc.)    | Fire Bolt / Magic Missile / Shield (16 actions, 16 spells)     |
| D&D 2014   | Bryltin Brewhammer (NPC) | `char-bryltin`                | Hill Dwarf Warrior 3 (NPC)   | Warhammer (`+5`, `1d8+3`) · sealed cargo hold knock            |
| D&D 2014   | Zindra Winterbow (NPC)   | `char-zindra`                 | Wood Elf Expert 3 (NPC)      | Inspect tampered lock (`+5`) · locksmith’s mark on padlock     |
| D&D 2014   | Bram (NPC)               | `char-002`                    | Human Caravan Guard 1 (NPC)  | Spear (`+4`, `1d6+2`) · crossed-out delivery manifest          |
| D&D 2024   | Mira (Player)            | `char-5e-2024-representative` | Human Wizard 3 (Evoker)      | Fire Bolt / Magic Missile / Shield (13 actions, 12 spells)     |
| Shadowdark | Vale Flint (Player)      | `char-shadowdark-crawler`     | Human Fighter 2              | Longsword strike (`+4`, `1d8+2`, 17 slots) + Climbing pick     |
| Shadowdark | Kestrel Moss (Player)    | `char-shadowdark-thief`       | Halfling Thief 2             | Dagger / backstab (`+2`, `1d4` + 2 dice) + Stealthy (1/day)    |
| Shadowdark | Brother Orin (Player)    | `char-shadowdark-priest`      | Dwarf Priest 2               | Mace (`+1`, `1d6`) + Pray: Cure Wounds (`2d6`) / Turn Undead   |
| Shadowdark | Vesper Ash (Player)      | `char-shadowdark-wizard`      | Elf Wizard 2                 | Cast Magic Missile (adv.) / Sleep / Light / Detect (`INT +4`)  |
| Shadowdark | Nell Reed (NPC)          | `char-shadowdark-hireling`    | Sparse hireling              | Signal whistle · lower bridge watch                            |

### Separate three-system stress rehearsal backup

- **Backup file:** [rehearsal-stress-backup.json](../../../../src/fixtures/rehearsal-stress-backup.json) (3 stress sheets: `char-5e-2014-saturated`, `char-5e-2024-saturated`, `char-shadowdark-saturated`; stored in `src/fixtures/` so it stays valid after BL-098 archives)
- **Regenerate backup:**
  ```bash
  REHEARSAL_BACKUP_OUT=src/fixtures/rehearsal-stress-backup.json npx vitest run --project=unit src/fixtures/__tests__/historical-examples.test.ts
  npx prettier --write src/fixtures/rehearsal-stress-backup.json
  ```
- **Historical examples preserved separately:** `src/fixtures/historical-examples.ts` retains all 11 original review examples (including level 8 Bryltin and Zindra, Theren Vael, original Bram, saturated 2014 Wizard, original 2024 Mira/Pip/Saturated, and original Shadowdark Vale/Nell/Ira Cairn) without coupling parity checks or Storybook Pages to `seedChars`.

Use disposable profiles and separate player and rehearsal backups for the checks below:

- **Fresh phone** — On a clean installation, select D&D 2014 and find the Barbarian by partial name. Try the same scene with a weapon and useful gear. Repeat a first turn with a Shadowdark hero, then open Mira through the 2024 filter. Check name, class and action are enough to get started.
- **GM desktop** — Search for `bryl`, check Warrior 3 and record 2 damage. Switch to `zind`, check Expert 3 and use her action to inspect the lock. Open Bram and read his manifest. Return to Bryltin and check that only his HP changed. Try improvising a scene from any one NPC’s note. Open Nell and use her signal. Record any repeated search friction for BL-072.
- **Returning user** — In a disposable profile start with the original level 8 Bryltin and Zindra, a retired example and a personal character. Add a note to Bryltin. Confirm both level 8 records and the note survive the update and cancelling reset. Confirm reset, reload and export. Expect one level 3 version of each sidekick under its original ID, with the edited note replaced by the default hook. Check the retired and personal records remain unchanged.
- **Stress rehearsal** — In another profile load the maintained historical examples. Open the 2014 stress Wizard, find Random rock and its annotation, and distinguish the two Shield entries. Check the original 2024 and Shadowdark stress sheets are accessible too. Keep these inputs available for the [BL-072 matrix](../../bl-072-harden-playtest-readiness/verify.md).

### Before going offline

- Prepare the exact browser or installed app that will be used at the table. Open the final release online. In **Offline & Install**, wait for **App ready offline**. Confirm any desired book downloads separately.
- For a clean starting point, export the fresh player list before editing. To restore exactly that lineup in a disposable GM profile, review its JSON count and choose **Replace All**. This removes other characters in the destination. **Merge New** skips matching IDs. **Reset example characters** replaces edits to current examples and keeps other records, including retired examples.
- Disconnect, reopen Home, filter to the agreed character and save a quick note. Reopen to check persistence. Keep an unedited copy of the starting backup separate from session exports.

## Evidence

- **2026-12-22 — First playable Wizard automated proof (`670d3dc` + unstaged BL-098 pre-gate changes):**
  - `WIZARD_BACKUP_OUT=openspec/changes/bl-098-prepare-one-shot-characters/wizard-proof-backup.json npx vitest run --project=unit src/fixtures/__tests__/characters-5e2014.test.ts`: 1 file / 6 tests passed (schema validation, deterministic IDs/timestamps, valid linked action sources, prepared vs unprepared spellbook split, brass key and Bag of Holding curios beyond the 5-row preview, JSON export/import round-trip, unchanged 11-character `seedChars`).
  - `verify:smoke` component checks executed individually on 2026-12-22:
    - `npm run check`: 0 errors, 0 warnings.
    - `npm run lint`: Prettier (base + Tailwind) and ESLint passed.
    - `npm run test`: 66 files / 544 unit tests passed.
    - `npm run test:e2e`: 136 passed, 5 skipped (existing project-specific mobile-only skips on desktop Chromium), including `tests/wizardProof.smoke.spec.ts` exercising **Import Characters → Replace All** and all four flooded archive prompts plus reload persistence and zero horizontal overflow at both **360 × 800** and **1280 × 800**.
    - `npm run test:storybook -- --run`: 46 files / 119 checks passed.
  - **Limitations:** Automated Chromium emulation only; no physical phone, solo human read-aloud rehearsal, or owner readability decision has been recorded yet.
- **2026-12-23 — Pre-gate Wizard proof revision (Codex review feedback):**
  - Tightened offline rules reminders (`Sculpt Spells`, `Detect Magic`, `Identify`, `Magic Missile`, `Misty Step`, `Shield`), expanded spellbook to 8 1st-level + 4 2nd-level (adding `Comprehend Languages` and `Feather Fall`, with archivist note explaining 2 copied 2nd-level spells), removed the duplicate export envelope builder in favor of production `createCharacterExportEnvelope` in the Vitest test, added disk-backup parity assertions, and switched `tests/wizardProof.smoke.spec.ts` to upload the actual on-disk [wizard-proof-backup.json](wizard-proof-backup.json).
  - Regenerated [wizard-proof-backup.json](wizard-proof-backup.json) and re-ran:
    - `npm run check`: 0 errors, 0 warnings.
    - `npm run lint`: Prettier (base + Tailwind) and ESLint passed.
    - `npm run test`: 66 files / 544 unit tests passed (including disk-backup parity in `src/fixtures/__tests__/characters-5e2014.test.ts`).
    - `npx playwright test tests/wizardProof.smoke.spec.ts --project=chromium`: 2 passed (360 × 800 and 1280 × 800 uploading the on-disk backup file).
    - **Not re-run in this narrow revision:** full `npm run test:e2e` and `npm run test:storybook -- --run` (unchanged app/Storybook surfaces; last full run passed 2026-12-22).
- **2026-12-23 — Pre-gate Wizard proof revision (owner feedback on full actionable Runtime Actions):**
  - Owner reviewed Tamsin at a glance (solid diversity, stats, and staple actions) and requested that Runtime Actions include all castable/usable actions, bonus actions, reactions, and rituals rather than a partial subset, while keeping the broader question of automatic action-economy categorization/sync recorded as a post-playtest character-management/creation consideration in [docs/backlog.md](../../../../docs/backlog.md#raw-human-ideation-unsorted) (no application code changes).
  - Expanded Tamsin’s `runtimeActions` to 15 source-linked entries (pinned: `Fire Bolt`, `Magic Missile`, `Shield`; plus `Ray of Frost`, `Mage Hand`, `Minor Illusion`, `Grease`, `Mage Armor`, `Shatter`, `Dagger`, `Quarterstaff`, `Misty Step`, and unprepared rituals `Comprehend Languages`, `Detect Magic`, `Identify` under `Other`). Unprepared non-rituals (`Feather Fall`, `Invisibility`, `Knock`) remain spellbook-only.
  - Regenerated [wizard-proof-backup.json](wizard-proof-backup.json) and re-ran:
    - `npm run check`: 0 errors, 0 warnings.
    - `npm run lint`: Prettier (base + Tailwind) and ESLint passed.
    - `npm run test`: 66 files / 544 unit tests passed (including full actionable-kit coverage and unconditional disk-backup parity).
    - `npx playwright test tests/wizardProof.smoke.spec.ts --project=chromium`: 2 passed (360 × 800 and 1280 × 800, verifying search for `Shatter` and `Bonus action` filter for `Misty Step` on the on-disk backup).
- **2026-12-23 — Pre-gate Wizard proof revision (Codex trace review — actionable equipment, rollout standard, explicit ritual IDs, mobile readability watch):**
  - Added `Retrieve item — Bag of Holding` (`tamsin-action-bag-of-holding`) to Tamsin’s `runtimeActions` (now 16 source-linked entries), replaced prose-based ritual matching with explicit ritual IDs and actionable-equipment allowance in `src/fixtures/__tests__/characters-5e2014.test.ts`, and updated `tasks.md` 2.2–2.3 to require comprehensive pre-populated Runtime Actions for the remaining playable heroes (keeping sparse NPCs minimal).
  - Recorded Codex’s 360 × 800 mobile Runtime Actions compact-preview truncation finding under `BL-072` in [docs/backlog.md](../../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix) (no app/sheet code modified).
  - Regenerated [wizard-proof-backup.json](wizard-proof-backup.json) and re-ran `npm run check`, `npm run lint`, `npm run test`, and `tests/wizardProof.smoke.spec.ts` (360 × 800 & 1280 × 800, adding `Bag of Holding` search verification).
- **2026-12-23 — First playable Wizard owner approval (Checkpoint 1.3):** Owner explicitly approved Tamsin Fen (`char-5e-2014-wizard`) to unlock Sections 2–4, establishing comprehensive pre-populated Runtime Actions (all usable actions, bonus actions, reactions, castable rituals, and explicitly actionable equipment) as the standard for playable heroes while keeping sparse NPCs minimal, keeping automatic action-economy sync deferred in `docs/backlog.md`, and tracking 360 × 800 Runtime Actions compact-preview readability under `BL-072`. Physical-phone and participant sessions remain separate post-rollout evidence.
- **2026-12-23 — Full 14-character rollout automated verification (`670d3dc` + unstaged BL-098 rollout):**
  - `REHEARSAL_BACKUP_OUT=openspec/changes/bl-098-prepare-one-shot-characters/rehearsal-stress-backup.json npx vitest run --project=unit src/fixtures/__tests__/historical-examples.test.ts`: 1 file / 2 tests passed (generated [rehearsal-stress-backup.json](rehearsal-stress-backup.json); all 5 frozen canonical 2014 SHA-256 digests in `src/fixtures/__tests__/canonical-fixtures.test.ts` passed unchanged).
  - `verify:smoke` component checks:
    - `npm run check`: 0 errors, 0 warnings.
    - `npm run lint`: Prettier (base + Tailwind) and ESLint passed.
    - `npm run test`: 67 files / 560 unit tests passed (including parameterized contracts for all 14 roster entries, fresh/empty/previous-roster upgrade + cancel/failed-reset + confirmed-reset tests in `src/lib/storage/__tests__/store.test.ts`, and canonical parity).
    - `npm run test:e2e`: 139 passed, 5 skipped (existing desktop-project mobile skips), including fresh 14-character Home lookup + flooded archive scene at 360 × 800 and 1280 × 800, GM desktop switching across Bryltin/Zindra/Bram/Nell, returning level-8 upgrade/cancel/reset/export verification, and 3-system stress rehearsal backup import in `tests/wizardProof.smoke.spec.ts`.
    - `npm run test:storybook -- --run`: 46 files / 119 checks passed (all canonical Bryltin, Zindra, 2014/2024/Shadowdark Pages intact).
  - Static offline and release checks:
    - `npm run build` (`build/`), `node_modules/.bin/tsc --noEmit -p src/service-worker`, and `EZ_CHARS_CANDIDATE=1 npm run build` (`dist/offline-candidate/`): all passed cleanly.
    - `node_modules/.bin/playwright test --config playwright.offline.config.ts --project=chromium`: 19 passed (real cold launch with `Tamsin Fen`, `Bryltin Brewhammer`, `Mira`, `Vale Flint`; wrong-system recovery; offline touch Home filter + HP edit reload; full-book Find).
    - `OFFLINE_UPGRADE=1 node_modules/.bin/playwright test --config playwright.offline.config.ts --project=chromium --project=webkit --project=firefox --grep 'manual update|failed update|invalid inventory'`: 12 passed (4 Chromium, 4 Firefox, 4 WebKit; 2 PDF requests per release-swap/rollback test).
    - **WebKit test-harness note:** During the initial WebKit manual-update run, `draft.close()` on the richer `Tamsin Fen` sheet resolved before WebKit detached the tab from `clients.matchAll()`, causing immediate `Update & reload` to report `blocked`. Navigating `draft` to `about:blank` immediately before `draft.close()` in `tests/offline/launch.spec.ts` resolved the race cleanly without changing service-worker or app behavior.
  - OpenSpec validation:
    - `node_modules/.bin/openspec validate bl-098-prepare-one-shot-characters --strict`: valid (0 errors, 0 warnings).
    - `node_modules/.bin/openspec validate --all --strict`: 17 passed, 9 failed with pre-existing warnings only — affected main spec `multi-system-characters` passes strict validation; affected main spec `dense-collection-interaction` retains 7 pre-existing requirement-length warnings (`requirements[0,1,2,3,4,8,9]`) already tracked for resolution during archive sync, alongside 7 unrelated main specs and `bl-066`.
  - **Limitations:** Automated emulation and solo browser rehearsal only; physical phone/tablet checks, human read-aloud pacing on the full 14-character roster, and real table sessions remain separate manual evidence (`BL-072` / owner review).
- **2026-12-23 — Post-apply naming revision (`(Player)` / `(NPC)` designations):**
  - Per owner preference for zero table coordination guesswork, appended `(Player)` to all 10 playable heroes and `(NPC)` to all 4 sparse GM companions (`Bryltin Brewhammer (NPC)`, `Zindra Winterbow (NPC)`, `Bram (NPC)`, `Nell Reed (NPC)`), leaving historical/stress fixtures and frozen SHA-256 digests unchanged, and reconciled `design.md`.
  - Re-ran:
    - `npm run check`: 0 errors, 0 warnings.
    - `npm run lint`: Prettier (base + Tailwind) and ESLint passed.
    - `npm run test`: 67 files / 560 unit tests passed (including `(Player)` / `(NPC)` contract assertions and frozen canonical parity).
    - `npx playwright test tests/characterSheet.smoke.spec.ts tests/character-recovery.smoke.spec.ts tests/shadowdark.smoke.spec.ts tests/wizardProof.smoke.spec.ts --project=chromium`: 32 passed (including Home search for `npc` matching all 4 sparse companions).
    - `npm run build`, `node_modules/.bin/tsc --noEmit -p src/service-worker`, `EZ_CHARS_CANDIDATE=1 npm run build`: all passed.
    - `node_modules/.bin/playwright test --config playwright.offline.config.ts --project=chromium`: 19 passed.
    - `OFFLINE_UPGRADE=1 node_modules/.bin/playwright test --config playwright.offline.config.ts --project=chromium --project=webkit --project=firefox --grep 'manual update|failed update|invalid inventory'`: 12 passed (4 Chromium, 4 Firefox, 4 WebKit).
    - **Not re-run in this naming-only revision:** unrelated Chromium E2E specs and `npm run test:storybook -- --run` (historical Storybook fixtures were untouched; last full runs passed earlier on 2026-12-23).
- **2026-12-23 — Post-apply Codex rollout refinement (Shadowdark accuracy, 2014 reminders, 2024 Mira completeness, contract & backup parity):**
  - **Shadowdark rules accuracy (`src/fixtures/characters-shadowdark.ts`):** Updated Vale Flint to 17 gear slots (`Hauler`), `+4` / `1d8+2` one-handed Longsword (`Weapon Mastery` at level 2; removed `1d10`), and accurate Fighter/Human talents; added Kestrel Moss’s Halfling `Stealthy (1/day)` capability and accurate Thief/Halfling talents; updated Brother Orin’s `Cure Wounds` to `2d6` (level 2 scaling), clarified `Turn Undead` flee/destroy effects, and replaced invented talent prose with `Stout (Dwarf)` and `Turn Undead (Priest)`; updated Vesper Ash to `INT +4` spellcasting (`Farsight`), added `advantage` on `Magic Missile`, added missing `Cast Light` capability, clarified `Sleep` (`LV 2 or less` + `injury or vigorous shaking`), and replaced invented talent prose with `Farsight (Elf)` and `Learning Spells (Wizard)`.
  - **2014 runtime reminders (`src/fixtures/characters-5e2014.ts`):** Added Reckless Attack incoming-advantage downside on Doran’s Greataxe and replaced `"half physical damage"` on Rage with explicit bludgeoning/piercing/slashing resistance; added Maren’s Hold Person repeat-save timing, Turn Undead flee effect, and Guiding Bolt end-of-next-turn expiration; removed hardcoded `"10 left"` from Rowan’s Healer’s kit runtime action.
  - **2024 Mira (`src/fixtures/characters-5e2024.ts`):** Updated `Potent Cantrip` (and Fire Bolt / Ray of Frost reminders) to include missed cantrip attack rolls, added the 2 Magic Initiate Wizard cantrips (`Minor Illusion`, `Ray of Frost`) with linked runtime actions (12 spells, 13 linked actions), and attributed the free `1/long rest` Magic Initiate casting explicitly to `Mage Armor`.
  - **Testing & archive-safe backup parity:** Expanded `src/fixtures/__tests__/characters-5e2014.test.ts` to assert every Shadowdark spell has a matching capability, every 2024 actionable spell/weapon has a valid linked runtime action, and key authored gameplay values across all three systems. Relocated the three-system stress rehearsal backup to archive-safe [src/fixtures/rehearsal-stress-backup.json](../../../../src/fixtures/rehearsal-stress-backup.json) (removing the duplicate copy under `openspec/changes/`), enforced unconditional parity against it in `src/fixtures/__tests__/historical-examples.test.ts`, and updated `tests/wizardProof.smoke.spec.ts` to upload that exact on-disk file.
  - Full automated re-verification:
    - `npm run check`: 0 errors, 0 warnings.
    - `npm run lint`: Prettier (base + Tailwind) and ESLint passed.
    - `npm run test`: 67 files / 562 unit tests passed.
    - `npm run test:e2e`: 139 passed, 5 skipped.
    - `npm run test:storybook -- --run`: 46 files / 119 checks passed.
    - `npm run build`, `node_modules/.bin/tsc --noEmit -p src/service-worker`, `EZ_CHARS_CANDIDATE=1 npm run build`: all passed.
    - `node_modules/.bin/playwright test --config playwright.offline.config.ts --project=chromium`: 19 passed.
    - `OFFLINE_UPGRADE=1 node_modules/.bin/playwright test --config playwright.offline.config.ts --project=chromium --project=webkit --project=firefox --grep 'manual update|failed update|invalid inventory'`: 12 passed (4 Chromium, 4 Firefox, 4 WebKit).
    - `node_modules/.bin/openspec validate bl-098-prepare-one-shot-characters --strict`: valid (0 errors, 0 warnings).
- **2026-12-23 — Final pre-approval polish (Maren pin alignment, two Shadowdark rules reminders, BL-072 Runtime Summary discoverability):**
  - Aligned Maren Sol’s pinned Spells and pinned Runtime Actions to the same primary combat kit (`Sacred Flame`, `Healing Word`, `Spiritual Weapon`) in `src/fixtures/characters-5e2014.ts`.
  - Fixed two Shadowdark rules reminders in `src/fixtures/characters-shadowdark.ts`: Brother Orin’s `Turn Undead` destruction trigger (`destroyed if they fail by 10+ and are your level or lower`, both spell and capability) and Vesper Ash’s `Learning Spells (Wizard)` talent (`study a spell scroll for a day and pass a DC 15 INT check; scroll is consumed either way`), with matching contract assertions in `src/fixtures/__tests__/characters-5e2014.test.ts`.
  - Expanded the `BL-072` note in [docs/backlog.md](../../../../docs/backlog.md#harden-the-three-system-external-playtest-matrix) to cover Runtime Actions readability and discoverability across both mobile (360 × 800 compact-row truncation + 5-row preview hiding 11/16 actions) and desktop (352 px visible vs 2,020 px content height = ~17% visible) while keeping automatic action sync deferred.
  - Automated re-verification: `npm run check` (0 errors/warnings), `npm run lint` (passed), `npm run test` (67 files / 562 tests passed), `tests/wizardProof.smoke.spec.ts` & `tests/shadowdark.smoke.spec.ts` (Chromium passed), and `node_modules/.bin/openspec validate bl-098-prepare-one-shot-characters --strict` (valid).
- **2026-12-23 — Post-apply owner approval (Checkpoint 4.2):** Owner explicitly approved the 14-character one-shot roster, `(Player)` / `(NPC)` naming designations, isolated historical/stress fixtures, and archive-safe stress rehearsal backup (`src/fixtures/rehearsal-stress-backup.json`), authorizing archive. Runtime Actions mobile/desktop readability and discoverability follow-ups remain tracked under `BL-072`, automatic action-economy sync remains deferred in `docs/backlog.md`, and physical-device / live table rehearsals remain separate `BL-072` evidence.
