import { expect, type Locator, type Page } from '@playwright/test';

export type NamedTarget = {
	name: string;
	locator: Locator;
};

export type Box = {
	x: number;
	y: number;
	width: number;
	height: number;
};

export const minimumTouchTarget = 44;

export const getHomeFilterControls = (page: Page) => {
	const search = page.getByRole('searchbox', { name: 'Search Characters', exact: true });
	const clearSearch = page.getByRole('button', { name: 'Clear search', exact: true });
	const filterGroup = page.getByRole('group', { name: 'Quick filters: Systems', exact: true });
	const dnd2014 = filterGroup.getByRole('button', { name: 'D&D 5e (2014)', exact: true });
	const dnd2024 = filterGroup.getByRole('button', { name: 'D&D 5e (2024)', exact: true });
	const shadowdark = filterGroup.getByRole('button', { name: 'Shadowdark', exact: true });
	const resetSystems = filterGroup.getByRole('button', { name: 'Reset systems', exact: true });

	const targets: NamedTarget[] = [
		{ name: 'Home character search', locator: search },
		{ name: 'Home clear search', locator: clearSearch },
		{ name: 'Home 2014 filter', locator: dnd2014 },
		{ name: 'Home 2024 filter', locator: dnd2024 },
		{ name: 'Home Shadowdark filter', locator: shadowdark },
		{ name: 'Home reset systems', locator: resetSystems }
	];

	return {
		search,
		clearSearch,
		filterGroup,
		dnd2014,
		dnd2024,
		shadowdark,
		resetSystems,
		targets
	};
};

export const rectanglesOverlap = (first: Box, second: Box): boolean =>
	!(
		first.x + first.width <= second.x ||
		second.x + second.width <= first.x ||
		first.y + first.height <= second.y ||
		second.y + second.height <= first.y
	);

export const collectTouchTargetFailures = async (
	targets: ReadonlyArray<NamedTarget>,
	failures: string[]
) => {
	for (const target of targets) {
		await expect(target.locator, `${target.name} should be visible`).toBeVisible();
		const box = await target.locator.boundingBox();
		if (!box || box.width < minimumTouchTarget || box.height < minimumTouchTarget) {
			failures.push(
				`${target.name}: ${box ? `${box.width.toFixed(2)}x${box.height.toFixed(2)}` : 'no box'}`
			);
		}
	}
};

export const collectOverlapFailures = async (
	targets: ReadonlyArray<NamedTarget>,
	failures: string[]
) => {
	const boxes = await Promise.all(
		targets.map(async (target) => ({
			name: target.name,
			box: await target.locator.boundingBox()
		}))
	);
	for (let first = 0; first < boxes.length; first++) {
		for (let second = first + 1; second < boxes.length; second++) {
			const boxA = boxes[first].box;
			const boxB = boxes[second].box;
			if (boxA && boxB && rectanglesOverlap(boxA, boxB)) {
				failures.push(`${boxes[first].name} and ${boxes[second].name}: overlapping targets`);
			}
		}
	}
};
