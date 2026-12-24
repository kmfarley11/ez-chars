# Spec Delta

## MODIFIED Requirements

### Requirement: Saturated sheets retain non-destructive navigation anchors

The saturated 2014 sheet SHALL retain understandable region and collection landmarks for combat and non-combat information while adding local collection discovery. Dense-collection behavior SHALL NOT require a selected scene or pillar, hide unrelated sheet regions, or duplicate authored records into competing homes.

#### Scenario: Navigating a saturated sheet

- **WHEN** a character contains large target collections plus representative features, traits, runtime actions, modifiers, proficiencies, annotations, and notes
- **THEN** the sheet SHALL retain distinguishable regions and collection headings
- **AND** the user SHALL be able to reach target collections and their complete records without activating a scene-specific display mode

#### Scenario: Opening the default examples without saved data

- **WHEN** the application loads its default character examples
- **THEN** the player list SHALL exclude the dedicated 2014 stress character
- **AND** players SHALL still be able to browse a playable character with collections that extend beyond the initial preview

#### Scenario: Opening a dedicated rehearsal character

- **WHEN** a reviewer loads the maintained 2014 stress character for sheet-level review
- **THEN** the production sheet SHALL offer the saturated target and representative non-target collections for repeatable review
- **AND** the reviewer SHALL be able to exercise that character independently of the default player roster
