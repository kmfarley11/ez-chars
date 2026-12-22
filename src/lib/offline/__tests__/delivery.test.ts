import { afterEach, it, expect, vi } from 'vitest';
import {
	assetKey,
	cacheNames,
	lookupFile,
	prepareFiles,
	readDownload,
	readiness,
	resetEmptyShell,
	retiredShells,
	sharedTransfers,
	verifyFile
} from '../delivery';
import { describeFile } from '../build-inventory.js';
import { offlineEnabled, startOffline } from '../client';

it('never starts live downloads in the unit host', () => {
	expect(offlineEnabled).toBe(false);
	expect(startOffline()).toBeUndefined();
});

const scope = 'https://example.test/ez-chars/';
const request = (url: string, mode: RequestMode = 'navigate', method = 'GET') =>
	lookupFile({ url, method, mode }, scope);
const bytes = new TextEncoder().encode('a file');
const file = describeFile('book.pdf', bytes);

it('recreates only an empty failed install and preserves partial downloads', async () => {
	const candidate = cacheNames(scope, 'B').shell;
	const keys = vi.fn(async () => [new Request(scope)]);
	const storage = {
		has: vi.fn(async () => false),
		open: vi.fn(async () => ({ keys })),
		delete: vi.fn(async () => true)
	};
	await resetEmptyShell(storage, candidate);
	expect(storage.open).not.toHaveBeenCalled();
	storage.has.mockResolvedValue(true);
	await resetEmptyShell(storage, candidate);
	expect(storage.delete).not.toHaveBeenCalled();
	keys.mockResolvedValue([]);
	await resetEmptyShell(storage, candidate);
	expect(storage.delete).toHaveBeenCalledExactlyOnceWith(candidate);
});

async function checkResponse(input: Response, asset = file) {
	const result = await readDownload(scope + asset.file, vi.fn(), asset.size, async () => input);
	await verifyFile(result.response, result.bytes, asset);
}

afterEach(() => {
	vi.useRealTimers();
});

it('aborts an unresponsive server before headers arrive', async () => {
	vi.useFakeTimers();
	const response = readDownload(
		scope,
		vi.fn(),
		100,
		async (_, init) =>
			new Promise<Response>((_, reject) => {
				init?.signal?.addEventListener('abort', () => reject(new Error('idle')));
			})
	);
	const rejected = expect(response).rejects.toThrow('idle');
	await vi.advanceTimersByTimeAsync(45_000);
	await rejected;
	expect(vi.getTimerCount()).toBe(0);
});

it('extends the deadline only for real bytes and aborts after 45 seconds of silence', async () => {
	vi.useFakeTimers();
	const progress = vi.fn();
	let body!: ReadableStreamDefaultController<Uint8Array>;
	const pending = readDownload(
		scope,
		progress,
		100,
		async (_, init) =>
			new Response(
				new ReadableStream<Uint8Array>({
					start(controller) {
						body = controller;
						init?.signal?.addEventListener('abort', () => controller.error(new Error('idle')));
					}
				})
			)
	);
	const rejected = expect(pending).rejects.toThrow('idle');
	for (let i = 0; i < 4; i++) {
		await vi.advanceTimersByTimeAsync(40_000);
		body.enqueue(bytes);
		await vi.advanceTimersByTimeAsync(0);
		expect(progress).toHaveBeenCalledTimes(i + 2);
	}
	await vi.advanceTimersByTimeAsync(44_999);
	body.enqueue(new Uint8Array());
	await vi.advanceTimersByTimeAsync(1);
	await rejected;
	expect(vi.getTimerCount()).toBe(0);
});

it('preserves the original response for caching and removes the idle timer on completion', async () => {
	vi.useFakeTimers();
	const result = await readDownload(scope, vi.fn(), file.size, async () => new Response(bytes));
	expect(new Uint8Array(result.bytes)).toEqual(bytes);
	expect(await result.response.text()).toBe('a file');
	expect(vi.getTimerCount()).toBe(0);
});

