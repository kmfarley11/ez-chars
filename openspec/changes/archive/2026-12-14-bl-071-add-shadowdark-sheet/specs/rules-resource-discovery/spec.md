## ADDED Requirements

### Requirement: Reference panels expose source notices

Every supported system’s Rules reference panel SHALL provide a clearly labeled Source notices link. It SHALL open notice information appropriate to the application version in a new tab or window while preserving the open reference and character context. When the source identifies a section of the notice document, the link SHALL lead to that section. Otherwise it SHALL lead to the complete notice document.

#### Scenario: Reading about an included or external source

- **WHEN** a player opens a reference panel for an included document or an external source
- **THEN** Source notices is reachable without scrolling through the document or outline
- **AND** activating it opens the notice information while the existing reference remains open

#### Scenario: A source has no recognized notice section

- **WHEN** the player opens notices while browsing the resource library or inspecting a source without a recognized section
- **THEN** the complete notice document remains available
