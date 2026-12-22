# BL-094 — Offline delivery and upgrades

## Context

[The proposal](proposal.md) targets a player who may lose connectivity at any moment. The [offline requirements](specs/offline-app-availability/spec.md) give them three decisions to make before disconnecting. Can I launch the app? Can I read the 2014 book? Can I read the 2024 book?

The site ships static files under `/ez-chars/` on GitHub Pages. [SvelteKit configuration](../../../../sveltekit.config.js) provides a fallback page and disables version polling. The [root layout](../../../../src/routes/+layout.js) prerenders client-rendered routes. Today [the store](../../../../src/lib/storage/store.ts) can load characters locally, but the browser still needs the app files to reach them.

## Goals / Non-Goals

- Keep a small, complete app release usable while either book is downloading. Make progress recoverable at file boundaries.
- Preserve one coherent release per active session. Keep cache ownership separate from character persistence and from other sites sharing the Pages origin.
- Avoid a new runtime package, server, scheduler, persistent job queue, custom installer or global draft tracker. Keep the current schema and reviewed import flow.

## Decisions

### First download

The early iPhone proof uses an opt-in build at `/ez-chars/dl-proof/` to reuse the Pages HTTPS origin. Normal releases retain `/ez-chars/`. The build target determines the asset base and output folder. Scope worker registration and caches to that base. Separate the proof's character and theme keys because browser storage is shared across paths. See the [Pages proof checks](../../../../docs/verification.md#bl-094-pages-proof).

**The player can leave Wi-Fi as soon as “App ready offline” appears.** Wait for a book's own ready status to search it offline. Installing a Home Screen icon is optional.

```mermaid
flowchart TD
    A["First online visit"] -->|Automatic| B["Check saved files"]
    N["Download all"] --> B
    R["Finish download<br/>or reconnect"] --> B
    B --> C["Fill gaps in Home<br/>and all three sheets"]
    C -->|Verified| E["App ready offline"]
    E --> H["Fill gaps in reader<br/>and both books"]
    H -->|Each book verified| L["Book ready offline<br/>with its reader"]
    L -->|Both ready| M["All ready offline"]
    C -->|Interrupted| D["Keep verified files<br/>Show missing items"]
    H -->|Interrupted| D
    D --> R
    classDef ready fill:#dcfce7,stroke:#15803d,color:#14532d
    class E,L ready
```

The first connected visit starts preparation automatically. **Download all** starts the same work if it has not begun. While active, show progress in place of a second start action. If setup stops early, offer **Finish download**. Once complete, show **All ready offline**. The three status rows are informational. **Install app** remains a separate, optional browser action.

Every entry into this flow checks existing files first. Reuse verified entries for the current release, join any transfer already in progress and fetch only missing or invalid files. For example, if only SRD 5.2.1 failed, retry that file from the beginning without transferring the app, reader or SRD 5.1 again. A failed book does not prevent trying the other on a working connection.

