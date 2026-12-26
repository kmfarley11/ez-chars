<script module lang="ts">
	export interface TrayOptions {
		feedback?: 'instant' | 'reveal' | 'tumble';
		illustrated?: boolean;
		expanded?: 'never' | 'wide' | 'always';
		matchDie?: boolean;
		quantityControl?: boolean;
		reminder?: boolean;
	}
</script>

<script lang="ts">
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import IconPin from '$lib/ui/atoms/icon-pin.svelte';
	import DieArt from './die-art.svelte';
	import { dice, rollDice, type Die } from './roll';

	let {
		sample,
		feedback = 'tumble',
		illustrated = true,
		expanded = 'wide',
		matchDie = true,
		quantityControl = true,
		reminder = $bindable(true)
	}: TrayOptions & { sample?: () => number } = $props();

	const id = $props.id();
	let tray: HTMLDivElement;
	let trigger = $state<HTMLButtonElement>();
	const dieButtons = $state<Partial<Record<Die, HTMLButtonElement>>>({});
	let open = $state(false);
	let quantity = $state(1);
	let result = $state<ReturnType<typeof rollDice>>();
	let sequence = $state(0);
	let animate = $state(false);
	const count = $derived(quantityControl ? quantity : 1);

	function roll(die: Die) {
		result = rollDice(die, count, sample);
		sequence++;
		animate = true;
	}

	function clearResult() {
		if (!result) return;
		dieButtons[result.die]?.focus({ preventScroll: true });
		result = undefined;
		animate = false;
	}

	function syncTray(event: ToggleEvent) {
		open = event.newState === 'open';
		if (!open) {
			quantity = 1;
			animate = false;
		}
	}

	function closeTray() {
		tray.hidePopover();
		trigger?.focus({ preventScroll: true });
	}

	// Escape belongs to the open tray before any enclosing reading dialog.
	function dismiss(event: KeyboardEvent) {
		if (event.key !== 'Escape' || event.isComposing || !tray.matches(':popover-open')) return;
		event.preventDefault();
		closeTray();
	}
</script>

<svelte:window onkeydown={dismiss} />

