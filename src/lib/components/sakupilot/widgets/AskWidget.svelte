<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import WidgetCard from './WidgetCard.svelte';

	interface Props {
		title?: string;
		placeholder?: string;
		buttonLabel?: string;
		onSendPrompt?: (text: string) => void;
	}

	let {
		title = '',
		placeholder = 'Type your answer',
		buttonLabel = 'Send',
		onSendPrompt
	}: Props = $props();

	let value = $state('');
	let sent = $state(false);

	const canSend = $derived(Boolean(onSendPrompt) && value.trim().length > 0 && !sent);

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!canSend || !onSendPrompt) return;
		sent = true;
		onSendPrompt(`${buttonLabel} — ${value.trim()}`);
	}
</script>

<WidgetCard>
	<form onsubmit={handleSubmit}>
		{#if title}
			<label class="mb-2 block text-sm font-semibold text-(--text-light)">{title}</label>
		{/if}
		<div
			class="flex items-center gap-2 rounded-full border border-(--border-light) bg-(--pixel) py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-(--text-gray)"
		>
			<input
				value={value}
				oninput={(e) => {
					value = e.currentTarget.value;
					sent = false;
				}}
				{placeholder}
				maxlength={300}
				aria-label={title || placeholder}
				class="min-w-0 flex-1 bg-transparent text-sm text-(--text-light) outline-none placeholder:text-(--text-gray)"
			/>
			<button
				type="submit"
				disabled={!canSend}
				aria-label={buttonLabel}
				class="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-(--text-light) px-3 text-sm font-medium text-(--light) transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
			>
				{#if sent}
					<Icon name="FiCheck" class="h-4 w-4" />
				{:else}
					<Icon name="FiSend" class="h-4 w-4" />
				{/if}
				<span class="hidden sm:inline">{sent ? 'Sent' : buttonLabel}</span>
			</button>
		</div>
	</form>
</WidgetCard>
