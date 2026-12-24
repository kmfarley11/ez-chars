import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import CharacterList from '../CharacterList.svelte';
import { seedChars } from '../../../fixtures/characters.js';

describe('CharacterList component markup contract', () => {
	it('renders both semantic desktop table and semantic mobile card list with human-readable text', () => {
		const unnamedChar = {
			meta: { id: 'char-unnamed-001', createdAt: '2026-01-01', updatedAt: '2026-01-01' },

			system: { id: 'dnd5e-2014' },
			systemData: { identity: {}, classes: [] }
		} as any;

		const { body } = render(CharacterList, {
			props: {
				characters: [...seedChars, unnamedChar],
				onSelect: () => {},
				onDelete: () => {}
			}
		});

		// Filter controls mounted once for populated lists
		expect(body).toContain('Search Characters');
		expect(body).toContain('type="search"');
		expect(body).toContain('Quick filters: Systems');
		expect(body).toContain('aria-label="Quick filters: Systems"');
		expect(body).toContain('D&amp;D 5e (2014)');
		expect(body).toContain('D&amp;D 5e (2024)');
		expect(body).toContain('Shadowdark');
		expect(body).toContain('Clear search');
		expect(body).toContain('Reset systems');
		expect(body.match(/type="search"/g)).toHaveLength(1);

		// Desktop table assertions
		expect(body).toContain('<table');
		expect(body).toContain('Bryltin Brewhammer (NPC)');
		expect(body).toContain('Warrior 3');

		// Mobile card list assertions
		expect(body).toContain('<ul role="list"');
		expect(body).toContain('<article');
		expect(body).toContain('char-unnamed-001'); // Fallback for unnamed character

		// Action targets
		expect(body).toContain('aria-label="Open Bryltin Brewhammer (NPC)"');
		expect(body).toContain('aria-label="Delete Bryltin Brewhammer (NPC)"');
	});

	it('renders empty state without filter controls when no characters are present', () => {
		const { body } = render(CharacterList, {
			props: {
				characters: [],
				onSelect: () => {}
			}
		});

		expect(body).toContain('No characters found. Create or import a character to get started.');
		expect(body).not.toContain('Search Characters');
		expect(body).not.toContain('Quick filters: Systems');
		expect(body).not.toContain('No characters match.');
		expect(body).not.toContain('<table');
		expect(body).not.toContain('<ul role="list"');
	});
});
