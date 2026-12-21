# Shadowdark Sheet

## Purpose

Define how players and GMs maintain a Shadowdark crawler or sparse companion, track carried gear from authored slot costs and look up rules in external sources.

## Requirements

### Requirement: One sheet supports a crawler and a sparse companion

The Shadowdark sheet SHALL support authored identity and progression, ability scores and modifiers, current and maximum HP, AC, attacks or capabilities, talents, optional spells, gear, currency and quick notes. An unknown fact SHALL remain distinguishable from an authored zero. Both sparse and populated characters SHALL retain access to supported editing and note actions at phone width and by keyboard.

#### Scenario: Using a crawler during a scene

- **WHEN** a player opens an equipped crawler, changes current HP, inspects an attack and adds a quick note
- **THEN** HP is directly editable, the attack and note are reachable through the sheet, and the saved values survive reload
- **AND** editing HP preserves other combat values and collection entries

#### Scenario: Using a hireling with four known facts

- **WHEN** a GM records a name, HP, one capability and one note
- **THEN** the same sheet supports the scene without requiring class, spells, gear or a second character mode
- **AND** the GM can add the first entry to a previously empty collection without scrolling through unused spell tiers

#### Scenario: Finding one item among many

- **WHEN** a phone or keyboard user locates a specific entry in a large gear, capability or talent/spell collection and opens its Detail
- **THEN** the user can inspect and independently edit the intended record or its note, return to the collection and retain unrelated entries

### Requirement: Carried gear makes used slots explainable

The sheet SHALL derive used slots from the player-entered costs of carried entries and display them alongside independently authored capacity when known. Each entry's cost SHALL apply to the whole entry. Explicit zero SHALL mean free to carry. Missing costs and missing capacity SHALL be distinguishable from zero. Exceeding capacity SHALL be visible and SHALL allow the player to retain the loadout.

#### Scenario: Picking up and dropping gear

- **WHEN** a crawler using 3 of 4 slots picks up an entry costing 2
- **THEN** the sheet shows 5 used, capacity 4, and an overage of 1
- **AND** changing that entry to free or removing it returns the total to 3 without editing a separate used field

#### Scenario: An item has an unknown cost

- **WHEN** one entry has no recorded cost and another explicitly costs zero
- **THEN** the sheet identifies that the total is incomplete and the player can find which cost is missing
- **AND** the known subtotal is distinguishable from a complete total; the free entry is accounted for

#### Scenario: Capacity has not been recorded

- **WHEN** all costs are known and capacity is absent
- **THEN** the player can see used slots and supply capacity later without a fabricated limit or overage

#### Scenario: Cancelling a gear edit

- **WHEN** a player cancels a draft cost change or an invalid cost is rejected
- **THEN** the previously committed item and used-slot summary remain intact

### Requirement: Shadowdark reference actions respect the external source

The sheet SHALL show the publisher’s acquisition link first, then a collapsible outline of curated page references, a source-not-included notice and an unofficial, non-affiliation notice. Inspection SHALL preserve character data and editing context.

The free Quickstart SHALL be the default. The reviewed core rulebook SHALL offer the same topics with ownership guidance and its own page references. Citations SHALL distinguish printed and PDF pages when they differ.

#### Scenario: Looking up rules from anywhere on the sheet

- **WHEN** a player opens the persistent Rules action after scrolling away from a contextual reference
- **THEN** the sheet shows the official Quickstart acquisition link and lists Quick reference, Table of contents, Characters, Gear, Gameplay and Casting spells in page order
- **AND** closing the reference returns focus to Rules at the same sheet position

#### Scenario: Looking up equipment while using the sheet

- **WHEN** a player opens the Gear reference
- **THEN** the sheet identifies Gear as the current section in the ordered outline and offers the publisher’s acquisition page as an external destination
- **AND** the user can return to the same character without opening a D&D viewer or requiring a local copy

#### Scenario: The source or locator is unavailable

- **WHEN** a reviewed locator is stale or the external destination cannot be used offline
- **THEN** the sheet keeps editing available and indicates the limitation without substituting another document or presenting an unverified exact location

#### Scenario: Using a personally owned core book

- **WHEN** the player opens Gear references and chooses the reviewed core rulebook under Other sources
- **THEN** the panel identifies that source, explains that the player needs their own copy, and marks Gear at printed page 34 and PDF page 38 in its outline
- **AND** switching back to the Quickstart restores Gear at page 32 without changing character data or the return target

