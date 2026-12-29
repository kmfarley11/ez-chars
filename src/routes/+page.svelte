<script lang="ts">
	import { resolve } from '$app/paths';
	import { resolveAssetUrl } from '$lib/resources/asset-url';
	import { tick } from 'svelte';
	import {
		charsArray,
		charsStorageIssue,
		createNewCharacter,
		deleteCharacterById,
		resetExampleCharacters,
		importCharacters
	} from '$storage/store.js';

	import BaseButton from '$lib/ui/atoms/base-button.svelte';
	import DiceSurface from '$lib/dice/dice-surface.svelte';
	import CharacterList from './components/CharacterList.svelte';
	import MenuItemButton from '$lib/ui/molecules/menu-item-button.svelte';
	import MenuButton from '$lib/ui/molecules/menu-button.svelte';
	import CharacterImportDialog from './components/CharacterImportDialog.svelte';
	import CharacterExportDialog from './components/CharacterExportDialog.svelte';
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import {
		createCharacterExportEnvelope,
		safeParseCharacterExportEnvelope,
		type CharacterExportEnvelope,
		type CharacterImportMode,
		type CharacterWithSystemData
	} from '../schema/index.js';
	import { FULL_2014_SRD_PATH, OFFICIAL_2014_CHAR_SHEET_HREF } from '$utils/urlHelpers.js';

	import {
		characterCreationChoices,
		characterSheetPath,
		type SupportedSystemId
	} from '$lib/characters/character-dispatch';
	const jsonMimeType = 'application/json';
	let createError = $state('');
	let createTrigger = $state<HTMLButtonElement>();
	let importFileInput = $state<HTMLInputElement>();
	let importButtonEl = $state<HTMLButtonElement>();
	let exportButtonEl = $state<HTMLButtonElement>();

	// Import State
	let importDialogOpen = $state(false);
	let importState = $state<'reading' | 'error' | 'ready' | 'success'>('reading');
	let importErrorMessage = $state('');
	let importCharacterCount = $state(0);
	let importSuccessMessage = $state('');
	let pendingImportEnvelope = $state<CharacterExportEnvelope>();
	let importAttemptToken = $state(0);

	let resetButtonEl = $state<HTMLButtonElement>();
	let resetOpen = $state(false);
	let resetError = $state('');
	let resetMessage = $state('');
	function confirmExampleReset() {
		if (!resetExampleCharacters()) {
			resetError = 'Could not save the examples. Check browser storage and try again.';
			return;
		}
		resetOpen = false;
		resetMessage = 'Example characters restored.';
	}

	// Export State
	let exportDialogOpen = $state(false);

	const handleCharSelect = (char: CharacterWithSystemData) => {
		location.href = `${resolve(characterSheetPath(char))}?id=${encodeURIComponent(char.meta.id)}`;
	};

	const handleCreateNewCharacter = (systemId: SupportedSystemId) => {
		if ($charsStorageIssue) return;
		const character = createNewCharacter(systemId);
		if (!character) {
			createError = 'Could not save the new character. Check browser storage and try again.';
			createTrigger?.focus();
			return;
		}
		createError = '';
		handleCharSelect(character);
	};

	const handleCharacterDelete = (char: CharacterWithSystemData) => {
		return deleteCharacterById(char.meta.id);
	};

	const toExportFileName = (exportedAt: string): string => {
		const timestamp = exportedAt.replace(/[:.]/g, '-');
		return `ez-chars-${timestamp}.json`;
	};

	const handleExportConfirm = async () => {
		const envelope = createCharacterExportEnvelope($charsArray);
		const blob = new Blob([JSON.stringify(envelope, null, 2)], {
			type: jsonMimeType
		});
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');

		link.href = url;
		link.download = toExportFileName(envelope.exportedAt);
		link.rel = 'noopener';
		document.body.append(link);
		link.click();
		link.remove();
		URL.revokeObjectURL(url);

		exportDialogOpen = false;
		await tick();
		exportButtonEl?.focus();
	};

	const handleExportClose = async () => {
		exportDialogOpen = false;
		await tick();
		exportButtonEl?.focus();
	};

	const handleChooseImportFile = () => {
		if (!importFileInput || $charsStorageIssue) return;
		importFileInput.value = '';
		pendingImportEnvelope = undefined;
		importFileInput.click();
	};

	const handleImportFileSelect = async (event: Event) => {
		if ($charsStorageIssue) return;
		const input = event.currentTarget as HTMLInputElement;
		const selectedFile = input.files?.[0];
		pendingImportEnvelope = undefined;

		if (!selectedFile) {
			return;
		}

		importDialogOpen = true;
		importErrorMessage = '';
		importState = 'reading';

		importAttemptToken++;
		const currentToken = importAttemptToken;

		let parsedJson: unknown;
		try {
			parsedJson = JSON.parse(await selectedFile.text());
		} catch {
			if (importAttemptToken !== currentToken) return;
			importState = 'error';
			importErrorMessage = 'That file is not valid JSON.';
			return;
		}

		if (importAttemptToken !== currentToken) return;

		const parsedEnvelope = safeParseCharacterExportEnvelope(parsedJson);
		if (!parsedEnvelope.success) {
			importState = 'error';
			importErrorMessage =
				'That JSON file is not a supported ez-chars character export, or one of its characters is invalid.';
			return;
		}

		pendingImportEnvelope = parsedEnvelope.data;
		importCharacterCount = parsedEnvelope.data.characters.length;
		importState = 'ready';
	};

	const applyImport = (mode: CharacterImportMode) => {
		if (!pendingImportEnvelope) return;
		let result;
		try {
			result = importCharacters(pendingImportEnvelope, mode);
		} catch (error) {
			importErrorMessage = error instanceof Error ? error.message : 'Import could not be applied.';
			return;
		}
		if (!result) {
			importErrorMessage =
				'Import was not saved. Check browser storage, then choose a mode again or cancel.';
			return;
		}
		const { addedCount, skippedDuplicateCount } = result;
		pendingImportEnvelope = undefined;
		importErrorMessage = '';
		importState = 'success';
		const added = addedCount === 1 ? 'character' : 'characters';
		const skipped = skippedDuplicateCount
			? ` and skipped ${skippedDuplicateCount} duplicate ${skippedDuplicateCount === 1 ? 'character' : 'characters'}`
			: '';
		importSuccessMessage =
			mode === 'replace'
				? `Replaced local characters with ${addedCount} imported ${added}.`
				: `Merged ${addedCount} new ${added}${skipped}.`;
	};

	const handleImportClose = async () => {
		importDialogOpen = false;
		importAttemptToken++; // invalidate any pending reads
		await tick();
		importButtonEl?.focus();
	};
