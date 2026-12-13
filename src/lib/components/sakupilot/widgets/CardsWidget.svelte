<script lang="ts">
	import { fly } from 'svelte/transition';
	import Icon from '$lib/components/ui/Icon.svelte';
	import DynamicIcon from './DynamicIcon.svelte';
	import { iconBoxClass } from './styles';

	interface CardItem {
		label: string;
		text?: string;
		icon?: string;
		prompt: string;
	}

	interface Props {
		title?: string;
		cards?: CardItem[];
		onSendPrompt?: (prompt: string) => void;
	}

	let { title = '', cards = [], onSendPrompt }: Props = $props();
</script>

{#if cards.length > 0}
	<div class="my-3 w-full">
		{#if title}
			<p class="mb-2 px-1 text-sm font-semibold text-(--text-light)">{title}</p>
		{/if}
		<div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
			{#each cards as card, i (`${card.label}-${i}`)}
				<button
					type="button"
					in:fly={{ y: 6, duration: 200, delay: i * 40 }}
					disabled={!onSendPrompt}
					onclick={() => onSendPrompt?.(card.prompt)}
					class="group flex items-start gap-3 rounded-2xl border border-(--border-light) bg-(--pixel2) p-3.5 text-left transition-colors hover:bg-(--pixel) disabled:cursor-default cursor-pointer"
				>
					<span class={iconBoxClass}>
						<DynamicIcon name={card.icon} class="h-4 w-4" />
					</span>
					<span class="min-w-0 flex-1">
						<span class="block truncate text-sm font-medium text-(--text-light)">{card.label}</span>
						{#if card.text}
							<span class="mt-0.5 line-clamp-2 text-xs leading-snug text-(--text-gray)">
								{card.text}
							</span>
						{/if}
					</span>
					<Icon
						name="FiArrowUpRight"
						class="mt-0.5 h-4 w-4 shrink-0 text-(--text-gray) opacity-0 transition-opacity group-hover:opacity-100"
					/>
				</button>
			{/each}
		</div>
	</div>
{/if}
