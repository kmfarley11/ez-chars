# Capability: character-sheet-editing

## Purpose

Define atomic, identity-preserving character-sheet edits that keep structured card workflows and direct field editing consistent through validation and persistence.

## Requirements

### Requirement: Structured sheet edits are validated atomically

The system SHALL validate each deliberate structured character-sheet edit against the resulting character as one atomic operation before changing stored data. The operation SHALL include only the selected field, note, or genuinely coupled edit unit and its required domain consequences, rather than every value in the containing detail view.

#### Scenario: Valid structured edit is committed

- **WHEN** a user saves a valid structured spell, action, proficiency, feature, inventory, currency, roleplay, scratchpad, or annotation edit
- **THEN** the system SHALL commit the complete requested edit to the character's canonical data
- **AND** unrelated values and notes SHALL remain unchanged

#### Scenario: Valid combined edit is committed once

- **WHEN** a genuinely coupled edit unit contains valid authored and annotation changes
- **THEN** the system SHALL validate and commit the combined result as one operation
- **AND** it SHALL NOT require intermediate partial saves

#### Scenario: Invalid structured edit is rejected

- **WHEN** a structured edit contains an unsupported target or malformed value, or produces an invalid character
- **THEN** the system SHALL leave the stored character unchanged rather than committing a partial or defaulted interpretation
- **AND** the active editor SHALL retain the draft with actionable validation feedback

#### Scenario: Saving against current character data

- **WHEN** unrelated character information changes after a focused edit begins
- **THEN** saving SHALL apply only the requested edit to the current character while preserving those unrelated changes

#### Scenario: The edited target is stale

- **WHEN** the selected field or note has changed or disappeared since its draft began
- **THEN** saving SHALL reject the stale edit without overwriting newer information or recreating a removed target
- **AND** the user SHALL retain their draft and receive feedback allowing them to cancel or restart against current information

### Requirement: Structured edits preserve data outside their semantic target

The system MUST preserve unrelated character records and stable identities when applying a supported structured edit.

#### Scenario: One collection group is replaced

- **WHEN** a user edits one supported group within a shared character collection
- **THEN** records outside that group SHALL retain their values, annotations, ordering guarantees, and identifiers

#### Scenario: Existing record is edited

- **WHEN** a structured edit identifies an existing action, feature, inventory item, annotation, or note
- **THEN** the saved record SHALL retain its existing identifier

#### Scenario: New record is added

- **WHEN** a structured edit adds a record without an existing identifier
- **THEN** the system SHALL assign a new non-empty identifier before persistence

### Requirement: Structured and direct field editing remain behaviorally consistent

The system SHALL preserve the existing user-visible editing, annotation, validation, and persistence behavior regardless of whether a sheet surface uses structured card editing or direct primitive editing.

#### Scenario: Structured edit survives reload

- **WHEN** a user saves a supported structured edit and reloads the application
- **THEN** the sheet SHALL display the saved result through the existing local-first persistence flow

#### Scenario: Direct primitive edit remains supported

- **WHEN** a user saves a supported direct primitive field edit
- **THEN** the edit SHALL continue to update and persist without requiring conversion into a structured card edit

### Requirement: Features and Traits retain distinct sheet ownership

The system SHALL present general/manual features together with class and subclass features through the Features sheet collection while preserving each record's current owning collection, and SHALL keep ancestry Traits in a separate sheet collection.

#### Scenario: Viewing Features

- **WHEN** a character has general, class, subclass, and ancestry-trait records
- **THEN** the Features sheet collection SHALL include the general, class, and subclass records
- **AND** the ancestry-trait records SHALL remain in the separate Traits sheet collection

#### Scenario: Adding a manual Feature

- **WHEN** a user adds a new entry through the Features editing workflow without class ownership
- **THEN** the system SHALL save it as a general feature with a new stable identity
- **AND** existing class and subclass feature collections SHALL remain unchanged

#### Scenario: Editing mixed Feature ownership