### Requirement: Shadowdark abilities show a signed modifier and explain missing scores

Each of the six Shadowdark abilities SHALL show one signed modifier, including +0 for zero. With calculation selected, the sheet SHALL subtract 10 from the score, divide by two, round down and limit the result to −4 through +4. Every missing score SHALL show a compact warning immediately before the empty value. Calculation SHALL provisionally assume 10 for that ability only.

#### Scenario: Scanning ability values

- **WHEN** a player reads the abilities at desktop or phone width
- **THEN** Score and Modifier SHALL have equal typographic emphasis and consistent vertical spacing across widths with separate touch targets
- **AND** hovering the modifier value SHALL identify the same manual, calculated or provisional result and explanation as opening the ability
- **AND** the warning and pen nib SHALL retain their own explanations

#### Scenario: Understanding the upper limit

- **WHEN** a player increases a score from 18 to 20 with calculation active
- **THEN** the modifier tooltip and editor SHALL explain that scores of 18 or more give the maximum calculated modifier of +4
- **AND** switching to a manual +6 SHALL replace the limit explanation with the manual source and show +6

#### Scenario: Opening an untouched hireling

- **WHEN** a player opens a character with no ability values
- **THEN** all six scores SHALL remain empty with one warning apiece and all six modifiers SHALL show +0
- **AND** opening any ability SHALL explain that the score is missing and the assumed 10 gives provisional +0
- **AND** the warnings SHALL NOT block editing or require completion

#### Scenario: Recording the assumed score

- **WHEN** a player records 10 for one missing score with calculation active
- **THEN** that modifier SHALL stay +0, its explanation SHALL identify the recorded score and only that score’s warning SHALL disappear
- **AND** clearing the score SHALL restore the warning and provisional explanation

#### Scenario: Calculating from recorded scores

- **WHEN** a player saves scores of 1, 3, 9, 10, 11, 14, 16, 18 and 20 in turn
- **THEN** the calculated modifier SHALL immediately read −4, −4, −1, +0, +0, +2, +3, +4 and +4 respectively
- **AND** a recorded score below 1 SHALL remain visible as entered with a calculated −4 and an explanation of the lower limit

### Requirement: Shadowdark manual modifiers remain independent of the score

An entered modifier SHALL take precedence until the player switches to calculation or clears the override. All active overrides SHALL use the same compact pen nib immediately before the value. Equality with the calculation SHALL NOT affect presentation or source selection. The editor and value tooltip SHALL identify a manual reading and explain that it does not use the score. They SHALL omit inactive calculations, assumptions and limits.

#### Scenario: Changing a score under an override

- **WHEN** a player changes Strength from 14 to 16 with a manual +2
- **THEN** the active +2 and nib SHALL stay unchanged and the explanation SHALL omit the unused +3
- **AND** clearing the score SHALL keep the same manual +2, flag the missing score and leave the manual explanation intact
- **AND** selecting calculation with the score still missing SHALL show provisional +0 and explain the assumed 10

#### Scenario: Restoring a manual zero

- **WHEN** a player enters a manual 0 with no score, then chooses Use calculation
- **THEN** +0 and the score warning SHALL remain, the nib SHALL disappear and the editor SHALL offer to restore manual +0
- **AND** restoring +0 SHALL bring back the nib without changing the warning or inventing a score

#### Scenario: Clearing a manual modifier

- **WHEN** a player explicitly clears and saves a manual +6 for a score of 18
- **THEN** the previously active +6 SHALL give way to calculated +4 and the cleared number SHALL no longer be restorable
- **AND** notes and other abilities SHALL remain unchanged

#### Scenario: Understanding the two cues on a phone

- **WHEN** a player inspects an ability with a missing score and a manual modifier
- **THEN** the warning and nib SHALL each explain their own meaning on hover
- **AND** the player SHALL be able to inspect both meanings and switch sources by keyboard or touch without relying on hover, color or a separate legend

#### Scenario: Protecting a draft

- **WHEN** a player attempts a source change with an unsaved edit, cancels a draft or submits an invalid modifier
- **THEN** the sheet SHALL preserve the committed values and source until a valid change is confirmed
- **AND** a dirty draft SHALL receive the usual resolution choices and a failed save SHALL retain the editable draft with feedback
