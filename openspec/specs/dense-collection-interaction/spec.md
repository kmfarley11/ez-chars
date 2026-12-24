# dense-collection-interaction Specification

## Purpose

Keep saturated on-sheet collections responsive, searchable, completely reachable, and accessible without allowing long equipment, spell, Runtime Action, or supporting-information lists to overwhelm at-a-glance character-sheet use.

## Requirements

### Requirement: Collection browsing, priority, and record lifecycle remain distinct

The system SHALL keep scan-first browsing, singular-record detail, record lifecycle, and player-authored priority distinct. Collection-level Add SHALL create one record with minimum authored fields, while eligible removal SHALL stay on the selected record and later edits or annotations SHALL use focused detail. State-sensitive row Pin/Unpin SHALL remain the priority baseline without requiring a batch Pin manager, generic organizer, or reorder workflow.

#### Scenario: Opening one record from a collection

- **WHEN** a user activates a record's explicit detail target from a compact, bounded, or focused collection
- **THEN** the system SHALL open the selected record's read-first focused detail
- **AND** it SHALL preserve the collection's active query and browsing context

#### Scenario: Creating one record

- **WHEN** a user invokes Add for a collection
- **THEN** the system SHALL collect only the authored information required to create one record
- **AND** existing records and their annotations SHALL NOT become part of the same editing surface
- **AND** successful creation SHALL close the Add surface, return focus to its invoking Add control or an equivalent stable destination, and make the new record reachable from the collection

#### Scenario: Creating records from neighboring collection groups

- **WHEN** neighboring equipment or supporting collection groups allow user-authored records
- **THEN** each group SHALL expose the same understandable collection-level Add grammar
- **AND** populated groups SHALL present their records through the same semantic list and record-action grammar

#### Scenario: Removing one eligible record

- **WHEN** a user removes an eligible user-owned record from that record's focused workflow
- **THEN** the system SHALL require explicit confirmation or offer a recoverable undo path before the removal becomes final
- **AND** only the selected record SHALL be removed
- **AND** records whose system or source ownership forbids removal SHALL NOT inherit a generic removal action

#### Scenario: Discovering notes in a collection

- **WHEN** a collection record contains one or more annotations
- **THEN** its scan-first presentation SHALL expose a quiet note indicator with that record's own text rather than in the action cluster
- **AND** where the presentation exposes metadata badges, it SHALL place them inline with the record title when space allows, order descriptive or state metadata before the note indicator, and present supporting content afterward
- **AND** the record's focused detail SHALL expose the annotations in that record's context
- **AND** collection browsing or record lifecycle actions SHALL NOT introduce an aggregate collection-note badge or a separate collection-wide annotation overview or editing surface

#### Scenario: Opening a supporting-collection record

- **WHEN** a user activates an item in a compact Supporting Collection
- **THEN** the item SHALL have a focused detail path without requiring the complete equipment-or-spell row-action menu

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
- **THEN** the sheet SHALL present an explicit empty state and retain every collection-level action that remains meaningful for an empty collection

#### Scenario: Viewing spellcasting summary and spells

- **WHEN** a character has spellcasting summary data, spell slots, and spell records
- **THEN** the sheet SHALL present ability, save DC, and attack bonus in a compact full-width Spellcasting group
- **AND** it SHALL present Spell Slots as a discrete full-width group on the next row before the searchable spell collection
- **AND** every first- through ninth-level slot SHALL appear once as a compact `used / max` pair, defaulting to `0 / 0` when that level is not yet stored
- **AND** each Used and Max label SHALL open its level's read-first detail with the selected field highlighted and independently saved field and note edits, without a redundant Spell Slots group-detail action
- **AND** it SHALL NOT duplicate the same slot usage outside its compact per-level presentation

#### Scenario: Adding a previously absent spell-slot level

- **WHEN** a user edits a `0 / 0` slot level through its targeted read-first detail and explicitly saves a nonzero Used or Max value
- **THEN** that level SHALL become part of the character's persisted spell-slot data
- **AND** untouched `0 / 0` defaults SHALL NOT require persisted placeholder records

#### Scenario: Viewing a character without spells or spell slots

