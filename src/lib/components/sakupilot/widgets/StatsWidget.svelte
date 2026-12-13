<script lang="ts">
	import { fly } from 'svelte/transition';
	import DynamicIcon from './DynamicIcon.svelte';

	interface StatItem {
		label: string;
		value: string;
		sub?: string;
		icon?: string;
	}

	interface Props {
		items?: StatItem[];
	}

	let { items = [] }: Props = $props();
</script>

{#if items.length > 0}
	<div class="my-3 grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
		{#each items as item, idx (`${item.label}-${idx}`)}
			<div
				in:fly={{ y: 6, duration: 200, delay: idx * 40 }}
				title={item.sub || undefined}
				class="flex flex-col gap-2.5 rounded-2xl border border-(--border-light) bg-(--pixel2) p-3.5"
			>
				<span class="flex h-7 w-7 items-center justify-center rounded-lg bg-(--pixel) text-(--sucess)">
					<DynamicIcon name={item.icon} class="h-3.5 w-3.5" />
				</span>
				<div class="min-w-0">
					<div class="text-xl font-semibold leading-tight tracking-tight text-(--text-light) break-words">
						{item.value}
					</div>
					<div class="mt-0.5 truncate text-xs text-(--text-gray)">{item.label}</div>
				</div>
			</div>
		{/each}
	</div>
{/if}