- **WHEN** one valid structured edit changes general and class-owned Feature entries together
- **THEN** each entry SHALL be committed back to its existing owning collection
- **AND** unrelated feature records, unexposed authored fields, annotations, class order, and existing identities SHALL be preserved

#### Scenario: Editing Traits

- **WHEN** a user adds or edits an ancestry Trait
- **THEN** the system SHALL retain it in the separate ancestry-trait collection with a stable identity
- **AND** the Features collection SHALL remain unchanged

### Requirement: Character-sheet editing follows explicit read-first tiers

The system SHALL classify editable sheet information by interaction tier and present each consistently, covering frequently changed runtime state, rich field or record detail, and collections. Fields without explicit runtime classification SHALL default to read-first presentation without persistent inline editors. Each field’s reading context SHALL follow its editing task without automatically including its whole visual section.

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

### Requirement: Focused detail supports independently saved small edits

The system SHALL expose field-local Edit, Save, and Cancel within focused detail. Each editor SHALL own one selected field or a small set of genuinely coupled values; sharing a visual group SHALL NOT by itself couple their saves. There SHALL NOT be an additional outer Save or whole-detail rollback for existing-target edits.

#### Scenario: Editing one field

- **WHEN** a user starts editing an eligible field in Detail
- **THEN** only its edit unit SHALL expand into editable controls
- **AND** the surrounding information SHALL remain readable
- **AND** changing or blurring an input SHALL NOT implicitly commit it

#### Scenario: Saving one edit and cancelling the next

- **WHEN** a user explicitly saves field A, starts changing field B, and cancels B
- **THEN** A SHALL retain its saved value and B SHALL retain its pre-edit value
- **AND** Detail SHALL remain open without an outer Save or Cancel transaction

#### Scenario: Saving and returning to reading

- **WHEN** a local edit saves successfully or is explicitly cancelled
- **THEN** that region SHALL return to its read-first presentation with focus restored to its relevant control or a stable equivalent
- **AND** unrelated reading and scroll context SHALL remain available

#### Scenario: Editing a coupled unit

- **WHEN** values must be changed together for one coherent valid edit
- **THEN** the system SHALL present only that coupled unit in one local editor
- **AND** its Save or Cancel SHALL affect the complete unit atomically without enrolling unrelated fields

#### Scenario: Creating a new record

- **WHEN** a user fills a new-record creation form
- **THEN** the system SHALL retain the existing explicit final creation boundary rather than persist a partially entered record through per-field saves

### Requirement: Focused navigation protects one active draft

Each focused surface SHALL permit at most one active field, coupled-unit, or note editor. Leaving a dirty editor through target switching or in-app workflow dismissal SHALL require explicit resolution without silently saving or losing changes.

#### Scenario: Switching or leaving with unsaved work

- **WHEN** a user attempts to edit another target or use Close, Back, or Escape while the active draft is dirty
- **THEN** the current logical surface SHALL offer Save and continue, Discard and continue, and Keep editing
- **AND** it SHALL NOT stack another modal over the focused surface
- **AND** choosing Keep editing or encountering a save error SHALL retain the active draft and relevant focus

#### Scenario: Cancelling the active edit directly

- **WHEN** a user activates the active editor's explicit Cancel control
- **THEN** only that draft SHALL be discarded and the surrounding Detail SHALL remain open
- **AND** previously saved edits SHALL remain committed

#### Scenario: Leaving an unchanged editor

- **WHEN** a user leaves an editor whose draft has no changes
- **THEN** the workflow SHALL continue without demanding confirmation for unsaved work

### Requirement: Focused notes are readable and independently maintainable

The system SHALL let a player read notes attached to the intended field or record and explicitly add, edit, or remove one note without entering an unrelated value-editing form. Each note operation SHALL preserve other notes, attachment identity, and source references, and SHALL use the same explicit small-edit validation boundary.

#### Scenario: Inspecting existing notes

