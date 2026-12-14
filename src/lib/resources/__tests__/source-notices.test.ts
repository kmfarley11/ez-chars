import { describe, expect, it } from 'vitest';
import { sourceNoticesHref } from '../source-notices';

describe('source notice destinations', () => {
	it('uses the build revision for the complete notice document', () => {
		expect(sourceNoticesHref()).toBe(
			`https://github.com/kmfarley11/ez-chars/blob/${__GIT_SHA__}/THIRD_PARTY_NOTICES.md`
		);
	});
	it('retains a registered source section on the same notice document', () => {
		expect(sourceNoticesHref('THIRD_PARTY_NOTICES.md#shadowdark-rpg-core-rulebook')).toBe(
			sourceNoticesHref() + '#shadowdark-rpg-core-rulebook'
		);
	});
	it.each([
		'The Arcane Library, LLC',
		'https://example.com/notices',
		'THIRD_PARTY_NOTICES.md#',
		'THIRD_PARTY_NOTICES.md#../../other'
	])('falls back to full notices for %s', (reference) => {
		expect(sourceNoticesHref(reference)).toBe(sourceNoticesHref());
	});
});