{#snippet cross()}
	<svg
		viewBox="0 0 24 24"
		aria-hidden="true"
		class="size-5"
		stroke="currentColor"
		stroke-width="2.5"
		stroke-linecap="round"
	>
		<path d="M5 5 19 19M19 5 5 19" />
	</svg>
{/snippet}

<div class="dice-anchor">
	<BaseButton
		bind:buttonEl={trigger}
		popoverTarget={id}
		ariaControls={id}
		ariaExpanded={open}
		ariaLabel="Dice"
		title={open
			? 'Close dice tray'
			: reminder && result
				? `Roll dice. Last total ${result.total}`
				: 'Roll dice'}
		shadingVariant="dark"
		iconOnly
		size="lg"
		classes="relative rounded-xl shadow-md"
	>
		{#if open}
			{@render cross()}
		{:else}
			<svg viewBox="0 0 32 32" aria-hidden="true" class="size-7" fill="currentColor">
				<path
					d="M16 2 29 9V23L16 30 3 23V9ZM3 9 16 16 29 9M16 16V30"
					stroke="currentColor"
					stroke-linejoin="round"
					stroke-width="2"
					fill="none"
				/>
				<ellipse cx="16" cy="9" rx="2.5" ry="1.5" />
				<circle cx="7.5" cy="15" r="1.6" />
				<circle cx="11.5" cy="22.5" r="1.6" />
				<circle cx="25.5" cy="14.5" r="1.5" />
				<circle cx="22.5" cy="19.5" r="1.5" />
				<circle cx="19.5" cy="24.5" r="1.5" />
			</svg>
			{#if reminder && result}
				<span
					class="theme-dialog absolute -top-1 -right-1 rounded-full border px-1 text-xs tabular-nums"
				>
					{result.total}
				</span>
			{/if}
		{/if}
	</BaseButton>

	<div
		bind:this={tray}
		{id}
		class="dice-tray theme-dialog rounded-2xl border p-2 shadow-xl"
		data-expanded={expanded}
		popover="auto"
		onbeforetoggle={syncTray}
		role="group"
		aria-label="Dice tray"
	>
		<div class="result theme-grid-layer rounded-lg">
			<div role="status" aria-atomic="true" class="min-w-0 px-2 text-sm font-medium">
				{#if result}
					<span class="sr-only">Roll {sequence}. </span>
					<div class="summary flex items-center gap-1.5">
						{#key sequence}
							<span
								class={['jewel', { tumble: animate && feedback === 'tumble' }]}
								aria-hidden="true"
							>
								<DieArt die={matchDie ? result.die : 20} roll={sequence} />
							</span>
							<span>Rolled {result.faces.length > 1 ? result.faces.length : ''}d{result.die}</span>
							<BaseButton
								classes="relative -my-1 ml-auto min-w-11 shrink-0 border-0 bg-transparent! py-0 pr-5 pl-0 shadow-none ring-0"
								ariaLabel={`Pin result ${result.total}`}
								ariaPressed={reminder}
								title={reminder
									? 'Unpin result from the Dice button'
									: 'Pin result to the Dice button'}
								onclick={() => (reminder = !reminder)}
							>
								<strong
									class={[
										'text-3xl leading-none tabular-nums',
										{ reveal: animate && feedback === 'reveal' }
									]}
								>
									{result.total}
								</strong>
								<span
									class={[
										'absolute top-0 right-0 grid size-5 place-items-center rounded-full border',
										reminder ? 'theme-btn-dark' : 'theme-btn-light'
									]}
								>
									<IconPin classes={reminder ? 'size-3.5' : 'size-3.5 rotate-45'} />
								</span>
							</BaseButton>
						{/key}
					</div>
					{#if result.faces.length > 1}
						<span class="breakdown text-xs tabular-nums">
							{#if result.faces.length > 6}
								<span class="sr-only">{result.faces.join(' + ')}</span>
								<span class="grid max-w-40 grid-cols-5 gap-x-0.5 text-center" aria-hidden="true">
									{#each result.faces as face, index (index)}
										<span class="theme-muted-surface rounded">{face}</span>
									{/each}
								</span>
							{:else}
								{result.faces.join(' + ')}
							{/if}
						</span>
					{/if}
				{:else}
					<span class="summary row-span-2 flex items-center">Choose a die</span>
				{/if}
			</div>
			{#if result}
				<div class="result-actions">
					<BaseButton
						classes="min-h-11 border-0 bg-transparent! p-0 text-xs shadow-none ring-0"
						onclick={clearResult}
					>
						<span class="theme-btn-light rounded-full border px-3 py-1 leading-4">Clear</span>
					</BaseButton>
				</div>
			{/if}
		</div>
		<div class="dice grid grid-cols-4 gap-1.5">
			{#each dice as die (die)}
				<BaseButton
					bind:buttonEl={dieButtons[die]}
					classes={`${die === 20 && !quantityControl ? 'col-span-2' : ''} px-0 py-1`}
					shadingVariant={result?.die === die ? 'dark' : 'light'}
					ariaLabel={`Roll ${count > 1 ? count : ''}d${die}`}
					onclick={() => roll(die)}
				>
					{#if illustrated}
						<span class={['face', { selected: result?.die === die }]}>
							<DieArt {die} />
							<span>d{die}</span>
						</span>
					{:else}
						d{die}
					{/if}
				</BaseButton>
			{/each}
			{#if quantityControl}
				<div class={['relative rounded-lg', quantity > 1 ? 'theme-btn-dark' : 'theme-grid-layer']}>
					<select
						aria-label="Dice per roll"
						title="Dice per roll"
						bind:value={quantity}
						class="touch-target h-full w-full cursor-pointer appearance-none rounded-lg border bg-inherit bg-none p-0 pb-2 text-center font-semibold text-inherit tabular-nums"
					>
						{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}
							<option value={n}>{n}×</option>
						{/each}
					</select>
					<svg
						aria-hidden="true"
						viewBox="0 0 12 7"
						class="pointer-events-none absolute bottom-1.5 left-1/2 w-3 -translate-x-1/2"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
					>
						<path d="m2 1 4 4 4-4" />
					</svg>
				</div>
			{/if}
		</div>
		<BaseButton
			iconOnly
			size="lg"
			ariaLabel="Close dice tray"
			title="Close dice tray"
			classes="absolute top-0.5 right-2.5 border-0 bg-transparent! shadow-none ring-0"
			onclick={closeTray}
		>
			<span
				class="theme-btn-light inline-flex size-8 items-center justify-center rounded-lg border"
			>
				{@render cross()}
			</span>
		</BaseButton>
	</div>
</div>

<style>
	.dice-anchor {
		position: fixed;
		z-index: 30;
		left: max(2px, env(safe-area-inset-left));
		bottom: max(0.5rem, env(safe-area-inset-bottom));
	}

	.dice-tray {
		--die-surface: var(--color-surface);
		position: fixed;
		inset: auto auto max(0.5rem, env(safe-area-inset-bottom))
			calc(max(2px, env(safe-area-inset-left)) + 3.25rem);
		margin: 0;
		width: min(
			var(--width, 18rem),
			calc(100dvw - 4rem - env(safe-area-inset-left) - env(safe-area-inset-right))
		);
		max-height: calc(100dvh - 1rem - env(safe-area-inset-bottom));
	}

	[data-expanded='always'] {
		--width: 22rem;
		--result-height: 3rem;
		--result-size: 2.25rem;
	}

	@media (min-width: 80rem) and (min-height: 40rem) {
		[data-expanded='wide'] {
			--width: 22rem;
			--result-height: 3rem;
			--result-size: 2.25rem;
		}
	}

	.result strong {
		font-size: var(--result-size, 1.875rem);
	}

	.jewel {
		flex: none;
		width: 1.75rem;
		color: var(--color-brand);
	}

	.face {
		display: grid;
		place-items: center;
		gap: 2px;
		font-size: 0.875rem;
		line-height: 1.1;
	}
	.face.selected {
		--die-surface: var(--color-brand);
	}
	.face :global(svg) {
		width: 1.375rem;
	}

	@media (prefers-reduced-motion: no-preference) {
		.reveal {
			animation: reveal 210ms ease-out;
		}
		.tumble {
			animation: tumble 380ms ease-out;
		}
	}
	@keyframes reveal {
		from {
			transform: translateY(0.3rem) scale(0.8);
			opacity: 0.5;
		}
		65% {
			transform: translateY(-0.08rem) scale(1.08);
		}
	}
	@keyframes tumble {
		from {
			transform: rotate(-220deg) scale(0.7);
		}
		45% {
			transform: translateY(-0.35rem) rotate(-70deg) scale(1.1);
		}
		75% {
			transform: translateY(0.15rem) rotate(12deg);
		}
	}

	.result {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-rows: minmax(var(--result-height, 2.25rem), auto) minmax(2.25rem, auto);
		margin-bottom: 0.5rem;
	}

	.result [role='status'] {
		grid-area: 1 / 1 / 3 / 3;
		display: grid;
		grid-template-rows: subgrid;
		grid-template-columns: subgrid;
	}

	.summary {
		grid-column: 1 / -1;
		padding-right: 2.75rem;
		line-height: 1.125rem;
	}

	.breakdown {
		grid-area: 2 / 2;
		align-self: center;
		text-wrap: balance;
	}

	.result-actions {
		grid-area: 2 / 1;
		display: flex;
		align-items: center;
		margin-block: -0.25rem;
		padding-left: 0.5rem;
	}

	/* Leave the reading dialog's footer free, including on centered tablet dialogs. */
	@media (width < 36rem), (width < 40rem) and (height > 36rem) {
		:global(dialog) .dice-tray {
			bottom: max(5rem, env(safe-area-inset-bottom));
			max-height: calc(100dvh - 5.5rem - env(safe-area-inset-bottom));
		}
	}

	@media (min-width: 40rem) and (max-width: 80rem) and (height > 36rem) {
		:global(dialog) .dice-tray {
			bottom: calc(10dvh + 5rem);
		}
	}

	@media (min-width: 36rem) and (max-height: 30rem) {
		.dice-anchor:not(:global(dialog) *) .dice-tray {
			width: min(
				27rem,
				calc(100dvw - 10rem - env(safe-area-inset-left) - env(safe-area-inset-right))
			);
		}
		.dice-anchor:not(:global(dialog) *) .dice {
			grid-template-columns: repeat(7, minmax(0, 1fr));
		}
		.dice-anchor:not(:global(dialog) *) .dice:has(select) {
			grid-template-columns: repeat(8, minmax(0, 1fr));
		}
		.dice-anchor:not(:global(dialog) *) .dice :global(button) {
			grid-column: auto;
		}
	}
	@media (min-width: 36rem) and (max-height: 36rem) {
		:global(dialog) .dice-tray {
			width: min(18rem, calc(50dvw - 4rem - env(safe-area-inset-left)));
		}
	}
</style>
