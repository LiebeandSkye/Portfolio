<script lang="ts">
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';

	interface BarItem {
		label: string;
		percent: number;
	}

	interface Props {
		title?: string;
		bars?: BarItem[];
	}

	let { title = '', bars = [] }: Props = $props();
</script>

{#if bars.length > 0}
	<WidgetCard>
		{#if title}
			<WidgetTitle icon="activity">{title}</WidgetTitle>
		{/if}
		<div class="flex flex-col gap-3.5">
			{#each bars as bar, i (`${bar.label}-${i}`)}
				<div>
					<div class="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
						<span class="min-w-0 truncate text-(--text-light)">{bar.label}</span>
						<span class="shrink-0 text-xs tabular-nums text-(--text-gray)">{bar.percent}%</span>
					</div>
					<div
						role="progressbar"
						aria-valuenow={bar.percent}
						aria-valuemin={0}
						aria-valuemax={100}
						aria-label={bar.label}
						class="h-2 overflow-hidden rounded-full bg-(--pixel)"
					>
						<div
							class="h-full rounded-full bg-(--sucess) transition-all duration-500 ease-out"
							style:width={`${bar.percent}%`}
						></div>
					</div>
				</div>
			{/each}
		</div>
	</WidgetCard>
{/if}
