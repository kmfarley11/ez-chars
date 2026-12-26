# Spec Delta

## MODIFIED Requirements

### Requirement: Phone-sized collection cards preserve at-a-glance priority

On D&D 2014 phones, Runtime Actions, Spells and each equipment group SHALL show all matches inline for up to five total records and preview the first three matches for larger lists. Supporting Collections SHALL retain their seven-record limit. Previews SHALL preserve priority and the same search and quickfilter results as Browse. Action descriptions SHALL wrap in full. Other summaries SHALL stay on one line with complete text available to assistive technology.

#### Scenario: Phone eligible collection has few enough records

- **WHEN** a phone-sized equipment group or spell collection contains five or fewer records, or a Supporting Collection contains seven or fewer
- **THEN** all matches SHALL appear in canonical priority-first order without a remaining-item announcement

#### Scenario: Phone Runtime Actions has few enough records

- **WHEN** Runtime Actions contains 5 or fewer records on a phone-sized sheet
- **THEN** every matching action SHALL appear in priority-first timing/name order within the compact card without a remaining-item announcement

#### Scenario: Phone collection exceeds its preview limit

- **WHEN** a D&D 2014 phone collection exceeds its unfiltered threshold
- **THEN** the preview SHALL show the first three matching Runtime Actions, Spells or records in that equipment group, or the first seven matching Supporting Collection records, showing all matches if fewer remain
- **AND** the complete collection SHALL remain reachable through a named browse command with the exact item count
- **AND** for narrowed collections with on-sheet filters the command SHALL identify the matching count, with visible matching and total counts and independent resets

#### Scenario: Filters narrow a dense list

- **WHEN** a player narrows a 16-action collection to four matching actions
- **THEN** the phone preview SHALL show the first three matches and Browse SHALL expose all four in the same order
- **AND** narrowing to one match SHALL show that match, and narrowing to zero SHALL show a no-match state with usable resets
- **AND** clearing filters SHALL restore the first three of all 16 without changing pins

#### Scenario: Pinned records exceed the eligible preview limit

- **WHEN** an eligible collection contains more matching pinned records than fit in its phone preview
- **THEN** the preview SHALL contain only the applicable number of alphabetically first matching pinned records
- **AND** every other pinned and unpinned record SHALL remain reachable through the complete collection workflow

#### Scenario: Preview detail exceeds the card width

- **WHEN** a compact preview summary other than a D&D 2014 Runtime Action description is wider than its available row
- **THEN** the visible summary SHALL truncate on one line with an ellipsis rather than expanding or overflowing the card
- **AND** assistive technology SHALL retain access to the complete record label and detail
- **AND** the compact preview SHALL NOT introduce horizontal scrolling

#### Scenario: A 2014 action description exceeds the card width

- **WHEN** a D&D 2014 Runtime Action has a description longer than one line on a phone
- **THEN** the entire description SHALL wrap within the card without horizontal scrolling or opening Detail
- **AND** filtering or pinning SHALL NOT hide any part of a displayed description

## ADDED Requirements

### Requirement: D&D 2014 action cards provide a single clear route to Detail

A D&D 2014 Runtime Action card SHALL allow activation across the card body while keeping its other commands independent.

#### Scenario: Opening an action

- **WHEN** a player taps an action's name, description or body padding, or activates its Detail target by keyboard
- **THEN** Detail SHALL open for that action
- **AND** returning SHALL preserve the filtered list and restore focus to the originating action when still present

#### Scenario: Interacting without opening the action

- **WHEN** a player scrolls, selects text or uses a separate command such as Pin or Source
- **THEN** the card SHALL NOT also open action Detail

### Requirement: D&D 2014 Other Gear search stays reachable

On D&D 2014 phones, players SHALL be able to discover search before scanning a dense Other Gear preview and use it while browsing without scrolling back to the beginning.

#### Scenario: Discovering Other Gear search

- **WHEN** Other Gear contains 14 items on a D&D 2014 phone sheet
- **THEN** a single “Browse and search all 14 items” command SHALL precede the three preview records in reading and focus order
- **AND** activating it SHALL open the complete searchable list with its current total
- **AND** closing Browse SHALL return focus to the command while it remains available

#### Scenario: Switching from scrolling to search

- **WHEN** a player scrolls down in Other Gear Browse and focuses search
- **THEN** the search field SHALL remain visible and usable with the phone keyboard open
- **AND** matching records SHALL remain visible and reachable in the same scrolling list
