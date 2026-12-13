<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fly } from 'svelte/transition';
	import { cardClass } from './styles';

	interface Props {
		class?: string;
		children: Snippet;
	}

	let { class: className = '', children }: Props = $props();
</script>

<div in:fly={{ y: 6, duration: 200 }} class={`${cardClass} ${className}`}>
	{@render children()}
</div>
