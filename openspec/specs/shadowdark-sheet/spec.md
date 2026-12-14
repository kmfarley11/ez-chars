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

The sheet SHALL offer the publisher’s acquisition link first, followed by a collapsible external document outline of curated page references, a source-not-included notice and unofficial/non-affiliation information. Reference inspection SHALL preserve character data and editing context.

The free Quickstart SHALL remain the default. The reviewed core rulebook SHALL be available as an alternate source for the same curated topics with explicit ownership guidance and independent page references. Citations SHALL distinguish printed numbers from PDF positions when they differ.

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
