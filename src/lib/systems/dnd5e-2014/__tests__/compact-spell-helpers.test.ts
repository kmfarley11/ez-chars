import { describe, expect, it } from 'vitest';
import {
	barbarian5e2014,
	npcBram5e2014,
	npcBryltin5e2014,
	npcZindra5e2014,
	wizard5e2014
} from '../../../../fixtures/characters-5e2014';
import { project5eSheet } from '../sheet-projections';
import {
	getSpellbookLevelFilterOptions,
	projectCompactAbilityBadges,
	projectCompactDefenses,
	projectCompactResourcePills,
	projectCompactSkillsList,
	projectCompactSpellcastingSummary,
	selectConfiguredSpellSlotKeys,
	summarizeCompactEmptySections
} from '../compact-spell-helpers';
import { read2014Modifier } from '../modifier-readings';
import { formatSignedNumber } from '$utils/displayHelpers';

describe('compact-sheet proof F17/F18 helpers', () => {
	it('F17: selects only configured slot levels on Tamsin and reports 7 hidden levels', () => {
		const { spellSlotRuntimeData } = project5eSheet(wizard5e2014);
		const summary = selectConfiguredSpellSlotKeys(wizard5e2014, spellSlotRuntimeData);
		expect(summary.configuredKeys).toEqual(['slot1', 'slot2']);
		expect(summary.hiddenKeys).toEqual([
			'slot3',
			'slot4',
			'slot5',
			'slot6',
			'slot7',
			'slot8',
			'slot9'
		]);
		expect(summary.totalLevels).toBe(9);
	});

	it('F17: preserves spent slots, explicit recorded zeroes, and slot notes while keeping unconfigured casters empty', () => {
		const unconfigured = structuredClone(barbarian5e2014);
		const unconfiguredProjected = project5eSheet(unconfigured);
		expect(
			selectConfiguredSpellSlotKeys(unconfigured, unconfiguredProjected.spellSlotRuntimeData)
				.configuredKeys
		).toEqual([]);

		const customCaster = structuredClone(wizard5e2014);
		customCaster.systemData.spellcasting = {
			...customCaster.systemData.spellcasting,
			ability: 'int',
			slots: {
				'1': { max: 4, used: 2 },
				'3': { max: 0, used: 0 },
				'5': { max: 0, used: 1 }
			}
		};
		customCaster.systemData.annotations = {
			...(customCaster.systemData.annotations ?? {}),
			spellcasting: {
				slots: {
					'4': {
						max: {
							_annotations: [
								{
									id: 'slot4-note',
									origin: 'user',
									kind: 'note',
									text: 'Unlocks at Wizard 7'
								}
							]
						}
					}
				}
			}
		};
		const projected = project5eSheet(customCaster);
		expect(
			selectConfiguredSpellSlotKeys(customCaster, projected.spellSlotRuntimeData).configuredKeys
		).toEqual(['slot1', 'slot3', 'slot4', 'slot5']);
	});

	it('F18: derives level filter options from the actual spellbook independent of slot maxima', () => {
		expect(
			getSpellbookLevelFilterOptions(wizard5e2014.systemData.spellcasting?.spells ?? [])
		).toEqual([
			{ key: '0', label: 'Cantrip' },
			{ key: '1', label: '1' },
			{ key: '2', label: '2' }
		]);

		// Includes cantrips and learned spells without slots, plus any active selection.
		const learnedNoSlots = [
			{ spellId: 's0', name: 'Light', level: 0 as const },
			{ spellId: 's4', name: 'Dimension Door', level: 4 as const }
		];
		expect(getSpellbookLevelFilterOptions(learnedNoSlots)).toEqual([
			{ key: '0', label: 'Cantrip' },
			{ key: '4', label: '4' }
		]);
		expect(getSpellbookLevelFilterOptions(learnedNoSlots, ['2'])).toEqual([
			{ key: '0', label: 'Cantrip' },
			{ key: '2', label: '2' },
			{ key: '4', label: '4' }
		]);
		expect(getSpellbookLevelFilterOptions([])).toEqual([]);
		expect(getSpellbookLevelFilterOptions([], ['2'])).toEqual([{ key: '2', label: '2' }]);
	});

	it.each([
		{ character: npcBryltin5e2014, save: 'con', skills: { Athletics: '+5', Perception: '+4' } },
		{
			character: npcZindra5e2014,
			save: 'dex',
			skills: { Investigation: '+5', Stealth: '+7', Perception: '+4' }
		}
	])(
		'projects sidekick saves and skills for $character.systemData.identity.name',
		({ character, save, skills }) => {
			expect(projectCompactAbilityBadges(character).find((a) => a.key === save)?.saveText).toBe(
				'+5'
			);
			const rows = projectCompactSkillsList(character);
			for (const [name, modText] of Object.entries(skills)) {
				expect(rows.find((row) => row.name === name)).toMatchObject({
					modText,
					proficientOrBetter: true
				});
			}
		}
	);
	it('summarizes empty secondary sections for sparse NPCs without hiding authored sections', () => {
		const bramProjected = project5eSheet(npcBram5e2014);
		expect(
			summarizeCompactEmptySections(npcBram5e2014, bramProjected.spellSlotRuntimeData)
		).toEqual({
			hasSpellcastingContent: false,
			hasFeaturesOrTraits: false,
			emptySectionLabels: ['Features & Traits', 'Spells & Slots']
		});

		const doranProjected = project5eSheet(barbarian5e2014);
		expect(
			summarizeCompactEmptySections(barbarian5e2014, doranProjected.spellSlotRuntimeData)
		).toEqual({
			hasSpellcastingContent: false,
			hasFeaturesOrTraits: true,
			emptySectionLabels: ['Spells & Slots']
		});

		const tamsinProjected = project5eSheet(wizard5e2014);
		expect(
			summarizeCompactEmptySections(wizard5e2014, tamsinProjected.spellSlotRuntimeData)
		).toEqual({
			hasSpellcastingContent: true,
			hasFeaturesOrTraits: true,
			emptySectionLabels: []
		});
	});

	it('projects compact ability modifiers, save proficiency cues, and live resources', () => {
		const tamsinBadges = projectCompactAbilityBadges(wizard5e2014);
		expect(tamsinBadges).toHaveLength(6);
		const intBadge = tamsinBadges.find((entry) => entry.key === 'int');
		expect(intBadge).toMatchObject({
			shortLabel: 'INT',
			modText: '+3',
			saveText: '+5',
			saveStatus: { mark: 'P', label: 'Proficient' }
		});

		const { spellSlotRuntimeData } = project5eSheet(wizard5e2014);
		const tamsinResources = projectCompactResourcePills(wizard5e2014, spellSlotRuntimeData);
		expect(tamsinResources).toHaveLength(2);
		expect(tamsinResources.map((pill) => `${pill.label}: ${pill.value}`)).toContain(
			'1st slots: 4/4'
		);
		expect(tamsinResources.map((pill) => `${pill.label}: ${pill.value}`)).toContain(
			'2nd slots: 2/2'
		);

		const bryltinProjected = project5eSheet(npcBryltin5e2014);
		expect(
			projectCompactResourcePills(npcBryltin5e2014, bryltinProjected.spellSlotRuntimeData)
		).toEqual([]);
	});

	it('preserves warnings for expertise without proficiency', () => {
		const character = structuredClone(wizard5e2014);
		character.systemData.skills['Animal Handling'] = { expertise: true, proficient: false };
		const skill = projectCompactSkillsList(character).find((row) => row.name === 'Animal Handling');
		expect(skill).toMatchObject({
			proficientOrBetter: false,
			status: { mark: '!', label: 'Expertise without proficiency' }
		});
	});

	it('projects alphabetical skills consistent with full-sheet calculations, defenses, and spellcasting summary', () => {
		const doranSkills = projectCompactSkillsList(barbarian5e2014);
		expect(doranSkills).toHaveLength(18);
		expect(doranSkills.map((s) => s.name)).toEqual(
			[...doranSkills.map((s) => s.name)].sort((a, b) => a.localeCompare(b))
		);
		for (const skill of doranSkills) {
			const expected = formatSignedNumber(
				read2014Modifier(barbarian5e2014.systemData, ['systemData', 'skills', skill.name]).value
			);
			expect(skill.modText).toBe(expected);
		}
		expect(doranSkills.find((s) => s.name === 'Athletics')).toMatchObject({
			abilityShort: 'STR',
			proficientOrBetter: true
		});

		const tamsinDefenses = projectCompactDefenses(wizard5e2014);
		expect(tamsinDefenses.map((tile) => `${tile.label}:${tile.value}`)).toEqual([
			'AC:12',
			'Max HP:20',
			'Init:+2',
			'Speed:30 ft'
		]);

		expect(projectCompactSpellcastingSummary(wizard5e2014)).toEqual([
			{ key: 'ability', label: 'Spell Ability', value: 'INT' },
			{ key: 'spellSaveDC', label: 'Save DC', value: '13' },
			{ key: 'spellAttackBonus', label: 'Spell Attack', value: '+5' }
		]);
		expect(projectCompactSpellcastingSummary(barbarian5e2014)).toEqual([]);
	});
});
