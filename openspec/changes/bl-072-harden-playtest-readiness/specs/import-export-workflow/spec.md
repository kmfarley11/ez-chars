# Spec Delta

## MODIFIED Requirements

### Requirement: Import success proclamation

The system SHALL present the success status of the import action within the dialog only after the complete resulting collection has been saved locally. Successful imports SHALL use the current layout of each supported system even when the reviewed backup contains a mix of final v0 and v1 records.

#### Scenario: Merge New applied successfully

- **WHEN** the user clicks "Merge New" in the review dialog and the resulting collection is saved
- **THEN** the characters are imported and the dialog transitions to a success message showing the number of imported items

#### Scenario: Replace All applied successfully

- **WHEN** the user clicks "Replace All" in the review dialog and the resulting collection is saved
- **THEN** the existing characters are deleted, the new characters are imported, and the dialog transitions to a success message showing the number of imported items

#### Scenario: Success dialog dismissal

- **WHEN** the user dismisses the success dialog
- **THEN** the dialog closes and focus is restored to the "Import Characters" trigger

#### Scenario: The browser refuses an import write

- **WHEN** the player confirms Merge New or Replace All with a valid backup and local saving fails
- **THEN** the dialog SHALL explain that the import was not saved and offer retry or cancellation without requiring file selection again
- **AND** the original list and stored data SHALL remain intact without a success announcement

#### Scenario: Retrying a mixed backup

- **WHEN** the player retries after local saving becomes available
- **THEN** the selected mode SHALL apply once to the committed collection, report accurate counts and preserve the usual duplicate rules
- **AND** reopening SHALL show the successfully imported characters with their system identities and edits intact

#### Scenario: One experimental entry fails validation

- **WHEN** a mixed backup contains an entry that claims v0 but fails the final layout for its system
- **THEN** the entire import SHALL be unavailable in both modes even if Merge New would skip that identity
- **AND** opening the file for review SHALL leave local data unchanged
