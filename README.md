# ez-chars

`ez-chars` is a SvelteKit prototype for local-first tabletop RPG character sheets.

## Current Focus

This repository is intentionally scoped to a narrow MVP:

- D&D 5e 2014, D&D 5e 2024 and Shadowdark character sheets
- editable, mobile-friendly character sheets
- local-first persistence
- JSON import/export for backup
- optional annotations and source references

Use [active goals](docs/active-goals.md) for the approved playtest boundary and [the backlog](docs/backlog.md) for sequencing; future-system intent is not a claim of implemented support.

## Current State

- each system validates its own pre-playtest v0 character data inside a shared backup envelope
- on first use, the home page loads fourteen curated one-shot examples across D&D 5e 2014 (five level 3 heroes plus Bryltin, Zindra, and Bram as sparse GM NPCs), D&D 5e 2024 (Mira), and Shadowdark (four heroes plus sparse Nell Reed). Artificial stress fixtures stay outside the default player list.
- `/charsheets/5e`, `/charsheets/5e2024` and `/charsheets/shadowdark` mount the same sheets as their isolated Storybook Pages. Shared controls live in `src/lib/ui`.
- validated localStorage persistence, write-protected raw-data recovery, mixed-system JSON backup/restore, contract tests, and browser smoke coverage exist; CI remains deferred

## Offline Preparation and Restoring an Exact Roster

To prepare a phone or laptop for an offline one-shot:

