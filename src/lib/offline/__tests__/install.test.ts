import { expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
import { installController } from '../install';

function fixture(standalone = false, userAgent = 'test') {
	const events = Object.assign(new EventTarget(), {
		navigator: { userAgent },
		matchMedia: () => Object.assign(new EventTarget(), { matches: standalone })
	});
	const controller = installController();
	const stop = controller.listen(events as unknown as Window);
	const prompt = vi.fn(async () => ({ outcome: 'dismissed' }));
	const offer = () =>
		events.dispatchEvent(
			Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt })
		);
	return { controller, events, prompt, offer, stop };
}
it('consumes one invitation once and waits for another after dismissal', async () => {
	const { controller, events, prompt, offer, stop } = fixture();
	expect(offer()).toBe(false);
	expect(get(controller.mode)).toBe('available');
	await Promise.all([controller.install(), controller.install()]);
	expect(prompt).toHaveBeenCalledTimes(1);
	expect(get(controller.mode)).toBe('browser');
	offer();
	events.dispatchEvent(new Event('appinstalled'));
	await controller.install();
	expect(get(controller.mode)).toBe('installed');
	expect(prompt).toHaveBeenCalledTimes(1);
	stop();
	expect(offer()).toBe(true);
});
it('distinguishes iPhone Safari and standalone without a browser prompt', () => {
	expect(get(fixture(false, 'iPhone').controller.mode)).toBe('iphone');
	const { controller, offer } = fixture(true, 'iPhone');
	offer();
	expect(get(controller.mode)).toBe('installed');
});
