import { createId } from '../../../schema/helpers';
import type {
	ScalarValue,
	SmallEditField,
	SmallEditModel,
	SmallEditResult
} from '$lib/utils/smallEdit';
import { mergeSmallNoteChange, type SmallEditNotes } from '$lib/utils/smallEdit';
import { formatSignedNumber } from '$lib/utils/displayHelpers';
import { abilityReading } from './ability-modifier';

import type { CarriedGear } from './carried-gear';
import {
	abilities,
	denominations,
	shadowdarkAnnotations,
	gearEntry,
	slotCount,
	shadowdarkDataSchema,
	type ShadowdarkSheet
} from '../../../schema/system-shadowdark';
export type { ShadowdarkSheet } from '../../../schema/system-shadowdark';
export type SheetOwner = { read(): ShadowdarkSheet; write(next: ShadowdarkSheet): boolean };

export function createSheetSession(owner: SheetOwner, allocateId = createId) {
	const ok = { ok: true } as const;
	const fail = (message: string): SmallEditResult => ({ ok: false, message });
	const stale = () => fail('This entry changed. Reopen it and try again.');
	const invalidSlots = () =>
		fail('Enter a whole number of slots, zero for free, or leave it blank.');
	function save(candidate: unknown): SmallEditResult {
		const parsed = shadowdarkDataSchema.safeParse(candidate);
		if (!parsed.success) return fail(parsed.error.issues[0].message);
		return owner.write(parsed.data)
			? ok
			: fail('Could not save this change. Check browser storage and try again.');
	}
	const saveGear = (gear: CarriedGear) => save({ ...owner.read(), gear });
	type Notes = NonNullable<ShadowdarkSheet['capabilities'][number]['annotations']>;
	function noteEditor(read: () => Notes, write: (notes: Notes) => SmallEditResult): SmallEditNotes {
		return {
			read,
			commit(change) {
				const notes = mergeSmallNoteChange(read(), change);
				if (!notes) return stale();
				const parsed = shadowdarkAnnotations.safeParse(notes);
				return parsed.success ? write(parsed.data) : fail('Each note needs a distinct identity.');
			}
		};
	}
	function withFieldNotes(field: SmallEditField): SmallEditField {
		return {
			...field,
			notes: noteEditor(
				() => owner.read().fieldNotes?.[field.key] ?? [],
				(notes) => {
					const sheet = owner.read();
					return save({ ...sheet, fieldNotes: { ...sheet.fieldNotes, [field.key]: notes } });
				}
			)
		};
	}
	function scalar(
		key: string,
		label: string,
		kind: 'number' | 'text',
		read: () => ScalarValue,
		write: (value: ScalarValue) => unknown
	): SmallEditField {
		return withFieldNotes({
			key,
			label,
			kind,
			canClear: true,
			read,
			commit: (before, after) =>
				read() !== before ? stale() : save(write(after === '' ? undefined : after))
		});
	}
	const identityLabels = {
		name: 'Name',
		title: 'Title',
		className: 'Class',
		level: 'Level',
		xp: 'XP',
		ancestry: 'Ancestry',
		background: 'Background',
		deity: 'Deity',
		alignment: 'Alignment'
	} as const;
	const identityFields = (Object.keys(identityLabels) as (keyof typeof identityLabels)[]).map(
		(key) =>
			scalar(
				key,
				identityLabels[key],
				key === 'level' || key === 'xp' ? 'number' : 'text',
				() => owner.read().identity[key],
				(value) => ({ ...owner.read(), identity: { ...owner.read().identity, [key]: value } })
			)
	);
	const currentHpField = scalar(
		'currentHp',
		'Current HP',
		'number',
		() => owner.read().currentHp,
		(value) => ({ ...owner.read(), currentHp: value })
	);
	const vitalFields = (['maxHp', 'ac'] as const).map((key) =>
		scalar(
			key,
			key === 'ac' ? 'AC' : 'Max HP',
			'number',
			() => owner.read()[key],
			(value) => ({ ...owner.read(), [key]: value })
		)
	);
	const abilityGroups = abilities.map((ability) => ({
		title: ability,
		fields: [
			scalar(
				ability + '.score',
				'Score',
				'number',
				() => owner.read().abilities?.[ability]?.score,
				(score) => {
					const sheet = owner.read();
					return {
						...sheet,
						abilities: {
							...sheet.abilities,
							[ability]: { ...sheet.abilities?.[ability], score }
						}
					};
				}
			),
			withFieldNotes({
				key: ability + '.modifier',
				label: 'Modifier',
				kind: 'number',
				canClear: true,
				showPositiveSign: true,
				read: () => owner.read().abilities?.[ability]?.modifier
			})
		]
	}));
	// Build these at dialog open so the edit baseline belongs to this visit.
	function openField(key: string, entryKey?: string): SmallEditField | undefined {
		const base = fieldByKey.get(key);
		if (!base) return;
		const field = { ...base, entryKey };
		const ability = abilities.find((name) => key === name + '.modifier');
		if (!ability) return field;
		const read = () => owner.read().abilities?.[ability];
		const result = () => abilityReading(read());
		let baseline = read();
		const update = (
			before: ScalarValue,
			modifier: ScalarValue,
			source?: 'manual' | 'calculated'
		) => {
			const sheet = owner.read();
			const current = sheet.abilities?.[ability];
			if (
				before !== current?.modifier ||
				current?.modifier !== baseline?.modifier ||
				current?.modifierSource !== baseline?.modifierSource
			)
				return stale();
			if (modifier !== undefined && !Number.isSafeInteger(modifier))
				return fail('Enter a whole number.');
			const next = { ...current, modifier, modifierSource: source };
			const saved = save({ ...sheet, abilities: { ...sheet.abilities, [ability]: next } });
			if (saved.ok) baseline = read();
			return saved;
		};
		return {
			...field,
			display: () => result().display,
			get hint() {
				return result().hint;
			},
			editHint: 'Enter a manual override. Save a blank field to remove it and use calculation.',
			commit: (before, after) => update(before, after, after === undefined ? undefined : 'manual'),
			get alternative() {
				const manual = read()?.modifier;
				if (manual === undefined) return;
				return result().source === 'manual'
					? { label: 'Use calculation', commit: () => update(manual, manual, 'calculated') }
					: {
							label: 'Restore manual ' + formatSignedNumber(manual),
							commit: () => update(manual, manual, 'manual')
						};
			}
		};
	}
	const coinFields = denominations.map((key) =>
		scalar(
			key,
			key.toUpperCase(),
			'number',
			() => owner.read().coins?.[key],
			(value) => ({ ...owner.read(), coins: { ...owner.read().coins, [key]: value } })
		)
	);
	type Collection = 'capabilities' | 'talents' | 'spells';
	function recordNotes(collection: Collection | 'gear', id: string): SmallEditNotes {
		const rows = () =>
			collection === 'gear' ? owner.read().gear.entries : owner.read()[collection];
		return noteEditor(
			() => rows().find((item) => item.id === id)?.annotations ?? [],
			(notes) => {
				if (!rows().some((item) => item.id === id)) return stale();
				const sheet = owner.read();
				return collection === 'gear'
					? saveGear({
							...sheet.gear,
							entries: sheet.gear.entries.map((item) =>
								item.id === id ? { ...item, annotations: notes } : item
							)
						})
					: save({
							...sheet,
							[collection]: sheet[collection].map((item) =>
								item.id === id ? { ...item, annotations: notes } : item
							)
						});
			}
		);
	}
	function writeEntry(id: string, name: ScalarValue, slots: ScalarValue, adding: boolean) {
		const gear = owner.read().gear;
		const exists = gear.entries.some((entry) => entry.id === id);
		if (adding === exists) return stale();
		if (typeof name !== 'string' || !name.trim()) return fail('Enter an item name.');
		const result = gearEntry.safeParse({ id, name: name.trim(), slots });
		if (!result.success) return invalidSlots();
		const entries = adding
			? [...gear.entries, result.data]
			: gear.entries.map((entry) => (entry.id === id ? { ...entry, ...result.data } : entry));
		return saveGear({ ...gear, entries });
	}
	function detail(id: string): SmallEditModel | undefined {
		const latest = () => owner.read().gear.entries.find((entry) => entry.id === id);
		const entry = latest();
		if (!entry) return;
		function field(key: 'name' | 'slots'): SmallEditField {
			return {
				key,
				label: key === 'name' ? 'Item name' : 'Slot cost',
				kind: key === 'name' ? 'text' : 'number',
				canClear: key === 'slots',
				notes: key === 'name' ? recordNotes('gear', id) : undefined,
				hint:
					key === 'slots'
						? 'For the whole entry. Zero is free. Leave blank if unknown.'
						: undefined,
				read: () => latest()?.[key],
				commit: (before, after) => {
					const item = latest();
					if (!item || item[key] !== before) return stale();
					return writeEntry(
						id,
						key === 'name' ? after : item.name,
						key === 'slots' ? after : item.slots,
						false
					);
				}
			};
		}
		return { title: entry.name, fields: [field('name'), field('slots')] };
	}
	const capacity: SmallEditField = {
		key: 'capacity',
		label: 'Slot capacity',
		kind: 'number',
		canClear: true,
		read: () => owner.read().gear.capacity,
		commit(before, after) {
			const gear = owner.read().gear;
			if (gear.capacity !== before) return stale();
			const result = slotCount.optional().safeParse(after);
			if (!result.success) return fail('Enter a whole number of slots or leave capacity blank.');
			return saveGear({ ...gear, capacity: result.data });
		}
	};
	function textField(
		key: string,
		label: string,
		read: () => string | undefined,
		write: (text: string) => SmallEditResult,
		required: boolean,
		kind: 'text' | 'multiline'
	): SmallEditField {
		return {
			key,
			label,
			kind,
			read,
			commit(before, after) {
				const current = read();
				if (current === undefined || current !== before) return stale();
				if (typeof after !== 'string' || (required && !after.trim()))
					return fail(`Enter a value for ${label}.`);
				return write(after.trim());
			}
		};
	}
	function capabilityDetail(
		id: string,
		collection: Collection = 'capabilities'
	): SmallEditModel | undefined {
		const latest = () => owner.read()[collection].find((item) => item.id === id);
		const entry = latest();
		if (!entry) return;
		const field = (key: 'name' | 'description') =>
			textField(
				key,
				key === 'name' ? 'Name' : 'Description',
				() => latest()?.[key],
				(value) => {
					const sheet = owner.read();
					return save({
						...sheet,
						[collection]: sheet[collection].map((item) =>
							item.id === id ? { ...item, [key]: value } : item
						)
					});
				},
				key === 'name',
				key === 'name' ? 'text' : 'multiline'
			);
		const fields = [{ ...field('name'), notes: recordNotes(collection, id) }, field('description')];
		if (collection === 'spells') {
			const tier = () => owner.read().spells.find((item) => item.id === id)?.tier;
			const tierField: SmallEditField = {
				key: 'tier',
				label: 'Tier',
				kind: 'number',
				canClear: true,
				read: tier,
				commit(before, after) {
					if (!latest() || tier() !== before) return stale();
					const value = slotCount.optional().safeParse(after);
					if (!value.success) return fail('Enter a whole tier or leave it blank.');
					const sheet = owner.read();
					return save({
						...sheet,
						spells: sheet.spells.map((item) =>
							item.id === id ? { ...item, tier: value.data } : item
						)
					});
				}
			};
			fields.push(tierField);
		}
		return { title: entry.name, fields };
	}
	function noteDetail(id: string): SmallEditModel | undefined {
		const latest = () => owner.read().notes.find((note) => note.id === id)?.text;
		if (latest() === undefined) return;
		return {
			title: 'Quick note',
			fields: [
				textField(
					'text',
					'Note',
					latest,
					(text) => {
						const sheet = owner.read();
						return save({
							...sheet,
							notes: sheet.notes.map((note) => (note.id === id ? { ...note, text } : note))
						});
					},
					true,
					'multiline'
				)
			]
		};
	}
	const fieldByKey = new Map(
		[
			currentHpField,
			...identityFields,
			...vitalFields,
			...abilityGroups.flatMap((group) => group.fields),
			...coinFields
		].map((field) => [field.key, field])
	);
	return {
		detail,
		capabilityDetail,
		noteDetail,
		capacity: withFieldNotes(capacity),
		identityFields,
		vitalFields,
		abilityGroups,
		openField,
		coinFields,
		addGear: (name: string, slots?: number) => writeEntry(allocateId(), name, slots, true),
		removeGear(id: string) {
			const gear = owner.read().gear;
			if (!gear.entries.some((entry) => entry.id === id)) return false;
			return saveGear({ ...gear, entries: gear.entries.filter((entry) => entry.id !== id) }).ok;
		},
		setHP(before: unknown, value: unknown) {
			const sheet = owner.read();
			if ((sheet.currentHp ?? '') !== before) return false;
			return save({ ...sheet, currentHp: value === '' ? undefined : value }).ok;
		},
		addCapability(name: string, description: string, collection: Collection = 'capabilities') {
			if (!name.trim()) return fail('Enter a capability name.');
			const sheet = owner.read();
			const id = allocateId();
			if (sheet[collection].some((item) => item.id === id)) return stale();
			return save({
				...sheet,
				[collection]: [
					...sheet[collection],
					{ id, name: name.trim(), description: description.trim() }
				]
			});
		},
		removeCapability(id: string, collection: Collection = 'capabilities') {
			const sheet = owner.read();
			if (!sheet[collection].some((item) => item.id === id)) return false;
			return save({ ...sheet, [collection]: sheet[collection].filter((item) => item.id !== id) })
				.ok;
		},
		removeNote(id: string) {
			const sheet = owner.read();
			if (!sheet.notes.some((note) => note.id === id)) return false;
			return save({ ...sheet, notes: sheet.notes.filter((note) => note.id !== id) }).ok;
		},
		addNote(text: string) {
			if (!text.trim()) return fail('Enter a note.');
			const sheet = owner.read();
			const id = allocateId();
			if (sheet.notes.some((note) => note.id === id)) return stale();
			return save({ ...sheet, notes: [...sheet.notes, { id, text: text.trim() }] });
		}
	};
}
