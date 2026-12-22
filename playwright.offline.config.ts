import { defineConfig } from '@playwright/test';
import config from './playwright.config';

// The tests serve the final adapter output, including the post-build inventory.
export default defineConfig({
	testDir: './tests/offline',
	projects: config.projects,
	workers: 1,
	timeout: 90000,
	use: { trace: 'retain-on-failure', viewport: { width: 390, height: 844 } }
});