1. Open the app online in the exact browser (or installed Home Screen app) you will use at the table.
2. Open **More options** (three dots at the top right) → **Offline & Install** on desktop or phone. Wait for **App ready offline** and check the books you want. The [production app](https://kmfarley11.github.io/ez-chars/) includes this menu. The development server omits it. **Install app** appears only when the browser offers it.
3. Before making session edits on a clean profile, use **Export Characters** to save an unedited copy of the starting roster separately from later session backups.

How the local recovery and import controls differ:

- **Reset example characters:** restores current defaults for matching example IDs and adds any missing current examples while keeping your personal characters and any retired examples already saved on the device. Existing lists and intentionally empty lists are never overwritten automatically on upgrade.
- **Import Characters → Merge New:** adds characters whose IDs are not already in your local list and skips matching IDs.
- **Import Characters → Replace All:** destructive replacement for a disposable profile — check the preview character count before confirming to restore an exact exported lineup (such as a clean one-shot roster or a separate stress-rehearsal backup).

See [docs/import-export-json.md](docs/import-export-json.md) for the versioned JSON envelope format.

## Docs

- component/source/catalog navigation and contribution guide: [docs/component-maintenance.md](docs/component-maintenance.md)
- coding-agent guide: [AGENTS.md](AGENTS.md)
- current active goals: [docs/active-goals.md](docs/active-goals.md)
- prioritized backlog: [docs/backlog.md](docs/backlog.md)
- docs index: [docs/index.md](docs/index.md)
- long-term vision: [docs/vision/index.md](docs/vision/index.md)

## Workflow

The repository prefers a structured engineering workflow for human maintainers using agentic coder tooling. Prototyping, exploration, fallout, and reconciliation complement the OpenSpec active change lifecycle:

- (optional) is self explanatory
- (complex|mixed|simple) indicates which type of agentic coding model to use
  - mixed indicates that the nature of the effort will vary the needs

```
(optional) Prototype
        ↓
(optional, complex) Explore
        ↓
(openspec, complex) Proposal
        ↓
Human Review / Approval
        ↓
(openspec, mixed) Apply Changes
        ↓
(mixed) Implementation Fallout
        ↓
(mixed) Repository Reconciliation
        ↓
Verify
        ↓
(openspec) Archive
```

- **Prototype** and **Explore** are optional early-stage engineering activities to prototype ideas or explore the codebase before committing to a change.
- **Proposal**, **Apply**, and **Archive** form the core OpenSpec execution loop. Run `npx openspec new change <change-id>` to create a change workspace.
- **Implementation Fallout** and **Repository Reconciliation** are practices to report discoveries, update design documents, and reconcile durable codebase/maintainer knowledge before archiving.
- For detailed agent guidelines and boundary rules, see [AGENTS.md](AGENTS.md). Particularly the [preferred agent responsibilities section](AGENTS.md#preferred-agent-responsibilities).

### The Draft → Refine Agentic Workflow

When executing complex architectural changes or creating new OpenSpec proposals, we strongly recommend the **Draft → Refine Workflow**:

1. **Mid-Tier Draft**: Use a faster, less complex model to draft the initial proposal, layout the tasks, and write the boilerplate markdown.
2. **Human Smell Test**: Review the drafted boundaries, scope, and objectives.
3. **High-Tier Refinement**: Pass the draft to a high-reasoning model and ask it to "Strategically review the changes."

**Why this works:** Mid-tier models are excellent at structurally formatting plans and identifying the "happy path" integration steps. High-tier models excel at scrutinizing those plans to identify framework-specific nuances, systemic edge cases (e.g., test runner pollution), and defensive architecture constraints. Combining them is highly cost-effective and produces superior, resilient architectures.

## Development

Use Node **22.20 or newer** (a supported LTS release is recommended). Node 20 cannot run the current SvelteKit 3 toolchain. You will also need Git LFS installed to fetch the PDF assets used by the repo.

For nvm users, the repository's `.nvmrc` selects the Node 22 line. From the repository root, install its latest patch and select it before installing dependencies:

```bash
nvm install
nvm use
node --version
```

Run `nvm use` again in a new terminal before development or deployment; `.nvmrc` does not switch an already-open shell automatically. Other version managers are fine if the selected Node meets the minimum above.

```bash
npm ci
```

Run the dev server:

SvelteKit configuration lives in `sveltekit.config.js`, passed to the Vite plugin by both application and test configs. Source aliases are explicit in Vite and `jsconfig.json`; there is no legacy `svelte.config.js`.

```bash
npm run dev
```

Run the routine local smoke gate before handoff:

```bash
npm run verify:smoke
```

It covers diagnostics, linting, unit tests, Chromium application smoke tests, and Storybook component checks. For production builds, dependency changes, cross-browser coverage, or performance checks, follow the complete [local verification guide](docs/verification.md).

For an explicit comprehensive local automated pass, run `npm run verify:all` instead; it is intentionally slower and includes audit, coverage, builds, cross-browser, and performance checks.

### Browser-test prerequisites

Playwright browser suites require local browser binaries. After `npm i`, install them from the repository root:

```bash
npx playwright install
```

On Linux, WebKit may also require system libraries. Install them with your normal sudo access, then rerun the browser suite:

```bash
npx playwright install-deps
```

If you only need a missing browser, install it by name, for example `npx playwright install webkit`.

Preview the production build locally:

```bash
npm run preview
```

Deploy remains manual for now:

```bash
nvm use # when using nvm; select the repository's Node before building
npm run deploy
```

If deployment fails with `Promise.withResolvers is not a function`, check `node --version` in that same terminal: it is likely still using Node 20. Follow the [runtime troubleshooting steps](docs/verification.md#node-runtime-mismatch) before retrying. `npm run build` verifies the build without publishing; `npm run deploy` also pushes the generated site.

## Optional: Svelte MCP setup for coding agents

This repository includes the official `@sveltejs/mcp` server as a development dependency. It is not required to run, build, or deploy the app, but lets supported coding-agent clients consult the current Svelte 5 tooling and documentation while working on Svelte files.

After `npm i`, register the local server with Codex CLI from the repository root:

```bash
codex mcp add svelte -- "$(pwd)/node_modules/.bin/svelte-mcp"
codex mcp get svelte
```

Start a new Codex session after registration; the tools available to an existing session do not change in place. Other coding-agent clients need an equivalent local stdio MCP configuration. If a client cannot expose MCP tools, agents should use the official Svelte documentation and the local verification commands instead; see [AGENTS.md](AGENTS.md#svelte-5-agent-workflow).

## Licensing

- Source code in this repository is licensed under MIT. See [LICENSE](LICENSE).
- Included third-party assets, such as SRD PDFs under [docs/ext/](docs/ext/), retain their original licenses.
- Third-party attributions and license details are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
