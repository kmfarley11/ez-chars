import { describe, it, expect } from 'vitest';
import { approvedBooks, groupAssets, describeFile } from '../build-inventory.js';

const entries = [
	'index.html',
	'charsheets/5e.html',
	'charsheets/5e2024.html',
	'charsheets/shadowdark.html',
	'icon-192.png',
	'icon-512.png',
	'apple-touch-icon.png',
	'manifest.webmanifest',
	'service-worker.js',
	'pdfjs/standard_fonts/font.ttf',
	'pdfjs/iccs/color.icc',
	'pdfjs/wasm/openjpeg.wasm',
	...[
		'assets/pdf.hash.mjs',
		'assets/pdf.worker.min.hash.mjs',
		'assets/site.css',
		'nodes/1.js',
		'chunks/lazy.js',
		'entry/app.hash.js',
		'entry/start.hash.js'
	].map((file) => '_app/immutable/' + file)
];

describe('offline release inventory', () => {
	it('separates reader files and lazy route assets and excludes unapproved output', () => {
		const { app, reader } = groupAssets([
			...entries,
			'404.html',
			'docs/ext/local-only/private.pdf',
			'docs/ext/other.pdf',
			'pdfjs/wasm/file.js.map',
			'https://elsewhere.invalid/asset'
		]);
		expect(app).toContain('_app/immutable/chunks/lazy.js');
		expect(reader).toContain('_app/immutable/assets/pdf.worker.min.hash.mjs');
		expect([...app, ...reader].sort()).toEqual(
			entries.filter((f) => f !== 'service-worker.js').sort()
		);
	});
	it.each(entries)('fails closed without %s', (file) => {
		expect(() => groupAssets(entries.filter((entry) => entry !== file))).toThrow(/Missing/);
	});
	it('refuses a substituted book or incomplete source inventory', () => {
		const bytes = new TextEncoder().encode('unverified file');
		expect(() => describeFile('book.pdf', bytes, '0'.repeat(64))).toThrow(/Invalid/);
		expect(() => approvedBooks('')).toThrow(/Missing approved/);
	});
});
