<script lang="ts">
	import { tick } from 'svelte';
	import CharacterSheet from './character-sheet.svelte';
	import DiceSurface from '$lib/dice/dice-surface.svelte';
	import StorySurface from '$lib/storybook/story-surface.svelte';
	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import ChipButton from '$lib/ui/atoms/chip-button.svelte';
	import type { CharacterDocument5e2014 } from '../../../../schema';
	import type { SheetNavigationHost } from '$lib/navigation/sheet-navigation-host';
	import { createCanonicalSheetState } from '$lib/storybook/canonical-sheet-state';
	import {
		barbarian5e2014,
		npcBryltin5e2014,
		wizard5e2014
	} from '../../../../fixtures/characters-5e2014';
	import type { CompactSheetProofConfig } from '../compact-spell-helpers';

	type CharacterKey = 'doran' | 'tamsin' | 'bryltin';
	type PendingHostAction = { type: 'switch'; targetKey: CharacterKey } | { type: 'reset' };

	const fixtures: Record<CharacterKey, { label: string; character: CharacterDocument5e2014 }> = {
		doran: { label: 'Doran Crag (Martial)', character: barbarian5e2014 },
		tamsin: { label: 'Tamsin Fen (Caster)', character: wizard5e2014 },
		bryltin: { label: 'Bryltin Brewhammer (NPC)', character: npcBryltin5e2014 }
	};

	let activeKey = $state<CharacterKey>('tamsin');
	let mode = $state<'compact' | 'full'>('compact');
	let compactLayout = $state(true);
	let reversibleSectionFocus = $state(true);
	let configuredSpellSlots = $state(true);
	let spellbookDerivedFilters = $state(true);
	let tripsToFullSheet = $state(0);
	let sheetContainerEl = $state<HTMLDivElement>();
	let pendingAction = $state<PendingHostAction | undefined>(undefined);
	let keepEditingBtnEl = $state<HTMLButtonElement>();
	let revealDraftFn: (() => Promise<void>) | undefined;

	const sandboxes: Record<
		CharacterKey,
		ReturnType<typeof createCanonicalSheetState<CharacterDocument5e2014>>
	> = {
		doran: createCanonicalSheetState<CharacterDocument5e2014>($state.snapshot(barbarian5e2014)),
		tamsin: createCanonicalSheetState<CharacterDocument5e2014>($state.snapshot(wizard5e2014)),
		bryltin: createCanonicalSheetState<CharacterDocument5e2014>($state.snapshot(npcBryltin5e2014))
	};

	let revision = $state(0);
	let generation = $state(0);
	let referenceId = $state<string>();
	let returnFocusId = $state<string>();
	let fragment = '';

	const owner = {
		read: () => {
			revision;
			return sandboxes[activeKey].read();
		},
		write: (next: CharacterDocument5e2014) => {
			sandboxes[activeKey].write(next);
			revision += 1;
		},
		reject: () => false
	};

	const navigation: SheetNavigationHost = {
		readFragment: () => fragment,
		pushFragment: (id) => {
			fragment = id;
		},
		subscribe: () => () => {},
		get activeReferenceId() {
			return referenceId;
		},
		get referenceReturnFocusId() {
			return returnFocusId;
		},
		openReference: (id, focusId) => {
			if (!referenceId) returnFocusId = focusId;
			referenceId = id;
		},
		selectReference: (id) => {
			referenceId = id;
		},
		closeReference: () => {
			referenceId = undefined;
		}
	};

	const findActiveDraftControl = (): HTMLElement | null => {
		if (!sheetContainerEl) return null;
		const openDialog = sheetContainerEl.querySelector<HTMLElement>('dialog[open]');
		if (openDialog) return openDialog;
		// Intentionally inspect inside [hidden] containers too: collapsed/focused panels
		// preserve active inline drafts via `hidden`, and switching/resetting would destroy them.
		const activeInput = sheetContainerEl.querySelector<HTMLElement>(
			'input:not([type="search"]):not([type="checkbox"]):not([type="radio"]), textarea'
		);
		if (activeInput) return activeInput;
		return sheetContainerEl.querySelector<HTMLElement>(
			'button[aria-label^="Confirm "], button[aria-label^="Save "], button[aria-label^="Cancel "]'
		);
	};

	const hasActiveUnsavedDraft = (): boolean => findActiveDraftControl() !== null;

	const applyCharacterSwitch = (targetKey: CharacterKey) => {
		activeKey = targetKey;
		referenceId = undefined;
		returnFocusId = undefined;
		fragment = '';
		pendingAction = undefined;
	};

	const applyResetActive = () => {
		sandboxes[activeKey].reset();
		referenceId = undefined;
		returnFocusId = undefined;
		fragment = '';
		tripsToFullSheet = 0;
		pendingAction = undefined;
		revision += 1;
		generation += 1;
	};

	const requestCharacterSwitch = async (targetKey: CharacterKey) => {
		if (targetKey === activeKey) return;
		if (hasActiveUnsavedDraft()) {
			pendingAction = { type: 'switch', targetKey };
			await tick();
			keepEditingBtnEl?.focus();
			return;
		}
		applyCharacterSwitch(targetKey);
	};

	const requestResetActive = async () => {
		if (hasActiveUnsavedDraft()) {
			pendingAction = { type: 'reset' };
			await tick();
			keepEditingBtnEl?.focus();
			return;
		}
		applyResetActive();
	};

	const confirmPendingAction = () => {
		const action = pendingAction;
		if (!action) return;
		if (action.type === 'switch') applyCharacterSwitch(action.targetKey);
		else applyResetActive();
	};

	const cancelPendingAction = async () => {
		pendingAction = undefined;
		let draftControl = findActiveDraftControl();
		if (draftControl?.closest('[hidden]')) {
			await revealDraftFn?.();
			draftControl = findActiveDraftControl();
		}
		draftControl?.scrollIntoView({ block: 'center' });
		draftControl?.focus();
	};

	const switchToFullSheet = () => {
		if (mode === 'compact') tripsToFullSheet += 1;
		pendingAction = undefined;
		mode = 'full';
	};

	const registerRevealDraft = (fn: () => Promise<void>) => {
		revealDraftFn = fn;
	};

	const compactProof = $derived<CompactSheetProofConfig>(
		mode === 'compact'
			? {
					compactLayout,
					reversibleSectionFocus,
					configuredSpellSlots,
					spellbookDerivedFilters,
					onReturnToFullSheet: switchToFullSheet,
					registerRevealDraft
				}
			: {
					compactLayout: false,
					reversibleSectionFocus: false,
					configuredSpellSlots: false,
					spellbookDerivedFilters: false,
					registerRevealDraft
				}
	);
