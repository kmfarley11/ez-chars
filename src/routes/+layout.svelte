<script>
	import NavBar from '$lib/components/NavBar.svelte';
	import { onMount } from 'svelte';
	import { scrollY } from 'svelte/reactivity/window';
	import { initializeTheme } from '$utils/theme';
	import { startOffline } from '$lib/offline/client';
	import StorageRecoveryNotice from './components/storage-recovery-notice.svelte';
	import NoticeBanner from '$lib/ui/molecules/notice-banner.svelte';
	import '../app.css';

	let { children } = $props();
	let headerHeight = $state(0);
	const headerVisible = $derived(Math.max(0, headerHeight - (scrollY.current ?? 0)));

	onMount(() => {
		initializeTheme();
		return startOffline();
	});
</script>

<div class="theme-page" style:--header-visible={`${headerVisible}px`}>
	<div bind:clientHeight={headerHeight} class="flow-root">
		<NavBar />
		<NoticeBanner title="Pre-Release Playtest" summary="Local data may be lost." role="alert">
			<p>
				This pre-release reads compatible final v0 characters and saves them as v1. Older versions
				may reject new saves. Keep an independent JSON backup before upgrading and after play.
			</p>
			<p>
				Known preview issue: Firefox on macOS may glitch during rapid character-sheet scrolling. If
				scrolling disrupts play, try another current browser.
			</p>
		</NoticeBanner>
		<StorageRecoveryNotice />
	</div>
	{@render children()}
</div>
