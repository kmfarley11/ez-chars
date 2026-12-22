<script lang="ts">
	import { resolveAssetUrl } from '$lib/resources/asset-url';
	import ExternalResourceLink from '$lib/ui/molecules/external-resource-link.svelte';
	import DocumentOutline from '$lib/ui/molecules/document-outline.svelte';
	import { sourceNoticesHref } from '$lib/resources/source-notices';
	import type { SheetNavigationHost } from '$lib/navigation/sheet-navigation-host';
	import { tick } from 'svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import HorizontalResizeHandle from '$lib/ui/molecules/horizontal-resize-handle.svelte';
	import PanelSurface from '$lib/ui/molecules/panel-surface.svelte';
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import RulesResourceLibrary from '$lib/ui/organisms/rules-resource-library.svelte';
	import ReferencePdfViewer, {
		type CuratedPdfSection
	} from '$lib/ui/organisms/reference-pdf-viewer.svelte';
	import { clampResizablePaneSize } from '$lib/ui/molecules/horizontal-resize';
	import {
		resolveResourceLocator,
		resolveTopicSources,
		type ResourceCatalog
	} from '$lib/resources/resourceCatalog';
	const {
		navigation,
		catalog,
		systemId
	}: { navigation: SheetNavigationHost; catalog: ResourceCatalog; systemId: string } = $props();

	let headingEl = $state<HTMLHeadingElement>();
	let librarySearchEl = $state<HTMLInputElement>();
	let wasOpen = $state(false);
	let returnFocusId = $state<string>();
	let isLibraryOpen = $state(false);
	let otherSourcesExpanded = $state(false);
	let resourceQuery = $state('');
	let viewportWidth = $state(1280);
	let requestedPanelWidth = $state<number>();

	const activeLocatorId = $derived(navigation.activeReferenceId);
	const isOpen = $derived(activeLocatorId !== undefined);
	const minimumPanelWidth = $derived(Math.min(384, viewportWidth));
	const collapsedPanelWidth = 0;
	const maximumPanelWidth = $derived(
		Math.max(minimumPanelWidth, Math.min(1152, viewportWidth - 256))
	);
	const defaultPanelWidth = $derived(
		clampResizablePaneSize(viewportWidth * 0.78, minimumPanelWidth, maximumPanelWidth)
	);
	const panelWidth = $derived(
		clampResizablePaneSize(
			requestedPanelWidth ?? defaultPanelWidth,
			minimumPanelWidth,
			maximumPanelWidth
		)
	);
	const referenceSurfaceWidth = $derived(viewportWidth < 640 ? viewportWidth : panelWidth);
	const disposition = $derived(
		activeLocatorId
			? resolveResourceLocator(catalog, activeLocatorId, {
					resolveAssetHref: (path) => resolveAssetUrl(path)
				})
			: undefined
	);
	const internalViewerConfig = $derived.by(() => {
		if (disposition?.kind === 'internal') {
			return {
				initialPage: disposition.locator.page!,
				browserHref: disposition.browserHref,
				staleLocator: false
			};
		}
		if (disposition?.kind === 'stale' && disposition.safeOpenKind === 'internal') {
			return { initialPage: 1, browserHref: disposition.browserHref, staleLocator: true };
		}
		return undefined;
	});
	const otherSources = $derived.by(() => {
		if (!disposition) return [];
		const sources = resolveTopicSources(catalog, disposition.topic.id);
		return sources
			? [sources.preferred, ...sources.alternates].filter(
					(entry) => entry.locator.id !== activeLocatorId
				)
			: [];
	});
	const curatedSections = $derived(
		disposition
			? catalog.locators
					.filter(
						(entry) =>
							entry.resourceId === disposition.resource.id &&
							entry.kind === disposition.locator.kind &&
							entry.health === 'verified' &&
							entry.page !== undefined
					)
					.map((entry): CuratedPdfSection => ({
						label: entry.label,
						page: entry.page!,
						printedPage: entry.printedPage
					}))
					.sort((left, right) => left.page - right.page)
			: []
	);

	const openResourceLibrary = async () => {
		isLibraryOpen = true;
		await tick();
		librarySearchEl?.focus();
	};

	const closeResourceLibrary = async () => {
		isLibraryOpen = false;
		await tick();
		headingEl?.focus();
	};

	const openLibraryReference = async (locatorId: string) => {
		navigation.selectReference(locatorId);
		isLibraryOpen = false;
		otherSourcesExpanded = false;
		await tick();
		headingEl?.focus();
	};

	const closeReference = () => navigation.closeReference();

	$effect(() => {
		if (isOpen && !wasOpen) {
			returnFocusId = navigation.referenceReturnFocusId;
			isLibraryOpen = false;
			void tick().then(() => headingEl?.focus());
		} else if (!isOpen && wasOpen) {
			isLibraryOpen = false;
			const focusId = returnFocusId;
			void tick().then(() => {
				if (!focusId) return;
				const target = document.getElementById(focusId);
				if (target instanceof HTMLElement) target.focus({ preventScroll: true });
			});
		}
		wasOpen = isOpen;
	});
</script>

<svelte:window bind:innerWidth={viewportWidth} />

