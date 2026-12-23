# Character List Presentation Specification

## Purpose

Provide a responsive, accessible presentation of stored character summaries on the home route, adapting smoothly between a semantic desktop data table and touch-friendly mobile card list without layout overflow or behavioral discrepancy.

## Requirements

### Requirement: Character listing presents human-readable summary values

The character listing view SHALL present each supported character's display name, system/edition label, system-appropriate summary, and updated date as formatted human-readable text rather than raw serialized data. Classes and levels SHALL remain visible where applicable to D&D characters, without requiring all systems or sparse characters to supply class information. The document identifier SHALL serve as fallback for an absent display name.

#### Scenario: Character row or card is rendered

- **WHEN** a supported character is prepared for display in the character list
- **THEN** its name, system/edition, supplied summary, and updated timestamp SHALL be readable strings
- **AND** the character identifier SHALL serve as fallback text if a name is absent

#### Scenario: Mixed editions and sparse summaries

- **WHEN** the list contains 2014 and 2024 characters, including a character without class information
- **THEN** the editions SHALL be distinguishable and absent summary facts SHALL not be invented

### Requirement: Desktop viewports render a semantic table

On desktop viewports (at or above the responsive layout breakpoint), the character list SHALL render a semantic HTML table with appropriate column headers, row elements, and action cells.

#### Scenario: Desktop viewport displays character list

- **WHEN** the user views the character list on a viewport at or above the responsive layout breakpoint
- **THEN** records SHALL be presented within a semantic table with column headers and rows
- **AND** each row SHALL contain identity, system, system-appropriate summary, updated timestamp, and primary/secondary actions

### Requirement: Mobile viewports render an accessible card list

On mobile viewports (below the responsive layout breakpoint), the character list SHALL render a semantic list (`<ul role="list">`) containing list items (`<li>`) with card articles (`<article>`) rather than a horizontally overflowing table.

#### Scenario: Mobile viewport displays character cards

- **WHEN** the user views the character list on a viewport below the responsive layout breakpoint
- **THEN** the character records SHALL be presented as a stacked list of cards within an unordered list (`<ul role="list">`) where each card is a list item (`<li>`)
- **AND** the viewport SHALL NOT produce document-level horizontal overflow
- **AND** each card SHALL provide interactive touch targets of at least 44 by 44 CSS pixels on coarse-pointer presentations, without overlapping adjacent targets, for opening the character and accessing secondary management actions

### Requirement: Character selection and management actions remain consistent across viewports

Activating a character record to open its sheet or accessing secondary actions (such as deletion) SHALL execute the identical operations and state transitions regardless of whether rendered as a desktop table row or mobile card.

#### Scenario: Character is selected to open sheet

- **WHEN** a user activates the primary open action on either a desktop table row or a mobile card
- **THEN** the application SHALL navigate to the appropriate system character sheet URL with the character's identifier

#### Scenario: Character deletion is invoked

- **WHEN** a user activates the delete action from a desktop table row or a mobile card
- **THEN** a confirmation dialog SHALL be presented
- **AND** confirming deletion SHALL remove the character from storage and refresh the list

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
