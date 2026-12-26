# Spec Delta

## ADDED Requirements

### Requirement: Runtime information and quick notes are within reach

From a freshly opened sheet in any supported system, current state, the scenario’s primary action or capability and quick notes SHALL each be visible or reachable within one deliberate control activation. A player SHALL be able to record a new freeform note within two activations including confirmation. Count commands that change the view, start an operation or commit it. Scrolling, moving focus and entering text do not count.

#### Scenario: Finding play information on a phone

- **WHEN** a player or GM opens a representative, sparse or saturated sheet at 360 × 800 CSS pixels
- **THEN** the player SHALL be able to find current HP, inspect the designated action or capability and locate the quick notes within the access limit for each
- **AND** no unrelated field completion or separate character mode SHALL be required

#### Scenario: Reading the opening move

- **WHEN** a player inspects the designated primary action or capability on a phone or desktop
- **THEN** its name and any authored target, roll and effect SHALL be readable within the same one-activation limit, without horizontal page scrolling or consulting a separate source
- **AND** the player SHALL be able to distinguish the action from neighboring choices

#### Scenario: Finding an action beyond the preview

- **WHEN** only part of the matching action or capability list is shown
- **THEN** the player SHALL be able to tell that more results are available and reach the remaining matches from the collection
- **AND** an unpinned match SHALL remain accessible even when pinned choices fill the preview

#### Scenario: Finding the 2014 scratchpad

- **WHEN** a player opens Background, Roleplay, & Notes on a D&D 2014 sheet
- **THEN** the scratchpad and its Add quick note command SHALL precede the background and roleplay fields in reading and keyboard order
- **AND** the same entry point SHALL be available with empty or populated notes

#### Scenario: Capturing a clue

- **WHEN** a player records “Look under the bridge.” from the open sheet by keyboard, pointer or touch
- **THEN** a path within the two-activation limit SHALL save that text to the current character’s own notes without requiring a title or editing unrelated data
- **AND** the saved note SHALL be readable after reload and isolated JSON restore

#### Scenario: Cancelling a new note

- **WHEN** a player cancels the draft without saving it
- **THEN** no empty note SHALL be added and focus SHALL return to the initiating control or its stable equivalent

### Requirement: A failed local save preserves the player's work

When local storage refuses a sheet change, the sheet SHALL retain the previous committed values, communicate the failure accessibly and allow retry. The player SHALL retain any active draft and its context.

#### Scenario: Retrying an edit

- **WHEN** saving a focused field, runtime value, note or collection record fails while the player has a draft
- **THEN** the draft SHALL remain editable with its entered values and the player SHALL be able to cancel or retry
- **AND** a successful retry SHALL apply the intended change once and preserve unrelated values after reload

#### Scenario: An immediate action fails

- **WHEN** the browser refuses an immediate change such as a pin or checkbox toggle
- **THEN** the action SHALL reflect the previously saved state and remain operable with an accessible failure message
