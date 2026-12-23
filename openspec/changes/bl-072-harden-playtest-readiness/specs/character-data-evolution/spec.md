# Spec Delta

## MODIFIED Requirements

### Requirement: Supported character data hydrates to one current model

The system SHALL accept a character only under its declared system, rules release and supported layout. D&D 5e 2014, D&D 5e 2024 and Shadowdark SHALL each accept their own first durable v1 and their final strict v0 layout. Only records satisfying the complete final v0 definition for that system qualify for transition. Unsupported or incompatible records SHALL be rejected without repair or rewriting.

#### Scenario: Current v0 character is loaded

- **WHEN** a local character or reviewed backup entry satisfies its system's final strict v0 definition
- **THEN** the system SHALL accept it as a validated v1 character with only its layout version changed
- **AND** it SHALL preserve identity, timestamps, authored values, manual choices, absent fields, collection order, pins, notes and source relationships

#### Scenario: Loading a mix of supported layouts

- **WHEN** a valid collection contains both final v0 and v1 characters across all three systems
- **THEN** the collection SHALL contain each character once, ready to open on its own sheet in the current layout
- **AND** inspection alone SHALL NOT overwrite the original stored collection

#### Scenario: Earlier experimental character is loaded

- **WHEN** a local or imported character declares an experimental schema identifier that predates the final v0 baseline
- **THEN** the system SHALL reject it as outdated without attempting a compatibility migration
- **AND** the source data SHALL NOT be overwritten

#### Scenario: Earlier shape uses the same unstable v0 identifier

- **WHEN** a previously saved character uses a v0 identifier but fails its system’s final strict checks
- **THEN** the system SHALL reject it without modifying the original or reinterpreting its system

#### Scenario: Future character version is encountered

- **WHEN** a character declares an unsupported future schema version
- **THEN** the system SHALL reject it without guessing a migration or overwriting the source data

#### Scenario: Unknown system or mismatched version is encountered

- **WHEN** a document declares an unsupported system or another system's character-schema version
- **THEN** it SHALL NOT be accepted as a generic playable character or coerced into another system

#### Scenario: Loading a sparse Shadowdark document

- **WHEN** a current Shadowdark character has no class, spells or gear capacity
- **THEN** hydration preserves the omissions and serialization retains the character’s own system and schema identities

### Requirement: Current serialization is versioned and repeatable

The system SHALL save and export only current validated character data for each supported system, and hydrating serialized current data MUST be idempotent. Rules-release identity and character-layout identity SHALL remain distinct.

#### Scenario: Current character is saved

- **WHEN** a valid current character is persisted or exported
- **THEN** the saved character SHALL declare its system's current schema version, using `dnd5e-2014.schema.v1` for 2014, `dnd5e-2024.schema.v1` for 2024 or `shadowdark.schema.v1` for Shadowdark
- **AND** it SHALL retain the selected rules release and only current canonical properties

#### Scenario: Current character round-trips

- **WHEN** a current character is exported and imported without user edits
- **THEN** its semantic character data, stable identities, annotations, priority, relationships, ordering, meaningful absence, and timestamps SHALL remain equivalent after the round trip

#### Scenario: Current hydration is repeated

- **WHEN** current serialized character data is hydrated more than once
- **THEN** subsequent hydration SHALL not duplicate or rewrite records

#### Scenario: Stored or outgoing characters repeat an identity

- **WHEN** a stored collection, persistence attempt, or export contains repeated document identities, including across editions
- **THEN** the application SHALL reject the collection rather than persist or export ambiguous records
- **AND** rejected stored bytes SHALL remain recoverable and a rejected write SHALL leave existing storage untouched

#### Scenario: A durable layout evolves

- **WHEN** a later supported version changes the meaning or shape of a released v1 or later character
- **THEN** the earlier version SHALL retain its original interpretation and remain readable through validated transitions in order
- **AND** failure at any step SHALL reject the collection without saving partial results

### Requirement: Rejected local data remains recoverable until explicit reset

If stored characters cannot load, the application SHALL preserve the original data, explain the compatibility issue, offer the untouched source for download and require explicit confirmation to reset it. Demo interactions, edits, creation, deletion and import attempts SHALL NOT overwrite rejected data. The download SHALL NOT promise a valid current backup or automatic restoration. A visible pre-release notice SHALL distinguish durable layout support from the risk of losing local data.

#### Scenario: Interacting after a rejected load

- **WHEN** stored data is rejected and the user subsequently inspects or edits temporary example characters
- **THEN** the original stored source SHALL remain unchanged through repeated interactions and reload
- **AND** any temporary state SHALL be clearly distinguished from persisted recovery

#### Scenario: Downloading the original data

- **WHEN** the user requests an original-data download from recovery
- **THEN** the application SHALL download the unnormalized stored source without transmitting it to a service
- **AND** the download SHALL NOT dismiss recovery, clear storage, or substitute example characters

#### Scenario: Resetting rejected storage

- **WHEN** the user explicitly confirms reset
- **THEN** the application SHALL replace rejected data with a valid baseline and resume ordinary persistence only after successful completion
- **AND** cancellation or storage failure SHALL leave recovery active without claiming a successful reset

#### Scenario: A mixed stored collection contains an unsupported entry

- **WHEN** any entry prevents the stored character collection from validating
- **THEN** the original collection SHALL remain recoverable as a whole rather than silently persisting only the supported entries

#### Scenario: Reviewing backup limits

- **WHEN** a player checks compatibility before updating
- **THEN** the notice SHALL explain the supported transition, the possibility that older builds reject newer saves and the need to keep independent JSON backups

## ADDED Requirements

### Requirement: Local changes succeed only when saved

In normal use the application SHALL acknowledge and display a change as committed only after the complete validated collection has been saved locally. On failure it SHALL keep the previous committed collection and explain the failure accessibly with a way to retry. Clearly marked temporary examples during rejected-data recovery SHALL remain isolated.

#### Scenario: Creating or deleting a character fails

- **WHEN** the browser refuses the write for a new or removed character
- **THEN** the list SHALL retain its previous membership, no uncommitted character SHALL open and reopening SHALL show the previous collection

#### Scenario: First save after a transition fails

- **WHEN** the application opens supported v0 data and the first attempted edit cannot be saved
- **THEN** the saved original SHALL remain untouched and the player SHALL be able to retry the edit
- **AND** a successful retry SHALL save the complete current collection once, with the edit intact after reload
