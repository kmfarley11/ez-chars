import { get, writable } from 'svelte/store';

export type UpdatePhase =
	| 'idle'
	| 'checking'
	| 'downloading'
	| 'current'
	| 'failed'
	| 'ready'
	| 'blocked'
	| 'applying'
	| 'retry';

export const updatePhase = writable<UpdatePhase>('idle');
export function canApply(phase: UpdatePhase) {
	return phase === 'ready' || phase === 'blocked' || phase === 'retry';
}

// Watch the browser's own update checks as well as explicit checks.
export function watchUpdates(registration: ServiceWorkerRegistration) {
	let candidate: ServiceWorker | null = null;
	function changed() {
		if (get(updatePhase) === 'applying') return;
		if (registration.waiting) updatePhase.set('ready');
		else if (candidate?.state === 'redundant') updatePhase.set('failed');
		else if (registration.installing) updatePhase.set('downloading');
	}
	function found() {
		candidate?.removeEventListener('statechange', changed);
		candidate = registration.installing;
		candidate?.addEventListener('statechange', changed);
		changed();
	}
	found();
	registration.addEventListener('updatefound', found);
	return () => {
		registration.removeEventListener('updatefound', found);
		candidate?.removeEventListener('statechange', changed);
	};
}

export async function checkForUpdates(registration: ServiceWorkerRegistration) {
	const phase = get(updatePhase);
	if (phase === 'checking' || phase === 'applying') return;
	if (registration.waiting) return updatePhase.set('ready');
	if (registration.installing) return updatePhase.set('downloading');
	updatePhase.set('checking');
	try {
		if (!navigator.onLine) throw new Error('Offline');
		await registration.update();
		if (get(updatePhase) !== 'checking') return;
		updatePhase.set(
			registration.waiting ? 'ready' : registration.installing ? 'downloading' : 'current'
		);
	} catch {
		updatePhase.set(registration.waiting ? 'ready' : 'failed');
	}
}

// Only a confirmed request may reload this page. A late activation after an
// error or timeout must never reload a player who has returned to editing.
export function applyUpdate(registration: ServiceWorkerRegistration) {
	const candidate = registration.waiting;
	if (!candidate || !canApply(get(updatePhase))) return;
	if (
		!window.confirm(
			'Update and reload this page? Unsaved changes will be lost. Cancel to save them first.'
		)
	)
		return;
	updatePhase.set('applying');
	const { port1, port2 } = new MessageChannel();
	const timeout = setTimeout(() => finish('retry'), 15000);
	function finish(result: 'retry' | 'blocked' | 'activated') {
		clearTimeout(timeout);
		port1.close();
		candidate?.removeEventListener('statechange', changed);
		if (result === 'activated') window.location.reload();
		else updatePhase.set(registration.waiting ? result : 'failed');
	}
	function changed() {
		if (candidate?.state === 'activated') finish('activated');
		else if (candidate?.state === 'redundant') finish('retry');
	}
	candidate.addEventListener('statechange', changed);
	port1.onmessage = (event) => finish(event.data === 'blocked' ? 'blocked' : 'retry');
	try {
		candidate.postMessage('apply-update', [port2]);
	} catch {
		finish('retry');
	}
}
