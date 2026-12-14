<script>
	import NavButton from '$lib/components/NavButton.svelte';
	import HomeIcon from '$lib/ui/atoms/home-icon.svelte';

	let { shadingVariant = 'light' } = $props();
</script>

<NavButton href="/" title="Go home" ariaLabel="Go to home page" text="" {shadingVariant}>
	<HomeIcon
		classes="inline-block h-6 w-6 stroke-current"
		fill={shadingVariant === 'dark' ? '#ffffff' : '#000000'}
	/>
</NavButton>
