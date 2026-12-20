# D&D modifier editing

## ADDED Requirements

### Requirement: Ability modifiers feed calculated skills and saving throws

Both D&D sheets SHALL calculate an ability modifier by subtracting 10 from its score, dividing by two and rounding down. A calculated skill or save SHALL use its active ability modifier plus the applicable proficiency contribution and an optional signed Additional modifier for that check. Saving an input SHALL update every affected calculated result.

#### Scenario: A score crosses a boundary

- **WHEN** a player changes a score from 9 to 10, then 11 and 12 with calculation active
- **THEN** the modifier SHALL progress from −1 to +0, +0 and +1
- **AND** linked calculated checks SHALL reflect each saved change without requiring a reload or separate save

#### Scenario: A standing adjustment and Expertise

- **WHEN** Intelligence is 18, Arcana is proficient and the proficiency bonus is +2
- **THEN** calculated Arcana SHALL be +6
- **AND** saving an Additional modifier of +1 SHALL produce +7 and choosing Expertise SHALL produce +9
- **AND** clearing that adjustment SHALL produce +8 without changing any other skill or save

#### Scenario: Saving throw with a penalty

- **WHEN** the active Wisdom modifier is +1, the save is proficient, the proficiency bonus is +2 and its adjustment is −4
- **THEN** the calculated save SHALL be −1 with proficiency applied exactly once
- **AND** the save SHALL NOT offer skill Expertise

### Requirement: Players can override each modifier independently

Players SHALL be able to enter, edit and reuse a manual ability modifier or final check total, switch explicitly to calculation and restore the saved override. The active manual number SHALL take precedence exactly as entered. Changes to other inputs SHALL update the comparison without replacing that number. These edits SHALL follow focused draft and validation protections.

#### Scenario: Two independent overrides

- **WHEN** a player overrides the modifier for Intelligence 18 with +3 and has a +2 proficiency bonus and ordinary proficiency in Arcana and Intelligence saves
- **THEN** both calculated checks SHALL show +5 and explain that the ability contribution is manual
- **AND** overriding Arcana with +8 and returning Intelligence to calculation SHALL leave Arcana at +8 while the calculated save becomes +6
- **AND** switching Arcana to calculation SHALL give +6 and restoring its override SHALL give +8

#### Scenario: A score changes under a manual ability modifier

- **WHEN** the player records a manual Intelligence modifier of +3 and changes the score from 18 to 20
- **THEN** the active modifier SHALL remain manual +3, its comparison SHALL become calculated +5 and linked calculated checks SHALL continue using +3
- **AND** clearing the score SHALL preserve that override and flag the missing score
- **AND** choosing calculation with the score still missing SHALL show provisional +0 and retain +3 for restoration

#### Scenario: Identical totals have different sources

- **WHEN** a saved manual +6 matches a calculated +6 and the player switches to calculation
- **THEN** the source indication SHALL change even though the total stays the same
- **AND** subsequent changes SHALL update only the calculated result, leaving the manual +6 available

#### Scenario: Clearing a manual number

- **WHEN** a player explicitly clears and saves a manual ability modifier or check total
- **THEN** calculation SHALL resume and the cleared number SHALL no longer be offered for restoration
- **AND** notes, other inputs and independent overrides SHALL remain intact

#### Scenario: Rejecting or abandoning a change

- **WHEN** a player cancels an override, attempts to leave a dirty adjustment or submits an invalid value
- **THEN** no unsaved change SHALL affect the active source, committed number, notes or dependent checks
- **AND** a dirty exit SHALL offer the established resolution choices and a failed save SHALL retain the draft and explain the problem

### Requirement: Missing inputs are explained at their source

The D&D sheets SHALL visibly identify missing ability scores and the missing proficiency bonus at their respective fields. Calculations SHALL use a provisional zero contribution for a needed missing input, without recording a default. With no recorded score, the ability calculation SHALL assume 10 and show a provisional +0. A skill or save with no recorded numeric contribution or manual value SHALL stay unused. Individual skill and save rows SHALL NOT repeat source warnings.

#### Scenario: An unused row gains one known contribution

- **WHEN** neither score nor manual ability modifier is known and a skill has no applicable recorded contribution, adjustment or manual total
- **THEN** the score SHALL remain unset with a warning, the modifier SHALL show +0 and Detail SHALL explain the assumed 10
- **AND** the skill SHALL remain blank or show an empty placeholder
- **AND** recording proficiency with a known +2 bonus SHALL yield provisional +2 for that skill with the missing ability contribution explained in Detail
- **AND** supplying score 9 SHALL clear its warning and yield +1

