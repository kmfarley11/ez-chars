const noticesHref = `https://github.com/kmfarley11/ez-chars/blob/${__GIT_SHA__}/THIRD_PARTY_NOTICES.md`;

// Source records may identify a section of the canonical notice document.
// Unknown references still lead to the complete notice document for this build.
export function sourceNoticesHref(attributionReference?: string): string {
	const anchor = /^THIRD_PARTY_NOTICES\.md(#[a-z0-9]+(?:-[a-z0-9]+)*)?$/.exec(
		attributionReference ?? ''
	)?.[1];
	return noticesHref + (anchor ?? '');
}
