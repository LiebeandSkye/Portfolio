<script lang="ts">
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';
	import InlineText from './InlineText.svelte';

	interface StepItem {
		label: string;
		description?: string;
	}

	interface Props {
		title?: string;
		steps?: StepItem[];
	}

	let { title = '', steps = [] }: Props = $props();
</script>

{#if steps.length > 0}
	<WidgetCard>
		{#if title}
			<WidgetTitle icon="list">{title}</WidgetTitle>
		{/if}
		<ol class="flex flex-col">
			{#each steps as step, i (`${step.label}-${i}`)}
				<li class="relative flex gap-3 pb-4 last:pb-0">
					{#if i < steps.length - 1}
						<span
							aria-hidden="true"
							class="absolute bottom-0 left-[13px] top-7 w-px bg-(--border-light)"
						></span>
					{/if}
					<span
						class="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-(--border-light) bg-(--pixel) text-xs font-medium text-(--text-light)"
					>
						{i + 1}
					</span>
					<div class="min-w-0 pt-0.5">
						<p class="text-sm font-medium text-(--text-light) break-words">{step.label}</p>
						{#if step.description}
							<p class="mt-0.5 text-[13px] leading-snug text-(--text-gray) break-words">
								<InlineText text={step.description} />
							</p>
						{/if}
					</div>
				</li>
			{/each}
		</ol>
	</WidgetCard>
{/if}
