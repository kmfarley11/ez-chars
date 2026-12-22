import { resolve } from '$app/paths';
import { watchUpdates, checkForUpdates, applyUpdate, updatePhase } from './updates';
import { installation } from './install';
import { writable } from 'svelte/store';
import { emptyStatus, type OfflineStatus, type PreparationMessage } from './delivery';

export const offlineEnabled = import.meta.env.PROD && import.meta.env.OFFLINE_BUILD === true;
export const offlineSupported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
export const offlineStatus = writable<OfflineStatus>(emptyStatus);
let registrationScope: ServiceWorkerRegistration | undefined;
let stopWatching: (() => void) | undefined;
const scopeUrl = () => new URL(resolve('/').replace(/\/?$/, '/'), location.origin);
function observe(registration: ServiceWorkerRegistration) {
	if (registration.scope !== scopeUrl().href || registrationScope === registration) return;
	stopWatching?.();
	registrationScope = registration;
	stopWatching = watchUpdates(registration);
}
export function checkUpdate() {
	if (registrationScope) void checkForUpdates(registrationScope);
	else updatePhase.set('failed');
}
export function reloadUpdate() {
	if (registrationScope) applyUpdate(registrationScope);
}
let pending: Promise<void> | undefined;

async function activeWorker() {
	const scope = scopeUrl();
	const controller = navigator.serviceWorker.controller;
	if (controller?.scriptURL === new URL('service-worker.js', scope).href) return controller;
	const registration = await navigator.serviceWorker.register(new URL('service-worker.js', scope), {
		scope: scope.href,
		type: 'module'
	});
	const current = registration.active ?? registration.installing ?? registration.waiting;
	if (!current) throw new Error('Worker unavailable');
	if (current.state !== 'activated') {
		await new Promise<void>((resolve, reject) => {
			const check = () => {
				if (current.state !== 'activated' && current.state !== 'redundant') return;
				current.removeEventListener('statechange', check);
				if (current.state === 'activated') resolve();
				else reject(new Error('Incomplete installation'));
			};
			current.addEventListener('statechange', check);
			check();
		});
	}
	observe(registration);
	return current;
}

// Recheck saved files without implicitly retrying when the player opens the dialog.
export async function refreshOffline() {
	if (!offlineEnabled || !offlineSupported || pending) return;
	const registration = await navigator.serviceWorker.getRegistration().catch(() => undefined);
	const worker = registration?.active;
	if (!worker || pending || registration?.scope !== scopeUrl().href) return;
	const { port1, port2 } = new MessageChannel();
	const timeout = setTimeout(() => port1.close(), 10000);
	port1.onmessage = (event: MessageEvent<OfflineStatus>) => {
		clearTimeout(timeout);
		port1.close();
		if (pending) return;
		if (event.data.busy) downloadAll();
		else offlineStatus.set(event.data);
	};
	worker.postMessage('check-offline', [port2]);
}

async function prepare() {
	offlineStatus.update((status) => ({ ...status, busy: true, error: undefined }));
	try {
		const worker = await activeWorker();
		const { port1, port2 } = new MessageChannel();
		let timeout: ReturnType<typeof setTimeout> | undefined;
		try {
			await new Promise<void>((resolve, reject) => {
				function resetTimeout() {
					clearTimeout(timeout);
					timeout = setTimeout(() => reject(new Error('Worker did not respond')), 120_000);
				}
				resetTimeout();
				port1.onmessage = (event: MessageEvent<PreparationMessage>) => {
					resetTimeout();
					if (event.data === 'progress') return;
					offlineStatus.set(event.data);
					if (!event.data.busy) resolve();
				};
				worker.postMessage('prepare-offline', [port2]);
			});
		} finally {
			clearTimeout(timeout);
			port1.close();
		}
	} catch {
		offlineStatus.update((status) => ({
			...status,
			busy: false,
			error: 'Setup interrupted. Reconnect and try again.'
		}));
	}
}

export function downloadAll() {
	if (!offlineEnabled || !offlineSupported) return;
	pending ??= prepare().finally(() => {
		pending = undefined;
	});
}

export function startOffline() {
	if (!offlineEnabled) return;
	if (!offlineSupported) {
		offlineStatus.set({
			...emptyStatus,
			error: 'Offline setup needs a supported browser and a secure connection.'
		});
		return;
	}
	const stopInstall = installation.listen(window);
	let closed = false;
	if (navigator.serviceWorker.controller) {
		void navigator.serviceWorker
			.getRegistration(scopeUrl().href)
			.then((reg) => {
				if (!reg || closed || reg.scope !== scopeUrl().href) return;
				observe(reg);
				if (navigator.onLine) return checkForUpdates(reg);
			})
			.catch(() => {
				/* Keep the active offline release. */
			});
	}
	if (document.readyState === 'complete') downloadAll();
	else window.addEventListener('load', downloadAll, { once: true });
	function resume() {
		if (pending) void pending.then(downloadAll);
		else downloadAll();
	}
	function visible() {
		if (document.visibilityState === 'visible') void refreshOffline();
	}
	document.addEventListener('visibilitychange', visible);
	window.addEventListener('online', resume);
	return () => {
		closed = true;
		stopWatching?.();
		registrationScope = undefined;
		stopInstall();
		window.removeEventListener('load', downloadAll);
		window.removeEventListener('online', resume);
		document.removeEventListener('visibilitychange', visible);
	};
}