- **WHEN** a character has no spell records and no nonzero spell-slot levels
- **THEN** the Spells section SHALL start expanded
- **AND** spellcasting, spell-slot, and spell-list setup controls SHALL remain reachable without requiring the user to discover a collapsed empty section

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

### Requirement: Dense collection search is deterministic and scope-appropriate

The sheet SHALL provide case-insensitive search over primary labels and authored detail scoped to each equipment group, all displayed spell levels, or each Supporting Collection. Matching records SHALL keep their canonical priority-first order, including timing or spell-level order for unpinned items. Runtime Action search SHALL cover current snapshot fields and source context without indexing live-source text.

#### Scenario: Searching one equipment group

- **WHEN** a user searches within Other Gear
- **THEN** matching pinned Other Gear records SHALL precede matching unpinned records and each tier SHALL remain alphabetical
- **AND** Weapons and Armor & Shields SHALL NOT be introduced into that result set

#### Scenario: Searching spells across levels

- **WHEN** a user searches for text that matches spells at more than one level
- **THEN** every spell matching the text and active Level/Prepared filters SHALL be discoverable through the same spell-search workflow
- **AND** matching pinned spells SHALL precede unpinned level-grouped matches
- **AND** each result SHALL identify itself as a Spell and display its cantrip or spell-level context plus prepared state when recorded

#### Scenario: Searching a Supporting Collection

- **WHEN** a user searches Features, Traits, Languages, or Tools
- **THEN** results SHALL remain scoped to that one supporting collection
- **AND** matching pinned entries SHALL precede matching unpinned entries in canonical alphabetical order

#### Scenario: Searching Runtime Actions

- **WHEN** a user searches Runtime Actions
- **THEN** every action whose current snapshot fields or source context (name, target, notes, timing, category, source label/category, source context) matches the query and active quickfilters SHALL be returned with matching pins alphabetically first and remaining actions by timing then name
- **AND** the search SHALL NOT silently index newer live-source text that differs from the snapshot

#### Scenario: Search has no matches

- **WHEN** the active query matches no record in its collection scope
- **THEN** the sheet SHALL present a no-match state, a zero-result count, and an evident way to clear or revise the query

#### Scenario: Search changes the visible subset

- **WHEN** a query filters a searchable collection
- **THEN** matching records SHALL retain their relative canonical presentation order
- **AND** filtering SHALL NOT mutate Pin state, authored order, or other canonical character data

### Requirement: Phone-sized collection cards preserve at-a-glance priority

On a phone-sized sheet, compact previews SHALL show at most five priority-first equipment, spell, or Runtime Action records and at most seven Supporting Collection records. Runtime Action and Spell previews SHALL derive from the same text and quickfilter results as full browsing without changing density thresholds, while keeping the full collection reachable and showing single-line truncated summaries without hiding full text from assistive technology.

#### Scenario: Phone eligible collection has few enough records

- **WHEN** a phone-sized eligible collection contains no more records than its compact preview limit (5 for equipment and spells; 7 for Supporting Collections)
- **THEN** every matching record SHALL appear in its canonical priority-first presentation order within the compact card without a remaining-item announcement

#### Scenario: Phone Runtime Actions has few enough records

- **WHEN** Runtime Actions contains 5 or fewer records on a phone-sized sheet
- **THEN** every matching action SHALL appear in priority-first timing/name order within the compact card without a remaining-item announcement

#### Scenario: Phone collection exceeds its preview limit

- **WHEN** a phone-sized collection contains more records than its applicable compact preview limit
- **THEN** only the applicable first matching canonical records SHALL appear in the compact preview
- **AND** the complete collection SHALL remain reachable through an explicitly named browse action that includes the exact total item count
- **AND** for narrowed Runtime Actions and Spells, that action SHALL instead identify the matching count, with a visible matching-versus-total count and independent resets making excluded records recoverable without changing priority

#### Scenario: Pinned records exceed the eligible preview limit

- **WHEN** an eligible collection contains more matching pinned records than fit in its phone preview
- **THEN** the preview SHALL contain only the applicable number of alphabetically first matching pinned records
- **AND** every other pinned and unpinned record SHALL remain reachable through the complete collection workflow