- **WHEN** a user activates an existing note count or notes affordance
- **THEN** the relevant notes SHALL open for reading with individual Edit and eligible Remove actions plus Add note
- **AND** the system SHALL NOT automatically put every note into an editor or create a nested modal

#### Scenario: Offering a note for an empty target

- **WHEN** a focused target supports notes but has none
- **THEN** it SHALL offer a compact Add note action without a reserved empty bordered editor section
- **AND** a note editor SHALL appear only after deliberate activation

#### Scenario: Editing one note

- **WHEN** a user saves or cancels changes to one note's content or reference
- **THEN** only that note's requested edit SHALL commit or be discarded
- **AND** authored field values and other notes SHALL remain unchanged

#### Scenario: Removing and restoring a note

- **WHEN** a user stages removal of an existing note in focused detail
- **THEN** Undo SHALL remain available before explicit confirmation commits the removal
- **AND** neither staging nor Undo SHALL change stored character data
- **AND** the operation SHALL NOT require a record-wide outer Save

### Requirement: Field controls reflect authored ownership and removal eligibility

The system SHALL distinguish editable, genuinely derived, and unavailable information through eligible actions while retaining readable context. Category badges SHALL NOT determine whether a value is editable. Clear or Remove SHALL be available only when the selected information is eligible for that operation.

#### Scenario: Authored values that resemble calculations

- **WHEN** a value is authored and writable even though players commonly calculate it
- **THEN** it SHALL remain editable rather than being reclassified as computed by its appearance or name

#### Scenario: Explaining derived information

- **WHEN** the system provides a supplemental explanation for a genuinely derived value
- **THEN** that explanation SHALL be accessible through keyboard, pointer, and touch without requiring a persistent Calculated label
- **AND** the readable value SHALL NOT present an unsupported Edit action or appear as a disabled input

#### Scenario: Clearing eligible optional information

- **WHEN** a user explicitly confirms Clear for an eligible optional value
- **THEN** the system SHALL preserve the meaning of absence rather than substitute zero or false
- **AND** it SHALL preserve attached notes unless the user separately requests their removal

#### Scenario: Required or unavailable information

- **WHEN** a field is required, derived, or has no supported writable target
- **THEN** it SHALL NOT expose an unsupported removal action
- **AND** unavailable information SHALL NOT be represented as an editable default value

### Requirement: Runtime boolean fields support direct validated activation

For explicitly runtime-classified booleans the system SHALL provide an accessible, labeled checkbox. One activation SHALL attempt one independently validated change without opening Detail or requiring confirmation. Success SHALL preserve focus, unrelated values and notes. Rejection SHALL keep the committed value, restore the visible checked state and provide accessible feedback without moving focus away from the control.

#### Scenario: Toggling an existing runtime flag

- **WHEN** the user activates an explicitly runtime-classified boolean through pointer, touch, or keyboard
- **THEN** the system SHALL attempt to save the opposite boolean value exactly once
- **AND** a successful change SHALL be reflected immediately and retained after reload
- **AND** notes and unrelated character data SHALL remain unchanged

#### Scenario: Rejecting a runtime flag change

- **WHEN** validation, conflict handling, or the owning save operation rejects a boolean change
- **THEN** the checkbox SHALL reflect the previously committed value rather than the rejected value
- **AND** the user SHALL receive accessible error feedback and retain control focus

### Requirement: Runtime text fields support type-appropriate inline drafts

Explicitly runtime-classified single-line and multiline text SHALL support identifiable inline editing with a local draft and explicit Save/Cancel. Text SHALL stay selectable and preserve authored line breaks. Controls SHALL use available field width, avoid document-level horizontal overflow and bound multiline growth while keeping the full draft reachable. Rejection SHALL retain the editable draft and provide feedback. Blur alone SHALL NOT commit changes.

#### Scenario: Saving or cancelling short text

