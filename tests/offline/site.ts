import { createServer } from 'node:http';
import { once } from 'node:events';
import { test as base } from '@playwright/test';
import { basePath, preview } from './preview';

async function launch() {
	const { respond, requests, transfers, failures, network } = preview();
	const server = createServer(respond);
	server.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const address = server.address();
	if (!address || typeof address === 'string') throw new Error('No preview port');
	return {
		home: 'http://127.0.0.1:' + address.port + basePath,
		requests,
		transfers,
		network,
		failures,
		close: () => {
			server.close();
			server.closeAllConnections();
		}
	};
}

export const test = base.extend<{ site: Awaited<ReturnType<typeof launch>> }>({
	site: async ({}, use) => {
		const site = await launch();
		try {
			await use(site);
		} finally {
			site.close();
		}
	}
});
