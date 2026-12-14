## MODIFIED Requirements

### Requirement: Supported character data hydrates to one current model

The system SHALL validate each supported character against its own current pre-playtest representation before exposing it to application features. D&D 5e 2014, D&D 5e 2024 and Shadowdark SHALL have distinct system and character-layout identities. Unsupported systems, earlier incompatible experimental shapes, and unsupported future versions SHALL be rejected without guessing or rewriting their source data. No automatic migration from earlier experimental 2014 v0 shapes is promised.

#### Scenario: Current v0 character is loaded

- **WHEN** a character declares its supported system's current pre-playtest v0 schema version and satisfies its strict shape
- **THEN** the system SHALL hydrate it without changing its semantic content

#### Scenario: Earlier experimental character is loaded

- **WHEN** a local or imported character declares an experimental schema identifier that predates the current v0 baseline
- **THEN** the system SHALL reject it as outdated without attempting a compatibility migration
- **AND** the source data SHALL NOT be overwritten

#### Scenario: Earlier shape uses the same unstable v0 identifier

- **WHEN** a previously saved 2014 character uses the v0 identifier but no longer satisfies its rebased strict shape
- **THEN** it SHALL be rejected non-destructively rather than partially repaired or treated as a different system

#### Scenario: Future character version is encountered

- **WHEN** a character declares an unsupported future schema version
- **THEN** the system SHALL reject it without guessing a migration or overwriting the source data

#### Scenario: Unknown system or mismatched version is encountered

- **WHEN** a document declares an unsupported system or another system's character-schema version
- **THEN** it SHALL NOT be accepted as a generic playable character or coerced into another system

#### Scenario: Loading a sparse Shadowdark document

- **WHEN** a current Shadowdark character has no class, spells or gear capacity
- **THEN** hydration preserves the omissions and serialization retains the character’s own system and schema identities
