import { formatSignedNumber } from '$utils/displayHelpers';
import { applyGridPatches } from '$lib/utils/characterGridHelpers';
import type { GridContentBindPath } from '$lib/utils/gridContentTypes';
import { getValueAtGridPath } from '$lib/utils/gridContentHelpers';
import {
	sameEditValue,
	type SmallEditField,
	type ScalarValue,
	type SmallEditResult
} from '$lib/utils/smallEdit';
import {
	missingScoreHint,
	missingBonusHint,
	type modifierReading
} from './dnd5e-modifier-readings';

export function modifierInput(
	base: SmallEditField,
	kind: 'score' | 'bonus' | 'adjustment'
): SmallEditField {
	return {
		...base,
		canClear: true,
		kind: 'number',
		label: kind === 'adjustment' ? 'Additional modifier' : base.label,
		commit:
			base.commit &&
			((before, after) => {
				if (after !== undefined && kind !== 'score') {
					if (!Number.isSafeInteger(after)) return { ok: false, message: 'Enter a whole number.' };
					if (kind === 'bonus' && Number(after) < 0)
						return { ok: false, message: 'Enter a proficiency bonus of zero or more.' };
				}
				return base.commit!(before, after);
			}),
		display() {
			const value = base.read();
			return kind !== 'score' && typeof value === 'number' ? formatSignedNumber(value) : value;
		},
		get hint() {
			if (kind === 'adjustment') return 'Applies only to the calculated total.';
			if (base.read() !== undefined) return;
			return kind === 'bonus'
				? `Missing bonus. ${missingBonusHint}`
				: `Missing score. ${missingScoreHint}`;
		}
	};
}

// Both editions keep the authored value and its source on sibling paths.
// Each owner still validates and publishes its own document in one operation.
export function modifierField<T extends { meta: { id: string } }>(
	base: SmallEditField,
	path: GridContentBindPath,
	owner: { read: () => T },
	commit: (candidate: T) => SmallEditResult,
	result: () => ReturnType<typeof modifierReading>
): SmallEditField {
	const id = owner.read().meta.id;
	const sourcePath = [...path.slice(0, -1), 'modifierSource'];
	const snapshot = () => ({
		choice: getValueAtGridPath(owner.read(), sourcePath),
		number: base.read()
	});
	let baseline = snapshot();
	const saveModifier = (
		before: ScalarValue,
		number: ScalarValue,
		choice?: 'manual' | 'calculated'
	) => {
		if (
			owner.read().meta.id !== id ||
			!sameEditValue(snapshot(), baseline) ||
			before !== baseline.number
		)
			return { ok: false, message: 'The modifier changed. Close and reopen this detail.' } as const;
		const saved = commit(
			applyGridPatches(owner.read(), [
				{ path, value: number },
				{ path: sourcePath, value: choice }
			])
		);
		if (saved.ok) baseline = snapshot();
		return saved;
	};
	return {
		...base,
		canClear: true,
		label: path[1] === 'abilities' ? 'Ability modifier' : 'Roll modifier',
		editHint: 'Enter a manual override. Save a blank field to remove it and use calculation.',
		display: () => result().display,
		get hint() {
			const { comparison, hint } = result();
			return comparison && hint ? `${comparison}. ${hint}` : (comparison ?? hint);
		},
		get breakdown() {
			return result().breakdown;
		},
		get alternative() {
			const { manual, source } = result();
			if (manual === undefined) return;
			return source === 'manual'
				? { label: 'Use calculation', commit: () => saveModifier(manual, manual, 'calculated') }
				: {
						label: `Restore manual ${formatSignedNumber(manual)}`,
						commit: () => saveModifier(manual, manual, 'manual')
					};
		},
		commit: (before, after) =>
			saveModifier(before, after, after === undefined ? undefined : 'manual')
	};
}
