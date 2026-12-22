# 2026-12-21 — Separate offline releases from reader and book downloads

- Status — Approved
- Author — Codex
- Date and last reviewed — 2026-12-21
- Latest refinement — [BL-094 approval and phone rehearsal](../../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/verify.md#owner-decision)

## Context and drivers

Short connections can fail between any two files. Home and all sheets must work together. A reader upgrade may change PDF.js without changing either approved book. A waiting release must leave a running game intact.

## Options and decision

Caching only visited pages misses first use offline. A single installation containing both books makes character access depend on the largest downloads. Instead, verify the emitted static inventory and stage the complete app under a release-specific name. The active worker prepares reader files and each approved document separately. Use the [central source inventory](../../THIRD_PARTY_NOTICES.md) to verify book identity at build time.

- Verify complete responses before saving. Reuse successful writes on retry. Begin with full-file PDF.js reads for these books because [partial responses cannot be put into Cache Storage](https://www.w3.org/TR/service-workers/#cache-put). This can delay the first page on a slow connection.
- Keep each reader set tied to its emitted assets. Reuse identical books by digest. Advertise a book only when its reader is also present. Cache neither character state nor unrelated responses.
- Follow the [upgrade flow](../../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/design.md#upgrades) and [normal worker waiting lifecycle](https://web.dev/articles/service-worker-lifecycle). Avoid forced reloads and early deletion of active assets. Restrict cleanup to this app's namespace.

## Consequences

Two releases may temporarily occupy storage. A failed candidate leaves the active release intact. A file interrupted midway can restart. Browser eviction or a new reader may require reconnecting. Retain normal online use and backup guidance.

## Refinements & Follow-Ups

**2026-12-21 — Allow a confirmed switch in the last window.** The owner saw a stale launch on Safari after the Pages refresh. Automatic activation remains the default. Let the player check for a release and confirm reloading the current page. The waiting worker verifies the saved shell and checks open windows immediately before early activation. Block the switch if another game may hold a draft. Avoid reloading other tabs or depending on browser restart.

**2026-12-21 — Check saved entries before accepting an install.** WebKit retained an empty cache after a failed update and subsequently reported completed writes without retaining the whole shell. Recreate only an empty candidate cache. Recheck keys before declaring success and before deleting superseded files. Preserve nonempty caches for file-level retry.

**2026-12-21 — Bind inventory to the release.** A valid-looking inventory could omit a sheet or keep retrying an incorrect book digest. Embed its digest in the emitted worker and reject mismatches before caching. Recheck saved inventory on worker restart. Activation alone can retire the superseded shell and unused rules keys. The two-build Chromium rehearsal reused both books through update and rollback.

**2026-12-21 — Allow slow transfers.** The previous per-file deadline cancelled the first PDF on a steady 512 kbps connection. A transfer now expires after 45 seconds without progress. Worker activity also extends the page's wait. This preserves file-level retry for stalls while letting a slow download finish. Keep size and digest checks before every asset write.

**2026-12-21 — Both books.** Keep full-file requests in the production reader. The two documents worked offline with 24 reader assets (4,313,569 uncompressed bytes) including the API, worker, fonts, color profile and WASM support. These tests did not require the separate CMap or image decoder directories. Revisit the set if the documents or PDF.js change. On local Chromium with the first response held until Rules opened, releasing each full PDF took 174 ms (2014) and 227 ms (2024) to show first-page text. Each book transferred once. These loopback measurements exclude internet latency. On slow links, waiting for the whole book can delay reading.

**2026-12-21 — Owner approval.** The owner approved automatic activation and the confirmed update path after the browser rehearsals. Retain the [interrupted WebKit upgrade](../../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/verify.md#interrupted-webkit-update) as a release regression check.
