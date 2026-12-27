# Spec Delta

## MODIFIED Requirements

### Requirement: Dense sheet collections expose a consistent interaction grammar

The 2014 sheet SHALL present equipment, Spells, Runtime Actions, and Supporting Collections (Features, Traits, Languages, Tools) with names, counts, semantic lists, and explicit empty/no-match states. Lists exceeding five Runtime Actions or seven Supporting Collection items SHALL expose bounded/focused search. Pinnable rows SHALL place Pin/Unpin beside focused detail without duplicate Edit/Notes menus, generic organizers, or batch Pin managers.

#### Scenario: Viewing a populated target collection (Equipment, Spells)

- **WHEN** an equipment or spell collection contains one or more records
- **THEN** the sheet SHALL identify the collection and its relevant count
- **AND** each record SHALL be exposed as one distinct list item with adjacent explicit focused-detail and state-sensitive Pin or Unpin actions
- **AND** activating Pin or Unpin SHALL update priority immediately and preserve a useful focus destination when the record moves
- **AND** the record SHALL NOT retain duplicate Edit or Notes/References overflow accelerators once focused detail exposes those actions
- **AND** the collection SHALL NOT require a separate batch Pin manager for the same priority operation

#### Scenario: Viewing a populated Runtime Actions collection

- **WHEN** the Runtime Actions collection contains one or more records
- **THEN** the sheet SHALL identify the collection and its relevant count
- **AND** eligible custom and source-linked records SHALL use the unified read-first detail and editing workflow for action-owned fields and annotations
- **AND** the specialized Add Action workflow SHALL continue to support source selection or custom creation without becoming a generic bulk editor
- **AND** the collection SHALL retain its source-specific row commands while displaying matching pinned actions alphabetically first and remaining actions by timing then name without rewriting the stored action sequence

#### Scenario: Using a source-linked Runtime Action command

- **WHEN** a user invokes View Source or Resync for a source-linked Runtime Action
- **THEN** the system SHALL preserve that command as distinct from focused authored-and-annotation editing
- **AND** it SHALL preserve the existing source ownership and resynchronization semantics

#### Scenario: Viewing a populated supporting collection

- **WHEN** a supporting collection (e.g. Features, Traits) contains one or more records
- **THEN** the collection SHALL retain its compact bullet-list presentation with a quiet marker when pinned
- **AND** each record SHALL expose adjacent explicit focused-detail and state-sensitive Pin or Unpin actions without adopting the detailed Runtime Action or equipment/spell row-menu treatment
- **AND** the collection SHALL expose Add when the collection supports user-authored records
- **AND** it SHALL NOT duplicate the record-level Pin or Unpin operation in a collection-level batch manager

#### Scenario: Viewing an empty target collection

- **WHEN** a target collection contains no records
- **THEN** the sheet SHALL present an explicit empty state when revealed and retain every collection-level action that remains meaningful for an empty collection

#### Scenario: Viewing spellcasting summary and spells

- **WHEN** a character has spellcasting summary data, spell slots, and spell records
- **THEN** the sheet SHALL present ability, save DC, and attack bonus in a compact full-width Spellcasting group
- **AND** it SHALL present Spell Slots as a discrete full-width group on the next row before the searchable spell collection
- **AND** in Full sheet every first- through ninth-level slot SHALL appear once as a compact `used / max` pair, defaulting to `0 / 0` when that level is not yet stored
- **AND** each Used and Max label SHALL open its level's read-first detail with the selected field highlighted and independently saved field and note edits, without a redundant Spell Slots group-detail action
- **AND** only the per-level detail group SHALL show Used / Max pairs. Play MAY also show remaining counts in Quick Reference

#### Scenario: Adding a previously absent spell-slot level

- **WHEN** a user edits a `0 / 0` slot level through its targeted read-first detail and explicitly saves a nonzero Used or Max value
- **THEN** that level SHALL become part of the character's persisted spell-slot data
- **AND** untouched `0 / 0` defaults SHALL NOT require persisted placeholder records

#### Scenario: Viewing a character without spells or spell slots

- **WHEN** a character has no spell records and no nonzero spell-slot levels
- **THEN** the Spells section SHALL start expanded in Full sheet
- **AND** Full sheet SHALL retain directly reachable spellcasting, slot and spell-list setup

#### Scenario: Viewing Runtime Actions within the simple-list limit

- **WHEN** the Runtime Actions collection contains 1–5 items
- **THEN** it SHALL be presented as a simple list without bounded scrolling, with timing quickfilters and one text search available
- **AND** it SHALL retain the shared heading, semantic, and action-placement baseline

#### Scenario: Viewing Runtime Actions above the simple-list limit

- **WHEN** the Runtime Actions collection contains 6 or more items
- **THEN** it SHALL activate a bounded height container or focused view and expose a search bar

#### Scenario: Viewing a supporting collection within the simple-list limit

- **WHEN** a Supporting Collection contains 7 or fewer items
- **THEN** it SHALL be presented as a simple list without search controls or bounded scrolling
- **AND** it SHALL retain the shared heading, semantic, and action-placement baseline

#### Scenario: Viewing a supporting collection above the simple-list limit

- **WHEN** a Supporting Collection contains 8 or more items
- **THEN** it SHALL activate a bounded height container or focused view and expose a search bar
- **AND** record-level Pin or Unpin SHALL remain available in the applicable presentation

#### Scenario: Opening a sparse 2014 character in Play

- **WHEN** a character has empty equipment or spell collections
- **THEN** Play MAY tuck away empty content while keeping the affected section and an explicit reveal action discoverable
- **AND** selecting that section SHALL expose its setup and creation paths
- **AND** switching to Full sheet SHALL expose the full set of controls without altering authored data

