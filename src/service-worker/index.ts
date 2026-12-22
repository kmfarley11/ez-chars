import { self as worker } from '$app/service-worker';
import { version } from '$app/env';
import {
	assetKey,
	digestOf,
	retiredShells,
	cacheNames,
	lookupFile,
	prepareFiles,
	readDownload,
	complete,
	emptyStatus,
	readiness,
	resetEmptyShell,
	sharedTransfers,
	type Asset,
	type OfflineStatus,
	type Inventory
} from '../lib/offline/delivery';

const scope = worker.registration.scope;
const names = cacheNames(scope, version);
const inventoryUrl = new URL('offline-' + version + '.json', scope).href;
let inventory: Inventory | undefined;
const listeners = new Set<MessagePort>();
let lastReport = -Infinity;

// A page only needs occasional evidence of activity, not a message per chunk.
function reportProgress() {
	if (!listeners.size) return;
	const now = performance.now();
	if (now - lastReport < 10_000) return;
	lastReport = now;
	for (const port of listeners) port.postMessage('progress');
}

async function getInventory() {
	if (inventory) return inventory;
	const cache = await caches.open(names.shell);
	let saved = await cache.match(inventoryUrl);
	const expected = '__EZ_CHARS_INVENTORY_DIGEST__';
	if (saved && (await digestOf(await saved.clone().arrayBuffer())) !== expected) {
		await cache.delete(inventoryUrl);
		saved = undefined;
	}
	// The inventory has no parent entry declaring its size. Bound a bad response
	// even if the server keeps sending data (the current file is under 10 KiB).
	const { response, bytes } = saved
		? { response: saved, bytes: await saved.arrayBuffer() }
		: await readDownload(inventoryUrl, reportProgress, 1024 * 1024);
	if (!saved && (await digestOf(bytes)) !== expected) throw new Error('Invalid inventory');
	const data: Inventory = JSON.parse(new TextDecoder().decode(bytes));
	if (
		data.version !== version ||
		!data.app?.length ||
		!data.reader?.length ||
		data.books?.length !== 2
	)
		throw new Error('Wrong release');
	if (!saved) await cache.put(inventoryUrl, response);
	inventory = data;
	return data;
}

async function requireShell(release: Inventory) {
	const cache = await caches.open(names.shell);
	const saved = new Set((await cache.keys()).map((key) => key.url));
	if (
		!saved.has(inventoryUrl) ||
		!release.app.every((entry) => saved.has(assetKey(scope, entry)))
	) {
		throw new Error('Incomplete saved release');
	}
}

async function stageApp() {
	const release = await getInventory();
	await prepareFiles(release.app, await caches.open(names.shell), scope, 4, reportProgress);
	await requireShell(release);
}

worker.addEventListener('install', (event) =>
	event.waitUntil(resetEmptyShell(caches, names.shell).then(stageApp))
);

// Natural activation or the last player's confirmed update may retire old files.
worker.addEventListener('activate', (event) => {
	event.waitUntil(
		(async () => {
			const release = await getInventory();
			await requireShell(release);
			const old = retiredShells(await caches.keys(), scope, version);
			await Promise.all(old.map((name) => caches.delete(name)));
			const rules = await caches.open(names.rules);
			const keep = new Set(
				[...release.reader, ...release.books].map((asset) => assetKey(scope, asset))
			);
			await Promise.all(
				(await rules.keys()).filter((key) => !keep.has(key.url)).map((key) => rules.delete(key))
			);
		})().catch(() => {
			/* Cleanup is optional when storage is temporarily unavailable. */
		})
	);
});
const transfer = sharedTransfers();
function ensureRule(asset: Asset, cache: Cache) {
	return transfer(assetKey(scope, asset), () =>
		prepareFiles([asset], cache, scope, 1, reportProgress)
	);
}

