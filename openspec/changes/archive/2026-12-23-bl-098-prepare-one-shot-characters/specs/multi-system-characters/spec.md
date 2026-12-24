# Spec Delta

## ADDED Requirements

### Requirement: Default examples support immediate play

On first use, Home SHALL offer distinct, playable heroes for D&D 2014, D&D 2024 and Shadowdark, along with sparse companions. The roster SHALL exclude artificial stress characters and test labels. After offline preparation a player SHALL be able to open a hero and play a short scene without creating the character, filling in missing essentials or downloading rules.

#### Scenario: Take a first turn

- **WHEN** a player opens a hero by system and name while disconnected
- **THEN** the sheet shows current and maximum HP, defense, relevant abilities, usable gear and an authored note
- **AND** the player can identify a first action and determine its target, applicable roll and effect from the sheet

#### Scenario: Choose between simple and detailed heroes

- **WHEN** players choose among the D&D 2014 examples
- **THEN** they can choose a straightforward martial hero or a caster with a larger spellbook and searchable equipment at the same level
- **AND** the caster distinguishes spells ready for use from other learned spells and provides a usable opening choice without browsing the entire collection

#### Scenario: Run a sparse companion

- **WHEN** the GM opens a sparse companion
- **THEN** the GM can find current HP, a useful action or capability and a note even when optional player-character details are absent

### Requirement: A roster update respects existing collections

Installing an updated roster SHALL leave saved collections, including intentionally empty lists, unchanged. Returning examples SHALL retain their identities. Unrelated new examples SHALL receive distinct identities.

#### Scenario: Upgrade with local edits

- **WHEN** an installation with an edited returning example, a retired example and a personal character opens after an update
- **THEN** all three retain their saved content and no new examples are inserted automatically

#### Scenario: Choose to restore current examples

- **WHEN** the user confirms example reset in that collection
- **THEN** missing current examples appear and the edited returning example reverts to its current default exactly once
- **AND** the retired example and personal character retain their saved identities and contents
