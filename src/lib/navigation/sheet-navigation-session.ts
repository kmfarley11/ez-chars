import { onMount } from 'svelte';
import {
	createSheetLandmarkCoordinator,
	type LandmarkSource,
	setSheetLandmarkCoordinator
} from './sheet-landmark-navigation';
import type { SheetNavigationHost } from './sheet-navigation-host';

// Called during component initialization; history ownership stays with the host.
export const setupSheetNavigation = (
	landmarks: LandmarkSource,
	host: () => SheetNavigationHost,
	onNavigate?: (fragmentId: string) => void
) => {
	let currentFragment = '';
	const coordinator = createSheetLandmarkCoordinator({
		landmarks,
		getCurrentFragment: () => host().readFragment(),
		pushFragment(fragment) {
			currentFragment = fragment;
			host().pushFragment(fragment);
		},
		onNavigate
	});
	setSheetLandmarkCoordinator(coordinator);
	const restore = (initial = false) => {
		const fragment = host().readFragment();
		if (!initial && fragment === currentFragment) return;
		currentFragment = fragment;
		if (fragment) void coordinator.navigate(fragment, { recordHistory: false });
	};
	onMount(() => {
		restore(true);
		return host().subscribe(() => restore());
	});
	return coordinator;
};
