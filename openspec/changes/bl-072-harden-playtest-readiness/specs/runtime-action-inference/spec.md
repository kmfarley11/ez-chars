# Spec Delta

## MODIFIED Requirements

### Requirement: Versioned Source-Link Persistence

The system SHALL preserve valid item, spell, and feature source links through supported character layout transitions, saves, reloads and JSON backup round trips.

#### Scenario: Custom actions round-trip

- **WHEN** a current character containing custom actions without source links is saved, exported, and imported
- **THEN** those actions SHALL retain their identities and authored fields without gaining source links

#### Scenario: Widened source links round-trip

- **WHEN** a current character containing valid item-, spell-, feature-, or trait-derived action links is saved, exported, and imported
- **THEN** the actions and their character-owned source links SHALL remain semantically equivalent

#### Scenario: An edited snapshot crosses the final v0 transition

- **WHEN** a supported final v0 character has a linked action whose authored text differs from its source
- **THEN** after transition to v1 and backup restore the action SHALL keep its own identity, text, notes, priority and link to the same source on that character
- **AND** loading the action SHALL NOT refresh its text or match another source by name

### Requirement: Source Commands and Navigation

For D&D 2014, View source SHALL open the exact linked record in Detail. A separately labeled section jump SHALL identify its destination. Neither command SHALL resync the action. The system SHALL keep source-specific commands attached to the linked action they affect and SHALL provide a keyboard-accessible way to navigate from that action to its current containing sheet card without adding a separate source-status list.

#### Scenario: Viewing a linked action

- **WHEN** the user views a runtime action linked to an inventory item, spell, Feature, or Trait
- **THEN** that action's entry SHALL expose a concise source control or menu containing source navigation and resync commands
- **AND** on D&D 2014 sheets the menu SHALL distinguish View source, a labeled section jump and resync
- **AND** its runtime-list metadata SHALL display a passive Inventory, Spell, Feature, or Trait label matching the resolved source category
- **AND** the source name and kind context SHALL be available within those commands
- **AND** the action SHALL NOT appear in a second source-management list

#### Scenario: Viewing a custom action

- **WHEN** the user views a runtime action without a source link
- **THEN** its entry SHALL NOT expose source navigation or resync commands
- **AND** its runtime-list metadata SHALL display a passive Custom label

#### Scenario: Inspecting a linked record from a filtered list

- **WHEN** a D&D 2014 player chooses View source on a linked action from its card or Detail
- **THEN** the system SHALL open Detail for that character's linked record even when another record has the same name
- **AND** returning SHALL restore the originating context, including filters and focus
- **AND** inspection SHALL preserve the action's authored fields and priority

#### Scenario: A link no longer resolves when opening the source

- **WHEN** the linked record is unavailable when a D&D 2014 player requests View source
- **THEN** the system SHALL explain that the source is unavailable and leave the action unchanged
- **AND** it SHALL NOT substitute another record or silently jump to the section

#### Scenario: Navigating to an inventory source

- **WHEN** the user activates the section jump for an inventory-linked action
- **THEN** the inventory card containing the item SHALL be scrolled into view
- **AND** keyboard focus SHALL move to that containing card

#### Scenario: Navigating to a spell source

- **WHEN** the user activates the section jump for a spell-linked action
- **THEN** the spell-level card containing the spell SHALL be scrolled into view
- **AND** keyboard focus SHALL move to that containing card

#### Scenario: Navigating to a Feature or Trait source

- **WHEN** the user activates the section jump for a Feature- or Trait-linked action
- **THEN** the separate Features or Traits card containing that source SHALL be scrolled into view
- **AND** keyboard focus SHALL move to that containing card
