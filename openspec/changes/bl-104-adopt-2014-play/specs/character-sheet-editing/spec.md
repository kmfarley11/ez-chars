# Spec Delta

## ADDED Requirements

### Requirement: One editable 2014 character across Play and Full sheet

A fresh D&D 5e (2014) sheet SHALL open in Play with an accessible way to switch to Full sheet and back. Both views SHALL present one character and preserve saved edits, pending input, notes and validation feedback. Changing presentation SHALL NOT write character data, persist a layout preference or imply a save or discard.

#### Scenario: Player switches with an unfinished edit

- **WHEN** a player changes Hit Dice without confirming and switches to Full sheet and back
- **THEN** the unfinished value SHALL remain available to resume, confirm or cancel
- **AND** cancel SHALL restore the original value without reverting separately saved edits
- **AND** a rejected edit SHALL retain the input and error with a reachable correction path

#### Scenario: A player returns after editing offline

- **WHEN** a player saves a change in Full sheet while offline and reopens that character
- **THEN** Play SHALL display the saved change
- **AND** the normal backup and restore path SHALL preserve the same character and omit view choices

### Requirement: Quick Reference supports ordinary 2014 turns

Play SHALL keep identity visible on the sheet and group live state, notes, inventory access, defenses, checks, skills, saves and applicable spellcasting in Quick Reference before Actions. Common state changes SHALL remain directly editable. Abbreviated readouts SHALL open their existing targeted details or identify a jump explicitly.

#### Scenario: A player changes live state

- **WHEN** a player opens Quick Reference
- **THEN** current and temporary HP, both death save counts, Hit Dice, Inspiration and Conditions SHALL be reachable without switching views
- **AND** inline commands SHALL stay centered under their active field within the screen without moving surrounding fields
- **AND** tapping outside SHALL dismiss floating controls without losing a pending value
- **AND** toggling Inspiration while Hit Dice has a draft SHALL keep the note action associated with Inspiration

#### Scenario: A player looks up a skill without knowing its ability

- **WHEN** a player reveals Skills
- **THEN** all skills SHALL be available by name with their existing modifiers, a proficient-only filter and access to the corresponding details
- **AND** activating a skill or save total SHALL focus its Roll modifier and identify the check by name, with its proficiency controls still available
- **AND** ability checks, saves and proficiency SHALL remain distinguishable, including when a value is missing or overridden

#### Scenario: A player checks a defense and records a clue

- **WHEN** a player activates AC, maximum HP, initiative or speed
- **THEN** the corresponding detail and edit path SHALL be available with focus returned on close
- **AND** Quick Reference SHALL offer quick note capture in two commands including Save and a route to the same scratchpad from the notes section
- **AND** a saved clue SHALL appear once in the scratchpad across both views

#### Scenario: A caster chooses an action

- **WHEN** the player inspects Quick Reference and Actions
- **THEN** available spellcasting ability, save DC, attack bonus and clearly labeled remaining slots SHALL precede Actions
- **AND** the action list SHALL retain full authored descriptions, search, timing, pins and exact source access
- **AND** the player SHALL be able to inspect the primary action within one activation without changing views
