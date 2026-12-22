import { writable } from 'svelte/store';

export type InstallMode = 'browser' | 'available' | 'installed' | 'iphone';
interface Prompt extends Event {
	prompt(): Promise<unknown>;
}

export function installController() {
	const mode = writable<InstallMode>('browser');
	let invitation: Prompt | undefined;
	function listen(host: Window) {
		const navigator = host.navigator;
		const standalone = host.matchMedia('(display-mode: standalone)');
		const iphone =
			/iPhone|iPad|iPod/.test(navigator.userAgent) ||
			(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
		const normal = iphone ? 'iphone' : 'browser';
		function installed() {
			invitation = undefined;
			mode.set('installed');
		}
		function sync() {
			if (standalone.matches || ('standalone' in navigator && navigator.standalone)) installed();
			else mode.set(invitation ? 'available' : normal);
		}
		function offer(event: Event) {
			if (!('prompt' in event) || typeof event.prompt !== 'function') return;
			event.preventDefault();
			invitation = event as Prompt;
			sync();
		}
		sync();
		host.addEventListener('beforeinstallprompt', offer);
		host.addEventListener('appinstalled', installed);
		standalone.addEventListener('change', sync);
		return () => {
			invitation = undefined;
			host.removeEventListener('beforeinstallprompt', offer);
			host.removeEventListener('appinstalled', installed);
			standalone.removeEventListener('change', sync);
		};
	}
	async function install() {
		const current = invitation;
		if (!current) return;
		invitation = undefined;
		mode.set('browser');
		try {
			await current.prompt();
		} catch {
			/* Expired invitations cannot be reused. */
		}
	}
	return { mode: { subscribe: mode.subscribe }, listen, install };
}

export const installation = installController();