#### Scenario: Preview detail exceeds the card width

- **WHEN** a compact preview summary is wider than its available row
- **THEN** the visible summary SHALL truncate on one line with an ellipsis rather than expanding or overflowing the card
- **AND** assistive technology SHALL retain access to the complete record label and detail
- **AND** the compact preview SHALL NOT introduce horizontal scrolling

### Requirement: Focused and bounded collection browsing has one scroll owner

Dense collections SHALL avoid unbounded sheet growth via bounded or focused browsing on larger screens and full-height focused presentation on phones. Larger-screen collections past their limit SHALL keep identity, counts, search, and quickfilters available over one scroll owner, showing Close only when modal. Phone-focused collections SHALL transition among browse, detail, and editing within one focused workflow without stacking a second modal.

#### Scenario: Browsing a dense collection on a larger screen

- **WHEN** a collection exceeds its applicable simple-list limit on a larger screen
- **THEN** the collection SHALL provide bounded scrolling or a focused view without making any record unreachable
- **AND** its search control SHALL remain usable for the complete collection scope
- **AND** the inline region SHALL visibly communicate its independent scroll boundary and preserve normal sheet-scroll chaining when the collection reaches either boundary

#### Scenario: Full collection content exceeds the available width

- **WHEN** a record label or authored detail is wider than a bounded or focused collection view, including content without natural word-break opportunities
- **THEN** the complete content SHALL wrap within the available width
- **AND** the collection SHALL NOT introduce a horizontal scroll owner

#### Scenario: Opening a dense collection on a phone

- **WHEN** a user opens an affected dense collection from its phone preview
- **THEN** a full-height focused presentation SHALL expose the complete collection with persistent collection identity, result count, search, and close navigation
- **AND** background sheet content SHALL NOT become a competing scroll owner while that presentation is modal
- **AND** lightweight visual overflow cues SHALL distinguish its scrollable content region from its persistent navigation

#### Scenario: Opening record detail from a phone-focused collection

- **WHEN** a user opens record detail or editing while browsing a phone-focused collection
- **THEN** the current focused workflow SHALL transition to that logical level without opening a second modal over the collection
- **AND** Back SHALL restore the collection query, quickfilter selections, and browsing context without requiring the collection to reload

#### Scenario: Returning from a focused row or card task

- **WHEN** a user closes or completes a row edit, annotation task, or record-lifecycle task opened from a focused collection
- **THEN** the collection's active query, quickfilter selections, and focused browsing context SHALL remain available
- **AND** keyboard focus SHALL return to the invoking action or an equivalent stable destination when that action remains visible

### Requirement: Every target row has a complete focused action path

Each target collection record SHALL provide an explicit path to one focused read-first detail workflow with independently saved field and note edits. A compact submenu MAY expose accelerators into that same workflow. Collection-level Add, focused eligible removal, and immediate record-level Pin/Unpin SHALL remain distinct from authored-detail editing; a batch Pin manager or generic batch organizer SHALL NOT be required as an alternate editing or priority model.

#### Scenario: Keeping priority first-class for a pinnable record

- **WHEN** a repeatable collection record supports player-authored priority
- **THEN** its scan-first presentation SHALL expose state-sensitive Pin or Unpin directly beside its focused-detail target
- **AND** the priority command SHALL remain immediate rather than entering or changing a field or note draft

#### Scenario: Presenting a singular rich field

- **WHEN** a rich detail target represents singular character information rather than a repeatable collection record
- **THEN** the system SHALL NOT expose Pin or Unpin solely to make its controls resemble collection rows

#### Scenario: Editing one record from its focused detail

- **WHEN** a user edits and explicitly saves one eligible field, note, or genuinely coupled unit inside a record's detail
- **THEN** only the requested edit SHALL be committed to the selected record
- **AND** the record SHALL retain its stable identity and unrelated fields, notes, and records SHALL remain unchanged
- **AND** the workflow SHALL NOT require a record-wide outer Save

#### Scenario: Opening a record by name without duplicate entry

- **WHEN** a collection record's visible name opens its focused detail
- **THEN** the row SHALL omit a duplicate detail button
- **AND** eligible Pin, Add, and specialized source commands SHALL remain distinct
- **AND** returning from detail SHALL restore focus to the name or a stable browsing destination if the record no longer matches