</script>

<div class="px-4 py-4 sm:px-6">
	<h1 class="mb-4 text-4xl leading-none font-extrabold tracking-tight md:text-5xl lg:text-6xl">
		Welcome to ez-chars!
	</h1>

	<div class="space-y-4 pb-4">
		<div class="pl-0">
			<p class="theme-text-muted text-base">
				Need the official 2014 D&D 5e form-fillable sheet? Get it online&nbsp;
				<a
					class="theme-link underline"
					href={OFFICIAL_2014_CHAR_SHEET_HREF}
					target="_blank"
					rel="external noreferrer"
				>
					here
				</a>.
			</p>
			<p class="theme-text-muted text-base">
				Want the official 2014 5e SRD PDF?&nbsp;
				<a
					class="theme-link underline"
					href={resolveAssetUrl(FULL_2014_SRD_PATH)}
					target="_blank"
					rel="external noreferrer"
				>
					View SRD 5.1
				</a>.
			</p>
		</div>
		<div class="flex flex-wrap items-start justify-between gap-2">
			<div class="min-w-0 space-y-1">
				<fieldset
					disabled={$charsStorageIssue !== null}
					aria-label="Character creation"
					aria-describedby={$charsStorageIssue ? 'character-creation-recovery' : undefined}
				>
					<MenuButton
						bind:triggerEl={createTrigger}
						text="Create Character"
						iconVariant="chevron"
						align="left"
					>
						{#each characterCreationChoices as choice (choice.id)}
							<MenuItemButton onclick={() => handleCreateNewCharacter(choice.id)}>
								{choice.label}
							</MenuItemButton>
						{/each}
					</MenuButton>
				</fieldset>
				{#if createError}<p class="theme-error max-w-sm text-sm" role="alert">{createError}</p>{/if}
				{#if $charsStorageIssue}
					<p id="character-creation-recovery" class="theme-text-muted max-w-sm text-sm">
						Character creation is unavailable during data recovery. Download your original data
						before choosing Reset stored data; demo edits remain temporary.
					</p>
				{/if}
			</div>
			<div class="ml-auto flex min-w-0 flex-wrap items-start justify-end gap-2">
				<div class="flex min-w-0 flex-col items-end gap-1">
					<input
						bind:this={importFileInput}
						class="sr-only"
						type="file"
						accept=".json,application/json"
						aria-label="Choose character import JSON file"
						onchange={handleImportFileSelect}
					/>
					<BaseButton
						bind:buttonEl={importButtonEl}
						onclick={handleChooseImportFile}
						disabled={$charsStorageIssue !== null}
					>
						Import Characters
					</BaseButton>
				</div>
				<BaseButton bind:buttonEl={exportButtonEl} onclick={() => (exportDialogOpen = true)}>
					Export Characters
				</BaseButton>
			</div>
		</div>
	</div>

	<CharacterList
		characters={$charsArray}
		onSelect={handleCharSelect}
		onDelete={$charsStorageIssue ? undefined : handleCharacterDelete}
	/>
	{#if !$charsStorageIssue}
		<div class="mt-4">
			<BaseButton
				bind:buttonEl={resetButtonEl}
				size="sm"
				ariaHaspopup="dialog"
				onclick={() => {
					resetMessage = '';
					resetError = '';
					resetOpen = true;
				}}
			>
				Reset example characters
			</BaseButton>
			<p role="status" class="text-sm">{resetMessage}</p>
		</div>
	{/if}
</div>

<DiceSurface />

<DialogShell
	bind:open={resetOpen}
	title="Reset example characters?"
	closeText="Cancel"
	onClose={() => resetButtonEl?.focus()}
>
	<p>
		This restores all D&D 2014, D&D 2024 and Shadowdark examples, including deleted ones. It
		replaces edits to these examples. Your other characters are kept.
	</p>
	{#if resetError}<p role="alert">{resetError}</p>{/if}
	{#snippet actions()}<BaseButton onclick={confirmExampleReset}>
			Reset examples
		</BaseButton>{/snippet}
</DialogShell>

<CharacterImportDialog
	bind:open={importDialogOpen}
	state={importState}
	characterCount={importCharacterCount}
	errorMessage={importErrorMessage}
	successMessage={importSuccessMessage}
	onmerge={() => applyImport('merge-new')}
	onreplace={() => applyImport('replace')}
	onclose={handleImportClose}
/>

<CharacterExportDialog
	bind:open={exportDialogOpen}
	characterCount={$charsArray.length}
	onconfirm={handleExportConfirm}
	onclose={handleExportClose}
/>
