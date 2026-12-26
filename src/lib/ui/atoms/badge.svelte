<script lang="ts">
	interface Props {
		label: string;
	}

	let { label }: Props = $props();
</script>

<span
	class="theme-text-muted inline-block max-w-full rounded border px-1 align-middle text-[10px] leading-tight tracking-wide uppercase wrap-anywhere"
>
	{label}
</span>
