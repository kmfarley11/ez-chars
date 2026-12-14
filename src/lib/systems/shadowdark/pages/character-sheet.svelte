<script lang="ts">
	import SmallEditScope from '$lib/ui/organisms/small-edit-scope.svelte';
	import SheetContents from './sheet-contents.svelte';
	import { createSheetSession, type SheetOwner } from '../sheet-session';
	import type { SmallEditModel } from '$lib/utils/smallEdit';

	import type { SheetNavigationHost } from '$lib/navigation/sheet-navigation-host';
	import { setupSheetNavigation } from '$lib/navigation/sheet-navigation-session';
	import { sheetLandmarks } from '../sheet-landmarks';
	import type { SmallGridRequest } from '$lib/ui/organisms/small-edit-context';
	import { toGridJsonPointer } from '$lib/utils/gridContentHelpers';
	let { owner, navigation }: { owner: SheetOwner; navigation: SheetNavigationHost } = $props();
	setupSheetNavigation(sheetLandmarks, () => navigation);
	function buildGrid({ data, title, selectedKey }: SmallGridRequest): SmallEditModel | undefined {
		const fields = Object.keys(data).flatMap((key) => {
			const field = session.fieldByKey.get(key);
			return field ? [{ ...field, entryKey: toGridJsonPointer([key]) }] : [];
		});
		const selected = fields.find((field) => field.entryKey === selectedKey);
		if (selected && session.identityFields.some((field) => field.key === selected.key)) {
			return { title: selected.label, fields: [selected] };
		}
		return fields.length ? { title, fields } : undefined;
	}
	const session = $derived(createSheetSession(owner));

	function record(key: string): SmallEditModel | undefined {
		if (key === 'capacity') return { title: 'Carried slots', fields: [session.capacity] };
		if (key.startsWith('gear/')) return session.detail(key.slice(5));
		if (key.startsWith('capability/'))
			return session.capabilityDetail(key.slice('capability/'.length));
		if (key.startsWith('talents/')) return session.capabilityDetail(key.slice(7), 'talents');
		if (key.startsWith('spells/')) return session.capabilityDetail(key.slice(7), 'spells');
		if (key.startsWith('note/')) return session.noteDetail(key.slice('note/'.length));
	}
</script>

<SmallEditScope enabled removeInFooter {buildGrid} buildRecord={record}>
	<SheetContents {session} {navigation} sheet={owner.read()} />
</SmallEditScope>
