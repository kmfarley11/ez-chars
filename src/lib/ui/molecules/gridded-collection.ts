import { sameEditValue, type SmallEditResult } from '$lib/utils/smallEdit';

type Names = readonly string[] | undefined;
type Change =
	| { type: 'add'; name: string }
	| { type: 'edit'; index: number; name: string }
	| { type: 'remove'; index: number };

export type CollectionUndo = () => SmallEditResult;
type Result = SmallEditResult & { undo?: CollectionUndo };

interface Options {
	title: string;
	itemLabel: string;
	read: () => Names;
	save: (next: string[]) => SmallEditResult;
}

// Ordered strings have no IDs. Check the entire sequence, including absent vs empty,
// before replacing one occurrence or restoring a removal. The owner validates and saves.
export function createGriddedCollection({ title, itemLabel, read, save }: Options) {
	function replace(before: Names, next: string[]): SmallEditResult {
		if (!sameEditValue(read(), before))
			return { ok: false, message: `${title} changed. Review the current list and try again.` };
		return save(next);
	}

	function commit(before: Names, change: Change): Result {
		const next = [...(before ?? [])];
		if (change.type !== 'add' && typeof next[change.index] !== 'string')
			return { ok: false, message: `This ${itemLabel} is no longer available.` };
		if (change.type === 'remove') {
			const original = [...next];
			next.splice(change.index, 1);
			const result = replace(before, next);
			return result.ok ? { ok: true, undo: () => replace(next, original) } : result;
		}
		if (!change.name.trim()) return { ok: false, message: `Enter a ${itemLabel} name.` };
		if (change.type === 'add') next.push(change.name);
		else next[change.index] = change.name;
		return replace(before, next);
	}

	return { title, itemLabel, read, commit };
}

export type GriddedCollectionModel = ReturnType<typeof createGriddedCollection>;
