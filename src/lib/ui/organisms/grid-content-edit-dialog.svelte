<script lang="ts">
	import type { SmallEditResult } from '$lib/utils/smallEdit';
	import DialogShell from '$lib/ui/molecules/dialog-shell.svelte';
	import StructuredForm from '$lib/ui/molecules/structured-form.svelte';
	import { collectValuePatchesFromData } from '$lib/utils/gridContentHelpers';
	import type { GridContentData, GridContentPatch } from '$lib/utils/gridContentTypes';

	interface Props {
		open: boolean;
		data: GridContentData;
		// eslint-disable-next-line no-unused-vars
		handleEditSave?: (_payload: GridContentData) => boolean | SmallEditResult | void;
		// eslint-disable-next-line no-unused-vars
		handleEditSavePatches?: (_patches: Array<GridContentPatch>) => boolean | void;
		handleEditCancel?: () => void;
		onClosed?: () => void;
		title?: string;
	}

	let {
		open = $bindable(),
		data,
		handleEditSave,
		handleEditSavePatches,
		handleEditCancel = undefined,
		onClosed = undefined,
		title = 'Edit Fields'
	}: Props = $props();
	let saveError = $state('');

	const handleCloseAction = () => {
		open = false;
	};

	const onDialogShellClose = () => {
		saveError = '';
		onClosed?.();
	};

	const onCancelAction = () => {
		handleEditCancel?.();
		return true;
	};

	const onSaveComplete = (payload: GridContentData) => {
		const result = handleEditSave
			? handleEditSave(payload)
			: handleEditSavePatches?.(
					collectValuePatchesFromData(payload).map(({ path, value }) => ({ path, value }))
				);
		if (result === false || (typeof result === 'object' && !result.ok)) {
			saveError =
				result === false
					? 'Could not save. Review the required fields and try again.'
					: result.message;
			return;
		}
		saveError = '';
		handleCloseAction();
	};

	const formId = 'structured-edit-form';
</script>

<DialogShell
	bind:open
	{title}
	onClose={onDialogShellClose}
	onCancel={onCancelAction}
	closeText="Cancel"
	scrollAffordance={true}
>
	{#if open}
		<StructuredForm id={formId} {data} onSave={onSaveComplete} />
		{#if saveError}<p class="theme-error mt-3 text-sm" role="alert">{saveError}</p>{/if}
	{/if}

	{#snippet actions()}
		<button
			type="submit"
			form={formId}
			class="theme-btn-light touch-target btn whitespace-nowrap rounded-lg border px-4 py-2 font-semibold shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
		>
			Save
		</button>
	{/snippet}
</DialogShell>
