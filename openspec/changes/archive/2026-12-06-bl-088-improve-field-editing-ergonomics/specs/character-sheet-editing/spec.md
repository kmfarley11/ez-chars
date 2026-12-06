## MODIFIED Requirements

### Requirement: Character-sheet editing follows explicit read-first tiers

The system SHALL classify editable character-sheet information as frequently changed runtime state, rich field or record detail, or collection content, and SHALL present each class through a predictable interaction tier. Information without an explicit runtime classification SHALL default to a read-first presentation rather than inheriting persistent inline editing controls. The reading context for a field SHALL follow its meaningful editing task rather than automatically include every field in its visual sheet section.

#### Scenario: Editing explicitly classified runtime state

- **WHEN** a user edits a frequently changed runtime value such as current hit points or carried currency
- **THEN** the value SHALL be editable directly on the sheet without opening a focused detail presentation
- **AND** entering and leaving edit state SHALL NOT cause disruptive movement of surrounding content

#### Scenario: Presenting neighboring runtime values

- **WHEN** multiple runtime values share one responsive grid
- **THEN** each value surface SHALL fill its allocated grid track rather than shrink to its content
- **AND** entering edit state SHALL preserve the surrounding track allocation

#### Scenario: Opening rich information

- **WHEN** a user activates the explicit detail target for a rich field or record
- **THEN** the system SHALL first present the target's available authored detail, provenance, annotations, and references together
- **AND** changing that information SHALL require a separately identifiable Edit action for the relevant small edit unit, which can be offered by its displayed field surface

#### Scenario: Opening a bounded group of rich information

- **WHEN** multiple non-runtime fields share one visually bounded sheet group
- **THEN** every supported field, note, and command SHALL remain reachable through displayed field labels or a fallback control
- **AND** each entry SHALL open the intended field's task-focused context without requiring unrelated fields to share that dialog
- **AND** eligible fields SHALL be individually editable without putting unrelated fields into an edit mode
- **AND** independent editing SHALL NOT by itself require an additional sheet control beside every leaf

#### Scenario: Saving an optional value as not set

- **WHEN** a user empties a clearable Detail field or chooses Not set and confirms Save
- **THEN** the system SHALL remove only that value and preserve its notes
- **AND** Cancel SHALL retain the previously recorded value
- **AND** a malformed number SHALL remain a validation error, distinct from an empty field
- **AND** zero and an explicit negative boolean choice SHALL remain distinguishable from absence

#### Scenario: Entering a small coherent group

- **WHEN** related values such as an ability score and modifier are useful together for the selected task
- **THEN** their detail presentation SHALL retain that coherent context and its eligible Edit actions
- **AND** the fields SHALL retain their independent save boundaries unless the domain requires one genuinely coupled edit
- **AND** the sheet SHALL NOT require duplicate group and leaf controls to reach the same context

#### Scenario: Entering a field obscured by a broad group

- **WHEN** a user opens an individually displayed skill such as Stealth within a broader proficiency section
- **THEN** Detail SHALL present that skill's relevant value, proficiency information, and notes without the unrelated skill roster
- **AND** other skills and their notes SHALL remain reachable through their own supported entries
- **AND** the system SHALL NOT require an extra dedicated icon beside every other field solely for visual uniformity

#### Scenario: Opening a collection record

- **WHEN** a user opens a spell, equipment item, or other supported collection record
- **THEN** Detail SHALL retain the record's coherent authored context, notes, references, and eligible record commands
- **AND** narrower singular-field contexts elsewhere SHALL NOT fragment that record into disconnected dialogs or remove its supported actions

#### Scenario: Presenting an unclassified editable field

- **WHEN** an editable field has not been explicitly classified as frequently changed runtime state
- **THEN** the field SHALL use the read-first interaction tier
- **AND** it SHALL NOT expose persistent inline Save and Cancel controls on the sheet merely because its value is primitive

### Requirement: Rich-detail entry preserves the reading surface

The system SHALL expose an explicit keyboard-, pointer-, touch-, and assistive-technology-operable target for opening rich detail without making an entire content container behave as an undisclosed activation target. Field-targeted entry SHALL reveal and focus the intended task context without automatically starting an edit.

#### Scenario: Discovering a targeted entry action

- **WHEN** a field offers targeted entry on the read-first sheet
- **THEN** its affordance SHALL have a compact visible interaction cue, an accessible name identifying its detail-entry purpose, and keyboard and touch operation
- **AND** discovering or using it SHALL NOT depend solely on hover, long press, or prior knowledge of the interaction tiers
- **AND** a decorative cue SHALL NOT add another equivalent action or keyboard stop
- **AND** neighboring displayed values SHALL remain selectable without activating detail

#### Scenario: Showing a note indicator for a rich field

- **WHEN** a read-first rich field has annotations and its compact presentation distinguishes a field label from its displayed value
- **THEN** the field SHALL present its quiet note indicator inline with its label when space allows, followed by its displayed value
- **AND** the indicator SHALL remain separate from the field's detail action cluster

#### Scenario: Avoiding redundant detail controls

- **WHEN** visible field labels provide access to the supported task contexts of the containing group
- **THEN** the sheet SHALL omit a separate duplicate group or field detail button
- **AND** label entry SHALL retain the requested field's highlight and its relevant context

#### Scenario: Preserving access without a usable label

- **WHEN** a supported detail target has no usable displayed label entry
- **THEN** an explicit fallback detail control SHALL remain available
- **AND** empty collections SHALL retain their eligible creation path

