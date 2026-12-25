## ADDED Requirements

### Requirement: D&D 2014 players manage individual conditions in Live state

The 2014 sheet SHALL show a compact, ordered list of manual condition names near Inspiration. Players SHALL be able to add or edit one nonblank name inline, remove one occurrence immediately and undo the latest removal. The list SHALL preserve punctuation, duplicate names and unrelated data through offline reload and JSON restore.

#### Scenario: Opening a sparse character

- **WHEN** no conditions are recorded
- **THEN** the sheet SHALL show the Conditions label and Add without reserving an empty editor
- **AND** opening and cancelling Add SHALL leave an absent list absent

#### Scenario: Editing one name

- **WHEN** the player activates Add or a name by touch or keyboard
- **THEN** Save or Enter outside composition SHALL commit only the requested change and Cancel or Escape SHALL discard it
- **AND** blank or rejected changes SHALL keep the draft and explain the error without changing saved names

#### Scenario: Removing and restoring a duplicate

- **WHEN** the player removes the last Prone from Prone, Poisoned, Prone
- **THEN** only the first Prone and Poisoned SHALL remain in that order
- **AND** Undo SHALL restore the removed occurrence in place until the next successful condition change or leaving the sheet

#### Scenario: Clearing the last name

- **WHEN** the player removes the sole condition
- **THEN** an explicit empty list SHALL survive reload and backup restore

#### Scenario: Saving after a competing edit

- **WHEN** the conditions have changed since editing began or since the removal being undone
- **THEN** the sheet SHALL reject that stale change with accessible feedback and preserve the newer list

### Requirement: Each 2014 class summary opens its own Detail

The 2014 sheet SHALL present each class as one wrapping button in authored order. The button SHALL group the name, level, available subclass and note count, with no separate underlined name action. Add SHALL stay separate and removal SHALL retain explicit confirmation in Detail.

#### Scenario: Opening a class by its metadata

- **WHEN** the player activates the name, level, subclass, note count or padding of a class button
- **THEN** the sheet SHALL open the selected class in Detail without starting an edit or modifying character data

#### Scenario: Moving between classes by keyboard

- **WHEN** the player tabs through multiple classes
- **THEN** each class SHALL provide one tab stop with its metadata available to assistive technology
- **AND** Enter or Space SHALL open Detail and closing it SHALL return focus to the same class when present