- **WHEN** the user edits a runtime single-line string
- **THEN** Save or Enter outside an active text-composition session SHALL attempt to commit that field only
- **AND** Cancel or Escape SHALL discard that draft without modifying stored values or notes
- **AND** successful Save or cancellation SHALL return focus to the field's edit control

#### Scenario: Editing multiline runtime text

- **WHEN** the user edits multiline runtime text and presses Enter
- **THEN** Enter SHALL insert a newline rather than save
- **AND** explicit Save SHALL preserve the authored text and line breaks
- **AND** all content SHALL remain reachable when the bounded editor scrolls

#### Scenario: Rejecting text without losing work

- **WHEN** the owning save operation rejects a runtime text change
- **THEN** the stored field SHALL remain unchanged
- **AND** the draft and accessible rejection feedback SHALL remain available for correction or cancellation

### Requirement: Runtime type extensions preserve optional data and neighboring interactions

The system SHALL classify runtime interaction explicitly rather than promoting all boolean or text fields. Rendering or cancelling an optional runtime field SHALL NOT populate missing character data. Notes SHALL remain independently accessible and saved without changing the field value; accessing notes SHALL NOT silently discard an active text draft. Existing numeric runtime fields and unclassified read-first fields SHALL retain their established interactions.

#### Scenario: Activating an absent optional flag

- **WHEN** an optional runtime boolean has not been recorded
- **THEN** viewing the sheet SHALL leave it absent
- **AND** its accessible presentation SHALL distinguish unrecorded from explicitly false
- **AND** the first deliberate checkbox activation SHALL attempt to record true

#### Scenario: Opening an absent text editor without authoring

- **WHEN** the user opens an absent optional runtime text field and cancels or saves an unchanged empty draft
- **THEN** the field SHALL remain absent
- **AND** its notes SHALL remain unchanged

#### Scenario: Clearing authored runtime text

- **WHEN** the user explicitly clears a previously authored freeform Conditions value and saves
- **THEN** the system SHALL retain an empty text value without deleting that field's notes or changing unrelated data

#### Scenario: An absent field is authored while a runtime edit is pending

- **WHEN** a boolean or text runtime edit began with an absent value, that field has since been authored, and the pending edit attempts to save a value
- **THEN** the system SHALL reject the stale save without overwriting the newly authored value or notes
- **AND** accessible conflict feedback SHALL remain available at the control
- **AND** a text draft SHALL remain available for review or cancellation, while a boolean control SHALL reflect the current committed value

#### Scenario: Preserving adjacent interaction tiers

- **WHEN** runtime booleans and text appear beside numeric runtime values and read-first information
- **THEN** numeric controls SHALL retain their established save/cancel, focus and layout behavior
- **AND** fields not explicitly classified as runtime SHALL remain read-first
- **AND** each control SHALL remain keyboard and touch operable without requiring hover to discover it

### Requirement: Both 5e editions expose their selected transient fields in Live state

The 2014 sheet SHALL present Inspiration in Live state as an edit-first boolean and SHALL NOT duplicate it in Reference stats. The 2024 sheet SHALL present Heroic Inspiration as an edit-first boolean and Conditions as edit-first freeform multiline text in Live state. Both editions SHALL preserve their own labels, existing values and notes, and their surrounding runtime controls.

#### Scenario: Using 2014 Inspiration after relocation

- **WHEN** a user opens an existing 2014 character with Inspiration and associated notes
- **THEN** Inspiration SHALL appear once in Live state with the existing value and notes accessible
- **AND** it SHALL be directly changeable without opening a read-first dialog
- **AND** relocating its presentation SHALL NOT rewrite the character data

#### Scenario: Updating 2024 transient state

- **WHEN** a user updates Heroic Inspiration or Conditions on the 2024 sheet
- **THEN** the selected value SHALL be editable directly in Live state
- **AND** a valid save SHALL survive reload while preserving the other live-state values and notes

### Requirement: Editable field surfaces provide discoverable direct activation