For the first playtest, prepare the shared reader, then SRD 5.1, then SRD 5.2.1. Starting with the smaller book gives the player a searchable reference sooner. Avoid a system picker or a separate Data Saver policy for now. Check the measured cost for single-system players during [proof and review](verify.md#offline-cold-launch).

### One build inventory, three independent lifetimes

Use SvelteKit's [production service worker](https://svelte.dev/docs/kit/service-workers) and the existing static adapter. A small build step wrapping the adapter's completed output emits a release-specific inventory alongside the site so both existing build and deployment commands produce it. Use one build identifier for the inventory, worker and shell, distinct for each published build. No separate publishing step.

Map each public route to its emitted HTML file, including Home and the extensionless sheet URLs. Resolve paths against the base once. Keep the inventory outside its own digest list. Embed the final inventory digest in the worker after the adapter emits the site. Verify it on download and when restoring a saved inventory, so a valid-looking partial list cannot mark an incomplete release ready. Exercise the actual adapter output in Playwright. If Vite preview serves an earlier build stage, use a test-only static server for the final output and reuse it for two-release tests. Keep that server isolated from the development suite.

The [Kit manifest](https://svelte.dev/docs/kit/$app-manifest) identifies routes and build assets. The [Vite plugins](../../../../vite.config.ts) also copy files outside the static directory. A blanket precache would either miss those files or pull the reader and every support file into the critical download. Classify final output explicitly, fail the build on missing required entries and record the measured sizes.

| Group  | What goes in                                                                                         | When it changes                                            |
| ------ | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| App    | Home, the three sheet entry pages, all required lazy route chunks, styles, fonts, manifest and icons | New isolated shell per release                             |
| Reader | Vite's hashed PDF.js API and worker URLs plus the support files proven necessary for both books      | New set when reader files or their URL mapping change      |
| Books  | The two approved artifacts from the [source inventory](../../../../THIRD_PARTY_NOTICES.md)           | Each book changes independently by verified content digest |

Give each inventory entry a public path, expected kind, byte length and digest of the emitted file. Derive book identity from the central inventory and check the built bytes against it. This catches missing LFS content, stale output and sign-in HTML. Exclude site fallback HTML, unrelated documents, maps and local-only content from downloads. Keep required distribution notices in the release.

Retain the inventory in its shell cache so worker restarts need no network lookup. Fetch the matching inventory for a new release, reject mismatched versions and validate each complete response before storing it. Treat redirects outside the expected destination, partial responses and wrong bytes as unsuccessful. Stage the shell with a bounded number of fetches. Admit the release only after every required entry has been written. Keep verified entries from incomplete staging for retry of that same build. Rules preparation stays outside the install transaction so a lost connection during a book never prevents app activation.

### Who starts and resumes work

The root layout owns browser lifecycle events. Register explicitly once in production under the deployed base and disable Kit's automatic registration to observe initial errors and own retry. Keep development, Storybook and unit tests free of live registrations. On first install, address the active worker through its registration even when the page has no controller yet. Readiness refers to the next launch. Do not force the current page to reload.

- The page asks for status on startup, return to foreground and opening the dialog. Send a preparation request after initial load and activation, on reconnect or explicit retry. A failed first registration must have a page-owned retry path. For a running worker with missing shell entries, recheck and refill the matching release or request a new installation if the release is gone.
- The worker compares its inventory with namespaced cache entries, coalesces concurrent requests and processes one rules file at a time. Keep each operation alive for its event lifetime. After a [worker restart](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope), rebuild progress from successful writes. A timeout or failure ends that attempt. Never spin on a captive portal.
- Treat connectivity events as opportunities to try. Route automatic and manual requests through the same check for missing files. Only successful verification establishes readiness.
- Show checking, preparing, ready or retryable status per item. A book needs both its verified bytes and the matching reader. If the reader changes, re-evaluate both books. A stored PDF alone cannot turn the indicator green. A failed cache write cannot trigger a character reset.

Measure inactivity per request. Allow 45 seconds for headers and restart that interval on each nonempty body chunk. Verify the complete size and digest before saving. Bound each response by its declared size and the release inventory by 1 MiB. While receiving data, report progress to waiting pages at most once every ten seconds. Restart the page's two-minute wait when the worker sends progress or status. A slow but active connection can therefore complete a file. If it stalls, the player can retry without losing earlier files.

Keep readiness calculation pure. Inject the inventory, available entries, transfer outcomes and timeout scheduler in unit tests. Drive browser checks with observable readiness and controlled server responses instead of sleeps.

### Serving a disconnected session

| Request                                         | Response policy                                                                                                                                                                              |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Same-origin navigation to Home or a known sheet | Match the active release's exact route under the base. Normalize only the cache lookup for the query. Preserve the address, ID and fragment for the existing route guards.                   |
| Exact app or reader URL                         | Prefer the matching active inventory entry. Missing files can use the network when available. Never substitute generic HTML for a missing chunk.                                             |
| Approved SRD opened in the reader               | Prefer the complete verified book. On a miss, retain normal online viewing and existing Retry and fallback behavior. Coordinate with an in-flight download to avoid fetching the book twice. |
| Other requests                                  | Pass through. No generic runtime caching, external mirroring, interception of other Pages projects or fallback for arbitrary paths.                                                          |

Use the existing [PDF.js entry point](../../../../src/lib/resources/pdfViewer.ts) and [asset URLs](../../../../src/lib/resources/pdfJsAssets.ts). Start with range loading disabled for the two adopted in-app PDFs. This trades potentially slower online first-page display for a single reusable full response. Measure on phones. [Cache Storage rejects partial responses](https://www.w3.org/TR/service-workers/#cache-put). Keep native browser fallback separate. If testing demonstrates a need for range delivery, serve slices from a verified full file and never cache a slice as the document. Check distant pages, text extraction and completed Find on both books before trimming support files.

### Upgrades

**Publishing B does not end a game on A.** The browser checks on navigation or the player can request a check. The last session may confirm a switch or simply close. The books have a separate lifetime.

```mermaid
sequenceDiagram
    participant P as GitHub Pages
    participant W as Browser<br/>and worker
    participant A as Game session
    participant C as Device caches
    P->>P: Publish B
    W->>P: Check on launch<br/>or on request
    P-->>W: Worker and<br/>inventory for B
    W->>C: Stage B separately<br/>from A
    alt B fails verification
        W->>C: Keep A and its<br/>verified books
        W-->>A: Keep playing on A
        Note over W,C: Retry B on the next<br/>connected visit
    else B passes verification
        W->>C: B waits while A runs
        A->>A: Edit and save<br/>as usual
        opt Player requests<br/>Update & reload
            A->>W: Confirm reload
            W->>W: Check other tabs
            Note over W,A: Keep A if another<br/>session is open
        end
        A-->>W: Last session<br/>confirms or closes
        W->>C: Activate B and<br/>retire A's shell
        W->>C: Check reader and<br/>books against B
        Note over W,C: Reuse matching files<br/>even without Wi-Fi
        W-->>A: Reload or launch B
    end
```

Use the [browser's waiting phase](https://web.dev/articles/service-worker-lifecycle) by default. Keep the worker URL stable. A plain refresh can leave the previous worker active. Use cache-first navigation for controlled pages so new HTML cannot reference unavailable chunks during an old game.

**Check for updates** asks the registration to check its worker script. Observe installation and show a dot on the existing menu when an update is ready. **Update & reload** asks for confirmation before messaging the waiting worker. Verify the requesting window, the saved release and all open windows under the same base, including uncontrolled first visits. Decline while another app window is open. Only the confirmed last window can request early activation with `skipWaiting()`. Reload that page once its candidate activates. Do not reload on unrelated controller changes or after a request times out.

WebKit retained an empty candidate cache after an interrupted installation. Recreate that cache only when it has no entries. Preserve partial downloads and check for the inventory and all required app keys after writing, before switching on request and before retiring the previous release.

Show the release identifier in **Offline & Install** so two builds from one Git revision are distinguishable. Signal a waiting update and let players save and close their tabs.

Only the active worker retires superseded caches owned by this app under its base-specific prefix. Never delete all origin caches. Candidate installation cannot modify the working release. Reuse unchanged documents by digest across builds. If a new reader or book is required, report the affected readiness accurately and prepare missing files under the same download policy. Existing character validation and rejected-data recovery remain authoritative across releases.

### Installation and navigation

Use the manifest's stable app identity, scope and Home start URL under `/ez-chars/`. An installation started from a character URL should launch Home. Supply standard and maskable artwork plus an Apple touch icon and verify the actual icon crop. Install through a [browser-provided prompt](https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent) only while available. Hide that action after consumption or in standalone mode.

Use the existing phone **More options** menu. On desktop, expose that menu alongside Theme and About, keeping both existing actions accessible without an extra click. Reuse MenuButton, MenuItemButton and DialogShell. Restore focus to the visible trigger after dismissal. Keep the dialog independent from character state. Show the [iOS storage separation](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/) warning before installation. Explain local JSON transfer using the [existing duplicate policy](../../../../src/schema/importExport.ts). Never automatically import or replace a collection.

## Risks / Trade-offs

- **Short connections** → A transfer can restart at file granularity. Prioritize completing the shell and one book. No guarantee of progress after closing the app.
- **Storage pressure** → Two releases can overlap temporarily. Reject incomplete updates, expose retry and avoid promising recovery if the browser removes all site data. Encourage local JSON backups.
- **Production differs from development** → Test a built site and real HTTPS phone launches. Include actual Pages deep links because local preview cannot reproduce every hosting fallback.
- **Older release in use** → Users may keep playing on A for days. Waiting avoids interrupting edits and leaves the existing pre-release schema policy intact.

## Migration Plan

1. **Offline cold-launch proof.** Build the app shell, one complete reader path and minimal readiness and retry feedback. Use a fresh production preview and an early iPhone check following [verify.md](verify.md). Demonstrate a previously unopened sheet and a completed search after closing and reopening offline. Resolve proof failures before polishing installation or expanding the matrix. This is a technical checkpoint with no separate approval ceremony.
2. Finish the second book, installation guidance and interruption matrix. Rehearse A to B on one origin with a failed candidate followed by a successful one. Record both architecture decisions and verification evidence before final review.
3. For an authorized release, publish the full static output together using the existing Pages process. Verify scope, worker, inventory, MIME types and direct links on the deployed origin. Screens from development or a LAN HTTP URL cannot establish phone readiness.
4. **Rollback.** Rebuild the last known good app with a fresh release identity and compatible worker at the same URL. Publish through the same process and verify activation after old sessions close. If reverting to a pre-worker release, ship a scoped retirement worker first to remove only this app's caches and registration after old clients exit. Removing the script alone can strand old clients. Never clear character storage. Disconnected devices receive corrections when they reconnect.
