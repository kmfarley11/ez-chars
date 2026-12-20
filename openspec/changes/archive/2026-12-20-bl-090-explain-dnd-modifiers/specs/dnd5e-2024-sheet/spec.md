# dnd5e-2024-sheet

## MODIFIED Requirements

### Requirement: Proficiency levels are explicit without relying on hover

The 2024 sheet SHALL present one compact proficiency status per skill or saving throw, with a right-aligned Legend button that starts collapsed. Focused Detail SHALL offer one proficiency-level selection covering unrecorded, none, proficient and skill expertise where applicable. Saving a selection SHALL update the calculation while preserving authored modifiers, manual totals, adjustments and notes.

#### Scenario: Looking up a symbol

- **WHEN** a player opens Legend by keyboard, touch or pointer
- **THEN** the centered legend SHALL distinguish P and E for check proficiency from the manual override and missing input symbols
- **AND** each P or E on the sheet SHALL also explain its multiplier on hover
- **AND** closing the legend SHALL leave the sheet values unchanged

#### Scenario: Choosing skill expertise

- **WHEN** the user selects Expertise for a skill and saves
- **THEN** the skill is recorded as proficient with expertise in one validated update
- **AND** its status is distinguishable from ordinary proficiency without needing a tooltip
- **AND** cancelling or rejecting the save leaves the recorded values unchanged

#### Scenario: Retaining unusual or unknown data

- **WHEN** existing information is unrecorded, partially supplied or an unusual proficiency combination
- **THEN** inspecting it SHALL NOT silently normalize it
- **AND** unusual combinations SHALL be identified for review with their original values and notes still accessible
- **AND** an explicit unrecorded choice SHALL remain distinct from a recorded absence of proficiency

#### Scenario: Editing a saving throw

- **WHEN** the user edits saving-throw proficiency
- **THEN** standard skill Expertise SHALL NOT be offered as a saving-throw level
- **AND** existing custom information SHALL remain recoverable until explicitly replaced

#### Scenario: Changing proficiency with a manual total

- **WHEN** a 2024 player with Intelligence +4, proficiency bonus +2 and a manual Arcana +6 selects Expertise
- **THEN** the active total SHALL remain manual +6 and the calculated comparison SHALL show +8
- **AND** choosing the calculated total SHALL show +8 without losing the stored +6

#### Scenario: Calculating with an unusual combination

- **WHEN** a 2024 skill has Expertise without recorded proficiency or a save carries an unexpected Expertise flag
- **THEN** Detail SHALL explain that only confirmed proficiency contributes and the unusual flags SHALL remain available for review
- **AND** the calculation SHALL NOT double the bonus for either combination
