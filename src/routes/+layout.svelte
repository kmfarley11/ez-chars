<script>
	import NavBar from '$lib/components/NavBar.svelte';
	import { version } from '$app/env';
	import { onMount } from 'svelte';
	import { initializeTheme } from '$utils/theme';
	import { startOffline } from '$lib/offline/client';
	import StorageRecoveryNotice from './components/storage-recovery-notice.svelte';
	import NoticeBanner from '$lib/ui/molecules/notice-banner.svelte';
	import '../app.css';

	let { children } = $props();
	const downloadProof = import.meta.env.DL_PROOF === true;

	onMount(() => {
		initializeTheme();
		return startOffline();
	});
</script>

<div class="theme-page">
	<NavBar />
	<NoticeBanner
		title={downloadProof ? 'Offline download proof' : 'Pre-Release Playtest'}
		role="alert"
	>
		{#if downloadProof}
			<p>Build {version} · This test uses separate characters. Use the examples only.</p>
		{/if}
		<p>
			The app is in an active pre-release phase. Data preservation between exports and imports is
			not guaranteed during ongoing updates.
		</p>
		<p>
			Known preview issue: Firefox on macOS may briefly show black areas during rapid
			character-sheet scrolling. If this disrupts play, try another current browser such as Chrome
			or Safari.
		</p>
	</NoticeBanner>
	<StorageRecoveryNotice />
	{@render children()}
</div>