Click, tap or keyboard activation of displayed eligible runtime text or numeric values on the sheet and any editable scalar in Detail SHALL open only that field’s local editor. Activation SHALL be visible, consistent across sheets and distinct from text selection and adjacent commands. It SHALL preserve explicit local Save/Cancel, independent validation and dirty-work protection. Read-first values SHALL NOT automatically become inline-editable on the sheet.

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

### Requirement: Ability modifiers feed calculated skills and saving throws

Both D&D sheets SHALL calculate an ability modifier by subtracting 10 from its score, dividing by two and rounding down. A calculated skill or save SHALL use its active ability modifier plus the applicable proficiency contribution and an optional signed Additional modifier for that check. Saving an input SHALL update every affected calculated result.

#### Scenario: A score crosses a boundary

- **WHEN** a player changes a score from 9 to 10, then 11 and 12 with calculation active
- **THEN** the modifier SHALL progress from −1 to +0, +0 and +1
- **AND** linked calculated checks SHALL reflect each saved change without requiring a reload or separate save

#### Scenario: A standing adjustment and Expertise

- **WHEN** Intelligence is 18, Arcana is proficient and the proficiency bonus is +2
- **THEN** calculated Arcana SHALL be +6
- **AND** saving an Additional modifier of +1 SHALL produce +7 and choosing Expertise SHALL produce +9
- **AND** clearing that adjustment SHALL produce +8 without changing any other skill or save

#### Scenario: Saving throw with a penalty

- **WHEN** the active Wisdom modifier is +1, the save is proficient, the proficiency bonus is +2 and its adjustment is −4
- **THEN** the calculated save SHALL be −1 with proficiency applied exactly once
- **AND** the save SHALL NOT offer skill Expertise

### Requirement: Players can override each modifier independently

Players SHALL be able to enter, edit and reuse a manual ability modifier or final check total, switch explicitly to calculation and restore the saved override. The active manual number SHALL take precedence exactly as entered. Changes to other inputs SHALL update the comparison without replacing that number. These edits SHALL follow focused draft and validation protections.

#### Scenario: Two independent overrides

- **WHEN** a player overrides the modifier for Intelligence 18 with +3 and has a +2 proficiency bonus and ordinary proficiency in Arcana and Intelligence saves
- **THEN** both calculated checks SHALL show +5 and explain that the ability contribution is manual
- **AND** overriding Arcana with +8 and returning Intelligence to calculation SHALL leave Arcana at +8 while the calculated save becomes +6
- **AND** switching Arcana to calculation SHALL give +6 and restoring its override SHALL give +8

#### Scenario: A score changes under a manual ability modifier

- **WHEN** the player records a manual Intelligence modifier of +3 and changes the score from 18 to 20
- **THEN** the active modifier SHALL remain manual +3, its comparison SHALL become calculated +5 and linked calculated checks SHALL continue using +3
- **AND** clearing the score SHALL preserve that override and flag the missing score
- **AND** choosing calculation with the score still missing SHALL show provisional +0 and retain +3 for restoration

#### Scenario: Identical totals have different sources

- **WHEN** a saved manual +6 matches a calculated +6 and the player switches to calculation
- **THEN** the source indication SHALL change even though the total stays the same
- **AND** subsequent changes SHALL update only the calculated result, leaving the manual +6 available

#### Scenario: Clearing a manual number

- **WHEN** a player explicitly clears and saves a manual ability modifier or check total
- **THEN** calculation SHALL resume and the cleared number SHALL no longer be offered for restoration
- **AND** notes, other inputs and independent overrides SHALL remain intact

#### Scenario: Rejecting or abandoning a change

- **WHEN** a player cancels an override, attempts to leave a dirty adjustment or submits an invalid value
- **THEN** no unsaved change SHALL affect the active source, committed number, notes or dependent checks
- **AND** a dirty exit SHALL offer the established resolution choices and a failed save SHALL retain the draft and explain the problem

### Requirement: Missing inputs are explained at their source

