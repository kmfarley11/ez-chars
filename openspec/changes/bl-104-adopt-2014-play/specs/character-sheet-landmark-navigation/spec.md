# Spec Delta

## MODIFIED Requirements

### Requirement: A sheet exposes a system-owned landmark hierarchy

Each system SHALL expose an ordered outline matching the visible sheet. Both 2014 views SHALL retain the same eight sections and stable destinations, including the existing third region link. Play SHALL group them under Overview, Runtime and Character details. Full sheet SHALL retain Overview, Runtime and Organizational.

#### Scenario: User opens the complete 2014 outline

- **WHEN** a user reveals the complete labeled sheet outline
- **THEN** the three parent landmarks and eight child landmarks SHALL appear in their visible sheet order and parent relationships
- **AND** individual fields, cards, inventory groups, and spell levels SHALL NOT appear as first-level navigation destinations

#### Scenario: A later system adopts sheet navigation

- **WHEN** another supported system exposes the landmark-navigation capability
- **THEN** that system SHALL provide labels, hierarchy, icons where used, and ordering that match its own visible sheet organization
- **AND** it SHALL NOT be required to adopt the 2014 landmark vocabulary

#### Scenario: A player opens a character without a destination

- **WHEN** a player opens a 2014 character in Play without a section link
- **THEN** Runtime SHALL be expanded and Overview and Character details SHALL start collapsed
- **AND** the character name, recorded class summary and identity shortcut SHALL remain visible

#### Scenario: Player opens the Play outline

- **WHEN** the player expands the 2014 outline in Play
- **THEN** Overview SHALL contain Meta / Top-level Info
- **AND** Runtime SHALL contain only Quick Reference and Actions / Runtime Summary, in that order
- **AND** Character details SHALL contain Abilities & Proficiencies, Features & Traits, Spells, Inventory / Equipment and Background, Roleplay, & Notes in that order
- **AND** selecting the book labeled Rules reference SHALL dismiss any outline dialog, open the reader and return focus to the available book control on close

#### Scenario: Player opens Full sheet

- **WHEN** the player switches to Full sheet
- **THEN** the three sections from Abilities & Proficiencies through Spells SHALL follow Actions under Runtime, leaving inventory and notes under Organizational
- **AND** the persistent Rules shortcut SHALL remain reachable at the right edge

### Requirement: Approved 2014 landmarks have independent collapse boundaries

Abilities & Proficiencies and Features & Traits SHALL be separate 2014 landmark destinations and collapse units in both views. An explicit jump SHALL reveal the target under its current parent without resetting unrelated disclosure choices.

#### Scenario: User collapses one formerly combined destination

- **WHEN** a user collapses Abilities & Proficiencies or Features & Traits
- **THEN** the other destination SHALL retain its existing expanded or collapsed state
- **AND** both destinations SHALL remain independently available through sheet navigation

#### Scenario: Player follows an existing link to a moved section

- **WHEN** a player opens an existing Spells link or revisits it with Back or Forward
- **THEN** the current view SHALL reveal and focus Spells, including when the character has no spells
- **AND** a link to the former Organizational region SHALL reach Character details in Play

## ADDED Requirements

### Requirement: Play shortcuts return to their origin

A local Quick Reference shortcut SHALL reveal the requested destination and offer a direct return without adding browser history. Explicit outline selections SHALL retain their existing history behavior and supersede any previous local return.

#### Scenario: A player spends a spell slot

- **WHEN** a player follows a remaining-slot shortcut, changes Used and chooses Back to Quick Reference
- **THEN** the updated count SHALL be visible and the initiating level SHALL regain focus
- **AND** if that control is no longer available, Quick Reference SHALL be revealed and focused instead

#### Scenario: A player changes destination

- **WHEN** a player uses Gear & coins and then selects Features & Traits from the outline
- **THEN** the sheet SHALL focus Features & Traits without a stale inventory return control
- **AND** browser Back SHALL revisit the previous explicit destination
