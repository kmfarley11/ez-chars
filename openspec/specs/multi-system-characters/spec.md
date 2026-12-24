# Multi-system Characters

## Purpose

Provide explicit system selection and authoritative lifecycle dispatch so supported characters retain their own rules identity, data and sheet behavior without imposing one system's structure on another.

## Requirements

### Requirement: Creation explicitly selects a supported rules system

The application SHALL offer distinct D&D 5e 2014, D&D 5e 2024 and Shadowdark creation choices and create a character belonging to the selected system and adopted rules release. System identity SHALL remain visible in the character list and sheet. Selecting a system SHALL NOT convert or alter another character.

#### Scenario: Creating a 2024 character

- **WHEN** a user selects the 2024 creation choice
- **THEN** the new character belongs to the adopted SRD 5.2.1 rules release and opens in the 2024 sheet
- **AND** existing 2014 characters remain unchanged

#### Scenario: Creating a Shadowdark character

- **WHEN** a user selects Shadowdark
- **THEN** the character list and sheet identify the new character as Shadowdark and its sheet accepts sparse system-native information

#### Scenario: Creating a 2014 character

- **WHEN** a user selects the 2014 creation choice
- **THEN** the character retains the current 2014 identity and supported sheet behavior rather than inheriting 2024 defaults

### Requirement: Sheet access respects the stored system identity

Opening a supported character SHALL select its own system sheet. An incorrect-system, missing-character, or unsupported-character request SHALL provide a non-mutating recovery path instead of rendering that character through another system's editor.

#### Scenario: Opening from a mixed list

- **WHEN** a user opens a character from a list containing both D&D editions and Shadowdark
- **THEN** the corresponding sheet and system label are displayed with that character's data

#### Scenario: Following a wrong-edition sheet link

- **WHEN** a valid character is requested through another supported system’s sheet destination
- **THEN** the application explains the mismatch and offers the correct sheet
- **AND** no wrong-edition editor is exposed and the document is unchanged

#### Scenario: Following a missing character link

- **WHEN** a sheet destination has no matching local character
- **THEN** the application provides a clear return-to-list path without substituting an editable unrelated character

### Requirement: Shared lifecycle preserves system-owned character meaning

Supported systems SHALL share creation, listing, persistence, and backup workflows without requiring identical gameplay fields or layouts. Editing, annotating, prioritizing, or deleting one character SHALL NOT mutate another character, its system selection, or shared example originals. Existing 2014 workflows SHALL remain available, with calculated modifiers alongside preserved manual choices.

#### Scenario: Independent edits across editions

- **WHEN** a user changes a 2024 character, then opens and reloads a 2014 character
- **THEN** the 2024 change is retained on that character and the 2014 character remains unchanged

#### Scenario: Missing optional character concepts

- **WHEN** a valid supported character lacks classes, inventory, spellcasting, or other optional gameplay information
- **THEN** shared list, open, and backup operations remain usable without manufacturing those facts

#### Scenario: Retaining 2014 workflows

- **WHEN** a user edits a current rebased 2014 character
- **THEN** its accepted focused editing, notes, pins, quickfilters, source-linked actions, landmarks, and reference interactions remain available with their existing meanings

#### Scenario: Authoring 2014 runtime and identity facts

- **WHEN** a 2014 user records save or skill bonuses, skill expertise, passive perception, inspiration, player name or subclass
- **THEN** these facts SHALL be reachable through focused editing and survive storage and supported backup/restore
- **AND** changing proficiency or expertise SHALL update affected calculations without changing authored bonuses or overwriting unrelated notes
- **AND** Inspiration SHALL retain its 2014 label without applying 2024 rules effects

#### Scenario: Retaining independent 2014 proficiency choices

- **WHEN** a 2014 player updates skill proficiency or Expertise independently
- **THEN** each choice and its notes SHALL remain independently editable and the active manual total SHALL stay fixed
- **AND** a proficient skill with Expertise SHALL count the proficiency bonus twice in its calculation
- **AND** Expertise without recorded proficiency SHALL retain both original choices, explain the inconsistency in Detail and contribute +0 until proficiency is recorded

### Requirement: Restore the default example characters

The home character list SHALL offer a confirmed reset of the same examples supplied on first use across all supported systems.

#### Scenario: Reviewing examples from an existing character list

- **WHEN** a user confirms the example reset in a healthy local collection
- **THEN** missing examples are added and edited examples return to their default values under their original IDs
- **AND** other characters remain available after reload

#### Scenario: Cancelling or failing a reset

- **WHEN** the user cancels the reset or the browser cannot save it
- **THEN** the current list and the stored collection remain intact

### Requirement: Default examples support immediate play

On first use, Home SHALL offer distinct, playable heroes for D&D 2014, D&D 2024 and Shadowdark, along with sparse companions. The roster SHALL exclude artificial stress characters and test labels. After offline preparation a player SHALL be able to open a hero and play a short scene without creating the character, filling in missing essentials or downloading rules.

#### Scenario: Take a first turn

- **WHEN** a player opens a hero by system and name while disconnected
- **THEN** the sheet shows current and maximum HP, defense, relevant abilities, usable gear and an authored note
- **AND** the player can identify a first action and determine its target, applicable roll and effect from the sheet

#### Scenario: Choose between simple and detailed heroes

- **WHEN** players choose among the D&D 2014 examples
- **THEN** they can choose a straightforward martial hero or a caster with a larger spellbook and searchable equipment at the same level
- **AND** the caster distinguishes spells ready for use from other learned spells and provides a usable opening choice without browsing the entire collection

#### Scenario: Run a sparse companion

- **WHEN** the GM opens a sparse companion
- **THEN** the GM can find current HP, a useful action or capability and a note even when optional player-character details are absent

### Requirement: A roster update respects existing collections

Installing an updated roster SHALL leave saved collections, including intentionally empty lists, unchanged. Returning examples SHALL retain their identities. Unrelated new examples SHALL receive distinct identities.

#### Scenario: Upgrade with local edits

- **WHEN** an installation with an edited returning example, a retired example and a personal character opens after an update
- **THEN** all three retain their saved content and no new examples are inserted automatically

#### Scenario: Choose to restore current examples

- **WHEN** the user confirms example reset in that collection
- **THEN** missing current examples appear and the edited returning example reverts to its current default exactly once
- **AND** the retired example and personal character retain their saved identities and contents
