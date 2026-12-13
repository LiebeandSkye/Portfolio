<script lang="ts">
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';
	import InlineText from './InlineText.svelte';

	interface TabItem {
		label: string;
		content: string;
	}

	interface Props {
		title?: string;
		tabs?: TabItem[];
	}

	let { title = '', tabs = [] }: Props = $props();

	let active = $state(0);
	const current = $derived(tabs[Math.min(active, Math.max(0, tabs.length - 1))]);
</script>

{#if tabs.length > 0 && current}
	<WidgetCard>
		{#if title}
			<WidgetTitle icon="grid">{title}</WidgetTitle>
		{/if}
		<div
			role="tablist"
			class="mb-3 inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-(--pixel) p-1 no-scrollbar"
		>
			{#each tabs as tab, i (tab.label)}
				<button
					type="button"
					role="tab"
					aria-selected={i === active}
					onclick={() => (active = i)}
					class={`shrink-0 rounded-full px-3.5 py-1 text-sm transition-colors cursor-pointer ${
						i === active
							? 'bg-(--pixel2) font-medium text-(--text-light) shadow-xs'
							: 'text-(--text-gray) hover:text-(--text-light)'
					}`}
				>
					{tab.label}
				</button>
			{/each}
		</div>
		<p
			role="tabpanel"
			class="whitespace-pre-line text-sm leading-relaxed text-(--text-light) break-words"
		>
			<InlineText text={current.content} />
		</p>
	</WidgetCard>
{/if}
