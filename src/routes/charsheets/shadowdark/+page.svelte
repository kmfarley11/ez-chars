<script lang="ts">
	import { charsArray, saveCharacter } from '$storage/store';
	import { findCharacterById } from '$lib/characters/character-dispatch';
	import { isShadowdarkCharacter } from '../../../schema';
	import {
		shadowdarkDocumentSchema,
		type ShadowdarkSheet
	} from '../../../schema/system-shadowdark';
	import CharacterRouteNotice from '../../components/character-route-notice.svelte';
	import CharacterSheet from '$lib/systems/shadowdark/pages/character-sheet.svelte';
	import { createAppSheetNavigationHost } from '../../sheet-navigation-host';
	import DiceSurface from '$lib/dice/dice-surface.svelte';
	const navigation = createAppSheetNavigationHost();
	let { data }: { data: { id: string | null } } = $props();
	const selected = $derived(findCharacterById($charsArray, data.id));
	const character = $derived(selected && isShadowdarkCharacter(selected) ? selected : undefined);
	const owner = {
		read() {
			if (!character) throw new Error('No matching Shadowdark character.');
			return character.systemData;
		},
		write(next: ShadowdarkSheet) {
			if (!character || character.meta.id !== data.id) return false;
			return saveCharacter(
				shadowdarkDocumentSchema.parse({
					...character,
					meta: { ...character.meta, updatedAt: new Date().toISOString() },
					systemData: next
				})
			);
		}
	};
</script>

{#if character}
	{#key character.meta.id}
		<DiceSurface><CharacterSheet {owner} {navigation} /></DiceSurface>
	{/key}
{:else}
	<CharacterRouteNotice requestedId={data.id ?? ''} character={selected} />
{/if}
