# Character Data Evolution

## Purpose

Define how current character documents validate and serialize through the pre-playtest compatibility epoch while preserving meaningful absence and establishing the source-identity and future-version boundaries required for safe evolution.

## Requirements

### Requirement: Linkable source identities are stable

Every 5e inventory item, spell, feature reference, language and tool SHALL have a stable, non-empty identity unique within its own collection. Feature identities SHALL be unique across general and nested feature collections. Renaming, alphabetical presentation, Pin changes, supported bulk editing, persistence and JSON backup/restore SHALL preserve these identities.

#### Scenario: Complete source and priority-target identities are accepted

- **WHEN** a current character gives every inventory item, spell, class feature, subclass feature, ancestry trait, background feature, language, and tool a non-empty identity
- **AND** those identities are unique within their required namespaces
- **THEN** current-character validation SHALL preserve those identities unchanged

#### Scenario: Missing or colliding identities are rejected

- **WHEN** current character data omits a required inventory, spell, feature, language, or tool identity or contains a collision in any required identity namespace
- **THEN** validation SHALL reject the character without inventing, repairing, removing, or merging records

#### Scenario: Renaming a language or tool

- **WHEN** a user renames an existing language or tool through a supported edit
- **THEN** that record SHALL retain its stable identity, annotations, source context, and Pin state
- **AND** unrelated records SHALL remain unchanged

### Requirement: Current priority state is validated and identity-owned

The current D&D 5e 2014 character representation SHALL associate Pin state only with valid stable identities in an eligible collection. Missing priority state SHALL mean that an entry is unpinned. Invalid, duplicate, cross-collection, or dangling priority identities SHALL be rejected rather than guessed, repaired, or silently removed during current-version validation.

#### Scenario: Valid current priority state is loaded

- **WHEN** a current character associates Pin state only with stable identities that exist in their declared eligible collections
- **THEN** validation SHALL preserve that state unchanged
- **AND** every eligible identity without associated priority state SHALL remain valid and be interpreted as unpinned

#### Scenario: Invalid current priority state is loaded

- **WHEN** current-version character data contains a duplicate, dangling, ambiguous, or cross-collection priority identity
- **THEN** validation SHALL reject the character without guessing a target or rewriting the source data

#### Scenario: Current priority state round-trips

- **WHEN** a valid current character with pinned entries is saved, exported, imported, or hydrated repeatedly
- **THEN** its Pin state and stable target identities SHALL remain semantically equivalent without duplication or reassignment

### Requirement: Current runtime-action source references resolve locally

The current character representation SHALL accept a runtime-action source link only when its kind and identity resolve to exactly one eligible character-owned record.

#### Scenario: Current source link resolves

- **WHEN** a current character contains an item-, spell-, or feature-linked runtime action
- **THEN** that source identity SHALL resolve to exactly one eligible record of the declared kind on the same character

#### Scenario: Invalid current source link is imported

- **WHEN** current-version character data contains a source link that is missing, ambiguous, or ineligible
- **THEN** validation SHALL reject that current character data without guessing a target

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

### Requirement: Current serialization is versioned and repeatable

The system SHALL save and export only current validated character data for each supported system, and hydrating serialized current data MUST be idempotent. Rules-release identity and character-layout identity SHALL remain distinct.

#### Scenario: Current character is saved

- **WHEN** a valid current character is persisted or exported
- **THEN** the saved character SHALL declare its system's current schema version, using `dnd5e-2014.schema.v0` for 2014, `dnd5e-2024.schema.v0` for 2024 or `shadowdark.schema.v0` for Shadowdark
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

### Requirement: Structural defaults do not erase meaningful absence

Each system SHALL keep supported empty collections and groups stable while preserving absent optional capabilities and unknown facts. Shared operations SHALL NOT require identical identity, class, feature, inventory or notes structures across systems. The 2014 sheet SHALL retain its ability groups while allowing missing scores, modifiers and proficiency bonus. Sparse 2024 records SHALL NOT require fabricated gameplay values.

#### Scenario: Empty universal groups are available

- **WHEN** a valid 2014 character has no inventory, notes, actions, currency, roleplay text, languages, or tools
- **THEN** application features SHALL receive valid empty values for those groups without reconstructing missing parents

#### Scenario: Optional capability is absent

- **WHEN** a valid supported character does not possess an optional capability such as spellcasting
- **THEN** the current model SHALL preserve that meaningful absence until an explicit edit creates the capability

#### Scenario: A sparse 2024 character omits unknown facts

