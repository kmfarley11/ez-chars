import { test as base } from '@playwright/test';

// Choose the seed before the first navigation, independent of the test title.
export const test = base.extend<{ saturated: boolean }>({ saturated: false });
export const saturatedTest = test.extend({ saturated: true });
