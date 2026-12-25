import { describe, expect, it } from 'vitest';
import { createGriddedCollection } from '../gridded-collection';

describe('Gridded Collection', () => {
	it('retains the draft baseline across external changes and rejects missing targets', () => {
		let tags = ['North', 'North'];
		const model = createGriddedCollection({
			title: 'Tags',
			itemLabel: 'tag',
			read: () => tags,
			save: (next) => {
				tags = next;
				return { ok: true };
			}
		});
		const original = model.read();
		tags = ['North'];
		expect(model.commit(original, { type: 'edit', index: 0, name: 'West' }).ok).toBe(false);
		expect(model.commit(tags, { type: 'remove', index: 1 }).ok).toBe(false);
		expect(tags).toEqual(['North']);
	});

	it('allows a rejected undo to be retried without losing imported empty entries', () => {
		let tags = ['', 'North'];
		let reject = false;
		const model = createGriddedCollection({
			title: 'Tags',
			itemLabel: 'tag',
			read: () => tags,
			save: (next) => {
				if (reject) return { ok: false, message: 'Try later' };
				tags = next;
				return { ok: true };
			}
		});
		const { undo } = model.commit(tags, { type: 'remove', index: 0 });
		reject = true;
		expect(undo?.()).toEqual({ ok: false, message: 'Try later' });
		expect(tags).toEqual(['North']);
		reject = false;
		expect(undo?.().ok).toBe(true);
		expect(tags).toEqual(['', 'North']);
	});
});
