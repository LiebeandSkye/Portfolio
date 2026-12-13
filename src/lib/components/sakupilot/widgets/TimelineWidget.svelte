<script lang="ts">
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';
	import InlineText from './InlineText.svelte';

	interface TimelineEvent {
		when: string;
		text: string;
	}

	interface Props {
		title?: string;
		events?: TimelineEvent[];
	}

	let { title = '', events = [] }: Props = $props();
</script>

{#if events.length > 0}
	<WidgetCard>
		{#if title}
			<WidgetTitle icon="clock">{title}</WidgetTitle>
		{/if}
		<ol class="flex flex-col">
			{#each events as event, i (`${event.when}-${i}`)}
				<li class="relative flex gap-3 pb-4 last:pb-0">
					{#if i < events.length - 1}
						<span
							aria-hidden="true"
							class="absolute bottom-0 left-[5px] top-4 w-px bg-(--border-light)"
						></span>
					{/if}
					<span
						aria-hidden="true"
						class="relative z-10 mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border-2 border-(--sucess) bg-(--pixel2)"
					></span>
					<div class="min-w-0">
						<p class="text-xs font-medium text-(--text-gray)">{event.when}</p>
						<p class="mt-0.5 text-sm text-(--text-light) break-words">
							<InlineText text={event.text} />
						</p>
					</div>
				</li>
			{/each}
		</ol>
	</WidgetCard>
{/if}
