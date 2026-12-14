<script lang="ts">
	import { toReferenceHref } from '$lib/utils/characterGridHelpers';
	import { displayOrPlaceholder } from '$lib/utils/displayHelpers';
	import type {
		GridContentAnnotation,
		GridContentReference,
		GridReferenceInspectionHandler
	} from '$lib/utils/gridContentTypes';

	interface Props {
		annotations: Array<GridContentAnnotation>;
		onInspectReference?: GridReferenceInspectionHandler;
		// eslint-disable-next-line no-unused-vars
		canInspectReference?: (reference: GridContentReference) => boolean;
	}

	let {
		annotations,
		onInspectReference = undefined,
		canInspectReference = () => false
	}: Props = $props();

	const toAnnotationHeading = (
		annotation: GridContentAnnotation,
		annotationIdx: number
	): string => {
		const nameValue = displayOrPlaceholder(annotation.name, '').trim();
		if (nameValue.length > 0) return nameValue;

		const idValue = displayOrPlaceholder(annotation.id, '').trim();
		if (idValue.length > 0) return idValue;

		return `Note ${annotationIdx + 1}`;
	};

	const formatReference = (reference: GridContentReference): string => {
		const locatorParts: Array<string> = [];
		const referenceHref = toReferenceHref(reference);
		const hasClickableHref = referenceHref !== undefined;
		if (typeof reference.locator.page === 'number' && !hasClickableHref) {
			locatorParts.push(`page ${reference.locator.page}`);
		}
		if (referenceHref) {
			locatorParts.push(referenceHref);
		} else if (reference.locator.url) {
			locatorParts.push(reference.locator.url);
		}
		if (reference.locator.id) {
			locatorParts.push(`id ${reference.locator.id}`);
		}
		if (reference.locator.anchor && !hasClickableHref) {
			locatorParts.push(`anchor ${reference.locator.anchor}`);
		}
		if (reference.locator.label) {
			locatorParts.push(`label ${reference.locator.label}`);
		}

		const refBase = `${reference.sourceId} (${reference.kind})`;
		return locatorParts.length > 0 ? `${refBase} - ${locatorParts.join(', ')}` : refBase;
	};
</script>

{#if annotations.length === 0}
	<p class="theme-text-muted text-xs italic">No annotations.</p>
{:else}
	<ul class="space-y-1">
		{#each annotations as annotation, annotationIdx (`annotation-display-${annotation.id ?? annotationIdx}`)}
			<li class="text-sm">
				<span class="font-semibold">{toAnnotationHeading(annotation, annotationIdx)}:</span>
				<span> {displayOrPlaceholder(annotation.text, '___')}</span>
				{#if annotation.ref}
					{@const referenceHref = toReferenceHref(annotation.ref)}
					<p class="theme-text-muted text-xs italic">
						{#if onInspectReference && canInspectReference(annotation.ref)}
							<button
								type="button"
								class="theme-link touch-target mr-2 underline"
								onclick={(event) => onInspectReference(annotation.ref!, event.currentTarget)}
							>
								Open {formatReference(annotation.ref)} in app
							</button>
							{#if referenceHref}
								<a
									class="theme-link touch-target underline"
									href={referenceHref}
									target="_blank"
									rel="external noopener noreferrer"
								>
									Open in browser
								</a>
							{/if}
						{:else if referenceHref}
							<a
								class="theme-link underline"
								href={referenceHref}
								target="_blank"
								rel="external noopener noreferrer"
							>
								{formatReference(annotation.ref)}
							</a>
						{:else}
							{formatReference(annotation.ref)}
						{/if}
					</p>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
