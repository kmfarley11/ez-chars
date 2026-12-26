# Spec Delta

## MODIFIED Requirements

### Requirement: Phone-sized collection cards preserve at-a-glance priority

Phone previews SHALL show up to five priority-first equipment, spell or Runtime Action records and up to seven Supporting Collection records. Actions and spells SHALL use the same search and quickfilter results as Browse without changing density thresholds. The full list SHALL remain reachable. D&D 2014 Runtime Action descriptions SHALL wrap in full. Other compact summaries SHALL stay on one line with full text available to assistive technology.

#### Scenario: Phone eligible collection has few enough records

- **WHEN** a phone-sized eligible collection contains no more records than its compact preview limit (5 for equipment and spells; 7 for Supporting Collections)
- **THEN** every matching record SHALL appear in its canonical priority-first presentation order within the compact card without a remaining-item announcement

#### Scenario: Phone Runtime Actions has few enough records

- **WHEN** Runtime Actions contains 5 or fewer records on a phone-sized sheet
- **THEN** every matching action SHALL appear in priority-first timing/name order within the compact card without a remaining-item announcement

#### Scenario: Phone collection exceeds its preview limit

- **WHEN** a phone-sized collection contains more records than its applicable compact preview limit
- **THEN** only the applicable first matching canonical records SHALL appear in the compact preview
- **AND** the complete collection SHALL remain reachable through an explicitly named browse action that includes the exact total item count
- **AND** for narrowed Runtime Actions and Spells, that action SHALL instead identify the matching count, with a visible matching-versus-total count and independent resets making excluded records recoverable without changing priority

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

On phones, players SHALL be able to search while browsing a long D&D 2014 Other Gear list without first scrolling back to the beginning.

#### Scenario: Switching from scrolling to search

- **WHEN** a player scrolls down in Other Gear Browse and focuses search
- **THEN** the search field SHALL remain visible and usable with the phone keyboard open
- **AND** matching records SHALL remain visible and reachable in the same scrolling list
