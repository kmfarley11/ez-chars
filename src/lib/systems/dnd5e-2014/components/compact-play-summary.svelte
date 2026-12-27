<script lang="ts">
	import BaseButton from '$lib/ui/atoms/base-button.svelte';

	let {
		isPlay,
		identityLine,
		onEditIdentity,
		onSelectView
	}: {
		isPlay: boolean;
		identityLine: string;
		onEditIdentity: () => void;
		// eslint-disable-next-line no-unused-vars
		onSelectView: (play: boolean) => void;
	} = $props();
</script>

<div
	class="theme-grid-layer flex flex-wrap items-center gap-1 rounded-lg border px-2 py-1 text-sm"
	style="--grid-layer-depth:1"
>
	{#if isPlay}
		<p class="min-w-0 flex-auto font-medium wrap-anywhere">{identityLine}</p>
		<BaseButton size="sm" onclick={onEditIdentity}>Edit identity →</BaseButton>
	{/if}
	<div role="group" aria-label="Sheet layout mode" class="ml-auto flex flex-wrap gap-1">
		<BaseButton
			size="sm"
			ariaPressed={isPlay}
			shadingVariant={isPlay ? 'dark' : 'light'}
			onclick={() => onSelectView(true)}
		>
			Play
		</BaseButton>
		<BaseButton
			size="sm"
			ariaPressed={!isPlay}
			shadingVariant={!isPlay ? 'dark' : 'light'}
			onclick={() => onSelectView(false)}
		>
			Full sheet
		</BaseButton>
	</div>
</div>
