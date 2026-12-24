# 2026-12-21 — Keep offline installation web-native

- Status — Approved
- Author — Codex
- Date — 2026-12-21
- Last reviewed — 2026-12-23
- Latest refinement — [Retire the temporary BL-094 site](../verification.md#retire-the-temporary-bl-094-site)

## Context and drivers

A player with intermittent Wi-Fi needs to close and reopen the app during a game. The existing static Pages site, local characters and JSON backups already work without an account. Support phone browsers without maintaining another distribution channel.

## Options and decision

Use the browser's service worker and optional Home Screen installation on the existing HTTPS origin. Keep the same static release and avoid new packages. Native wrappers offer more control over files but require separate distribution and updates. A downloadable archive requires a web server and changes the storage origin. A packaging plugin adds build ownership while the app still needs source-specific verification and progress.

## Consequences

- Start preparation on a connected visit. A player can use the browser alone. Keep installation distinct from the single download action in the [first download flow](../../openspec/changes/archive/2026-12-21-bl-094-offline-pwa-support/design.md#first-download).
- [WebKit isolates Home Screen data](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/). Advise opening the icon online before editing and explain existing JSON transfer options. Keep character persistence outside the worker.
- Measure the cost of both books during the first playtest. Revisit [offline download preferences](../backlog.md#offline-download-preferences) with evidence. A cold launch on a physical iPhone is the early feasibility check.

## Refinements & Follow-Ups

**2026-12-21 — Use a temporary Pages path for the iPhone check.** A nested build reuses trusted HTTPS without asking the tester to configure certificates or replacing the ordinary site. The proof uses separate character and theme keys because subdirectories share browser storage. The service worker and its caches use the narrower proof path. This is a test deployment with disposable examples. Keep the production storage key and schema unchanged.

**2026-12-21 — Distinguish installations.** The nested proof has its own manifest ID, name and scope. Both targets start at their own Home even when installed from a sheet. The owner confirmed the one-book cold launch in Safari.

**2026-12-21 — Owner approval.** The owner accepted the Safari cold launch and automated coverage for closure. Physical Home Screen installation and JSON transfer remain part of the [BL-072 rehearsal](../backlog.md#harden-the-three-system-external-playtest-matrix).

**2026-12-23 — Retire the nested build.** The main site now serves the worker. The old script URL returned 404, which leaves the state of previously installed copies unverified. Remove the separate build, manifest overrides and runtime storage switches. Retain only a scope-checked retirement script at the old URL for returning clients. Keep the production worker, local keys and independent upgrade rehearsal output unchanged. No proof data is copied or erased. Verify retirement after a separately authorized deployment.