Both D&D sheets SHALL visibly flag missing ability scores and a missing proficiency bonus only at their respective fields. Calculations SHALL assume 10 for a missing score and +0 for a missing proficiency bonus without saving defaults. Every skill and save SHALL have a calculated result, including provisional +0 when all contributions are missing. An active manual total SHALL take precedence.

#### Scenario: An unused row gains one known contribution

- **WHEN** a player opens a fresh sheet with no recorded scores, modifiers, proficiency choices or bonus
- **THEN** each score SHALL remain unset with a warning, each modifier SHALL show provisional +0 and Detail SHALL explain the assumed 10
- **AND** all 18 skills and six saves SHALL show _+0 mod_ with a provisional explanation
- **AND** recording proficiency in a skill with a known +2 bonus SHALL yield provisional +2 for that skill with the missing ability contribution explained in Detail
- **AND** supplying its ability score of 9 SHALL clear its warning and yield +1

#### Scenario: Clearing a recorded score of 10

- **WHEN** a player clears a score of 10 with calculation active and no other recorded contributions to a linked save
- **THEN** the modifier SHALL remain +0 and its explanation SHALL change from calculated to provisional
- **AND** the save SHALL show provisional +0 and the score SHALL remain absent after reopening

#### Scenario: A recorded adjustment is the only contribution

- **WHEN** a skill with no known ability value, proficiency contribution or manual total receives an Additional modifier of 0
- **THEN** the sheet SHALL show a provisional +0 and explain the missing ability contribution
- **AND** clearing the adjustment SHALL keep provisional +0 and explain that the adjustment is unrecorded

#### Scenario: Missing score with a manual modifier

- **WHEN** an ability score is absent but its active manual modifier is +3
- **THEN** the score field SHALL identify the omission and the modifier SHALL remain visibly manual
- **AND** dependent calculations SHALL use +3 without treating that contribution as incomplete

#### Scenario: Unrecorded proficiency is distinct from None

- **WHEN** the active ability modifier is +4 and individual proficiency is unrecorded or explicitly None
- **THEN** either choice SHALL contribute +0 without a warning on the choice and the unadjusted result SHALL be +4
- **AND** Detail SHALL distinguish the assumption from an explicit None even when the character-wide bonus is missing

#### Scenario: Confirmed proficiency before a score or bonus is recorded

- **WHEN** a player selects Expertise on a skill and proficiency on its linked save with no recorded numbers
- **THEN** both SHALL show provisional +0 and explain that the proficiency bonus is missing
- **AND** recording a bonus of +2 SHALL update the skill to provisional +4 and the save to provisional +2

#### Scenario: A missing bonus becomes a known zero

- **WHEN** a proficient check uses an ability modifier of +4 with no recorded proficiency bonus or adjustment
- **THEN** its total SHALL remain +4 and Detail SHALL explain that proficiency provisionally contributes +0
- **AND** recording a bonus of 0 SHALL remove the source warning and provisional explanation without changing the number
- **AND** clearing the bonus SHALL restore the incomplete state

### Requirement: Modifier explanations remain available during play

Both D&D sheets SHALL show one active result for every ability, skill and save, positive values with a plus sign, negative values with a minus sign and zero as +0. The same signs SHALL appear in Detail, comparisons and restore actions. A neutral manual marker SHALL remain distinguishable from an incomplete input warning. Players SHALL be able to inspect the source and arithmetic by touch, pointer and keyboard without relying on hover or color.

#### Scenario: Reading an ability

- **WHEN** the player compares abilities on either sheet
- **THEN** each ability SHALL use the full labels Score and Modifier, including when a warning or manual marker is present
- **AND** a recorded manual +0 SHALL keep its manual marker even when the calculated value is also +0

#### Scenario: Reading a check total

- **WHEN** a skill or saving throw has a calculated, provisional or manual total
- **THEN** the sheet SHALL show the signed value followed by mod in italics, such as _+6 mod_
- **AND** a manual total SHALL retain its manual marker even when the calculated comparison is provisional +0

