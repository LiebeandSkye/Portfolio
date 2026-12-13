<script lang="ts">
	import { slide } from 'svelte/transition';
	import Icon from '$lib/components/ui/Icon.svelte';
	import WidgetCard from './WidgetCard.svelte';
	import InlineText from './InlineText.svelte';

	interface Props {
		question: string;
		options?: string[];
		answer?: number;
		explanation?: string;
	}

	let { question, options = [], answer = 0, explanation = '' }: Props = $props();

	let picked = $state<number | null>(null);
	const answered = $derived(picked !== null);
	const isCorrect = $derived(picked === answer);
</script>

<WidgetCard>
	<div class="mb-3 flex items-start justify-between gap-3">
		<p class="text-sm font-medium leading-snug text-(--text-light)">{question}</p>
		{#if answered}
			<button
				type="button"
				onclick={() => (picked = null)}
				aria-label="Try again"
				title="Try again"
				class="-mr-1 -mt-1 rounded-full p-1.5 text-(--text-gray) transition-colors hover:bg-(--pixel) hover:text-(--text-light) cursor-pointer"
			>
				<Icon name="FiRotateCcw" class="h-3.5 w-3.5" />
			</button>
		{/if}
	</div>

	<div class="flex flex-col gap-2">
		{#each options as opt, idx}
			{@const isPicked = picked === idx}
			{@const isAnswer = idx === answer}
			{@const stateClass = answered
				? isAnswer
					? 'border-emerald-500/50 bg-emerald-500/10'
					: isPicked
						? 'border-rose-500/50 bg-rose-500/10'
						: 'border-(--border-light) opacity-50'
				: 'border-(--border-light) hover:bg-(--pixel)'}

			<button
				type="button"
				disabled={answered}
				onclick={() => (picked = idx)}
				class={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm text-(--text-light) transition-colors cursor-pointer disabled:cursor-default ${stateClass}`}
			>
				<span class="min-w-0 break-words">{opt}</span>
				{#if answered && isAnswer}
					<Icon name="FiCheck" class="h-4 w-4 shrink-0 text-emerald-500" />
				{/if}
				{#if answered && isPicked && !isAnswer}
					<Icon name="FiX" class="h-4 w-4 shrink-0 text-rose-500" />
				{/if}
			</button>
		{/each}
	</div>

	{#if answered}
		<p transition:slide={{ duration: 180 }} class="mt-3 overflow-hidden text-sm leading-relaxed">
			<span class={`font-medium ${isCorrect ? 'text-emerald-500' : 'text-amber-500'}`}>
				{isCorrect ? 'Correct' : 'Not quite'}
			</span>
			{#if explanation}
				<InlineText text={` · ${explanation}`} class="text-(--text-gray)" />
			{/if}
		</p>
	{/if}
</WidgetCard>
