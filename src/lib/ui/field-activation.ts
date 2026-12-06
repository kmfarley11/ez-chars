import type { Attachment } from 'svelte/attachments';

export function detailValueHint(label?: string) {
	return label ? `Select ${label} to view details` : undefined;
}

export function supportsRuntimeFieldActivation(kind: string, writable: boolean) {
	return writable && (kind === 'text' || kind === 'multiline' || kind === 'number');
}

type PointerSample = Pick<
	PointerEvent,
	'pointerId' | 'clientX' | 'clientY' | 'pointerType' | 'timeStamp'
>;

// Small touch jitter is normal. Leave a held touch to native selection even on
// browsers that deliver its contextmenu after pointerup.
export function isFieldTap(start: PointerSample, current: PointerSample) {
	return (
		start.pointerId === current.pointerId &&
		Math.hypot(current.clientX - start.clientX, current.clientY - start.clientY) <= 6 &&
		(start.pointerType === 'mouse' || current.timeStamp - start.timeStamp < 500)
	);
}

// The neighboring Edit button supplies keyboard and assistive-technology activation.
// This attachment adds pointer access to plain, natively selectable text.
export function activateReading(activate: () => void): Attachment<HTMLElement> {
	return (node) => {
		const listeners = new AbortController();
		const options = { signal: listeners.signal };
		let down: PointerEvent | undefined;
		let completed = false;
		const cancel = () => {
			down = undefined;
			completed = false;
		};
		const independentControl = (event: Event) => {
			const control =
				event.target instanceof Element
					? event.target.closest(
							'button, a[href], input, select, textarea, label, summary, [popover]'
						)
					: null;
			return !!control && node.contains(control);
		};
		const track = (event: PointerEvent) => {
			if (down && !isFieldTap(down, event)) cancel();
		};
		node.addEventListener(
			'pointerdown',
			(event) => {
				cancel();
				if (event.isPrimary && event.button === 0 && !independentControl(event)) down = event;
			},
			options
		);
		node.addEventListener('pointermove', track, options);
		node.addEventListener(
			'pointerup',
			(event) => {
				track(event);
				completed = !!down;
				down = undefined;
			},
			options
		);
		node.addEventListener('pointercancel', cancel, options);
		node.addEventListener(
			'pointerleave',
			() => {
				if (down) cancel();
			},
			options
		);
		node.addEventListener('contextmenu', cancel, options);
		node.addEventListener('dragstart', cancel, options);
		node.addEventListener(
			'click',
			(event) => {
				const deliberate = completed;
				cancel();
				if (!deliberate || independentControl(event)) return;
				const selection = node.ownerDocument.getSelection();
				if (selection && !selection.isCollapsed) {
					for (let i = 0; i < selection.rangeCount; i++) {
						if (selection.getRangeAt(i).intersectsNode(node)) return;
					}
				}
				activate();
			},
			options
		);
		return () => listeners.abort();
	};
}
