<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		text: string;
		shortcut?: string;
		position?: 'top' | 'bottom' | 'left' | 'right';
		children: Snippet;
	}

	let { text, shortcut, position = 'bottom', children }: Props = $props();

	const tooltipPos = $derived(
		position === 'top'
			? 'bottom-full mb-2 left-1/2 -translate-x-1/2 origin-bottom'
			: position === 'left'
				? 'right-full mr-2 top-1/2 -translate-y-1/2 origin-right'
				: position === 'right'
					? 'left-full ml-2 top-1/2 -translate-y-1/2 origin-left'
					: 'top-full mt-2 left-1/2 -translate-x-1/2 origin-top'
	);

	const arrowPos = $derived(
		position === 'top'
			? 'top-full left-1/2 -translate-x-1/2 -mt-1'
			: position === 'left'
				? 'left-full top-1/2 -translate-y-1/2 -ml-1'
				: position === 'right'
					? 'right-full top-1/2 -translate-y-1/2 -mr-1'
					: '-top-1 left-1/2 -translate-x-1/2'
	);
</script>

<div class="relative group flex items-center justify-center">
	{@render children()}

	<div
		class={`absolute ${tooltipPos} scale-0 group-hover:scale-100 transition-all duration-200 z-50 hidden md:flex items-center gap-1.5 bg-gray-800 dark:bg-gray-100 text-white dark:text-gray-900 text-xs py-1 px-2 rounded whitespace-nowrap shadow-lg pointer-events-none`}
	>
		<span>{text}</span>
		{#if shortcut}
			<span
				class="text-[#8b949e] dark:text-gray-500 bg-[#161b22] dark:bg-gray-200 px-1 rounded border border-[#30363d] dark:border-gray-300 text-[9px]"
			>
				{shortcut}
			</span>
		{/if}
		<div class={`absolute ${arrowPos} w-2 h-2 rotate-45 bg-gray-800 dark:bg-gray-100`}></div>
	</div>
</div>
