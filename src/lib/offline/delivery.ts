export type Asset = { file: string; kind: string; size: number; digest: string };
export type Inventory = { version: string; app: Asset[]; reader: Asset[]; books: Asset[] };
export type OfflineStatus = {
	app: boolean;
	srd51: boolean;
	srd521: boolean;
	busy: boolean;
	error?: string;
};
export type PreparationMessage = OfflineStatus | 'progress';

// Keep the original response (including its URL and headers) for Cache Storage.
// The copy used for verification also tells us when the connection stops moving.
export async function readDownload(
	url: string,
	onProgress: () => void,
	maxBytes: number,
	request: typeof fetch = fetch
) {
	const controller = new AbortController();
	const abort = () => controller.abort();
	let timeout = setTimeout(abort, 45_000);
	function progress() {
		clearTimeout(timeout);
		timeout = setTimeout(abort, 45_000);
		onProgress();
	}
	try {
		const response = await request(url, {
			cache: 'no-store',
			redirect: 'error',
			signal: controller.signal
		});
		if (
			!response.body ||
			response.status !== 200 ||
			response.redirected ||
			response.headers.has('content-range')
		)
			throw new Error('Expected full file');
		progress();
		let received = 0;
		const stream = response.clone().body!.pipeThrough(
			new TransformStream<Uint8Array, Uint8Array>({
				transform(chunk, output) {
					if (!chunk.byteLength) return;
					received += chunk.byteLength;
					if (received > maxBytes) throw new Error('Unexpected download size');
					progress();
					output.enqueue(chunk);
				}
			})
		);
		const bytes = await new Response(stream).arrayBuffer();
		return { response, bytes };
	} catch (error) {
		controller.abort();
		throw error;
	} finally {
		clearTimeout(timeout);
	}
}

// A matching digest cannot make a wrongly served module executable.
const mediaTypes = new Map([
	['html', ['text/html']],
	['js', ['application/javascript', 'text/javascript']],
	['mjs', ['application/javascript', 'text/javascript']],
	['css', ['text/css']]
]);

export function cacheNames(scope: string, version: string) {
	const prefix = 'ez-chars:' + new URL(scope).pathname;
	return { shell: prefix + 'app:' + version, rules: prefix + 'rules' };
}

// Only the four public navigations can ignore a query. Preserve the original request URL.
export function lookupFile(request: Pick<Request, 'url' | 'mode' | 'method'>, scope: string) {
	if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
	const path = request.url.slice(scope.length);
	if (request.mode === 'navigate') {
		const route = path.split(/[?#]/, 1)[0];
		if (route === '') return 'index.html';
		if (/^charsheets\/(5e|5e2024|shadowdark)$/.test(route)) return route + '.html';
	}
	return path;
}

export async function verifyFile(response: Response, bytes: ArrayBuffer, asset: Asset) {
	const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
	const expected = mediaTypes.get(asset.kind);
	if (expected && !expected.includes(type ?? '')) throw new Error('Unexpected media type');
	if (bytes.byteLength !== asset.size) throw new Error('Incomplete download');
	if ((await digestOf(bytes)) !== asset.digest) throw new Error('Unexpected download');
}

export async function digestOf(bytes: ArrayBuffer) {
	const hash = await crypto.subtle.digest('SHA-256', bytes);
	return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function assetKey(scope: string, asset: Asset) {
	return new URL(asset.file, scope).href + '?sha256=' + asset.digest;
}

// WebKit can leave an empty cache after a failed install that loses later writes.
// Never clear a partial download that still contains reusable files.
export async function resetEmptyShell(
	storage: Pick<CacheStorage, 'has' | 'delete'> & {
		open(name: string): Promise<Pick<Cache, 'keys'>>;
	},
	name: string
) {
	if (await storage.has(name)) {
		const cache = await storage.open(name);
		if (!(await cache.keys()).length) await storage.delete(name);
	}
}

export async function prepareFiles(
	files: Asset[],
	cache: Pick<Cache, 'match' | 'put'>,
	scope: string,
	concurrency: number,
	onProgress: () => void,
	request: typeof fetch = fetch
) {
	const remaining = files.values();
	async function run() {
		for (const asset of remaining) {
			const key = assetKey(scope, asset);
			if (await cache.match(key)) continue;
			const url = new URL(asset.file, scope).href;
			if (!url.startsWith(scope) || url !== scope + asset.file)
				throw new Error('Unexpected asset path');
			const { response, bytes } = await readDownload(url, onProgress, asset.size, request);
			await verifyFile(response, bytes, asset);
			await cache.put(key, response);
		}
	}
	// Finish outstanding writes before reporting a failure, so retries can reuse them.
	const results = await Promise.allSettled(Array.from({ length: concurrency }, run));
	const failed = results.find((result) => result.status === 'rejected');
	if (failed) throw failed.reason;
}

export const emptyStatus: OfflineStatus = { app: false, srd51: false, srd521: false, busy: false };
export function complete(status: OfflineStatus) {
	return status.app && status.srd51 && status.srd521;
}

export function readiness(
	release: Inventory,
	scope: string,
	shell: Set<string>,
	rules: Set<string>
) {
	const has = (asset: Asset) => rules.has(assetKey(scope, asset));
	const reader = release.reader.every(has);
	return {
		app: release.app.every((asset) => shell.has(assetKey(scope, asset))),
		srd51: reader && has(release.books[0]),
		srd521: reader && has(release.books[1])
	};
}

// Interactive reads and background preparation share the same verified write.
export function sharedTransfers() {
	const pending = new Map<string, Promise<void>>();
	return (key: string, start: () => Promise<void>) => {
		let transfer = pending.get(key);
		if (!transfer) {
			transfer = start().finally(() => pending.delete(key));
			pending.set(key, transfer);
		}
		return transfer;
	};
}

export function retiredShells(keys: string[], scope: string, version: string) {
	const prefix = cacheNames(scope, '').shell;
	return keys.filter((key) => key.startsWith(prefix) && key !== prefix + version);
}
