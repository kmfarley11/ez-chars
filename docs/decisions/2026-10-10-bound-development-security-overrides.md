# 2026-10-10 — Bound development dependency security overrides

- **Status:** Approved dependency maintenance and narrowly scoped temporary security exception; owner approval recorded 2026-10-10.
- **Author:** Codex
- **Date:** 2026-10-10
- **Last reviewed:** 2026-12-13
- **Latest refinement:** Major toolchain maintenance (SvelteKit 3.5.2, Vite 8.4.2, Vitest 5.1.2, Storybook 11.0.5, ESLint 10.17.0, pdfjs-dist 6.5.438, OpenSpec 2.4.1) resolved the prior `deepmerge`, `braces`, `cross-spawn`, `ws`, `minimatch`, and Kit advisories; added bounded `tar: 8.1.8` override for `skills@1.9.1` under `@fission-ai/openspec@2.4.1`, restoring a clean full `npm audit`.

## Context & Problem Statement

BL-082's comprehensive verification exposed existing development dependency advisories. The owner authorized maintenance after approving the integrated reader. Available fixes must not force unrelated tool downgrades or obscure the remaining audit failure.

## Decision Drivers

Keep the current toolchain, minimize lockfile churn, verify both consumers of the CSS selector parser, and preserve an honest full-audit gate.

## Considered Options

- Apply bounded patched transitive versions: small scope, but requires testing typography against a newer parser major.
- Run forced audit remediation: proposes incompatible OpenSpec downgrades and does not constitute a reviewed toolchain migration.
- Suppress development advisories: hides build/deployment-tool exposure and is not authorized.

## Decision Outcome

**Current refinement:** the 2026-10-27 maintenance replaces the affected direct toolchain versions and removes the global cookie override for Kit 3's native cookie 2 dependency. Its initially clean audit was superseded on October 28 by six low package findings from the deepmerge advisory below. The historical braces exception does not cover it and is not used to suppress or pass any gate. Its original reassessment deadline remains a BL-072 check, not a newly extended exception.

Pin the existing brace-expansion override to **5.0.12**, update source-map-js to **1.2.2** within its existing range, and override postcss-selector-parser to **7.1.6**. The selector override covers both typography (which pins 6.0.10) and Svelte's ESLint parser (which accepts 7.x); it removes the vulnerable nested parser copy. No application dependency or public behavior changes.

The installed selector-parser changelog identifies safe insertion during iteration as the 7.0 breaking change. Typography's inspected selector utility uses parsing, node enumeration/removal, and selector construction rather than relying on that unsafe insertion behavior. This is compatibility rationale, not a substitute for lint, production/Storybook builds, and full browser/performance checks. Results belong in the [change verification record](../../openspec/changes/archive/2026-10-10-bl-082-refine-mobile-rules-reader/verify.md).

The remaining [braces stack-exhaustion advisory](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm) has no published patched release as rechecked on 2026-10-10. OpenSpec and gh-pages reach it through fast-glob/micromatch. Keep the full audit failing; a clean production-only audit does not establish build-tool safety. Do not process untrusted glob patterns through these tools as a substitute for remediation, and do not imply that this precaution is a complete mitigation.

## Refinements & Follow-Ups