#### Scenario: Reading compact rich fields consistently

- **WHEN** a bounded sheet group presents several read-first primitive values
- **THEN** the default compact presentation SHALL use one shared label-and-value grammar across those values
- **AND** a section MAY explicitly request a stacked label-over-value variant when its information hierarchy justifies the additional height

#### Scenario: Selecting text near a detail target

- **WHEN** a user selects or copies displayed character information without activating its explicit detail target
- **THEN** the selection or copy interaction SHALL remain available
- **AND** the focused detail presentation SHALL NOT open

#### Scenario: Reaching a particular field in a long detail view

- **WHEN** a user activates a field-targeted detail action and the selected field region fits within the visible dialog body
- **THEN** the focused view SHALL reveal that field's label, value, and eligible Edit action together, centered where scroll limits permit
- **AND** keyboard focus SHALL reach its relevant named context or control
- **AND** the requested field SHALL be visually distinguished without automatically entering edit mode or scrolling the underlying sheet

#### Scenario: Revealing a field taller than the available dialog body

- **WHEN** the selected field's content is taller than the available dialog body
- **THEN** entry SHALL reveal the field's beginning and a reachable local Edit action without requiring a search through unrelated fields
- **AND** the selected field SHALL retain its visible highlight
- **AND** scrolling or editing afterward SHALL NOT repeatedly force the user back to the entry position

#### Scenario: Returning from focused detail

- **WHEN** a user closes or navigates back from focused detail after resolving any active draft
- **THEN** focus SHALL return to the invoking target or an equivalent stable destination
- **AND** the user SHALL return to the prior sheet or collection context

## ADDED Requirements

### Requirement: Editable field surfaces provide discoverable direct activation

The system SHALL allow an eligible runtime text or numeric field's displayed surface, and any editable scalar field's displayed surface inside Detail, to activate its existing local editor through click, tap, or keyboard. Activation SHALL remain scoped to that field, visibly discoverable, distinguishable from text selection and neighboring commands, and consistent across supported sheets. The interaction SHALL preserve explicit local Save/Cancel, independent validation, and dirty-work protection; it SHALL NOT make every read-first sheet value inline-editable.

#### Scenario: Starting a runtime text or numeric draft

- **WHEN** a user activates the displayed value surface of an editable runtime text or numeric field
- **THEN** the existing inline editor SHALL open for that field without requiring a separately targeted pencil or a modal
- **AND** opening or blurring the editor SHALL NOT commit a value
- **AND** Save, Cancel, rejected-draft retention, and stable read/edit geometry SHALL remain available

#### Scenario: Editing a value inside Detail

- **WHEN** a user clicks, taps, or keyboard-activates an editable value surface inside Detail, including a boolean or choice
- **THEN** the field's local editor SHALL be one deliberate activation away from reading
- **AND** a scalar editor and its Save and Cancel controls SHALL share a row at supported phone and desktop widths
- **AND** another dirty draft SHALL be resolved through the existing Save, Discard, or Keep editing flow before switching
- **AND** saving or cancelling SHALL leave Detail open and return focus to that field's activation target or a stable equivalent

#### Scenario: Editing a long text value in Detail

- **WHEN** a displayed text value wraps at the available Detail width and the user starts editing it
- **THEN** the editor SHALL show those lines at the same wrapping width, grow or shrink with the draft, and allow editing the final word without horizontal scrolling
- **AND** visual wrapping SHALL preserve the field's single-line or multiline value semantics

#### Scenario: Preserving selection and copy

- **WHEN** a user deliberately selects displayed text by dragging or a supported touch-selection gesture, or invokes native copy on that selection
- **THEN** that text SHALL remain selectable and copyable
- **AND** completion of the selection or copy interaction SHALL NOT start editing or open Detail

#### Scenario: Scrolling and cancelled gestures

- **WHEN** a pointer interaction starting over an eligible field becomes scrolling, zooming, selection, or a cancelled activation
- **THEN** the system SHALL NOT start a field editor or open Detail as a side effect
- **AND** ordinary page/dialog scrolling and user zoom SHALL remain available

#### Scenario: Operating adjacent controls

- **WHEN** the user activates a field's notes action, a pin, a source link, or another independent neighboring command
- **THEN** only the requested command SHALL run
- **AND** the surrounding field activation surface SHALL NOT also start an editor or open another detail context

#### Scenario: Discovering and reaching an editable surface

- **WHEN** an eligible value is displayed outside edit mode
- **THEN** its activation target SHALL have a visible interaction cue and an accessible name identifying the field and editing action
- **AND** the target SHALL support keyboard and touch without hover-only explanation or an extra duplicate keyboard stop for a decorative pencil
- **AND** a small visual cue SHALL NOT reduce the applicable accessible touch target

#### Scenario: Preserving immediate booleans and native choice controls

- **WHEN** a user operates a runtime boolean or an existing checkbox/select within an active editor
- **THEN** the existing type-specific behavior SHALL remain intact
- **AND** an enclosing activation surface SHALL NOT toggle twice, replace native selection behavior, or add another confirmation step to the runtime boolean

#### Scenario: Reading derived or unsupported values

- **WHEN** a value is derived or lacks a supported writable target
- **THEN** it SHALL NOT receive a cue promising direct editing
- **AND** legitimate context or notes access SHALL remain distinguishable from an unsupported Edit action
