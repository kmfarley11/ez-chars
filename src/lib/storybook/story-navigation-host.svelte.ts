import type { SheetNavigationHost } from '$lib/navigation/sheet-navigation-host';
export function createStoryNavigationHost() {
	let referenceId = $state<string>();
	let returnFocusId = $state<string>();
	let fragment = '';

	const navigation: SheetNavigationHost & { reset(): void } = {
		reset() {
			referenceId = undefined;
			returnFocusId = undefined;
			fragment = '';
		},
		readFragment: () => fragment,
		pushFragment: (id) => {
			fragment = id;
		},
		subscribe: () => () => {},
		get activeReferenceId() {
			return referenceId;
		},
		get referenceReturnFocusId() {
			return returnFocusId;
		},
		openReference: (id, focusId) => {
			if (!referenceId) returnFocusId = focusId;
			referenceId = id;
		},
		selectReference: (id) => {
			referenceId = id;
		},
		closeReference: () => {
			referenceId = undefined;
		}
	};

	return navigation;
}
