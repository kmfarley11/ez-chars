# BL-094 — Take characters and rules offline

## Why

A player on a cruise may have only a few minutes of Wi-Fi before a game. Their characters are already saved locally, but closing the browser can leave them unable to reopen a sheet or look up a rule until the next connection.

## What Changes

- Prepare Home and all three character sheets first. Once ready, a player can close the app, reopen it offline, create and edit characters, and back up or restore a local JSON file.
- For the first playtest, start offline preparation automatically on the first connected visit. Once the app is ready, continue with the reader and both included D&D books, regardless of which system the player uses.
- In **Offline & Install**, show readiness separately for the app and each searchable book. One **Download all** action covers everything. After an interruption, **Finish download** picks up only the missing or invalid files. Players never have to select books individually.
- Offer optional Home Screen installation. Explain how iPhone users can move existing characters safely and check readiness in the installed app.
- Keep current games running through updates, including failed downloads. Let players check for updates and explicitly switch versions without quitting their browser. Keep external references and Source notices clearly labeled as needing a connection.

**Scope limits.** Players need an initial connection in the browser or installation they plan to use. This first release excludes sync, native packaging, self-hosted downloads, personal PDFs and permanent storage guarantees. Offline play remains an optional improvement before the first playtest.

## Capabilities

### New Capabilities

- `offline-app-availability` — Preparing for disconnected play, checking availability, recovering interrupted downloads and keeping working sessions usable during updates.

### Modified Capabilities

None. Existing character selection, editing, backup, import review, source classification and reader behavior continue to apply offline where the required content is available.

## Impact

The hosted app, navigation menu, included rules reader and release verification are affected across desktop and mobile. Character formats, ownership and backup compatibility stay unchanged. The main trade-off is extra download and device storage for both books, including for players who use only Shadowdark.

**Review focus.** Try leaving Wi-Fi with one book ready and finishing the other later. Weigh the convenience of automatic setup against the transfer cost for someone who only plays Shadowdark. Check that a new release can wait until the game ends. See the [download](design.md#first-download) and [upgrade](design.md#upgrades) diagrams.