BL-072 in [the backlog](../backlog.md#harden-the-three-system-external-playtest-matrix) owns the remaining advisory and accepted exception. Recheck when braces or its consuming tools publish a reviewed replacement; any interim exception requires an explicit owner risk decision. Reassess/remove the selector override when both consumers resolve patched supported versions without it. Overrides must not become silent permanent version ceilings.

### 2026-10-10 — Advisory reachability and proposed temporary exception

**Status: approved by the owner on 2026-10-10 (“I do approve”), in direct response to the specific exception request.** The [advisory](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm) describes stack exhaustion from deeply nested brace patterns, not an established data-exfiltration or code-execution flaw. Registry rechecks still show braces 3.0.3 as latest, no patched release, OpenSpec 1.14.1 still depending on fast-glob, and gh-pages 6.3.0 still depending on globby. The installed OpenSpec remains deliberately pinned at 1.6.0. Upgrading it solely for this advisory would not remove the reported chain.

Installed-source inspection establishes the following bounded exposure:

- OpenSpec's `dist/core/artifact-graph/outputs.js` supplies schema `generates` patterns to fast-glob. `openspec schema which spec-driven --json` resolves the package schema with no overrides; its only glob is `specs/**/*.md`. Other artifact outputs are literal paths. Project/user schema overrides can change this boundary and require review before use.
- `gh-pages/lib/index.js` supplies `options.src` and `options.remove` to globby. The repository deploy script supplies neither, leaving the fixed defaults `**/*` and `.`. Build-file contents are not passed as patterns at these call sites. No deployment was executed during assessment.
- fast-glob's pattern-expansion path calls micromatch's braces helper, which returns immediately for patterns without braces. The inspected default patterns contain no braces. This is source-level reachability evidence, not a comprehensive exploit test or a guarantee for arbitrary custom patterns.
- The application uses a static adapter; source inspection found no application import of these tooling packages and no path from character imports, annotations, PDF contents, or Find queries into these glob call sites. `npm audit --omit=dev` is clean. These observations support a limited local tooling risk assessment; the development dependency classification alone does not establish safety.

**Recommendation:** permit BL-082 closure under a temporary exception for **GHSA-vfj7-8cjw-p6xm only**, contingent on explicit owner acceptance of possible developer/deployment process failure if the input boundary changes or this assessment misses a route. Keep the full audit and `verify:all` unchanged and visibly failing; closure would be recorded as an accepted exception, never a clean audit. Do not use forced historical tool downgrades, an unreviewed fork, blanket advisory suppression, or a hand-patched dependency solely to obtain a green report.

Accepted conditions:

- Use reviewed, locked tooling with the current fixed deployment patterns and package workflow schema. Review changed CLI glob arguments, custom schemas, scripts, and dependency sources before running them; do not feed untrusted patterns to these tools. These are operational constraints, not enforced security controls.
- BL-072 owns rechecking the advisory and supported remediation. Reassess **by 2026-11-09 or before the external playtest, whichever comes first**; the exception must be renewed explicitly if still needed, not silently extended. No automatic monitoring is implied.
- Reassess sooner when a patched release appears, the consuming toolchain/input boundary changes, an exploit is observed, or another advisory appears. A fix requires normal dependency gates. This exception cannot cover other vulnerabilities, publicly exposed tooling, or newly introduced untrusted-pattern processing.

The owner approval permits task 5.2 closure and BL-082 archival with an explicit exception, not a passing full audit. It accepts the recommendation and conditions above without authorizing audit suppression. The historical recommendation is retained as the rationale; no other advisory or future renewal is preapproved.

### 2026-10-27 — Reviewed security maintenance and Kit 3 migration

The owner authorized compatible fixes and then explicitly approved including the major upgrade after compatibility assessment. Same-major Storybook 10.6.4, Vitest 4.1.12 and Zod 4.6.6 fixes removed the critical/high/moderate findings. The remaining Kit advisories ([enhanced-form redirect](https://github.com/sveltejs/kit/security/advisories/GHSA-pfhg-q3qv-9q6r), [prerendered header injection](https://github.com/sveltejs/kit/security/advisories/GHSA-27mw-82g8-phjj)) require Kit 3; choose migration rather than a new exception or dependency patch.

- Pin Kit 3.1.0, adapter-static 4.0.0, Vite 8.3.5, vite-plugin-svelte 7.3.1, Svelte 5.57.3, svelte-check 4.7.7 and TypeScript 6.0.3. Require Node >=22.17. Align Playwright and its test runner at 1.62.1.
- Follow the [official migration guide](https://svelte.dev/docs/kit/migrating-to-sveltekit-3): pass shared configuration to the Vite plugin; migrate environment imports and TypeScript configuration; copy readonly page URLs by href. Keep the existing shallow-history API, which is still supported, to avoid changing approved Close/Back semantics during security maintenance.
- Preserve existing source aliases through explicit Vite/TypeScript mappings rather than rewriting every component import. Do not use Kit's deprecated alias configuration. Preserve the former disabled version-poll interval. A future supported-API migration is warranted when a removal or concrete maintenance need requires it, not solely to rename imports now.
- Remove the obsolete Rollup codeSplitting compatibility shim now that Vite uses Rolldown. Centralize plugin-served PDF asset path normalization at the Kit asset boundary; stored locators and catalog paths remain unchanged.
- Keep existing brace-expansion and selector-parser overrides; remove the cookie 1 override instead of forcing it onto Kit's required cookie 2 API. No forced peer resolution, blanket audit suppression, framework fork, automatic deployment or character-data migration is introduced.

Initial diagnostics, unit contracts and both production/catalog builds pass; the complete browser/performance gate evidence belongs in the [BL-070 verification record](../../openspec/changes/archive/2026-10-28-bl-070-add-2024-system-boundary/verification-record.md). Build success alone does not establish final compatibility or physical-device support.

### 2026-10-28 — Deepmerge assessment and proposed exception

**Status: explicitly approved by the owner on 2026-10-28 (“sounds reasonable to me, proceed”).** This is separate acceptance of the bounded recommendation below, not an inference from the major-upgrade or earlier braces approval. It permits BL-070 closure while retaining the audit failure and all stated constraints.

The refreshed full audit reports six low affected packages from [GHSA-gcqx-w48m-w2h4 / CVE-2026-93753](https://github.com/advisories/GHSA-gcqx-w48m-w2h4), not six independent vulnerabilities. The advisory describes prototype poisoning of a returned merged object; it lists no patched release. Registry metadata reports installed deepmerge 4.3.1 as latest. The [upstream issue](https://github.com/TehShrike/deepmerge/issues/273) is closed without a published fix; closure alone is not remediation evidence.

Inspected local exposure:

- `npm ls deepmerge` places it under `@sveltejs/vite-plugin-svelte@7.3.1`; the audit propagates through Kit, adapter-static and the Storybook Svelte packages.
- The plugin's `src/utils/options.js` invokes deepmerge only through `mergeConfigs` during configuration resolution: plugin defaults, repository Svelte/Vite options, inline options and generated build context. Those inputs are maintainer-controlled here.
- No application source imports deepmerge. No path was found from character JSON, notes, PDF content or Find queries into these configuration merges. The static deployment has no running Vite/Kit configuration service. Production-only audit reports zero, but dependency classification alone is not the basis for this assessment.
- This is a bounded source/reachability review, not an exploit reproduction or proof that the package is safe. Malicious configuration/plugins or a future untrusted configuration input would invalidate the assessment.

**Recommendation:** accept a temporary exception for this advisory and current trusted build-configuration usage only, permitting completion of verification and archival with the audit failure explicitly recorded. Keep `npm audit` and `verify:all` unchanged and visibly failing; do not downgrade the framework, suppress low severity, patch node_modules or adopt an unreviewed fork just to obtain green output. Do not expose development servers publicly or introduce untrusted configuration inputs under this exception.

BL-072 owns reassessment **by 2026-11-09 or before external playtest, whichever comes first**, and earlier on a patched release, upstream consumer removal, changed configuration inputs or a relevant observed failure. No automatic monitoring or renewal is implied. The owner selected the bounded exception rather than waiting for supported remediation; it does not declare the dependency safe or authorize broader exposure.

### 2026-12-13 — Major toolchain upgrade and bounded `tar` override

The owner approved an isolated full dependency upgrade (`@fission-ai/openspec@2.4.1`, `@playwright/test` / `playwright` `1.66.0`, Storybook `11.0.5`, Vitest `5.1.2`, ESLint `10.17.0`, `pdfjs-dist@6.5.438`, SvelteKit `3.5.2`, `adapter-static@4.0.1`, Vite `8.4.2`, Svelte `5.61.0`, `svelte-check@4.8.0`, `prettier-plugin-svelte@4.2.0`, `prettier-plugin-tailwindcss@0.8.1`, Zod `4.6.7`; `typescript` remains pinned at `6.0.3` until `@typescript-eslint/parser` and `svelte-check` accept TypeScript 7). Minimum Node rises to `>=22.20` to match `@fission-ai/openspec@2.4.1` and `skills@1.9.1`.

- Upstream upgrades resolved the prior `braces`, `deepmerge`, `cross-spawn`, `ws`, `minimatch`, and SvelteKit advisories; the historical `braces` and `deepmerge` temporary exceptions are no longer active.
- Retain the existing `brace-expansion: 5.0.12` and `postcss-selector-parser: 7.1.6` overrides: `@tailwindcss/typography@0.5.20` still pins `postcss-selector-parser@6.0.10`, and `@sveltejs/mcp@0.1.31` still reaches `minimatch@3.1.5` via nested `eslint@9`.
- Add a bounded `tar: 8.1.8` override to resolve the three high-severity `tar <= 8.0.1` findings introduced by `@fission-ai/openspec@2.4.1 -> skills@1.9.1` (which declares `tar: ^7.5.22`). Source inspection of `skills@1.9.1` shows its only `tar` usage is `tar.ReadEntry` and `tar.x({ strict: true, filter, cwd, preservePaths: false, noChmod: true, file })` for remote archive installs, while OpenSpec only imports `getSupportedAgents`, `installSkills`, and `removeSkills` for local skill synchronization. Verified `tar@8.1.8` retains both `tar.x` and `tar.ReadEntry`, `openspec` CLI commands work cleanly, and full `npm audit` reports 0 vulnerabilities.
- Reassessment trigger: remove the `tar` override when `skills` (via `@fission-ai/openspec`) adopts `tar@^8`, and reassess `brace-expansion` and `postcss-selector-parser` on future isolated dependency maintenance passes so overrides never become permanent ceilings.
