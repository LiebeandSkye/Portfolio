<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import WidgetCard from './WidgetCard.svelte';
	import { primaryButtonClass, softButtonClass } from './styles';

	interface Props {
		title: string;
		options?: string[];
		multi?: boolean;
		buttonLabel?: string;
		onSendPrompt?: (text: string) => void;
	}

	let {
		title,
		options = [],
		multi = false,
		buttonLabel = 'Continue',
		onSendPrompt
	}: Props = $props();

	let chosen = $state<string[]>([]);
	let sent = $state(false);

	function toggle(opt: string) {
		sent = false;
		if (!multi) {
			chosen = [opt];
		} else {
			chosen = chosen.includes(opt) ? chosen.filter((o) => o !== opt) : [...chosen, opt];
		}
	}

	function submit() {
		if (!onSendPrompt || chosen.length === 0) return;
		sent = true;
		onSendPrompt(`${buttonLabel} — ${chosen.join(', ')}`);
	}
</script>

<WidgetCard>
	<h4 class="mb-3 text-sm font-semibold text-(--text-light)">{title}</h4>
	<div role={multi ? 'group' : 'radiogroup'} aria-label={title} class="flex flex-wrap gap-2">
		{#each options as opt (opt)}
			{@const selected = chosen.includes(opt)}
			<button
				type="button"
				role={multi ? 'checkbox' : 'radio'}
				aria-checked={selected}
				onclick={() => toggle(opt)}
				class={`inline-flex items-center gap-1.5 px-3.5 py-1.5 ${
					selected
						? 'rounded-full border border-(--text-light) bg-(--text-light) text-sm text-(--light) cursor-pointer'
						: softButtonClass
				}`}
			>
				{#if selected && multi}
					<Icon name="FiCheck" class="h-3.5 w-3.5" />
				{/if}
				<span>{opt}</span>
			</button>
		{/each}
	</div>
	<button
		type="button"
		onclick={submit}
		disabled={!onSendPrompt || chosen.length === 0 || sent}
		class={`${primaryButtonClass} mt-4`}
	>
		{#if sent}
			<Icon name="FiCheck" class="h-4 w-4" />
			<span>Sent</span>
		{:else}
			<span>{buttonLabel}</span>
			<Icon name="FiArrowRight" class="h-4 w-4" />
		{/if}
	</button>
</WidgetCard>