let preparation: Promise<OfflineStatus> | undefined;
let latest: OfflineStatus = emptyStatus;
async function availability(release: Inventory) {
	const keys = async (name: string) =>
		new Set((await (await caches.open(name)).keys()).map((req) => req.url));
	return readiness(release, scope, await keys(names.shell), await keys(names.rules));
}
async function prepare(): Promise<OfflineStatus> {
	const error =
		'Download interrupted. Check your connection and available storage, then try again.';
	let status = emptyStatus;
	try {
		const release = await getInventory();
		status = { ...(await availability(release)), busy: true };
		const notify = () => {
			latest = status;
			for (const port of listeners) port.postMessage(status);
		};
		notify();
		if (!status.app) {
			await stageApp();
			status = { ...status, app: true };
			notify();
		}
		const cache = await caches.open(names.rules);
		for (const item of release.reader) await ensureRule(item, cache);
		for (const [index, key] of (['srd51', 'srd521'] as const).entries()) {
			try {
				await ensureRule(release.books[index], cache);
				status = { ...status, [key]: true };
				notify();
			} catch {
				// A failed edition must not block the other one.
			}
		}
		status = { ...(await availability(release)), busy: false };
		return complete(status) ? status : { ...status, error };
	} catch {
		return { ...status, busy: false, error };
	}
}

worker.addEventListener('message', (event) => {
	const port = event.ports[0];
	if (!port) return;
	if (event.data === 'apply-update') {
		const sender = event.source;
		event.waitUntil(
			(async () => {
				// A waiting worker has no controlled pages. Include older and
				// first-visit windows, but never count other apps on this origin.
				if (!sender || !('id' in sender) || !sender.url.startsWith(scope))
					return port.postMessage('retry');
				await requireShell(await getInventory());
				const windows = await worker.clients.matchAll({
					type: 'window',
					includeUncontrolled: true
				});
				const app = windows.filter((client) => client.url.startsWith(scope));
				if (!app.some((client) => client.id === sender.id)) return port.postMessage('retry');
				if (app.some((client) => client.id !== sender.id)) return port.postMessage('blocked');
				await worker.skipWaiting();
			})()
				.catch(() => port.postMessage('retry'))
				.finally(() => port.close())
		);
		return;
	}
	if (event.data === 'check-offline') {
		event.waitUntil(
			(async () => {
				try {
					const status = { ...(await availability(await getInventory())), busy: !!preparation };
					port.postMessage(
						complete(status) || preparation
							? status
							: { ...status, error: 'Some files are missing. Connect and finish the download.' }
					);
				} catch {
					port.postMessage({
						...emptyStatus,
						error: 'Could not check offline files. Connect and try again.'
					});
				} finally {
					port.close();
				}
			})()
		);
		return;
	}
	if (event.data !== 'prepare-offline') return;
	listeners.add(port);
	if (preparation && latest.busy) port.postMessage(latest);
	preparation ??= prepare().finally(() => {
		preparation = undefined;
	});
	event.waitUntil(
		preparation.then((status) => {
			port.postMessage(status);
			listeners.delete(port);
			port.close();
		})
	);
});

worker.addEventListener('fetch', (event) => {
	const file = lookupFile(event.request, scope);
	if (!file) return;
	event.respondWith(
		(async () => {
			try {
				const release = await getInventory();
				const app = release.app.find((entry) => entry.file === file);
				const asset =
					app ?? [...release.reader, ...release.books].find((entry) => entry.file === file);
				if (asset) {
					const hit = await caches.match(assetKey(scope, asset), {
						cacheName: app ? names.shell : names.rules
					});
					if (hit) return hit;
					if (!app && preparation) {
						const rules = await caches.open(names.rules);
						await ensureRule(asset, rules);
						const prepared = await rules.match(assetKey(scope, asset));
						if (prepared) return prepared;
					}
				}
			} catch {
				// A missing inventory must leave ordinary online navigation available.
			}
			return fetch(event.request);
		})()
	);
});
