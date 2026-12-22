import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { downloadProof, siteBase } from './build-target.js';

const icons = ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'];
const routes = [
	'index.html',
	'charsheets/5e.html',
	'charsheets/5e2024.html',
	'charsheets/shadowdark.html'
];

/** @param {string} notices */
export function approvedBooks(notices) {
	return ['5.1', '5.2.1'].map((edition) => {
		const row = notices
			.split('\n')
			.find((line) => line.includes('[SRD ' + edition + '](docs/ext/'));
		const match = row?.match(
			/\((docs\/ext\/5e(?:2014|2024)\/[\w.-]+\.pdf)\)\s*\|\s*`([a-f0-9]{64})`/
		);
		if (!match) throw new Error('Missing approved SRD ' + edition);
		return { file: match[1], digest: match[2] };
	});
}

/** @param {string[]} files */
export function groupAssets(files) {
	const assets = files.filter((f) => f.startsWith('_app/immutable/') && !f.endsWith('.map'));
	const modules = assets.filter((f) => /\/pdf(?:\.worker\.min)?\.[\w-]+\.mjs$/.test(f));
	const support = files.filter((f) =>
		/^pdfjs\/(iccs|standard_fonts|wasm)\/[\w.-]+\.(icc|ttf|pfb|js|wasm)$/.test(f)
	);
	for (const file of [...routes, 'service-worker.js', ...icons]) {
		if (!files.includes(file)) throw new Error('Missing offline output: ' + file);
	}
	for (const required of [
		/\/pdf\.[\w-]+\.mjs$/,
		/\/pdf\.worker\.min\.[\w-]+\.mjs$/,
		/\/entry\/start\./,
		/\/entry\/app\./,
		/\/nodes\//,
		/\/chunks\//,
		/\.css$/
	]) {
		if (!assets.some((file) => required.test(file)))
			throw new Error('Missing build asset: ' + required);
	}
	for (const dir of ['standard_fonts', 'iccs', 'wasm']) {
		if (!support.some((file) => file.startsWith('pdfjs/' + dir + '/')))
			throw new Error('Missing reader assets: ' + dir);
	}
	return {
		app: [...routes, ...icons, ...assets.filter((file) => !modules.includes(file))],
		reader: [...modules, ...support]
	};
}

/** @param {string} file @param {Uint8Array} bytes @param {string} [expected] */
export function describeFile(file, bytes, expected) {
	const digest = createHash('sha256').update(bytes).digest('hex');
	if (!bytes.length || (expected && expected !== digest))
		throw new Error('Invalid offline artifact: ' + file);
	return { file, kind: extname(file).slice(1), size: bytes.length, digest };
}

/** @param {string} directory */
export async function emitInventory(directory) {
	if (downloadProof) {
		// The manifest id is origin-relative. Give the proof a separate installation.
		const path = join(directory, 'manifest.webmanifest');
		const manifest = JSON.parse(await readFile(path, 'utf8'));
		manifest.id = siteBase + '/';
		manifest.name = 'ez-chars offline proof';
		manifest.short_name = 'ez-chars proof';
		await writeFile(path, JSON.stringify(manifest));
	}
	const files = (await readdir(directory, { recursive: true, withFileTypes: true }))
		.filter((entry) => entry.isFile())
		.map((entry) => relative(directory, join(entry.parentPath, entry.name)).split(sep).join('/'))
		.sort();
	const groups = groupAssets(files);
	const books = approvedBooks(await readFile('THIRD_PARTY_NOTICES.md', 'utf8'));
	const { version } = JSON.parse(await readFile(join(directory, '_app/version.json'), 'utf8'));
	if (typeof version !== 'string' || !/^[\w.-]+$/.test(version))
		throw new Error('Invalid Kit version');
	/** @param {string} file @param {string} [expected] */
	const entry = async (file, expected) =>
		describeFile(file, await readFile(join(directory, file)), expected);
	const app = await Promise.all(groups.app.map((file) => entry(file)));
	const reader = await Promise.all(groups.reader.map((file) => entry(file)));
	const documents = await Promise.all(books.map((book) => entry(book.file, book.digest)));
	const inventory = { version, app, reader, books: documents };
	const json = JSON.stringify(inventory);
	// Pin the exact inventory in the worker after the adapter has finished emitting files.
	const script = join(directory, 'service-worker.js');
	const source = await readFile(script, 'utf8');
	const marker = '__EZ_CHARS_INVENTORY_DIGEST__';
	if (source.split(marker).length !== 2) throw new Error('Missing unique inventory digest marker');
	const digest = createHash('sha256').update(json).digest('hex');
	await writeFile(script, source.replace(marker, digest));
	await writeFile(join(directory, 'offline-' + version + '.json'), json);
	console.info('Offline release', version);
	for (const [group, entries] of Object.entries({ app, reader, books: documents })) {
		console.info(
			group,
			entries.length,
			'files',
			entries.reduce((sum, e) => sum + e.size, 0),
			'bytes'
		);
	}
}