it('normalizes only the cache lookup for known sheet links', () => {
	expect(request(scope + '?x=1')).toBe('index.html');
	for (const id of ['one', 'two', 'missing']) {
		for (const route of ['5e', '5e2024', 'shadowdark']) {
			expect(request(scope + 'charsheets/' + route + '?id=' + id)).toBe(
				'charsheets/' + route + '.html'
			);
		}
	}
	expect(request(scope + 'unknown?id=x')).toBe('unknown?id=x');
	expect(request(scope + 'charsheets/5e?id=x', 'cors')).toBe('charsheets/5e?id=x');
	expect(request(scope + 'file.js?q=1')).toBe('file.js?q=1');
	expect(request(scope, 'navigate', 'POST')).toBeUndefined();
	expect(request('https://example.test/another/')).toBeUndefined();
	expect(request('https://elsewhere.test/ez-chars/')).toBeUndefined();
});
it('rejects a module served as plain text even with correct bytes', async () => {
	const module = describeFile('module.mjs', bytes);
	const response = (type: string) => new Response(bytes, { headers: { 'Content-Type': type } });
	await expect(checkResponse(response('text/plain'), module)).rejects.toThrow('media type');
	await expect(
		checkResponse(response('text/javascript; charset=utf-8'), module)
	).resolves.toBeUndefined();
});
it('isolates releases and sibling sites', () => {
	const a = cacheNames(scope, 'A');
	const b = cacheNames(scope, 'B');
	expect(a.shell).not.toBe(b.shell);
	expect(a.rules).toBe(b.rules);
	expect(a.rules).not.toBe(cacheNames(scope + 'else/', 'A').rules);
	expect(assetKey(scope, file)).not.toBe(assetKey(scope, { ...file, digest: 'changed' }));
});
it('rejects an incomplete install and retries only the missing file', async () => {
	const second = { ...file, file: 'other.pdf' };
	const saved = new Map<string, Response>();
	const cache = {
		match: async (key: RequestInfo | URL) => saved.get(String(key)),
		put: async (key: RequestInfo | URL, res: Response) => {
			saved.set(String(key), res);
		}
	};
	const get = vi
		.fn(async () => new Response(bytes))
		.mockResolvedValueOnce(new Response(bytes))
		.mockRejectedValueOnce(new TypeError('offline'));
	const install = () => prepareFiles([file, second], cache, scope, 1, vi.fn(), get);
	await expect(install()).rejects.toThrow('offline');
	expect(saved.size).toBe(1);
	await install();
	expect(saved.size).toBe(2);
	expect(get).toHaveBeenCalledTimes(3);
});
it.each([
	new Response('sign in'),
	new Response('a fil!'),
	new Response('a'),
	new Response(bytes, { status: 206 }),
	new Response(bytes, { status: 404 })
])('rejects invalid content', async (response) => {
	await expect(checkResponse(response)).rejects.toThrow();
});

it('reconstructs both readiness flags after restart and downgrades only affected files', () => {
	const shell = { ...file, file: 'index.html' };
	const support = { ...file, file: 'pdf.mjs' };
	const second = { ...file, file: 'other.pdf' };
	const release = { version: 'A', app: [shell], reader: [support], books: [file, second] };
	const keys = (assets: (typeof file)[]) => new Set(assets.map((asset) => assetKey(scope, asset)));
	const status = (items: (typeof file)[]) => readiness(release, scope, keys([shell]), keys(items));
	expect(status([support, file, second])).toEqual({ app: true, srd51: true, srd521: true });
	expect(status([file, second])).toEqual({ app: true, srd51: false, srd521: false });
	expect(status([support, file])).toEqual({ app: true, srd51: true, srd521: false });
	expect(status([support, second])).toEqual({ app: true, srd51: false, srd521: true });
	expect(
		readiness(
			{ ...release, reader: [{ ...support, digest: 'changed' }] },
			scope,
			keys([shell]),
			keys([support, file, second])
		).srd51
	).toBe(false);
	expect(
		readiness(
			{ ...release, books: [file, { ...second, digest: 'changed' }] },
			scope,
			keys([shell]),
			keys([support, file, second])
		)
	).toEqual({ app: true, srd51: true, srd521: false });
});

it('joins concurrent preparations and releases refused writes for a later retry', async () => {
	const share = sharedTransfers();
	const put = vi.fn().mockRejectedValueOnce(new Error('quota')).mockResolvedValueOnce(undefined);
	const get = vi.fn(async () => new Response(bytes));
	const request = () =>
		share(file.file, () =>
			prepareFiles([file], { match: async () => undefined, put }, scope, 1, vi.fn(), get)
		);
	const first = request();
	expect(request()).toBe(first);
	await expect(first).rejects.toThrow('quota');
	await request();
	expect(get).toHaveBeenCalledTimes(2);
	expect(put).toHaveBeenCalledTimes(2);
});

it('retires only older shells from the active scope', () => {
	const old = cacheNames(scope, 'A');
	const current = cacheNames(scope, 'B');
	const sibling = cacheNames(scope + 'dl-proof/', 'A');
	expect(
		retiredShells(
			[old.shell, old.rules, current.shell, sibling.shell, sibling.rules, 'other'],
			scope,
			'B'
		)
	).toEqual([old.shell]);
});
