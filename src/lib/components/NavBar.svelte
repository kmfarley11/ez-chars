<script lang="ts">
	import { version } from '$app/env';
	import { resolve } from '$app/paths';
	import AboutButton from '$lib/components/AboutButton.svelte';
	import GitButton from '$lib/components/GitButton.svelte';
	import HomeButton from '$lib/components/HomeButton.svelte';
	import MenuButton from '$lib/ui/molecules/menu-button.svelte';
	import MenuItemButton from '$lib/ui/molecules/menu-item-button.svelte';
	import OfflineDialog from '$lib/offline/offline-dialog.svelte';
	import { installation } from '$lib/offline/install';
	import {
		downloadAll,
		checkUpdate,
		reloadUpdate,
		refreshOffline,
		offlineEnabled,
		offlineStatus,
		offlineSupported
	} from '$lib/offline/client';

	import { setTheme, theme, THEME_OPTIONS } from '$utils/theme';

	import { canApply, updatePhase } from '$lib/offline/updates';
	let waiting = $derived(canApply($updatePhase));
	const installMode = installation.mode;
	const appVersion = __APP_VERSION__;
	const gitShortSha = __GIT_SHA__;
	const aboutText = `ez-chars v${appVersion} (${gitShortSha})`;
	const homeHref = resolve('/');
	let offlineOpen = $state(false);
	let mobileTrigger = $state<HTMLButtonElement>();
	let desktopTrigger = $state<HTMLButtonElement>();
	let restoreFocus: HTMLButtonElement | undefined;

	function showOffline(trigger: HTMLButtonElement | undefined) {
		void refreshOffline();
		restoreFocus = trigger;
		offlineOpen = true;
	}

	const goHome = () => {
		location.href = homeHref;
	};

	const goGit = () => {
		window.open('https://github.com/kmfarley11/ez-chars', '_blank', 'noopener,noreferrer');
	};

	const showAbout = () => {
		alert(aboutText);
	};
</script>

<nav class="w-full">
	<div
		class="theme-navbar grid w-full min-w-0 grid-cols-[auto_1fr_auto] items-center border px-1 py-1"
	>
		<div class="min-w-0">
			<div class="hidden items-center sm:flex">
				<HomeButton shadingVariant="dark" />
				<GitButton shadingVariant="dark" />
			</div>
			<div class="block sm:hidden">
				<MenuButton
					shadingVariant="dark"
					align="left"
					iconVariant="hamburger"
					ariaLabel="Main menu"
				>
					<MenuItemButton onclick={goHome} shadingVariant="dark">Home</MenuItemButton>
					<MenuItemButton onclick={goGit} shadingVariant="dark">GitHub</MenuItemButton>
				</MenuButton>
			</div>
		</div>
		<div class="min-w-0 px-1 text-center">
			<a
				href={homeHref}
				class="touch-target flex items-center justify-center truncate text-2xl font-bold leading-none tracking-tight md:text-3xl"
			>
				ez-chars
			</a>
		</div>
		<div class="hidden sm:block" id="navbar-default">
			<ul class="flex flex-row items-center font-medium">
				<li>
					<MenuButton shadingVariant="dark" text="Theme" align="right" iconVariant="chevron">
						{#each THEME_OPTIONS as option (option.id)}
							<MenuItemButton onclick={() => setTheme(option.id)} shadingVariant="dark">
								{option.label}{$theme === option.id ? ' (active)' : ''}
							</MenuItemButton>
						{/each}
					</MenuButton>
				</li>
				<li>
					<div class="block rounded-sm">
						<AboutButton shadingVariant="dark" />
					</div>
				</li>
				{#if offlineEnabled}
					<li>
						<MenuButton
							shadingVariant="dark"
							align="right"
							iconVariant="kebab"
							ariaLabel="More options"
							title={waiting ? 'Update ready' : undefined}
							buttonClasses={waiting
								? 'relative after:absolute after:top-1 after:right-1 after:size-2 after:rounded-full after:bg-amber-300'
								: undefined}
							bind:triggerEl={desktopTrigger}
						>
							<MenuItemButton onclick={() => showOffline(desktopTrigger)} shadingVariant="dark">
								Offline &amp; Install{waiting ? ' · Update ready' : ''}
							</MenuItemButton>
						</MenuButton>
					</li>
				{/if}
			</ul>
		</div>
		<div class="block sm:hidden" id="navbar-menu">
			<MenuButton
				shadingVariant="dark"
				align="right"
				iconVariant="kebab"
				ariaLabel="More options"
				title={waiting ? 'Update ready' : undefined}
				buttonClasses={waiting
					? 'relative after:absolute after:top-1 after:right-1 after:size-2 after:rounded-full after:bg-amber-300'
					: undefined}
				bind:triggerEl={mobileTrigger}
			>
				{#if offlineEnabled}
					<MenuItemButton onclick={() => showOffline(mobileTrigger)} shadingVariant="dark">
						Offline &amp; Install{waiting ? ' · Update ready' : ''}
					</MenuItemButton>
				{/if}
				<MenuItemButton onclick={showAbout} shadingVariant="dark">About</MenuItemButton>
				{#each THEME_OPTIONS as option (option.id)}
					<MenuItemButton onclick={() => setTheme(option.id)} shadingVariant="dark">
						Theme: {option.label}{$theme === option.id ? ' (active)' : ''}
					</MenuItemButton>
				{/each}
			</MenuButton>
		</div>
	</div>
</nav>

{#if offlineEnabled}
	<OfflineDialog
		bind:open={offlineOpen}
		status={$offlineStatus}
		mode={$installMode}
		release={version}
		update={$updatePhase}
		onCheck={checkUpdate}
		onApply={reloadUpdate}
		supported={offlineSupported}
		firstVisit={offlineSupported && !navigator.serviceWorker.controller}
		onDownload={downloadAll}
		onInstall={installation.install}
		onClose={() => restoreFocus?.focus()}
	/>
{/if}
