<script lang="ts">
	import GriddedCollection from './gridded-collection.svelte';
	import { createGriddedCollection } from './gridded-collection';

	let tags = $state.raw(['Travel', 'A long label that wraps on narrow screens', 'Travel', '']);
	let places = $state.raw<string[]>();

	const tagList = createGriddedCollection({
		title: 'Tags',
		itemLabel: 'tag',
		read: () => tags,
		save: (next) => {
			tags = next;
			return { ok: true };
		}
	});
	const placeList = createGriddedCollection({
		title: 'Places',
		itemLabel: 'place',
		read: () => places,
		save: (next) => {
			places = next;
			return { ok: true };
		}
	});
</script>

<div class="theme-dialog max-w-md space-y-4 rounded-md border p-3">
	<GriddedCollection model={tagList} />
	<GriddedCollection model={placeList} />
</div>
