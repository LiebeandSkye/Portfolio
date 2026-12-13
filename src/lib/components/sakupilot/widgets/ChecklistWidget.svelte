<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';
	import InlineText from './InlineText.svelte';

	interface ChecklistItem {
		label: string;
		done?: boolean;
	}

	interface Props {
		title?: string;
		items?: ChecklistItem[];
	}

	let { title = '', items = [] }: Props = $props();

	let done = $state<boolean[]>(items.map((i) => Boolean(i.done)));

	const count = $derived(done.filter(Boolean).length);

	function toggle(idx: number) {
		done = done.map((v, i) => (i === idx ? !v : v));
	}
</script>

{#if items.length > 0}
	<WidgetCard>
		<WidgetTitle icon="check">
			{title || 'Checklist'}
			{#snippet aside()}
				<span class="shrink-0 text-xs tabular-nums text-(--text-gray)">
					{count}/{items.length}
				</span>
			{/snippet}
		</WidgetTitle>
		<div class="mb-3 h-1 overflow-hidden rounded-full bg-(--pixel)">
			<div
				class="h-full rounded-full bg-(--sucess) transition-all duration-300"
				style:width={`${(count / items.length) * 100}%`}
			></div>
		</div>
		<ul class="flex flex-col gap-0.5">
			{#each items as item, i (`${item.label}-${i}`)}
				<li>
					<button
						type="button"
						role="checkbox"
						aria-checked={done[i]}
						onclick={() => toggle(i)}
						class="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-(--pixel) cursor-pointer select-none"
					>
						<span
							aria-hidden="true"
							class={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
								done[i]
									? 'border-(--sucess) bg-(--sucess) text-white'
									: 'border-(--border-light) bg-transparent'
							}`}
						>
							{#if done[i]}
								<Icon name="FiCheck" class="h-3.5 w-3.5" />
							{/if}
						</span>
						<span
							class={`min-w-0 text-sm break-words transition-colors ${
								done[i] ? 'text-(--text-gray) line-through' : 'text-(--text-light)'
							}`}
						>
							<InlineText text={item.label} />
						</span>
					</button>
				</li>
			{/each}
		</ul>
	</WidgetCard>
{/if}
