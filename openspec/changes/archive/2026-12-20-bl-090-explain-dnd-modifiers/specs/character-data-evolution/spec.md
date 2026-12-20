# character-data-evolution

## MODIFIED Requirements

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

## ADDED Requirements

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
