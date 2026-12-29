import { describe, expect, it } from 'vitest';
import { abilities } from '../../../../schema/system-shadowdark';
import { crawler, hireling } from '../../../../fixtures/characters-shadowdark';
import { createSheetSession, type ShadowdarkSheet } from '../sheet-session';

function editor(fixture: ShadowdarkSheet, ability: (typeof abilities)[number] = 'Strength') {
	let data = structuredClone(fixture);
	const read = () => data;
	const session = createSheetSession({
		read,
		write: (next) => {
			data = next;
			return true;
		}
	});
	const open = () => session.openField(ability + '.modifier')!;
	return { read, open, modifier: open(), score: session.openField(ability + '.score')! };
}

describe('Shadowdark ability editing', () => {
	it('retries the original field after a refused write', () => {
		let data = structuredClone(hireling);
		let blocked = true;
		const session = createSheetSession({
			read: () => data,
			write(next) {
				if (blocked) return false;
				data = next;
				return true;
			}
		});
		const score = session.openField('Strength.score')!;
		expect(score.commit!(undefined, 18)).toEqual({
			ok: false,
			message: expect.stringContaining('storage')
		});
		expect(data).toEqual(hireling);
		blocked = false;
		expect(score.commit!(undefined, 18).ok).toBe(true);
		expect(data.abilities?.Strength?.score).toBe(18);
	});
	it.each(abilities)('keeps %s bound to its own score and modifier across visits', (ability) => {
		const { open, modifier, score, read } = editor(hireling, ability);
		expect(score.commit!(undefined, 18).ok).toBe(true);
		expect(modifier.display!()).toBe('Calculated +4');
		expect(modifier.commit!(undefined, 6).ok).toBe(true);
		expect(open().display!()).toBe('Manual +6');
		expect(open().alternative!.commit().ok).toBe(true);
		expect(read().abilities).toEqual({
			[ability]: { score: 18, modifier: 6, modifierSource: 'calculated' }
		});
		expect(open().alternative!.commit().ok).toBe(true);
		expect(open().commit!(6, undefined).ok).toBe(true);
		expect(open().display!()).toBe('Calculated +4');
		expect(open().alternative).toBeUndefined();
	});

	it('keeps the manual reading independent and preserves independent notes when a score changes', () => {
		const { read, modifier, score } = editor(crawler);
		expect(modifier.display!()).toBe('Manual +2');
		expect(modifier.hint).toBe('The score isn’t used for this modifier.');
		for (const field of [score, modifier]) {
			const after = {
				id: field.key,
				origin: 'user' as const,
				kind: 'note' as const,
				text: field.label
			};
			expect(field.notes!.commit({ before: undefined, after }).ok).toBe(true);
		}
		expect(score.commit!(14, 16).ok).toBe(true);
		expect(modifier.display!()).toBe('Manual +2');
		expect(modifier.hint).toBe('The score isn’t used for this modifier.');
		expect(modifier.alternative!.commit().ok).toBe(true);
		expect(modifier.display!()).toBe('Calculated +3');
		expect(modifier.hint).toBe('Score 16 gives +3.');
		expect(modifier.read()).toBe(2);
		expect(modifier.alternative!.label).toBe('Restore manual +2');
		expect(modifier.alternative!.commit().ok).toBe(true);
		expect(score.commit!(16, undefined).ok).toBe(true);
		expect(modifier.display!()).toBe('Manual +2');
		expect(modifier.hint).toBe('The score isn’t used for this modifier.');
		expect(modifier.commit!(2, undefined).ok).toBe(true);
		expect(modifier.alternative).toBeUndefined();
		expect(read().abilities?.Strength?.modifierSource).toBeUndefined();
		expect(score.notes!.read()![0].text).toBe('Score');
		expect(modifier.notes!.read()![0].text).toBe('Modifier');
	});

	it('keeps a standalone zero distinct from a derived reading and rejects invalid changes', () => {
		const { read, modifier, score } = editor(hireling);
		expect(modifier.display!()).toBe('Provisional +0');
		expect(modifier.read()).toBeUndefined();
		expect(read().abilities).toBeUndefined();
		expect(modifier.commit!(undefined, 0).ok).toBe(true);
		expect(modifier.display!()).toBe('Manual +0');
		expect(modifier.alternative!.commit().ok).toBe(true);
		const saved = read();
		expect(score.commit!(undefined, 1.5).ok).toBe(false);
		expect(modifier.commit!(0, 0.5).ok).toBe(false);
		expect(read()).toBe(saved);
		expect(modifier.display!()).toBe('Provisional +0');
		expect(modifier.alternative!.label).toBe('Restore manual +0');
		expect(modifier.alternative!.commit().ok).toBe(true);
		expect(modifier.display!()).toBe('Manual +0');
		expect(score.read()).toBeUndefined();
	});

	it('rejects stale edits when only the source changed', () => {
		const { modifier, open } = editor(crawler);
		const stale = open();
		const command = stale.alternative!;
		expect(modifier.alternative!.commit().ok).toBe(true);
		expect(stale.commit!(2, 4).ok).toBe(false);
		expect(command.commit().ok).toBe(false);
		expect(modifier.display!()).toBe('Calculated +2');
	});
});