- **WHEN** a 2024 character omits its class, ability scores, or other optional facts
- **THEN** hydration, summary, editing of known values, and backup SHALL work without inventing those facts

#### Scenario: Creating an empty 2014 character

- **WHEN** a player creates a new 2014 character without ability scores, modifiers or proficiency bonus
- **THEN** those inputs SHALL remain unrecorded through opening, saving unrelated information, reloading and backup
- **AND** supplying or clearing one optional input SHALL leave other inputs and their notes intact

### Requirement: Rejected local data remains recoverable until explicit reset

If stored characters cannot load, the application SHALL preserve the original data, explain the compatibility issue, offer the untouched source for download and require explicit confirmation to reset it. Demo interactions, edits, creation, deletion and import attempts SHALL NOT overwrite rejected data. The download SHALL NOT promise a valid current backup or automatic restoration. The pre-release preservation disclaimer SHALL remain visible.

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

### Requirement: Inventory classification is explicit and identity-preserving

Each supported D&D system SHALL own its inventory classifications and derive equipment presentation from the explicit authored classification rather than display-name substrings or hidden user-tag conventions. Every inventory record SHALL retain stable identity, and correcting its classification SHALL preserve notes, inventory-wide Pin state, and valid source relationships.

#### Scenario: Renaming other gear

- **WHEN** a user renames an Other Gear item to a name containing a weapon or armor term
- **THEN** the item SHALL remain Other Gear with the same identity and notes

#### Scenario: Deliberately changing category

- **WHEN** the user changes an item's category through focused editing
- **THEN** it SHALL appear in the corresponding equipment group without being recreated
- **AND** its Pin state and any supported source links SHALL remain attached to that item

### Requirement: D&D modifier choices survive storage and backup

Both D&D editions SHALL retain authored inputs, the active source of each modifier, inactive manual values, adjustments and associated notes through storage and supported JSON backup and restore. Calculated results and fallback contributions SHALL NOT become recorded inputs. Earlier supported totals and modifiers without a stated source SHALL be treated as manual.

#### Scenario: Opening an existing character

- **WHEN** a supported character already has a score of 10, an ability modifier of 0, proficiency bonus 0 and a manual skill or save total of 0
- **THEN** all four numbers SHALL remain recorded and both the ability modifier and final total SHALL remain manual
- **AND** opening the character SHALL NOT reinterpret any zero as missing or any manual total as an adjustment

#### Scenario: Switching sources survives a mixed backup

- **WHEN** a player returns an ability to calculation, keeps a skill manual, saves a negative adjustment on a save and restores a backup with both editions and Shadowdark
- **THEN** the restored D&D character SHALL use the same sources, calculate from the restored inputs and retain the inactive ability override for reuse
- **AND** the adjustment, notes and unrecorded inputs SHALL survive and all other characters SHALL retain their original meaning

#### Scenario: Inconsistent modifier data

- **WHEN** saved or imported data explicitly selects a manual source without its number or contains an invalid adjustment
- **THEN** validation SHALL reject the invalid data through the existing protected recovery or import path without silently converting it into a calculated result or replacing a healthy collection

### Requirement: Shadowdark modifier choices survive storage and backup

Shadowdark characters SHALL retain recorded scores, active modifier sources, saved manual values and independent field notes through reload and supported JSON backup and restore. A recorded modifier with no stated source SHALL remain manual. An absent modifier without a source SHALL select calculation. Derived results and assumed scores SHALL NOT become authored values.

#### Scenario: Opening an earlier character

- **WHEN** a supported Shadowdark character has Strength 14 with a recorded +2, another modifier of 0 without a score and no explicit source choices
- **THEN** both recorded modifiers SHALL remain manual, including the matching +2 and the standalone +0
- **AND** opening the sheet or editing an unrelated field SHALL leave all missing scores and modifiers absent

#### Scenario: Restoring independent source choices

- **WHEN** a player selects calculation for Strength 16 with a retained manual +2, keeps a second ability manual at +0 without a score, adds notes and restores a backup containing both D&D editions and Shadowdark
- **THEN** Strength SHALL show calculated +3 and allow restoration of +2, and the second ability SHALL retain manual +0 and its missing score
- **AND** reloading SHALL preserve each field’s own notes, the chosen sources, the other characters and the absence of untouched inputs

#### Scenario: Rejecting inconsistent source choices

- **WHEN** stored or imported Shadowdark data selects a manual source without a number or specifies an unknown source
- **THEN** the application SHALL reject the invalid collection through the existing recovery or import path
- **AND** it SHALL preserve rejected local data for recovery and leave a healthy collection intact on failed import
