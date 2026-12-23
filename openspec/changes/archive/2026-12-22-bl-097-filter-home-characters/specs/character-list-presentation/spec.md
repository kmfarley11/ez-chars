# Spec Delta

## ADDED Requirements

### Requirement: Home combines system choices with character search

For a nonempty list, Home SHALL offer D&D 2014, D&D 2024 and Shadowdark as independently selectable filters alongside one search field. No selection SHALL include all systems. Otherwise a character SHALL match any selected system. Within those results, nonblank search text SHALL match a case-insensitive substring of either the displayed name or the class summary after trimming surrounding query whitespace. Matches SHALL update as the controls change, preserving list order.

#### Scenario: Search across editions

- **WHEN** a player selects D&D 2014 and Shadowdark and types `FiGh` with a space on each side
- **THEN** Home shows matching names and class summaries from either selected system, including a multiclass character with Fighter as a second class
- **AND** a D&D 2024 Fighter remains hidden until that edition is included or the system selection is cleared

#### Scenario: Find sparse characters

- **WHEN** a character has no class and the query matches part of its displayed name or its displayed fallback identifier
- **THEN** the character appears if its system is included
- **AND** a match only in a hidden identifier, notes, system label or date does not qualify

#### Scenario: Clear one restriction at a time

- **WHEN** the player clears the search or enters only whitespace
- **THEN** all characters in the selected systems appear and the system choices remain selected
- **WHEN** the player enters a new search and resets the system choices
- **THEN** the search stays in place and applies across all systems

### Requirement: Home filters are accessible and temporary

Home SHALL offer the same filtering and resets by keyboard and touch, including after offline preparation with no network. The controls SHALL have accessible names and expose each system's selection state. Each visit SHALL start with an empty search and no systems selected.

#### Scenario: Change layout during a visit

- **WHEN** a user switches between the desktop table and phone cards while filtering
- **THEN** the controls retain their values and the same matches remain in the same order
- **AND** the controls fit without horizontal page scrolling and provide nonoverlapping targets of at least 44 by 44 CSS pixels on coarse pointers

#### Scenario: Open a result and return offline

- **WHEN** a player filters a prepared offline list, opens a matching character and returns via Home or browser Back
- **THEN** the chosen character opens in its own system sheet and the return shows the full current list with both filters clear

#### Scenario: Recover from no matches

- **WHEN** the local list contains characters but none match
- **THEN** Home identifies that no characters match the filters and leaves both controls available to revise or clear
- **AND** clearing both reveals the full list

#### Scenario: Start with no characters

- **WHEN** the local list is empty
- **THEN** Home offers the existing create or import guidance without suggesting a filter change

### Requirement: Filtering affects only the visible list

Filtering SHALL preserve stored characters, character action targets and the scope of whole-collection operations.

#### Scenario: Export while filtering

- **WHEN** a player requests and confirms export with some or all characters hidden by filters
- **THEN** the confirmation count and downloaded backup cover the entire local list, including hidden characters

#### Scenario: Delete the last visible match

- **WHEN** the user confirms deletion of the only matching character while others are hidden
- **THEN** only that character is removed and the no-matches message appears
- **AND** clearing the filters reveals the remaining characters unchanged
