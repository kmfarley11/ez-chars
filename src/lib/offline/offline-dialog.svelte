<script lang="ts">
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import { complete, type OfflineStatus } from './delivery';
	import { canApply, type UpdatePhase } from './updates';
	import type { InstallMode } from './install';

	let {
		open = $bindable(false),
		status,
		mode,
		release,
		update = 'idle',
		onCheck,
		onApply,
		firstVisit = false,
		supported = true,
		onClose,
		onDownload,
		onInstall
	}: {
		open: boolean;
		status: OfflineStatus;
		mode: InstallMode;
		release: string;
		update?: UpdatePhase;
		onCheck: () => void;
		onApply: () => void;
		firstVisit?: boolean;
		supported?: boolean;
		onClose: () => void;
		onDownload: () => void;
		onInstall: () => void;
	} = $props();
</script>

<DialogShell
	title="Offline & Install"
	bind:open
	{onClose}
	onCancel={() => update !== 'applying'}
	scrollAffordance
>
	<div class="space-y-4 text-sm">
		<div role="status" class="space-y-1">
			<p class="font-semibold">
				{status.busy
					? 'Preparing offline files…'
					: complete(status)
						? 'All ready offline'
						: 'Offline files'}
			</p>
			<p>{status.app ? 'App ready offline' : 'App not ready offline'}</p>
			<p>{status.srd51 ? 'SRD 5.1 ready offline' : 'SRD 5.1 not ready offline'}</p>
			<p>{status.srd521 ? 'SRD 5.2.1 ready offline' : 'SRD 5.2.1 not ready offline'}</p>
			{#if status.error}<p>{status.error}</p>{/if}
			{#if firstVisit && status.app}
				<p>
					Ready on your next launch. Save any edits and reopen the app before using the rules
					offline.
				</p>
			{/if}
		</div>
		{#if supported && !status.busy && !complete(status)}
			<BaseButton onclick={onDownload}>
				{status.error ? 'Finish download' : 'Download all'}
			</BaseButton>
		{/if}
		{#if supported && status.app}
			<div class="space-y-2 border-t pt-3">
				<p class="font-semibold">App updates</p>
				<div aria-live="polite" aria-atomic="true">
					{#if update === 'blocked'}
						<p>Save your changes and close other ez-chars tabs or windows, then try again.</p>
					{:else if update === 'retry'}
						<p>Couldn’t switch versions. Try again or save and close all ez-chars tabs.</p>
					{:else if update === 'ready'}
						<p>
							Update ready. Save your changes first. You can also let it apply when all ez-chars
							tabs close.
						</p>
					{:else if update === 'checking'}
						<p>Checking for updates…</p>
					{:else if update === 'downloading'}
						<p>Downloading update… You can keep playing.</p>
					{:else if update === 'applying'}
						<p>Applying update…</p>
					{:else if update === 'current'}
						<p>Your app is up to date.</p>
					{:else if update === 'failed'}
						<p>Update unavailable. Check your connection and try again.</p>
					{/if}
				</div>
				{#if canApply(update)}
					<BaseButton onclick={onApply}>Update &amp; reload</BaseButton>
				{:else}
					<BaseButton
						onclick={onCheck}
						disabled={['checking', 'downloading', 'applying'].includes(update)}
					>
						Check for updates
					</BaseButton>
				{/if}
			</div>
		{/if}
		<div class="space-y-2 border-t pt-3">
			{#if mode === 'installed'}
				<p>Opened as an installed app. Check the offline files above before disconnecting.</p>
			{:else}
				<p class="font-semibold">Optional installation</p>
				<p>You can play offline in this browser without installing.</p>
				{#if mode === 'available'}
					<BaseButton onclick={onInstall}>Install app</BaseButton>
				{:else if mode === 'iphone'}
					<p>
						On iPhone or iPad, use <strong>Share → Add to Home Screen</strong> before editing. Open the
						icon online and check its own downloads. Safari and the Home Screen app keep separate characters
						and downloads.
					</p>
					<p>
						Already playing in Safari? Export your characters to Files. Open the installed app and
						choose Import Characters.
					</p>
					<p>
						<strong>Merge New</strong> skips matching IDs, including edited examples.
						<strong>Replace All</strong> discards the destination collection. Export a backup first.
					</p>
				{:else}
					<p>Check your browser menu for an install or Home Screen option.</p>
				{/if}
			{/if}
		</div>
		<p class="theme-text-muted text-xs">Release {release}</p>
	</div>
</DialogShell>