#### Scenario: Cancelling one record edit

- **WHEN** a user cancels the active small edit in a record's detail
- **THEN** only that unsaved edit SHALL be discarded
- **AND** the selected record's read-first detail SHALL remain open
- **AND** earlier explicitly saved edits SHALL remain committed

#### Scenario: Correcting a recorded spell level

- **WHEN** a user corrects a spell's recorded level from its focused detail
- **THEN** the system SHALL accept whole levels from 0 (cantrip) through 9 and reject invalid levels without mutation
- **AND** a valid save SHALL update the level presentation while preserving the spell's identity, notes, and priority
- **AND** the correction SHALL NOT require deleting and recreating the spell or represent an upcast

#### Scenario: Editing one record's annotations

- **WHEN** a user saves an individual note operation from a record's focused detail
- **THEN** the note SHALL remain associated with that selected record through the existing local persistence flow
- **AND** the row SHALL show a quiet persistent note indicator when notes exist
- **AND** other notes and authored values SHALL remain unchanged

#### Scenario: Distinguishing priority from record creation

- **WHEN** an eligible collection supports both player priority and user-authored creation
- **THEN** the system SHALL present Pin/Unpin on each record and Add at the collection boundary
- **AND** any eligible Remove action SHALL remain associated with the selected record rather than a universal collection organizer
- **AND** new-record Add SHALL retain one complete explicit creation commit

#### Scenario: Preserving identity and browse context during small edits

- **WHEN** a local save changes a record's name or other information affecting its visible order or search match
- **THEN** focused detail SHALL remain associated with that record's stable identity
- **AND** returning to the collection SHALL preserve the active query and restore a meaningful browsing/focus destination even if the record no longer matches

#### Scenario: Keeping specialized commands distinct

- **WHEN** a record provides source navigation, resynchronization, or another domain-specific command
- **THEN** the command SHALL retain its domain-owned behavior without being converted into generic field editing
- **AND** a command that leaves or replaces dirty edited content SHALL require explicit draft resolution first

### Requirement: Dense collection controls remain accessible across input modes

Every target record and collection action SHALL remain discoverable and operable through touch, keyboard, pointer, and assistive technology. Search, menus, focused presentations, edit dialogs, and annotation dialogs SHALL follow the existing touch-target, logical keyboard-order, modal-focus, Escape-dismissal, and focus-restoration requirements.

#### Scenario: Traversing a filtered collection by keyboard

- **WHEN** a keyboard user enters a query and navigates the visible results
- **THEN** focus SHALL follow the visible reading order without entering filtered-out records or duplicate responsive controls
- **AND** every visible row's complete submenu path SHALL be operable without pointer-only or gesture-only behavior

#### Scenario: Closing a collection overlay

- **WHEN** a user dismisses a focused collection, edit dialog, annotation dialog, or row menu
- **THEN** the overlay SHALL close through its supported keyboard behavior
- **AND** focus SHALL return to the invoking control or an equivalent stable destination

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

### Requirement: Collection quickfilters compose explicitly with text search

Runtime Actions SHALL offer multi-select Action, Bonus action, Reaction, Free, and Other filters, and Spells SHALL offer multi-select Cantrip, levels 1–9, and Prepared-only, alongside one text search even in short collections. Choices within a category SHALL combine as OR; categories and text SHALL combine as AND, with empty selections imposing no restriction. Filter state SHALL stay temporary without mutating data or pins.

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
- **THEN** the group SHALL identify spell level and preparedness and show every level and Prepared-only directly without an expand/collapse step
- **AND** selections SHALL be evident on the choices themselves without requiring a separate selection-count summary
- **AND** reset actions SHALL remain reachable without replacing text search or stacking another modal

#### Scenario: Returning after an edit changes filter membership

- **WHEN** a user saves a name, timing, level, or preparation change that excludes the record from current results
- **THEN** its open Detail SHALL remain associated with that record until dismissed
- **AND** returning SHALL preserve the user's restrictions and show the updated results or no-match state
- **AND** focus SHALL return to a stable collection destination when the invoking record no longer appears
