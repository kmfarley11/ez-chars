// BL-094 uses a fixed Pages subdirectory and a separate output tree.
export const downloadProof = process.env.EZ_CHARS_DL_PROOF === '1';
export const siteBase = downloadProof ? '/ez-chars/dl-proof' : '/ez-chars';
export const siteOutput = downloadProof
	? 'dist/dl-proof'
	: process.env.EZ_CHARS_CANDIDATE === '1'
		? 'dist/offline-candidate'
		: 'build';
