# offline-app-availability Specification

## Purpose

Let players prepare for disconnected play, check what they can use and recover interrupted downloads without losing their characters.

## Requirements

### Requirement: Character play works after an offline restart

Once the app reports ready, a player SHALL be able to reopen Home and use all three supported sheets offline in the same browser or installation, independently of rules downloads.

#### Scenario: Only Home was visited online

- **WHEN** the player closes the ready app, disconnects and reopens it without having visited any sheet
- **THEN** Home SHALL allow creation and opening of D&D 2014, D&D 2024 and Shadowdark characters
- **AND** saved edits SHALL survive closing and reopening each sheet.

#### Scenario: Opening a saved sheet link offline

- **WHEN** a player opens or reloads a direct sheet link offline
- **THEN** the requested local character SHALL open on its matching sheet
- **AND** a missing character or mismatched system SHALL retain its existing recovery path without altering the collection.

#### Scenario: Moving a local backup offline

- **WHEN** the player exports a mixed collection and imports the downloaded file without a connection
- **THEN** the usual confirmation, validation, duplicate handling and recovery protections SHALL apply
- **AND** the restored characters SHALL retain their system, edits and notes after reload.

### Requirement: Readiness reflects this installation

The navigation menu SHALL offer an accessible **Offline & Install** dialog reporting the app, SRD 5.1 and SRD 5.2.1 separately. Each launch SHALL check actual availability in the current browser or installation. Status and next actions SHALL be understandable without color or a persistent sheet banner.

#### Scenario: Interrupted first visit

- **WHEN** setup ends before Home and all three sheets are available offline
- **THEN** the app SHALL remain unready and explain how to retry when connected
- **AND** a successful retry SHALL allow offline launch without requiring the player to clear site data or reset characters.

#### Scenario: A previously available file is missing

- **WHEN** the running app detects missing content or cannot save a download
- **THEN** it SHALL identify the affected item as unavailable for offline use, retain accurate status for unaffected items and offer retry where possible
- **AND** the failure SHALL leave character data untouched.

#### Scenario: Checking progress during play

- **WHEN** a player opens the dialog by keyboard or touch while a download is active
- **THEN** the player SHALL be able to identify completed, pending and interrupted items and dismiss the dialog back to its invoking context without losing work.

### Requirement: Offline setup covers all content across connections

The first connected visit SHALL automatically prepare the app, followed by the reader and both included SRDs, regardless of the selected system. The dialog SHALL offer one action for the full set without requiring individual book selection or Home Screen installation.

#### Scenario: Preparing everything from Home

- **WHEN** a player visits Home and leaves the app open with a working connection
- **THEN** preparation SHALL continue through both searchable books without further input
- **AND** the app SHALL be usable offline as soon as its own preparation completes.

#### Scenario: Starting or resuming from the dialog

- **WHEN** preparation has not started or has stopped with files outstanding
- **THEN** the player SHALL be able to choose **Download all** to start or **Finish download** to resume the full set
- **AND** repeated activation SHALL neither restart completed work nor duplicate a transfer in progress.

#### Scenario: One book finishes before Wi-Fi drops

- **WHEN** one book and its reader are available and the other book is interrupted
- **THEN** the first book SHALL remain ready and the second SHALL indicate unfinished preparation
- **AND** on reconnect while open or the next connected launch, preparation SHALL resume missing work without fetching completed files again.

#### Scenario: Only one file failed

- **WHEN** the player chooses **Finish download** after one file failed and all others are still valid
- **THEN** only that file SHALL be downloaded again
- **AND** successful completion SHALL restore readiness without another action.

#### Scenario: The connection supplies unusable content

- **WHEN** a download returns a Wi-Fi sign-in page, incomplete document or unusable reader file
- **THEN** the affected book SHALL stay unready until all required content is available
- **AND** the player SHALL be able to retry after fixing the connection.

### Requirement: Offline reading respects source availability

Each ready book SHALL support in-app reading, navigation and Find offline. Only the two adopted self-hosted SRDs SHALL be prepared as offline rules sources.

#### Scenario: First use of a book occurs offline

- **WHEN** the player opens either ready book for the first time after an offline restart
- **THEN** the correct edition SHALL display readable pages and allow a completed Find search and navigation to a matching page
- **AND** returning to the sheet SHALL preserve the active character and draft context.

#### Scenario: A source needs connectivity

- **WHEN** a player encounters a publisher link, a link-only reference or Source notices
- **THEN** the app SHALL identify the connection requirement and preserve the existing external destination
- **AND** offline preparation SHALL leave external and private local-only material untouched.

### Requirement: Installation is optional and explains data separation

The system SHALL support offline browser use without installation and offer installation guidance appropriate to the current environment.

#### Scenario: Native install is available

- **WHEN** the browser offers an installation prompt to the app
- **THEN** **Install app** SHALL let the player invoke it and dismissal SHALL leave ordinary browser use available.

#### Scenario: Moving from Safari to the Home Screen

- **WHEN** a player views iPhone installation guidance
- **THEN** it SHALL explain Share, Add to Home Screen, opening the new app online before editing and checking its own downloads
- **AND** it SHALL explain that characters and downloads are separate, how to transfer a JSON backup, that Merge New skips matching IDs including edited examples, and that Replace All discards the destination list.

### Requirement: Updates protect an active game

A new release SHALL take effect after existing sessions close without forcing reloads or repeating downloads of unchanged, available SRDs.

#### Scenario: Player checks for updates

- **WHEN** the player chooses **Check for updates** in **Offline & Install**
- **THEN** the app SHALL indicate checking, preparation, current version, available update or a retryable failure as appropriate
- **AND** a ready update SHALL be discoverable from the navigation menu.

#### Scenario: Player chooses to switch now

- **WHEN** an update is ready and the player selects **Update & reload**
- **THEN** the app SHALL warn that unsaved changes will be lost and allow cancellation
- **AND** if confirmed with no other app session open, the current page SHALL reopen on the new version without a browser restart, preserving saved characters and unchanged books
- **AND** if another session is open, the app SHALL ask the player to save and close it and leave all sessions on their current version.

#### Scenario: Update fails during play

- **WHEN** the next version cannot finish downloading
- **THEN** the working version SHALL remain available for offline restart with previously ready content intact.

#### Scenario: New version is ready while two sessions are open

- **WHEN** one session closes while another still holds an unsaved edit
- **THEN** the remaining session SHALL keep its version and draft and allow the player to save
- **AND** after all existing sessions close, the next launch SHALL use the completed update, retain compatible saved characters and reuse unchanged books.
