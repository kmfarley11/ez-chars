<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import './wrapping-text-content.css';
	let {
		label,
		value,
		singleLine = false,
		inputRef,
		onchange,
		onkeydown
	}: {
		label: string;
		value: string;
		singleLine?: boolean;
		inputRef?: Attachment<HTMLTextAreaElement>;
		// eslint-disable-next-line no-unused-vars
		onchange: (value: string) => void;
		// eslint-disable-next-line no-unused-vars
		onkeydown?: (event: KeyboardEvent) => void;
	} = $props();

	const flatten = (text: string) => text.replace(/\r\n|[\r\n]/g, ' ');
	function acceptInput(input: HTMLTextAreaElement) {
		if (singleLine && /[\r\n]/.test(input.value)) {
			// Paste, drop and dictation can insert line breaks without a key event.
			const start = flatten(input.value.slice(0, input.selectionStart)).length;
			const end = flatten(input.value.slice(0, input.selectionEnd)).length;
			input.value = flatten(input.value);
			input.setSelectionRange(start, end);
		}
		onchange(input.value);
	}
</script>

<div class="wrapper">
	<span class="wrapping-text-content" aria-hidden="true">{value}&#8203;</span>
	<textarea
		{@attach inputRef}
		rows="1"
		{value}
		aria-label={label}
		aria-multiline={singleLine ? 'false' : undefined}
		class="theme-input wrapping-text-content"
		onbeforeinput={(event) => {
			if (
				singleLine &&
				!event.isComposing &&
				['insertLineBreak', 'insertParagraph'].includes(event.inputType)
			)
				event.preventDefault();
		}}
		onkeydown={(event) => {
			if (singleLine && !event.isComposing && event.key === 'Enter') event.preventDefault();
			onkeydown?.(event);
		}}
		oninput={(event) => acceptInput(event.currentTarget)}
	></textarea>
</div>

<style>
	/* The mirror sizes wrapped lines, including an empty final line. */
	.wrapper {
		display: grid;
		position: relative;
		min-inline-size: 0;
	}
	.wrapper span {
		visibility: hidden;
	}
	.wrapper textarea {
		position: absolute;
		inset: 0;
		block-size: 100%;
		resize: none;
		border-color: var(--color-surface-border);
	}
</style>
