# Shadowdark ability data

## ADDED Requirements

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
