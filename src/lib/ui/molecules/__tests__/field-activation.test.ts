import { describe, expect, it } from 'vitest';
import { isFieldTap, supportsRuntimeFieldActivation } from '$lib/ui/field-activation';

describe('selectable field activation', () => {
	const touch = { pointerId: 1, clientX: 30, clientY: 15, pointerType: 'touch', timeStamp: 100 };
	it('allows small touch jitter and reserves holds, drags and second pointers for the browser', () => {
		expect(isFieldTap(touch, { ...touch, clientX: 32, timeStamp: 180 })).toBe(true);
		expect(isFieldTap(touch, { ...touch, timeStamp: 800 })).toBe(false);
		expect(isFieldTap(touch, { ...touch, clientY: 30 })).toBe(false);
		expect(isFieldTap(touch, { ...touch, pointerId: 2 })).toBe(false);
	});
	it.each(['number', 'text', 'multiline'])(
		'enables a writable %s even when its value is absent',
		(kind) => {
			expect(supportsRuntimeFieldActivation(kind, true)).toBe(true);
			expect(supportsRuntimeFieldActivation(kind, false)).toBe(false);
		}
	);
	it.each(['boolean', 'select'])('preserves the native %s interaction', (kind) => {
		expect(supportsRuntimeFieldActivation(kind, true)).toBe(false);
	});
});
