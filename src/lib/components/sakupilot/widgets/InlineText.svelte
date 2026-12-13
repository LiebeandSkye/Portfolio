<script lang="ts">
	interface Props {
		text?: string;
		class?: string;
	}

	let { text = '', class: className = '' }: Props = $props();

	const chunks = $derived(
		String(text ?? '')
			.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
			.filter(Boolean)
	);
</script>

<span class={className}>
	{#each chunks as chunk}
		{#if chunk.startsWith('**') && chunk.endsWith('**') && chunk.length > 4}
			<strong class="font-semibold text-(--text-light)">{chunk.slice(2, -2)}</strong>
		{:else if chunk.startsWith('`') && chunk.endsWith('`') && chunk.length > 2}
			<code class="rounded bg-(--pixel) px-1 py-0.5 font-mono text-[0.85em] text-(--text-light)">
				{chunk.slice(1, -1)}
			</code>
		{:else}
			{chunk}
		{/if}
	{/each}
</span>
