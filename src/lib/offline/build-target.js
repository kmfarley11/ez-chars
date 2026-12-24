export const siteBase = '/ez-chars';
export const siteOutput =
	process.env.EZ_CHARS_CANDIDATE === '1' ? 'dist/offline-candidate' : 'build';