</script>

<StorySurface>
	<section
		aria-label="Compact sheet comparison controls"
		class="theme-muted-surface m-2 space-y-2 rounded-md border p-2.5 text-xs"
	>
		<div class="flex flex-wrap items-center justify-between gap-2">
			<strong class="text-sm">BL-072 Task 1.5.1 · Isolated 2014 Compact Comparison</strong>
			<div class="flex flex-wrap items-center gap-2">
				<span role="status" class="font-medium">Trips to full sheet: {tripsToFullSheet}</span>
				<BaseButton size="sm" onclick={() => void requestResetActive()}>Reset</BaseButton>
			</div>
		</div>

		<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Comparison character">
			{#each Object.entries(fixtures) as [key, entry] (key)}
				<ChipButton
					label={entry.label}
					slim
					selected={activeKey === key}
					onclick={() => void requestCharacterSwitch(key as CharacterKey)}
				/>
			{/each}
		</div>

		{#if pendingAction}
			<div
				role="alert"
				class="theme-panel flex flex-wrap items-center justify-between gap-2 rounded-md border border-(--color-brand) p-2 text-xs"
			>
				<p class="font-medium">
					{#if pendingAction.type === 'switch'}
						Unsaved edit on {fixtures[activeKey].label}. Switching to
						{fixtures[pendingAction.targetKey].label} will discard this unsaved draft.
					{:else}
						Unsaved edit on {fixtures[activeKey].label}. Resetting will discard this unsaved draft.
					{/if}
				</p>
				<div class="flex flex-wrap items-center gap-1.5">
					<BaseButton
						size="sm"
						shadingVariant="dark"
						bind:buttonEl={keepEditingBtnEl}
						onclick={() => void cancelPendingAction()}
					>
						Keep editing
					</BaseButton>
					<BaseButton size="sm" onclick={confirmPendingAction}>
						{pendingAction.type === 'switch' ? 'Discard draft & switch' : 'Discard draft & reset'}
					</BaseButton>
				</div>
			</div>
		{/if}

		<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sheet layout mode">
			<ChipButton
				label="Compact proof"
				slim
				selected={mode === 'compact'}
				onclick={() => (mode = 'compact')}
			/>
			<ChipButton
				label="Full sheet (baseline)"
				slim
				selected={mode === 'full'}
				onclick={switchToFullSheet}
			/>
		</div>

		{#if mode === 'compact'}
			<div class="flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-1.5">
				<label class="touch-target inline-flex cursor-pointer items-center gap-1.5">
					<input type="checkbox" bind:checked={compactLayout} />
					<span>Play-first layout & tuck empty</span>
				</label>
				<label class="touch-target inline-flex cursor-pointer items-center gap-1.5">
					<input type="checkbox" bind:checked={reversibleSectionFocus} />
					<span>F14: Focus on outline jump</span>
				</label>
				<label class="touch-target inline-flex cursor-pointer items-center gap-1.5">
					<input type="checkbox" bind:checked={configuredSpellSlots} />
					<span>F17: Configured slots</span>
				</label>
				<label class="touch-target inline-flex cursor-pointer items-center gap-1.5">
					<input type="checkbox" bind:checked={spellbookDerivedFilters} />
					<span>F18: Spellbook filters</span>
				</label>
			</div>
		{/if}
	</section>

	<div bind:this={sheetContainerEl}>
		{#key `${activeKey}-${generation}`}
			<DiceSurface>
				<CharacterSheet {owner} {navigation} {compactProof} />
			</DiceSurface>
		{/key}
	</div>
</StorySurface>
