import type { Attachment } from 'svelte/attachments';

const hoverDelay = 120;
let nextHint = 0;

// A top-layer hint can escape clipped values and stay above a modal dialog.
export function hoverHint(message?: string): Attachment<HTMLElement> | undefined {
	if (!message) return;
	return (node) => {
		const doc = node.ownerDocument;
		const win = doc.defaultView!;
		const listeners = new AbortController();
		const options = { signal: listeners.signal };
		let timer: number | undefined;
		let hint: HTMLElement | undefined;
		let visibleListeners: AbortController | undefined;

		function dismiss() {
			win.clearTimeout(timer);
			timer = undefined;
			visibleListeners?.abort();
			if (!hint) return;
			const ids = (node.getAttribute('aria-describedby') ?? '')
				.split(/\s+/)
				.filter((id) => id && id !== hint?.id);
			if (ids.length) node.setAttribute('aria-describedby', ids.join(' '));
			else node.removeAttribute('aria-describedby');
			hint.remove();
			hint = undefined;
		}

		function leave(event: PointerEvent) {
			const next = event.relatedTarget;
			if (next instanceof Node && (node.contains(next) || hint?.contains(next))) return;
			dismiss();
		}

		function show() {
			timer = undefined;
			if (hint || !node.isConnected) return;
			hint = doc.createElement('span');
			hint.id = `field-hover-hint-${++nextHint}`;
			hint.popover = 'manual';
			hint.setAttribute('role', 'tooltip');
			hint.className =
				'theme-panel fixed inset-auto m-0 w-max max-w-[min(24rem,95vw)] rounded border px-2 py-1 text-left text-sm font-normal normal-case leading-snug whitespace-pre-line shadow';
			hint.textContent = message!;
			node.after(hint);
			hint.showPopover();
			const anchor = node.getBoundingClientRect();
			const box = hint.getBoundingClientRect();
			hint.style.left =
				Math.max(0, Math.min(anchor.left, doc.documentElement.clientWidth - box.width)) + 'px';
			hint.style.top =
				Math.max(
					0,
					anchor.top >= box.height
						? anchor.top - box.height
						: Math.min(anchor.bottom, win.innerHeight - box.height)
				) + 'px';
			node.setAttribute(
				'aria-describedby',
				[node.getAttribute('aria-describedby'), hint.id].filter(Boolean).join(' ')
			);
			visibleListeners = new AbortController();
			const visible = { signal: visibleListeners.signal, capture: true };
			hint.addEventListener('pointerleave', leave, visible);
			doc.addEventListener(
				'keydown',
				(event) => {
					if (event.key === 'Escape') {
						event.preventDefault();
						event.stopPropagation();
						dismiss();
					}
				},
				visible
			);
			doc.addEventListener('scroll', dismiss, visible);
			win.addEventListener('resize', dismiss, visible);
		}

		node.addEventListener(
			'pointerenter',
			(event) => {
				if (event.pointerType !== 'touch' && !event.buttons && !hint)
					timer = win.setTimeout(show, hoverDelay);
			},
			options
		);
		node.addEventListener('pointerleave', leave, options);
		node.addEventListener('pointerdown', dismiss, options);
		node.addEventListener('pointercancel', dismiss, options);
		return () => {
			listeners.abort();
			dismiss();
		};
	};
}
