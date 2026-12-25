# Dice rolling

## Purpose

Let players roll ordinary tabletop dice offline while keeping the information they need to resolve a turn in view.

## ADDED Requirements

### Requirement: Dice stay within reach offline

Home and every supported character sheet SHALL offer a persistent, consistently positioned Dice control while scrolling. Once the app is ready offline, rolling SHALL work without a connection, prior use of the roller or downloaded rules.

#### Scenario: First roll after a disconnected restart

- **WHEN** a player prepares the app from Home, closes it, disconnects and reopens it
- **THEN** the player can open Dice and select a die in two activations on Home, D&D 2014, D&D 2024 and Shadowdark
- **AND** the roll succeeds even if the player never opened a sheet online.

#### Scenario: Short phone screen

- **WHEN** a player scrolls through Home or uses the full or collapsed sheet outline
- **THEN** the Dice control remains reachable without covering a required action, overlapping a touch target or introducing horizontal scrolling
- **AND** the sheet outline and Rules remain usable.

### Requirement: Selecting a die rolls immediately

The tray SHALL offer d4, d6, d8, d10, d12, d20 and d100. Each activation SHALL produce a fresh, uniformly distributed integer from 1 through the selected number of sides for each die rolled. The default SHALL be one die. The tray SHALL display the die type and a prominent numeric result and stay open for another roll.

#### Scenario: Attack followed by damage

- **WHEN** a player selects d20 and then d10 in the open tray
- **THEN** each selection immediately rolls once without a confirmation step
- **AND** the latest result identifies d10 and a value from 1 through 10, without applying a character modifier.

#### Scenario: Two identical results

- **WHEN** two consecutive rolls of the same die produce the same value
- **THEN** each roll gives distinct visible feedback and an accessible result announcement without moving focus away from the die.

#### Scenario: Rapid rolls and reduced motion

- **WHEN** the player rolls again during any visual feedback
- **THEN** the latest result stays authoritative and earlier feedback cannot replace it or prevent another roll
- **AND** a player requesting reduced motion sees the number immediately without animation.

#### Scenario: Multiple identical dice where quantity selection is available

- **WHEN** the player chooses three dice and taps d6
- **THEN** three independent results and their sum appear together
- **AND** selecting one die and tapping d20 returns to a single result.

### Requirement: Rolling preserves the reading context

Players SHALL be able to consult the relevant dice and modifiers while rolling and scroll the underlying sheet with the tray open. Rolling SHALL leave character data, edits, filters and navigation history unchanged. Roll results SHALL stay temporary and SHALL NOT carry over to another character.

#### Scenario: Reading a move on the sheet

- **WHEN** a player brings a move into view while the tray is open
- **THEN** they can read its authored roll information, roll and dismiss the tray without losing the current scroll position.

#### Scenario: A move is only fully readable inside a dialog

- **WHEN** a read-only action or capability view is the only place the player can see the dice or modifiers
- **THEN** the player can roll while reading that information without closing the view
- **AND** dismissing the tray leaves that view and its focus context intact.

#### Scenario: Keyboard and touch dismissal

- **WHEN** a player opens Dice with the keyboard, rolls and presses Escape
- **THEN** only the tray closes and focus returns to its trigger
- **AND** the player can also dismiss the tray with the trigger or an outside tap without losing their place.

#### Scenario: Changing characters

- **WHEN** a player rolls and then opens another character
- **THEN** the tray starts closed with no previous result and the original character and its backup data remain unchanged.
