<script lang="ts">
	import { slide } from 'svelte/transition';
	import Icon from '$lib/components/ui/Icon.svelte';
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';
	import InlineText from './InlineText.svelte';

	interface FaqItem {
		question: string;
		answer: string;
	}

	interface Props {
		title?: string;
		items?: FaqItem[];
	}

	let { title = '', items = [] }: Props = $props();

	let open = $state<number | null>(null);
</script>

{#if items.length > 0}
	<WidgetCard class="px-2! pb-2! pt-4!">
		{#if title}
			<div class="px-2">
				<WidgetTitle icon="chat">{title}</WidgetTitle>
			</div>
		{/if}
		<div class="flex flex-col">
			{#each items as item, i (`${item.question}-${i}`)}
				{@const isOpen = open === i}
				<div class={i > 0 ? 'border-t border-(--border-light)' : ''}>
					<button
						type="button"
						aria-expanded={isOpen}
						onclick={() => (open = isOpen ? null : i)}
						class="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-(--pixel) cursor-pointer"
					>
						<span class="min-w-0 text-sm font-medium text-(--text-light) break-words">
							{item.question}
						</span>
						<Icon
							name="FiChevronDown"
							class={`h-4 w-4 shrink-0 text-(--text-gray) transition-transform ${
								isOpen ? 'rotate-180' : ''
							}`}
						/>
					</button>
					{#if isOpen}
						<div transition:slide={{ duration: 180 }} class="overflow-hidden">
							<p class="px-2 pb-3 text-sm leading-relaxed text-(--text-gray) break-words">
								<InlineText text={item.answer} />
							</p>
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</WidgetCard>
{/if}
