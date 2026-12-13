<script lang="ts">
	import type { Snippet } from 'svelte';
	import Info from '$lib/components/Info.svelte';
	import InfoMobile from '$lib/components/InfoMobile.svelte';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();
</script>

<div class="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-24 py-6">
	<div class="flex flex-col md:flex-row gap-6">
		<div class="w-full md:w-[280px] flex-shrink-0">
			<Info />
			<InfoMobile />
		</div>

		<div class="flex-1 min-w-0">
			{@render children()}
		</div>
	</div>
</div>
