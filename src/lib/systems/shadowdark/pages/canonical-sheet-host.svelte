<script lang="ts">
	import StorySurface from '$lib/storybook/story-surface.svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import { createCanonicalSheetState } from '$lib/storybook/canonical-sheet-state';
	import type { ShadowdarkSheet, SheetOwner } from '../sheet-session';
	import CharacterSheet from './character-sheet.svelte';
	import { createStoryNavigationHost } from '$lib/storybook/story-navigation-host.svelte';
	const navigation = createStoryNavigationHost();
	let { fixture }: { fixture: ShadowdarkSheet } = $props();
	const sandbox = $derived(createCanonicalSheetState($state.snapshot(fixture)));
	let revision = $state(0);
	let generation = $state(0);
	const owner: SheetOwner = {
		read() {
			revision;
			return sandbox.read();
		},
		write(next) {
			sandbox.write(next);
			revision++;
			return true;
		}
	};
	function reset() {
		navigation.reset();
		sandbox.reset();
		revision++;
		generation++;
	}
</script>

<StorySurface>
	<aside
		class="theme-muted-surface m-2 flex flex-wrap items-center justify-between gap-2 rounded-md border p-2 text-sm"
		aria-label="Gear proof"
	>
		<p>
			{fixture.gear.entries.length
				? 'Try a 2-slot bundle, a free item and an unknown cost.'
				: 'Take damage, inspect the capability and jot a note at phone width.'}
		</p>
		<BaseButton size="sm" onclick={reset}>Reset example</BaseButton>
	</aside>
	{#key sandbox}{#key generation}<CharacterSheet {owner} {navigation} />{/key}{/key}
</StorySurface>
