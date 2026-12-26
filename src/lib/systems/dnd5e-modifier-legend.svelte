<script lang="ts">
	import type { Snippet } from 'svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import StatusIndicator from '$lib/ui/atoms/status-indicator.svelte';
	let { children }: { children: Snippet } = $props();
	const legendId = $props.id();
	let legendOpen = $state(false);
</script>

<div class="@container">
	<div
		class="flex flex-wrap items-center justify-end gap-x-1 @xs:grid @xs:grid-cols-[1fr_auto_1fr]"
	>
		<div class="grow basis-32 @xs:col-start-2 @xs:w-40">
			{@render children()}
		</div>
		<BaseButton
			size="sm"
			classes="justify-self-end gap-1 px-1.5 text-xs"
			ariaExpanded={legendOpen}
			ariaControls={legendId}
			onclick={() => (legendOpen = !legendOpen)}
		>
			<span aria-hidden="true">{legendOpen ? '▾' : '▸'}</span> Legend
		</BaseButton>
	</div>
</div>
<div id={legendId} hidden={!legendOpen}>
	<dl
		class="theme-text-muted mx-auto mt-2 grid w-fit grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 text-xs"
	>
		<dt class="font-semibold">Checks</dt>
		<dd class="flex flex-wrap items-center gap-x-3 gap-y-1">
			<span class="inline-flex items-center gap-1">
				<StatusIndicator mark="P" label="P" /> Proficient ×1
			</span>
			<span class="inline-flex items-center gap-1">
				<StatusIndicator mark="E" label="E" /> Expertise ×2 (skills only)
			</span>
		</dd>
		<dt class="font-semibold">Values</dt>
		<dd class="flex flex-wrap items-center gap-x-3 gap-y-1">
			<span class="inline-flex items-center gap-1">
				<StatusIndicator icon="pen-nib" label="Pen nib" /> Manual override
			</span>
			<span class="inline-flex items-center gap-1">
				<StatusIndicator icon="warning" label="Exclamation mark" /> Missing input
			</span>
		</dd>
	</dl>
	<p class="theme-text-muted mt-1 text-center text-xs">
		Missing scores count as 10 (+0). Missing bonuses count as +0. Tap any ability, save or skill
		name to inspect its breakdown and edit.
	</p>
</div>
