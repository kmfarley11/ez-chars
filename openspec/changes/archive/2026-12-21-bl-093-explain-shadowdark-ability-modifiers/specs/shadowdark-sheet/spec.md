# Shadowdark ability modifiers

## ADDED Requirements

### Requirement: Shadowdark abilities show a signed modifier and explain missing scores

Each of the six Shadowdark abilities SHALL show one signed modifier, including +0 for zero. With calculation selected, the sheet SHALL subtract 10 from the score, divide by two, round down and limit the result to −4 through +4. Every missing score SHALL show a compact warning immediately before the empty value. Calculation SHALL provisionally assume 10 for that ability only.

#### Scenario: Scanning ability values

- **WHEN** a player reads the abilities at desktop or phone width
- **THEN** Score and Modifier SHALL have equal typographic emphasis and consistent vertical spacing across widths with separate touch targets
- **AND** hovering the modifier value SHALL identify the same manual, calculated or provisional result and explanation as opening the ability
- **AND** the warning and pen nib SHALL retain their own explanations

#### Scenario: Understanding the upper limit

- **WHEN** a player increases a score from 18 to 20 with calculation active
- **THEN** the modifier tooltip and editor SHALL explain that scores of 18 or more give the maximum calculated modifier of +4
- **AND** switching to a manual +6 SHALL replace the limit explanation with the manual source and show +6

#### Scenario: Opening an untouched hireling

- **WHEN** a player opens a character with no ability values
- **THEN** all six scores SHALL remain empty with one warning apiece and all six modifiers SHALL show +0
- **AND** opening any ability SHALL explain that the score is missing and the assumed 10 gives provisional +0
- **AND** the warnings SHALL NOT block editing or require completion

#### Scenario: Recording the assumed score

- **WHEN** a player records 10 for one missing score with calculation active
- **THEN** that modifier SHALL stay +0, its explanation SHALL identify the recorded score and only that score’s warning SHALL disappear
- **AND** clearing the score SHALL restore the warning and provisional explanation

#### Scenario: Calculating from recorded scores

- **WHEN** a player saves scores of 1, 3, 9, 10, 11, 14, 16, 18 and 20 in turn
- **THEN** the calculated modifier SHALL immediately read −4, −4, −1, +0, +0, +2, +3, +4 and +4 respectively
- **AND** a recorded score below 1 SHALL remain visible as entered with a calculated −4 and an explanation of the lower limit

### Requirement: Shadowdark manual modifiers remain independent of the score

An entered modifier SHALL take precedence until the player switches to calculation or clears the override. All active overrides SHALL use the same compact pen nib immediately before the value. Equality with the calculation SHALL NOT affect presentation or source selection. The editor and value tooltip SHALL identify a manual reading and explain that it does not use the score. They SHALL omit inactive calculations, assumptions and limits.

#### Scenario: Changing a score under an override

- **WHEN** a player changes Strength from 14 to 16 with a manual +2
- **THEN** the active +2 and nib SHALL stay unchanged and the explanation SHALL omit the unused +3
- **AND** clearing the score SHALL keep the same manual +2, flag the missing score and leave the manual explanation intact
- **AND** selecting calculation with the score still missing SHALL show provisional +0 and explain the assumed 10

#### Scenario: Restoring a manual zero

- **WHEN** a player enters a manual 0 with no score, then chooses Use calculation
- **THEN** +0 and the score warning SHALL remain, the nib SHALL disappear and the editor SHALL offer to restore manual +0
- **AND** restoring +0 SHALL bring back the nib without changing the warning or inventing a score

#### Scenario: Clearing a manual modifier

- **WHEN** a player explicitly clears and saves a manual +6 for a score of 18
- **THEN** the previously active +6 SHALL give way to calculated +4 and the cleared number SHALL no longer be restorable
- **AND** notes and other abilities SHALL remain unchanged

#### Scenario: Understanding the two cues on a phone

- **WHEN** a player inspects an ability with a missing score and a manual modifier
- **THEN** the warning and nib SHALL each explain their own meaning on hover
- **AND** the player SHALL be able to inspect both meanings and switch sources by keyboard or touch without relying on hover, color or a separate legend

#### Scenario: Protecting a draft

- **WHEN** a player attempts a source change with an unsaved edit, cancels a draft or submits an invalid modifier
- **THEN** the sheet SHALL preserve the committed values and source until a valid change is confirmed
- **AND** a dirty draft SHALL receive the usual resolution choices and a failed save SHALL retain the editable draft with feedback