#### Scenario: Clearing a recorded score of 10

- **WHEN** a player clears a score of 10 with calculation active and no other recorded contributions to a linked save
- **THEN** the modifier SHALL remain +0 and its explanation SHALL change from calculated to provisional
- **AND** the save SHALL return to its unused state and the score SHALL remain absent after reopening

#### Scenario: A recorded adjustment is the only contribution

- **WHEN** a skill with no known ability value, proficiency contribution or manual total receives an Additional modifier of 0
- **THEN** the sheet SHALL show a provisional +0 and explain the missing ability contribution
- **AND** clearing the adjustment SHALL return the skill to its unused state

#### Scenario: Missing score with a manual modifier

- **WHEN** an ability score is absent but its active manual modifier is +3
- **THEN** the score field SHALL identify the omission and the modifier SHALL remain visibly manual
- **AND** dependent calculations SHALL use +3 without treating that contribution as incomplete

#### Scenario: Unrecorded proficiency is distinct from None

- **WHEN** the active ability modifier is +4 and individual proficiency is unrecorded or explicitly None
- **THEN** either choice SHALL contribute +0 without a warning on the choice and the unadjusted result SHALL be +4
- **AND** Detail SHALL distinguish the assumption from an explicit None even when the character-wide bonus is missing

#### Scenario: A missing bonus becomes a known zero

- **WHEN** a proficient check uses an ability modifier of +4 with no recorded proficiency bonus or adjustment
- **THEN** its total SHALL remain +4 and Detail SHALL explain that proficiency provisionally contributes +0
- **AND** recording a bonus of 0 SHALL remove the source warning and provisional explanation without changing the number
- **AND** clearing the bonus SHALL restore the incomplete state

### Requirement: Modifier explanations remain available during play

Both D&D sheets SHALL show one active result per populated row, positive values with a plus sign, negative values with a minus sign and zero as +0. The same signs SHALL appear in Detail, comparisons and restore actions. A neutral manual marker SHALL remain distinguishable from an incomplete input warning. Players SHALL be able to inspect the source and arithmetic by touch, pointer and keyboard without relying on hover or color.

#### Scenario: Reading an ability

- **WHEN** the player compares abilities on either sheet
- **THEN** each ability SHALL use the full labels Score and Modifier, including when a warning or manual marker is present
- **AND** a recorded manual +0 SHALL keep its manual marker even when the calculated value is also +0

#### Scenario: Reading a check total

- **WHEN** a skill or saving throw has a calculated, provisional or manual total
- **THEN** the sheet SHALL show the signed value followed by mod in italics, such as _+6 mod_
- **AND** a manual total SHALL retain its manual marker and an unused check SHALL omit the suffix

#### Scenario: Comparing a check on the sheet and in Detail

- **WHEN** a player hovers over a populated skill or save total
- **THEN** the tooltip SHALL show the same active source, signed total, available calculated comparison and three contributions as Detail
- **AND** opening Detail SHALL present proficiency and Additional modifier before the final Roll modifier
- **AND** after an input or source change, the tooltip and Detail SHALL agree on the updated values and assumptions

#### Scenario: Inspecting an unused check

- **WHEN** the player opens a check with no recorded score, ability modifier, proficiency or adjustment
- **THEN** the breakdown SHALL show the ability abbreviation, Proficiency and Other mod in that order, each with +0 and a not recorded explanation
- **AND** the ability contribution SHALL explain the assumed score of 10
- **AND** recording None for proficiency or an explicit zero adjustment SHALL distinguish that choice from an absent value while retaining the same term labels

#### Scenario: Reading compact indicators

- **WHEN** a player inspects a missing score, missing proficiency bonus or manual result
- **THEN** its indicator SHALL appear immediately before the related value or empty placeholder, with space between the score and its label
- **AND** hovering the indicator SHALL explain its meaning without requiring the player to open Detail

#### Scenario: Comparing an override on a phone

- **WHEN** a player opens a manual skill total in focused Detail
- **THEN** the entered total and any available calculated comparison SHALL be clearly distinguished
- **AND** Detail SHALL identify the contributing ability, proficiency level and contribution, adjustment and any assumptions
- **AND** the player SHALL be able to return to the sheet without changing data or losing the invoking context
