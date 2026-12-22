<script lang="ts">
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import OfflineDialog from './offline-dialog.svelte';
	import { emptyStatus, type OfflineStatus } from './delivery';
	import type { UpdatePhase } from './updates';
	import type { InstallMode } from './install';
	const app = { ...emptyStatus, app: true };
	const partial = { ...app, srd51: true };
	const states: Record<string, OfflineStatus> = {
		idle: emptyStatus,
		preparing: { ...emptyStatus, busy: true },
		app: { ...app, busy: true },
		partial: { ...partial, busy: true },
		interrupted: {
			...partial,
			error: 'Download interrupted. Check your connection and available storage, then try again.'
		},
		ready: { ...partial, srd521: true }
	};
	let {
		phase = 'interrupted',
		mode = 'iphone',
		update = 'idle',
		firstVisit = false
	}: { phase?: string; mode?: InstallMode; update?: UpdatePhase; firstVisit?: boolean } = $props();
	let open = $state(false);
	let trigger = $state<HTMLButtonElement>();
	let preview = $derived(states[phase]);
	let releaseStatus = $derived(update);
	let environment = $derived(mode);
</script>

<BaseButton
	bind:buttonEl={trigger}
	onclick={() => {
		preview = states[phase];
		environment = mode;
		releaseStatus = update;
		open = true;
	}}
>
	Offline &amp; Install
</BaseButton>
<OfflineDialog
	bind:open
	status={preview}
	mode={environment}
	update={releaseStatus}
	onCheck={() => (releaseStatus = 'ready')}
	onApply={() => (releaseStatus = 'current')}
	{firstVisit}
	release="Preview"
	onDownload={() => (preview = states.ready)}
	onInstall={() => (environment = 'browser')}
	onClose={() => trigger?.focus()}
/>
