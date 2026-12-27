import type { Annotation, Reference } from '../../schema/core.js';

export type GridContentPathSegment = string | number;
export type GridContentBindPath = Array<GridContentPathSegment>;

export type GridContentReference = Reference;

export type GridReferenceInspectionHandler = (
	reference: GridContentReference,
	invoker: HTMLElement
) => void;

export type GridContentAnnotation = Annotation;
export type GridEditAffordance = 'persistent' | 'hover' | 'menu';
export type GridAnnotationAffordance = 'persistent' | 'badge' | 'hover';
export type RuntimeTileLabels = Readonly<Record<string, string>>;
export type GridInteractionTier = 'runtime' | 'read-first';
/** A shorter Detail label requires an audited touch-target exception for the host fields. */
export type CompactMobileRows = boolean | 'pair' | { detailLabelMinHeight: 35 | 37.5 };
export type GridFieldPatchOperation = 'replace' | 'add';

export type GridFieldBinding = {
	readPath?: GridContentBindPath;
	valuePatchPath?: GridContentBindPath;
	annotationReadPath?: GridContentBindPath;
	annotationPatchPath?: GridContentBindPath;
	valuePatchOperation?: GridFieldPatchOperation;
};

export type GridFieldCapabilities = {
	canEditValue?: boolean;
	canEditAnnotations?: boolean;
	isDerived?: boolean;
	copyPriority?: boolean;
};

export type GridFieldInteraction = {
	tier?: GridInteractionTier;
	editAffordance?: GridEditAffordance;
	annotationAffordance?: GridAnnotationAffordance;
};

export type GridAnnotationReferenceTemplate = {
	key: string;
	label: string;
	reference: GridContentReference;
};

export type GridAnnotationEditorConfig = {
	referenceTemplates?: Array<GridAnnotationReferenceTemplate>;
	defaultKind?: GridContentAnnotation['kind'];
	defaultOrigin?: GridContentAnnotation['origin'];
};

export type GridContentFieldValue =
	string | number | boolean | GridContentNestedFields | Array<GridContentField>;
export type GridContentNestedFields = Record<string, GridContentField>;

export type GridContentField = {
	fieldName?: string;
	/** Accessible name for related values and controls sharing one display row. */
	groupLabel?: string;
	label?: string;
	hidden?: boolean;
	options?: string[];
	inputKind?: 'text' | 'number' | 'boolean';
	// The owning adapter maps an empty numeric draft to an absent value.
	allowBlankNumber?: boolean;
	// Display intent preserves an unset boolean without inventing a false value.
	displayAs?: 'checkbox';
	showPositiveSign?: boolean;
	// Domain-owned meaning for read-only indicators and their compact values; also disclose it in Detail.
	displayExplanation?: string;
	// A read-only number and optional cue. Edits and notes still target the original leaf.
	reading?: {
		value: number | undefined;
		/** A compact result for reference alongside the primary inputs. */
		secondary?: boolean;
		/** Optional value explanation, separate from the cue's own hint. */
		hint?: string;
		suffix?: string;
		cue?: { icon: 'pen-nib' | 'warning'; label: string; hint?: string };
	};
	// Compact boolean indicators precede the group label; full leaf labels remain in Detail.
	displayLayout?: 'indicators';
	// One domain-projected status for a group of leaves; does not change their edit/note bindings.
	displayStatus?: { mark: string; label: string; hint?: string };
	addItemLabel?: string;
	addItemTemplate?: GridContentField;
	// Data-path contract:
	// - Structural `path` is the field's position in the GridContentData tree (computed by traversal).
	// - `bindPath` overrides where this field's value patch is written.
	// - `annotationBindPath` overrides where this field's annotation patch is written.
	bindPath?: GridContentBindPath;
	binding?: GridFieldBinding;
	capabilities?: GridFieldCapabilities;
	interaction?: GridFieldInteraction;
	editOnly?: boolean;
	multiline?: boolean;
	annotationBindPath?: GridContentBindPath;
	annotations?: Array<GridContentAnnotation>;
	value: GridContentFieldValue;
};

export type GridContentData = Record<string, GridContentField>;

export type GridContentPatch = {
	path: GridContentBindPath;
	value: unknown;
};

export type GridContentValuePatch = GridContentPatch & {
	kind: 'value';
};

export type GridContentAnnotationPatch = {
	kind: 'annotation';
	path: GridContentBindPath;
	value: Array<GridContentAnnotation>;
};

export type GridContentProjectedPatch = GridContentValuePatch | GridContentAnnotationPatch;
