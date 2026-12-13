<script lang="ts">
	interface Props {
		text?: string;
		class?: string;
	}

	let { text = '', class: className = '' }: Props = $props();

	const parts = $derived(text ? text.split(/(`[^`]+`)/g) : []);
</script>

{#if text}
	<span class={className}>
		{#each parts as part}
			{#if part.startsWith('`') && part.endsWith('`')}
				<code
					class="mx-0.5 px-1.5 py-0.5 rounded font-mono text-[0.85em] font-medium bg-(--pixel) text-(--code-inline-text) border border-(--border-light) inline align-baseline tracking-tight"
				>
					{part.slice(1, -1)}
				</code>
			{:else}
				<span>{part}</span>
			{/if}
		{/each}
	</span>
{/if}