{#snippet referenceContent()}
	<aside
		class="reference-sheet-surface z-40 flex"
		aria-label="Rules reference"
		style:width={`${referenceSurfaceWidth}px`}
	>
		<HorizontalResizeHandle
			label="Resize or close rules reference"
			value={panelWidth}
			min={collapsedPanelWidth}
			max={maximumPanelWidth}
			increaseDirection="left"
			collapsedValue={collapsedPanelWidth}
			minimumExpandedValue={minimumPanelWidth}
			classes="hidden h-full w-4 sm:flex"
			onResize={(value) => {
				if (value <= collapsedPanelWidth) {
					closeReference();
					return;
				}
				requestedPanelWidth = value;
			}}
		/>
		<PanelSurface
			classes="reference-panel m-0 flex h-full min-h-0 min-w-0 flex-1 flex-col rounded-none p-3 shadow-2xl"
		>
			<header class="mb-2 flex shrink-0 items-center gap-2 border-b pb-2">
				<div class="min-w-0 flex-1">
					<h2
						bind:this={headingEl}
						tabindex="-1"
						class="text-lg font-bold outline-none"
						class:truncate={disposition?.resource.delivery !== 'link-only'}
					>
						{isLibraryOpen
							? 'Resource library'
							: (disposition?.resource.title ?? 'Reference unavailable')}
					</h2>
				</div>
				<div class="flex shrink-0 flex-wrap justify-end gap-2">
					{#if isLibraryOpen}
						<BaseButton size="sm" onclick={() => void closeResourceLibrary()}>
							Back to document
						</BaseButton>
					{/if}
					<BaseButton size="sm" ariaLabel="Close rules reference" onclick={closeReference}>
						Close
					</BaseButton>
				</div>
			</header>

			{#if isLibraryOpen}
				<RulesResourceLibrary
					{catalog}
					{systemId}
					bind:query={resourceQuery}
					bind:searchInputEl={librarySearchEl}
					onOpenInternal={(locatorId) => void openLibraryReference(locatorId)}
				/>
			{/if}
			<div
				class="min-h-0 flex-1 flex-col"
				class:flex={!isLibraryOpen}
				hidden={isLibraryOpen}
				inert={isLibraryOpen}
			>
				{#if disposition && internalViewerConfig}
					{#if internalViewerConfig.staleLocator}
						<p class="theme-muted-surface mb-3 rounded-md border p-2 text-sm" role="status">
							The exact page needs review. The verified document opened at its beginning instead.
						</p>
					{/if}
					<ReferencePdfViewer
						onBrowseResources={openResourceLibrary}
						title={disposition.resource.title}
						url={disposition.generalHref}
						browserHref={internalViewerConfig.browserHref}
						initialPage={internalViewerConfig.initialPage}
						{curatedSections}
					/>
				{:else if disposition?.resource.delivery === 'link-only'}
					<div class="min-h-0 space-y-3 overflow-y-auto">
						<ExternalResourceLink {disposition}>
							{#snippet outline()}
								{#if curatedSections.length}
									<DocumentOutline
										sections={curatedSections}
										currentPage={disposition.locator.health === 'verified'
											? disposition.locator.page
											: undefined}
									/>
								{/if}
							{/snippet}
						</ExternalResourceLink>
						<p class="theme-text-muted text-sm">
							{disposition.resource.rulesVersion} · Published by {disposition.resource.publisher}
						</p>
						{#if otherSources.length}
							<details bind:open={otherSourcesExpanded}>
								<summary class="touch-target cursor-pointer text-sm font-semibold underline">
									Other sources ({otherSources.length})
								</summary>
								<ul class="mt-2 space-y-2" aria-label="Other sources">
									{#each otherSources as source (source.locator.id)}
										<li class="space-y-1">
											<p class="theme-text-muted text-xs">
												{source.resource.rulesVersion} · {source.resource.access ===
												'ownership-required'
													? 'Requires your copy'
													: source.resource.access === 'included'
														? 'Included with app'
														: 'Free external source · Online only'}
											</p>
											<BaseButton
												size="sm"
												onclick={() => void openLibraryReference(source.locator.id)}
											>
												{source.resource.title}
											</BaseButton>
										</li>
									{/each}
								</ul>
							</details>
						{/if}
					</div>
				{:else}
					<div class="space-y-3" role="alert">
						<p class="font-semibold">This reference cannot open in the in-app viewer.</p>
						{#if disposition}
							<a
								class="theme-link touch-target inline-flex items-center underline"
								href={disposition.generalHref}
								target="_blank"
								rel="external noopener noreferrer"
							>
								Open source details
							</a>
						{/if}
					</div>
				{/if}
			</div>
			<footer class="mt-2 shrink-0 border-t pt-1">
				<a
					class="theme-link touch-target inline-flex items-center rounded-sm text-xs underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand)"
					href={sourceNoticesHref(
						isLibraryOpen ? undefined : disposition?.resource.attributionReference
					)}
					target="_blank"
					rel="external noopener noreferrer"
				>
					Source notices<span class="sr-only"> (opens in a new tab)</span>
				</a>
				<span class="theme-text-muted text-xs">Online only</span>
			</footer>
		</PanelSurface>
	</aside>
{/snippet}

{#if isOpen}
	<DialogShell
		open
		workspace
		modal={viewportWidth < 640}
		workspaceWidth={referenceSurfaceWidth}
		title="Rules reference"
		onOpened={() => headingEl?.focus()}
		onCancel={() => {
			closeReference();
			return false;
		}}
	>
		{@render referenceContent()}
	</DialogShell>
{/if}

<style>
	.reference-sheet-surface {
		background: var(--color-surface);
		height: 100%;
		max-width: 100%;
	}
	.reference-sheet-surface :global(.reference-panel) {
		border-width: 0;
	}
</style>
