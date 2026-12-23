# Design

## Context

[CharacterList](../../../../src/routes/components/CharacterList.svelte) maps the collection through [Home summaries](../../../../src/routes/characterSummary.ts) once, then renders both responsive layouts. The [Home route](../../../../src/routes/+page.svelte) opens a sheet by assigning the document location. Browser Back can restore that document without mounting the list again. This distinction matters for the [return behavior](specs/character-list-presentation/spec.md).

## Goals / Non-Goals

Keep the control state and matching logic inside the Home presentation. Leave system formatters, shared sheet filters, navigation destinations and the collection supplied to export unchanged.

## Decisions

1. **Filter summaries once.** Use a small pure predicate beside the summary projection. Match selected keys against the existing system IDs. Trim and lowercase the query once, then check each of the two lowercased display strings separately. A single concatenated string would introduce matches across fields. Reading raw classes would duplicate edition, multiclass, fallback and Shadowdark formatting. Derive the matching list from the full summaries and feed both keyed loops, preserving each original action target.
2. **Reuse one [CollectionQuickfilters](../../../../src/lib/ui/molecules/collection-quickfilters.svelte) above both layouts.** Bind local selections and query, use the existing system labels, and keep the shared pressed states, search label and independent resets. Separate controls per layout would duplicate focus targets and risk divergent state. Check the full collection for the existing empty state first. When only the matches are empty, keep the controls mounted and present a short status such as “No characters match. Clear search or reset systems.”
3. **Reset on a new visit.** Initialize both values empty. Clear them before handing off an Open action using the original character, so a cached Home document does not retain the previous query. Check browser Back as well as explicit Home. If a browser restores stale control values, handle history restoration locally and verify the visible input and results agree. Avoid navigation changes, storage, URL parameters and resets on ordinary focus, resize, or dialog dismissal.

## Risks / Trade-offs

- **Hidden records mistaken for missing data** → Keep selected filters visible even with zero results. Exercise deletion of the last match and compare the export count and downloaded identities with the unfiltered collection.
- **Repeated selection during NPC switching** → Observe the cost during BL-072 rehearsal before reconsidering retention. Starting clear lets the next character appear even when the previous search was unique.
- **Cramped phone controls** → Check wrapping, focus and coarse-pointer targets in the existing responsive story and actual Home. Use one final owner review because this reuses an established control in a single host.

No migration or new dependency is needed. Removing the presentation change restores the unfiltered list without data repair.
