<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';
	import InlineText from './InlineText.svelte';

	interface Props {
		title?: string;
		pros?: string[];
		cons?: string[];
	}

	let { title = '', pros = [], cons = [] }: Props = $props();
</script>

{#if pros.length + cons.length > 0}
	<WidgetCard>
		{#if title}
			<WidgetTitle icon="layers">{title}</WidgetTitle>
		{/if}
		<div class="flex flex-col gap-5 sm:flex-row sm:gap-8">
			{#if pros.length > 0}
				<div class="min-w-0 flex-1">
					<p class="mb-2 text-xs font-medium text-(--text-gray)">Pros</p>
					<ul class="flex flex-col gap-2">
						{#each pros as entry, i (`${entry}-${i}`)}
							<li class="flex items-start gap-2 text-sm text-(--text-light)">
								<Icon name="FiCheck" class="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
								<span class="min-w-0 break-words">
									<InlineText text={entry} />
								</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}

			{#if cons.length > 0}
				<div class="min-w-0 flex-1">
					<p class="mb-2 text-xs font-medium text-(--text-gray)">Cons</p>
					<ul class="flex flex-col gap-2">
						{#each cons as entry, i (`${entry}-${i}`)}
							<li class="flex items-start gap-2 text-sm text-(--text-light)">
								<Icon name="FiX" class="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
								<span class="min-w-0 break-words">
									<InlineText text={entry} />
								</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
	</WidgetCard>
{/if}
