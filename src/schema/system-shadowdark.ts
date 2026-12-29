// Frozen constraints shared by final v0 and v1. Branch before changing persisted meaning.
import { z } from 'zod';
import { defaultCharacterFactoryDependencies, type CharacterFactoryDependencies } from './helpers';
import { annotationSchema, metaSchema } from './zod/core';

export const SHADOWDARK_ID = 'shadowdark' as const;
export const SHADOWDARK_RULES = 'Shadowdark RPG' as const;
export const SHADOWDARK_VERSION = 'shadowdark.schema.v1' as const;
export const abilities = [
	'Strength',
	'Dexterity',
	'Constitution',
	'Intelligence',
	'Wisdom',
	'Charisma'
] as const;
export const denominations = ['gp', 'sp', 'cp'] as const;
const id = z
	.string()
	.min(1)
	.refine((value) => value === value.trim());
const name = z.string().refine((value) => value.trim().length > 0, 'Enter a value.');
export const slotCount = z.number().int().nonnegative();
const uniqueIds = (entries: ReadonlyArray<{ id: string }>) =>
	new Set(entries.map((entry) => entry.id)).size === entries.length;
export const shadowdarkAnnotations = z
	.array(annotationSchema.extend({ id }))
	.refine(uniqueIds, 'Repeated note ID');
const annotations = shadowdarkAnnotations;
export const gearEntry = z.strictObject({
	id,
	name,
	slots: slotCount.optional(),
	annotations: annotations.optional()
});
const capability = z.strictObject({
	id,
	name,
	description: z.string(),
	annotations: annotations.optional()
});
const identity = z.strictObject({
	name: name.optional(),
	ancestry: name.optional(),
	background: name.optional(),
	className: name.optional(),
	level: slotCount.optional(),
	title: name.optional(),
	deity: name.optional(),
	alignment: name.optional(),
	xp: slotCount.optional()
});
const ability = z
	.strictObject({
		score: z.number().int().optional(),
		modifier: z.number().int().optional(),
		modifierSource: z.enum(['manual', 'calculated']).optional()
	})
	.refine((entry) => entry.modifierSource !== 'manual' || entry.modifier !== undefined, {
		message: 'Enter a modifier or use calculation.'
	});
const scalarNoteKeys = [
	...Object.keys(identity.shape),
	'currentHp',
	'maxHp',
	'ac',
	'capacity',
	...denominations,
	...abilities.flatMap((ability) => [ability + '.score', ability + '.modifier'])
];
export const shadowdarkDataSchema = z.strictObject({
	identity,
	currentHp: slotCount.optional(),
	maxHp: slotCount.optional(),
	ac: z.number().int().optional(),
	abilities: z.partialRecord(z.enum(abilities), ability).optional(),
	coins: z.partialRecord(z.enum(denominations), slotCount).optional(),
	gear: z.strictObject({
		entries: z.array(gearEntry).refine(uniqueIds, 'Repeated gear ID'),
		capacity: slotCount.optional()
	}),
	capabilities: z.array(capability).refine(uniqueIds, 'Repeated capability ID'),
	talents: z.array(capability).refine(uniqueIds, 'Repeated talent ID'),
	spells: z
		.array(capability.extend({ tier: slotCount.optional() }))
		.refine(uniqueIds, 'Repeated spell ID'),
	notes: z.array(z.strictObject({ id, text: name })).refine(uniqueIds, 'Repeated quick note ID'),
	fieldNotes: z
		.record(
			z.string().refine((key) => scalarNoteKeys.includes(key)),
			annotations
		)
		.optional()
});
const defineDocument = <const V extends string>(version: V) =>
	z.strictObject({
		meta: metaSchema.extend({ schemaVersion: z.literal(version) }),
		system: z.strictObject({ id: z.literal(SHADOWDARK_ID), version: z.literal(SHADOWDARK_RULES) }),
		systemData: shadowdarkDataSchema
	});
export const finalV0ShadowdarkSchema = defineDocument('shadowdark.schema.v0');
export const shadowdarkDocumentSchema = defineDocument(SHADOWDARK_VERSION);
export type ShadowdarkDocument = z.infer<typeof shadowdarkDocumentSchema>;
export type ShadowdarkSheet = ShadowdarkDocument['systemData'];
export function createShadowdarkCharacter(
	data: Partial<ShadowdarkSheet> = {},
	dependencies: CharacterFactoryDependencies = defaultCharacterFactoryDependencies
): ShadowdarkDocument {
	const now = dependencies.nowIso();
	return shadowdarkDocumentSchema.parse({
		meta: {
			id: dependencies.createId(),
			schemaVersion: SHADOWDARK_VERSION,
			createdAt: now,
			updatedAt: now
		},
		system: { id: SHADOWDARK_ID, version: SHADOWDARK_RULES },
		systemData: {
			identity: {},
			gear: { entries: [] },
			capabilities: [],
			talents: [],
			spells: [],
			notes: [],
			...data
		}
	});
}
