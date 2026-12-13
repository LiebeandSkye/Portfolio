<script lang="ts">
	import { fly } from 'svelte/transition';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { splitLabelDesc } from '$lib/components/sakupilot/widgetPayloads';

	interface Props {
		suggestions?: string[];
		onSelectSuggestion?: (prompt: string) => void;
		onPopulateInput?: (prompt: string) => void;
	}

	let { suggestions = [], onSelectSuggestion, onPopulateInput }: Props = $props();

	const items = $derived(
		(suggestions || [])
			.map(splitLabelDesc)
			.filter((x): x is NonNullable<typeof x> => Boolean(x))
	);
</script>

{#if items.length > 0 && onSelectSuggestion}
	<div class="mt-3 flex flex-wrap gap-2">
		{#each items as item, idx (`${item.raw}-${idx}`)}
			<div
				in:fly={{ y: 6, duration: 200, delay: idx * 50 }}
				class="group inline-flex max-w-full items-center rounded-full border border-(--border-light) bg-(--pixel2) transition-colors hover:bg-(--pixel)"
			>
				<button
					type="button"
					onclick={() => onSelectSuggestion(item.raw)}
					title={item.raw}
					class="flex min-w-0 items-center gap-1.5 py-1.5 pl-3 pr-3 text-[13px] text-(--text-light) cursor-pointer"
				>
					<Icon name="FiCornerDownRight" class="h-3.5 w-3.5 shrink-0 text-(--text-gray)" />
					<span class="truncate">{item.label}</span>
				</button>
				{#if onPopulateInput}
					<button
						type="button"
						onclick={() => onPopulateInput(item.raw)}
						aria-label="Edit before sending"
						title="Edit before sending"
						class="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-(--text-gray) transition-opacity hover:text-(--text-light) cursor-pointer sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
					>
						<Icon name="FiEdit2" class="h-3 w-3" />
					</button>
				{/if}
			</div>
		{/each}
	</div>
{/if}