#### Scenario: Comparing a check on the sheet and in Detail

- **WHEN** a player hovers over a skill or save total
- **THEN** the tooltip SHALL show the same active source, signed total, available calculated comparison and three contributions as Detail
- **AND** opening Detail SHALL present proficiency and Additional modifier before the final Roll modifier
- **AND** after an input or source change, the tooltip and Detail SHALL agree on the updated values and assumptions

#### Scenario: Inspecting an unused check

- **WHEN** the player opens a check with no recorded score, ability modifier, proficiency, adjustment or manual total
- **THEN** the explanation SHALL identify the total as provisional +0
- **AND** the breakdown SHALL show the ability abbreviation, Proficiency and Other mod in that order, each with +0 and a not recorded explanation
- **AND** the ability contribution SHALL explain the assumed score of 10
- **AND** recording None for proficiency or an explicit zero adjustment SHALL distinguish that choice from an absent value while retaining the same term labels

#### Scenario: Reading compact indicators

- **WHEN** a player inspects a missing score, missing proficiency bonus or manual result
- **THEN** its indicator SHALL appear immediately before the related value or empty placeholder, with space between the score and its label
- **AND** hovering the indicator SHALL explain its meaning without requiring the player to open Detail

#### Scenario: Comparing an override on a phone

- **WHEN** a player opens a manual skill total in focused Detail
- **THEN** the entered total and any available calculated comparison SHALL be clearly distinguished
- **AND** Detail SHALL identify the contributing ability, proficiency level and contribution, adjustment and any assumptions
- **AND** the player SHALL be able to return to the sheet without changing data or losing the invoking context

### Requirement: D&D 2014 players manage individual conditions in Live state

The 2014 sheet SHALL show a compact, ordered list of manual condition names near Inspiration. Players SHALL be able to add or edit one nonblank name inline, remove one occurrence immediately and undo the latest removal. The list SHALL preserve punctuation, duplicate names and unrelated data through offline reload and JSON restore.

#### Scenario: Opening a sparse character

- **WHEN** no conditions are recorded
- **THEN** the sheet SHALL show the Conditions label and Add without reserving an empty editor
- **AND** opening and cancelling Add SHALL leave an absent list absent

#### Scenario: Editing one name

- **WHEN** the player activates Add or a name by touch or keyboard
- **THEN** Save or Enter outside composition SHALL commit only the requested change and Cancel or Escape SHALL discard it
- **AND** blank or rejected changes SHALL keep the draft and explain the error without changing saved names

#### Scenario: Removing and restoring a duplicate

- **WHEN** the player removes the last Prone from Prone, Poisoned, Prone
- **THEN** only the first Prone and Poisoned SHALL remain in that order
- **AND** Undo SHALL restore the removed occurrence in place until the next successful condition change or leaving the sheet

#### Scenario: Clearing the last name

- **WHEN** the player removes the sole condition
- **THEN** an explicit empty list SHALL survive reload and backup restore

#### Scenario: Saving after a competing edit

- **WHEN** the conditions have changed since editing began or since the removal being undone
- **THEN** the sheet SHALL reject that stale change with accessible feedback and preserve the newer list

### Requirement: Each 2014 class summary opens its own Detail

The 2014 sheet SHALL present each class as one wrapping button in authored order. The button SHALL group the name, level, available subclass and note count, with no separate underlined name action. Add SHALL stay separate and removal SHALL retain explicit confirmation in Detail.

#### Scenario: Opening a class by its metadata

- **WHEN** the player activates the name, level, subclass, note count or padding of a class button
- **THEN** the sheet SHALL open the selected class in Detail without starting an edit or modifying character data

#### Scenario: Moving between classes by keyboard

- **WHEN** the player tabs through multiple classes
- **THEN** each class SHALL provide one tab stop with its metadata available to assistive technology
- **AND** Enter or Space SHALL open Detail and closing it SHALL return focus to the same class when present
