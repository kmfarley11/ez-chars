## MODIFIED Requirements

### Requirement: Touch-target exceptions are explicit and usable

The audit SHALL record the surface, rationale, verification method and equivalent accessible path for each undersized target. Exceptions SHALL be limited to inline controls where full sizing disrupts text flow, native controls with a conforming label or wrapper, redundant controls with an equivalent conforming action, or the specific 2014 Detail labels below. Visual density alone SHALL NOT qualify.

#### Scenario: Inline text control is excepted

- **WHEN** an inline link within flowing prose remains below 44 by 44 CSS pixels
- **THEN** the audit SHALL identify it as an inline-flow exception
- **AND** it SHALL remain visibly identifiable, keyboard focusable, and operable without activating adjacent content

#### Scenario: Associated label supplies the hit area

- **WHEN** a native checkbox, radio, or similar control remains visually smaller than the baseline
- **THEN** its explicitly associated label or wrapper SHALL provide a non-overlapping touch area of at least 44 by 44 CSS pixels
- **AND** activating that area SHALL operate the named control

#### Scenario: Read a 2014 field on a phone

- **WHEN** the 2014 sheet is at most 767 CSS pixels wide
- **THEN** labels opening Detail in Reference stats SHALL measure at least 44 × 35 CSS pixels and those in ability, save and skill rows SHALL measure at least 44 × 37.5 CSS pixels
- **AND** each label SHALL remain keyboard operable, visibly focusable and separate from adjacent targets, including when text wraps
- **AND** activating the label SHALL open its named field without starting an edit
- **AND** this exception SHALL NOT extend to Metadata, direct edits, adjacent actions or other systems

#### Scenario: Unsupported exception is proposed

- **WHEN** a control is below the baseline solely to preserve a dense layout and has no qualifying exception or equivalent conforming action
- **THEN** the accessibility audit SHALL treat the control as unresolved rather than complete
