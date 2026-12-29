import { describe, expect, it } from 'vitest';
import { crawler, hireling } from '../../../../fixtures/characters-shadowdark';
import { beginSmallDraft, changeSmallDraft } from '$lib/utils/smallEdit';
import { summarizeGear } from '../carried-gear';
import { createSheetSession, type ShadowdarkSheet } from '../sheet-session';

function setup(fixture: ShadowdarkSheet = crawler) {
	let sheet = structuredClone(fixture);
	const session = createSheetSession(
		{
			read: () => sheet,
			write: (next) => {
				sheet = next;
				return true;
			}
		},
		() => 'new-item'
	);
	return { session, read: () => sheet, summary: () => summarizeGear(sheet.gear) };
}

describe('carried gear', () => {
	it('accepts an over-capacity bundle, edits it by identity and removes it', () => {
		const { session, summary } = setup();
		expect(summary().knownUsed).toBe(3);
		expect(session.addGear('Tent stakes', 2).ok).toBe(true);
		expect(summary()).toEqual({ knownUsed: 5, missingCosts: 0, overBy: 1 });
		const slots = session.detail('new-item')!.fields[1];
		expect(slots.commit!(2, 1).ok).toBe(true);
		expect(summary()).toEqual({ knownUsed: 4, missingCosts: 0, overBy: 0 });
		expect(slots.commit!(1, 0).ok).toBe(true);
		expect(slots.read()).toBe(0);
		expect(summary().knownUsed).toBe(3);
		expect(session.removeGear('new-item')).toBe(true);
		expect(slots.commit!(0, 1).ok).toBe(false);
		expect(summary().knownUsed).toBe(3);
	});
	it('distinguishes uncosted, free, absent capacity and a real capacity of zero', () => {
		const { session, summary } = setup(hireling);
		expect(summary()).toEqual({ knownUsed: 0, missingCosts: 0, overBy: undefined });
		session.addGear('Pack');
		session.capacity.commit!(undefined, 0);
		expect(summary()).toEqual({ knownUsed: 0, missingCosts: 1, overBy: undefined });
		const slots = session.detail('new-item')!.fields[1];
		slots.commit!(undefined, 1);
		expect(summary().overBy).toBe(1);
		slots.commit!(1, 0);
		expect(summary()).toEqual({ knownUsed: 0, missingCosts: 0, overBy: 0 });
		session.capacity.commit!(0, undefined);
		expect(summary().overBy).toBeUndefined();
	});
	it('keeps cancelled drafts, stale edits, invalid numbers and duplicate IDs out of committed totals', () => {
		const { session, summary, read } = setup();
		const slots = session.detail('vale-rope')!.fields[1];
		const draft = changeSmallDraft(beginSmallDraft(slots.read()), 8);
		expect(draft.value).toBe(8);
		expect(slots.read()).toBe(1);
		for (const invalid of [-1, 0.5, NaN, Infinity]) {
			expect(slots.commit!(1, invalid).ok).toBe(false);
			expect(session.capacity.commit!(4, invalid).ok).toBe(false);
			expect(session.addGear('Bag', invalid).ok).toBe(false);
		}
		expect(slots.commit!(2, 8).ok).toBe(false);
		expect(summary().knownUsed).toBe(3);
		session.addGear('Pack');
		expect(session.addGear('Second pack', 1).ok).toBe(false);
		expect(read().gear.entries).toHaveLength(4);
		slots.commit!(1, undefined);
		expect(summary()).toEqual({ knownUsed: 2, missingCosts: 2, overBy: undefined });
	});
});

describe('authored hireling records', () => {
	it('edits the selected capability independently and rejects stale or empty names', () => {
		const { session, read } = setup(hireling);
		expect(session.addCapability('Scout', '').ok).toBe(true);
		expect(session.addCapability('Duplicate ID', '').ok).toBe(false);
		const [name, description] = session.capabilityDetail('new-item')!.fields;
		expect(name.commit!('Scout', ' ').ok).toBe(false);
		expect(description.commit!('', 'Read tracks').ok).toBe(true);
		expect(name.commit!('Scout', 'Track').ok).toBe(true);
		expect(name.commit!('Scout', 'Stale').ok).toBe(false);
		expect(description.read()).toBe('Read tracks');
		expect(session.removeCapability('new-item')).toBe(true);
		expect(description.commit!('Read tracks', 'Stale').ok).toBe(false);
		expect(read().capabilities).toEqual(hireling.capabilities);
	});
	it('keeps complete note text and rejects stale edits after deletion', () => {
		const { session, read } = setup(hireling);
		expect(session.addNote('Watch\nthe bridge.').ok).toBe(true);
		const [field] = session.noteDetail('new-item')!.fields;
		expect(field.read()).toBe('Watch\nthe bridge.');
		expect(field.commit!(field.read(), ' ').ok).toBe(false);
		expect(session.addNote('Duplicate ID').ok).toBe(false);
		expect(session.removeNote('new-item')).toBe(true);
		expect(field.commit!(undefined, 'Wrong target').ok).toBe(false);
		expect(read().notes).toEqual(hireling.notes);
	});
});
