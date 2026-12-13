<script lang="ts">
	import type { Snippet } from 'svelte';
	import DynamicIcon from './DynamicIcon.svelte';

	interface Props {
		icon?: string;
		children?: Snippet;
		aside?: Snippet;
	}

	let { icon, children, aside }: Props = $props();
</script>

{#if children}
	<div class="mb-3 flex items-center justify-between gap-3">
		<h4 class="flex min-w-0 items-center gap-2 text-sm font-semibold text-(--text-light)">
			{#if icon}
				<DynamicIcon name={icon} class="h-4 w-4 shrink-0 text-(--sucess)" />
			{/if}
			<span class="truncate">{@render children()}</span>
		</h4>
		{#if aside}
			{@render aside()}
		{/if}
	</div>
{/if}
