# JSON Import/Export

This document defines the MVP JSON backup contract for `p0-020`.

## Export Shape

Exports are a public backup envelope, not the raw localStorage value.

```json
{
	"kind": "ez-chars.character-export",
	"version": 1,
	"exportedAt": "2026-05-14T12:00:00.000Z",
	"app": {
		"name": "ez-chars"
	},
	"characters": []
}
```

Fields:

- `kind`: literal `ez-chars.character-export`; distinguishes app backups from unrelated JSON.
- `version`: export envelope version; MVP starts at `1`.
- `exportedAt`: ISO timestamp generated when the file is exported.
- `app`: optional producer metadata; MVP uses `{ "name": "ez-chars" }`.
- `characters`: all locally stored character documents, serialized through each system's current typed character schema. Supported outputs are `dnd5e-2014.schema.v1`, `dnd5e-2024.schema.v1` and `shadowdark.schema.v1`.

A single version `1` backup can contain 2014, 2024 and Shadowdark characters. Each character carries its own `meta.schemaVersion`. If any character fails its system’s validation, the import leaves the entire local list intact.

## Import Semantics

The MVP import flow should accept only this export envelope shape. It should not treat arbitrary JSON arrays, raw localStorage envelopes, or partial character fragments as supported backup files.

An import is valid only when:

- the envelope has the expected `kind` and `version`
- `characters` is an array
- every character hydrates through the same schema boundary used for stored character documents

For each system, imports accept the strict final v0 layout alongside v1. Valid v0 characters change only their layout tag. Rules releases must match (`SRD-5.1-2023`, `SRD-5.2.1` or `Shadowdark RPG`). Incompatible shapes, broken source links and unsupported versions reject the entire file, including duplicates that Merge New would skip. Replace All rejects repeated IDs.

Reading a list or exporting a backup leaves stored bytes alone. A successful save writes the whole list as v1. Keep an independent backup before upgrading. Older releases may reject newer saves. Download any rejected original before considering a reset. A failed import keeps the reviewed file available for retry.

The UI makes the write behavior explicit before changing local data:

- `replace`: discard current local characters and use the imported characters
- `merge`: add imported characters whose `meta.id` is not already present; skip imported characters with duplicate IDs

Invalid files are non-destructive: failed parsing or failed character validation leaves current local characters unchanged and surfaces a clear user-visible error.

## Current Code Contract

The shared contract lives in [src/schema/importExport.ts](../src/schema/importExport.ts):

- `createCharacterExportEnvelope(characters)` validates current characters and creates the versioned export envelope.
- `safeParseCharacterExportEnvelope(input)` validates the envelope and hydrates contained character documents.

Shared character dispatch and serialization live in [src/schema/storedCharacters.ts](../src/schema/storedCharacters.ts). UI code consumes only validated current characters.
