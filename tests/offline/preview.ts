import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { createServer } from 'node:https';
import type { RequestListener } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { siteBase, siteOutput } from '../../src/lib/offline/build-target.js';

const types: Record<string, string> = {
	'.js': 'text/javascript',
	'.mjs': 'text/javascript',
	'.css': 'text/css',
	'.html': 'text/html',
	'.wasm': 'application/wasm',
	'.pdf': 'application/pdf',
	'.webmanifest': 'application/manifest+json',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.json': 'application/json'
};

export const basePath = siteBase + '/';
const root = resolve(siteOutput);

export function preview() {
	const transfers: { file: string; bytes: number; at: number }[] = [];
	const failures = new Set<string>();
	const requests: string[] = [];
	const network = {
		candidate: false,
		badInventory: '' as '' | 'missing' | 'digest',
		beforeFile: undefined as ((file: string) => Promise<void>) | undefined,
		truncate: false,
		disconnected: false,
		captivePortal: false,
		pdfKbps: 0,
		stallPdf: false
	};
	const respond: RequestListener = async (req, res) => {
		if (network.disconnected) {
			req.socket.destroy();
			return;
		}
		const pathname = (req.url ?? '/').split('?', 1)[0];
		let file = pathname.slice(basePath.length) || 'index.html';
		if (/^charsheets\/(5e|5e2024|shadowdark)$/.test(file)) file += '.html';
		const directory = network.candidate ? resolve('dist/offline-candidate') : root;
		const path = resolve(directory, file);
		requests.push(file);
		await network.beforeFile?.(file);
		if (
			!pathname.startsWith(basePath) ||
			!/^[\w./-]+$/.test(file) ||
			!path.startsWith(directory + sep) ||
			failures.has(file)
		) {
			res.writeHead(404).end();
			return;
		}
		try {
			if (network.badInventory && file.startsWith('offline-')) {
				const data = JSON.parse(await readFile(path, 'utf8'));
				if (network.badInventory === 'missing')
					data.app = data.app.filter((a: { file: string }) => a.file !== 'charsheets/5e.html');
				else data.books[0].digest = '0'.repeat(64);
				res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(data));
				return;
			}
			const portal = network.captivePortal && file.endsWith('.pdf') && file.includes('5e2014');
			const bytes = portal ? Buffer.from('<html>Sign in</html>') : await readFile(path);
			if (network.truncate && file.endsWith('.pdf') && file.includes('5e2024')) {
				res.writeHead(200, { 'Content-Type': 'application/pdf' }).end(bytes.subarray(0, 1024));
				return;
			}
			res.writeHead(200, {
				'Content-Type': portal ? 'text/html' : (types[extname(file)] ?? 'application/octet-stream'),
				'Cache-Control': 'no-store'
			});
			if (file.endsWith('.pdf') && file.includes('5e2014') && network.stallPdf) {
				res.write(bytes.subarray(0, 1024));
				return; // Leave the response open until the worker aborts it.
			}
			if (file.endsWith('.pdf') && file.includes('5e2014') && network.pdfKbps) {
				const chunk = Math.ceil((network.pdfKbps * 1000) / 8 / 4);
				for (let offset = 0; offset < bytes.length; offset += chunk) {
					if (res.destroyed) return;
					res.write(bytes.subarray(offset, offset + chunk));
					await delay(250);
				}
				res.end();
			} else {
				res.end(bytes);
			}
			transfers.push({ file, bytes: bytes.length, at: performance.now() });
		} catch {
			res.writeHead(404).end();
		}
	};
	return { respond, network, requests, transfers, failures };
}

// Optional physical-device proof with an existing trusted test certificate.
if (import.meta.main) {
	const [host, certificate, key] = process.argv.slice(2);
	if (
		!host ||
		!certificate ||
		!key ||
		[certificate, key].some((file) => resolve(file).startsWith(root + sep))
	) {
		throw new Error('Supply a test hostname, certificate and key stored outside build/');
	}
	const { respond, transfers } = preview();
	const server = createServer(
		{ cert: await readFile(certificate), key: await readFile(key) },
		respond
	);
	server.listen(8443, host, () => console.info('Open https://' + host + ':8443' + basePath));
	server.on('request', (_req, res) => {
		res.once('finish', () => {
			const last = transfers.at(-1);
			if (res.statusCode !== 200 || !last) return;
			const total = transfers.reduce((sum, entry) => sum + entry.bytes, 0);
			console.info(Math.round(last.at - transfers[0].at), 'ms', total, 'bytes', last.file);
		});
	});
}
