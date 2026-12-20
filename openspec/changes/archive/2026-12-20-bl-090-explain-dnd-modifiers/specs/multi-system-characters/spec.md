# multi-system-characters

## MODIFIED Requirements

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
