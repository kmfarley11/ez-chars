import type { ShadowdarkSheet } from '../../../schema/system-shadowdark';
export type CarriedGear = ShadowdarkSheet['gear'];

export function summarizeGear({ entries, capacity }: CarriedGear) {
	let knownUsed = 0;
	let missingCosts = 0;
	for (const item of entries) {
		if (item.slots === undefined) missingCosts++;
		else knownUsed += item.slots;
	}
	const overBy =
		missingCosts === 0 && capacity !== undefined ? Math.max(0, knownUsed - capacity) : undefined;
	return { knownUsed, missingCosts, overBy };
}
