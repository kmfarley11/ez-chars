import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { emitInventory } from './src/lib/offline/build-inventory.js';
import { siteBase, siteOutput } from './src/lib/offline/build-target.js';

// Keep base path stable across dev + production for GitHub Pages parity.
const baseDir = process.env.STORYBOOK || process.env.STORYBOOK_TEST ? '' : siteBase;

// Retain existing source imports without Kit's deprecated alias configuration.
// Keep these aligned with jsconfig.json until a dedicated subpath-import migration.
export const sourceAliases = {
	$lib: 'src/lib',
	$storage: 'src/lib/storage',
	$utils: 'src/lib/utils',
	$fixtures: 'src/fixtures'
};

const pages = adapter({ pages: siteOutput, fallback: '404.html' });

/** @type {import('@sveltejs/kit/vite').Config} */
const config = {
	preprocess: vitePreprocess(),
	// GitHub Pages serves this for unmatched routes without overwriting the prerendered home page.
	adapter: {
		...pages,
		async adapt(builder) {
			await pages.adapt(builder);
			await emitInventory(siteOutput);
		}
	},
	serviceWorker: { register: false },
	paths: {
		base: baseDir
	},
	version: {
		pollInterval: 0
	}
};

export default config;
