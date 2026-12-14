<script lang="ts">
	let { systemLabel, name }: { systemLabel: string; name?: string } = $props();
</script>

<header class="px-4 pt-1 wrap-anywhere">
	<p class="theme-text-muted text-sm">{systemLabel}</p>
	<h1 class="text-xl font-bold">{name?.trim() || 'Unnamed character'}</h1>
</header>
