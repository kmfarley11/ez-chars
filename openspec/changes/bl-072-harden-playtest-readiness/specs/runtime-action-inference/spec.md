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
