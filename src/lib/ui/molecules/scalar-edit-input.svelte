<script lang="ts">
	import WrappingTextInput from '../atoms/wrapping-text-input.svelte';
	import type { SmallEditField } from '$lib/utils/smallEdit';
	interface Props {
		label: string;
		kind: SmallEditField['kind'];
		value: string | boolean;
		options?: Array<string>;
		wrapText?: boolean;
		allowUnset?: boolean;
		presentation?: 'focused' | 'structured';
		// eslint-disable-next-line no-unused-vars
		onChange: (value: string | boolean, badInput?: boolean) => void;
	}
	let {
		label,
		kind,
		value,
		options = [],
		presentation = 'focused',
		wrapText = false,
		allowUnset = false,
		onChange
	}: Props = $props();
</script>

{#if kind === 'boolean' && !allowUnset}
	<label class="touch-target flex cursor-pointer items-center gap-2">
		<input
			class="theme-input h-4 w-4 rounded border"
			type="checkbox"
			aria-label={label}
			checked={value === true}
			onchange={(event) => onChange(event.currentTarget.checked)}
		/>
		<span
			class:theme-text-muted={presentation === 'structured'}
			class:text-xs={presentation === 'structured'}
		>
			{presentation === 'structured' ? 'Enabled' : label}
		</span>
	</label>
{:else if wrapText && (kind === 'text' || kind === 'multiline')}
	<WrappingTextInput
		{label}
		value={String(value)}
		singleLine={kind === 'text'}
		onchange={onChange}
	/>
{:else if kind === 'multiline'}
	<textarea
		aria-label={label}
		class="theme-input w-full rounded-md border px-2 py-1 text-base {presentation === 'structured'
			? 'font-mono md:text-sm'
			: ''}"
		rows={presentation === 'structured' ? 5 : 4}
		value={String(value)}
		oninput={(event) => onChange(event.currentTarget.value)}></textarea>
{:else if kind === 'select' || kind === 'boolean'}
	<select
		aria-label={label}
		class="theme-input w-full rounded-md border px-2 py-1 text-base {presentation === 'structured'
			? 'md:text-sm'
			: 'touch-target'}"
		value={String(value)}
		onchange={(event) => {
			const raw = event.currentTarget.value;
			onChange(kind === 'boolean' && raw !== '' ? raw === 'true' : raw);
		}}
	>
		{#if (allowUnset || value === '') && !options.includes('')}<option
				value=""
				disabled={!allowUnset}
			>
				Not set
			</option>{/if}
		{#if kind === 'boolean'}
			<option value="true">Yes</option><option value="false">No</option>
		{:else}
			{#each options as option (option)}<option value={option}>{option}</option>{/each}
		{/if}
	</select>
{:else}
	<input
		aria-label={label}
		class="theme-input w-full min-w-0 rounded-md border px-2 py-1 text-base {presentation ===
		'structured'
			? 'md:text-sm'
			: 'touch-target'}"
		type={kind === 'number' ? 'number' : 'text'}
		step={kind === 'number' ? (presentation === 'structured' ? '1' : 'any') : undefined}
		value={String(value)}
		oninput={(event) => onChange(event.currentTarget.value, event.currentTarget.validity.badInput)}
	/>
{/if}
