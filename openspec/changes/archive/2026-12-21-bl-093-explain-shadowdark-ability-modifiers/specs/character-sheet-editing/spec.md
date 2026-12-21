# D&D check totals

## MODIFIED Requirements

### Requirement: Missing inputs are explained at their source

Both D&D sheets SHALL visibly flag missing ability scores and a missing proficiency bonus only at their respective fields. Calculations SHALL assume 10 for a missing score and +0 for a missing proficiency bonus without saving defaults. Every skill and save SHALL have a calculated result, including provisional +0 when all contributions are missing. An active manual total SHALL take precedence.

#### Scenario: An unused row gains one known contribution

- **WHEN** a player opens a fresh sheet with no recorded scores, modifiers, proficiency choices or bonus
- **THEN** each score SHALL remain unset with a warning, each modifier SHALL show provisional +0 and Detail SHALL explain the assumed 10
- **AND** all 18 skills and six saves SHALL show _+0 mod_ with a provisional explanation
- **AND** recording proficiency in a skill with a known +2 bonus SHALL yield provisional +2 for that skill with the missing ability contribution explained in Detail
- **AND** supplying its ability score of 9 SHALL clear its warning and yield +1

#### Scenario: Clearing a recorded score of 10

- **WHEN** a player clears a score of 10 with calculation active and no other recorded contributions to a linked save
- **THEN** the modifier SHALL remain +0 and its explanation SHALL change from calculated to provisional
- **AND** the save SHALL show provisional +0 and the score SHALL remain absent after reopening

#### Scenario: A recorded adjustment is the only contribution

- **WHEN** a skill with no known ability value, proficiency contribution or manual total receives an Additional modifier of 0
- **THEN** the sheet SHALL show a provisional +0 and explain the missing ability contribution
- **AND** clearing the adjustment SHALL keep provisional +0 and explain that the adjustment is unrecorded

#### Scenario: Missing score with a manual modifier

- **WHEN** an ability score is absent but its active manual modifier is +3
- **THEN** the score field SHALL identify the omission and the modifier SHALL remain visibly manual
- **AND** dependent calculations SHALL use +3 without treating that contribution as incomplete

#### Scenario: Unrecorded proficiency is distinct from None

- **WHEN** the active ability modifier is +4 and individual proficiency is unrecorded or explicitly None
- **THEN** either choice SHALL contribute +0 without a warning on the choice and the unadjusted result SHALL be +4
- **AND** Detail SHALL distinguish the assumption from an explicit None even when the character-wide bonus is missing

#### Scenario: Confirmed proficiency before a score or bonus is recorded

- **WHEN** a player selects Expertise on a skill and proficiency on its linked save with no recorded numbers
- **THEN** both SHALL show provisional +0 and explain that the proficiency bonus is missing
- **AND** recording a bonus of +2 SHALL update the skill to provisional +4 and the save to provisional +2

#### Scenario: A missing bonus becomes a known zero

- **WHEN** a proficient check uses an ability modifier of +4 with no recorded proficiency bonus or adjustment
- **THEN** its total SHALL remain +4 and Detail SHALL explain that proficiency provisionally contributes +0
- **AND** recording a bonus of 0 SHALL remove the source warning and provisional explanation without changing the number
- **AND** clearing the bonus SHALL restore the incomplete state

### Requirement: Modifier explanations remain available during play

Both D&D sheets SHALL show one active result for every ability, skill and save, positive values with a plus sign, negative values with a minus sign and zero as +0. The same signs SHALL appear in Detail, comparisons and restore actions. A neutral manual marker SHALL remain distinguishable from an incomplete input warning. Players SHALL be able to inspect the source and arithmetic by touch, pointer and keyboard without relying on hover or color.

#### Scenario: Reading an ability

- **WHEN** the player compares abilities on either sheet
- **THEN** each ability SHALL use the full labels Score and Modifier, including when a warning or manual marker is present
- **AND** a recorded manual +0 SHALL keep its manual marker even when the calculated value is also +0

#### Scenario: Reading a check total

- **WHEN** a skill or saving throw has a calculated, provisional or manual total
- **THEN** the sheet SHALL show the signed value followed by mod in italics, such as _+6 mod_
- **AND** a manual total SHALL retain its manual marker even when the calculated comparison is provisional +0

#### Scenario: Comparing a check on the sheet and in Detail

- **WHEN** a player hovers over a skill or save total
- **THEN** the tooltip SHALL show the same active source, signed total, available calculated comparison and three contributions as Detail
- **AND** opening Detail SHALL present proficiency and Additional modifier before the final Roll modifier
- **AND** after an input or source change, the tooltip and Detail SHALL agree on the updated values and assumptions

#### Scenario: Inspecting an unused check

- **WHEN** the player opens a check with no recorded score, ability modifier, proficiency, adjustment or manual total
- **THEN** the explanation SHALL identify the total as provisional +0
- **AND** the breakdown SHALL show the ability abbreviation, Proficiency and Other mod in that order, each with +0 and a not recorded explanation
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