#### Scenario: Checking available slot levels in 2014 Play

- **WHEN** a user opens the slot group in Play
- **THEN** stored levels, including explicitly zero or spent levels, and levels with notes SHALL remain visible
- **AND** the player SHALL be able to reveal all nine levels and edit Used or Max, even if no level was configured
- **AND** viewing an absent level SHALL NOT create data or imply available slots

### Requirement: Collection quickfilters compose explicitly with text search

Runtime Actions SHALL offer multi-select Action, Bonus action, Reaction, Free, and Other filters, and Spells SHALL offer multi-select Cantrip, levels 1–9 and Prepared-only (2014 Play limits level choices to represented and selected levels), alongside one text search even in short collections. Choices within a category SHALL combine as OR. Categories and text SHALL combine as AND, with empty selections imposing no restriction. Filter state SHALL stay temporary without mutating data or pins.

#### Scenario: Selecting and deselecting several timings

- **WHEN** a user selects Action and Reaction
- **THEN** actions with either timing SHALL match the timing restriction
- **AND** selecting an active option again SHALL deselect it
- **AND** deselecting the final option SHALL restore all timings without clearing text search

#### Scenario: Combining spell levels, preparation, and text

- **WHEN** a user selects levels 1 and 2, enables Prepared-only, and enters text
- **THEN** only spells at either selected level that are explicitly marked Prepared and match the text SHALL appear
- **AND** false or absent preparation state SHALL NOT match Prepared-only, including unmarked cantrips
- **AND** filtering SHALL use the same effective level/timing shown by the collection without writing missing defaults into the character

#### Scenario: Excluding a pinned item

- **WHEN** a pinned action or spell does not satisfy an active filter or query
- **THEN** it SHALL be excluded from results without losing its pin
- **AND** removing that restriction SHALL make it eligible for the global pinned tier again

#### Scenario: Resetting one or all restrictions

- **WHEN** a user resets one category or clears text
- **THEN** only that restriction SHALL be removed
- **AND** a no-match result SHALL additionally offer Clear all to remove all quickfilter selections and text together without altering pins
- **AND** ordinary matching results SHALL NOT require a dedicated reset-all control in the filter group

#### Scenario: Handling zero matches and changing counts

- **WHEN** active narrowing returns no records
- **THEN** the collection SHALL show zero matching records out of its total, a no-match explanation that accounts for filters as well as text, and an evident Clear all action
- **AND** options and selections SHALL remain reachable rather than disappear as counts change
- **AND** if the underlying collection becomes empty, active restrictions SHALL remain resettable and Add SHALL remain reachable

#### Scenario: Keeping filter state local to the current sheet session

- **WHEN** a user moves between preview, focused browse, and record detail for the same collection
- **THEN** query and quickfilter selections SHALL be preserved
- **AND** starting a fresh sheet session or changing characters SHALL restore unrestricted filters rather than import another character's selections
- **AND** exporting the character SHALL NOT include temporary retrieval state

#### Scenario: Finding a spell with no corresponding slot

- **WHEN** a 2014 Play spellbook includes a cantrip and a spell without a configured slot
- **THEN** both effective levels SHALL be offered regardless of slot configuration, search text and preparation
- **AND** a selected level SHALL remain resettable even if the last matching spell moves to a different level

### Requirement: Quickfilter presentation preserves domain meaning and accessible operation

Each collection SHALL choose its own filter categories and vocabulary without forcing 2014 timings on other systems or generating filters from arbitrary badges. Runtime Action rows SHALL display passive timing, category, and source-kind metadata consistently. Filter controls SHALL look distinct from passive badges, show active selection clearly, expose accessible names, and work by keyboard and touch without hover-only discovery.

#### Scenario: Reading metadata without adding accidental actions

- **WHEN** an action row displays timing, category, source kind, or note metadata
- **THEN** its badges SHALL remain informational rather than act as implicit filter commands
- **AND** matching approved filter labels SHALL use consistent vocabulary without making category, source, or note state into additional facets

#### Scenario: Operating filters on a phone

- **WHEN** a user views the populated Runtime Actions collection on a phone
- **THEN** timing choices SHALL be reachable directly from the sheet rather than only after opening the complete collection
- **AND** selecting a timing SHALL update the compact preview as well as full browsing
- **AND** filter controls SHALL meet the established coarse-pointer target baseline without horizontal page overflow

#### Scenario: Reading an unclassified action

- **WHEN** an action has no authored category
- **THEN** it SHALL have no category badge and its Category editor SHALL remain unset until a value is chosen
- **AND** viewing it or editing another field SHALL NOT infer or save a category
- **AND** explicitly authored categories SHALL remain unchanged

#### Scenario: Operating spell filters without opening a disclosure

- **WHEN** a user views spell quickfilters at desktop or phone widths
- **THEN** the group SHALL identify spell level and preparedness and show every applicable level and Prepared-only directly without an expand/collapse step. Applicable levels SHALL include Cantrip and levels 1–9 except in 2014 Play, which SHALL show levels in the unfiltered spellbook plus any active level selections
- **AND** selections SHALL be evident on the choices themselves without requiring a separate selection-count summary
- **AND** reset actions SHALL remain reachable without replacing text search or stacking another modal

#### Scenario: Returning after an edit changes filter membership

- **WHEN** a user saves a name, timing, level, or preparation change that excludes the record from current results
- **THEN** its open Detail SHALL remain associated with that record until dismissed
- **AND** returning SHALL preserve the user's restrictions and show the updated results or no-match state
- **AND** focus SHALL return to a stable collection destination when the invoking record no longer appears
