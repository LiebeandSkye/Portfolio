<script lang="ts">
	import MainLayout from '$lib/components/MainLayout.svelte';
	import TechStacks from '$lib/components/ui/TechStacks.svelte';
	import Pinned from '$lib/components/project/Pinned.svelte';
	import ContributionChart from '$lib/components/ui/ContributionChart.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
</script>

<MainLayout>
	<div class="flex flex-col gap-8">
		<div class="border border-(--border-light) w-full py-4 px-4 sm:px-6">
			<p class="text-xs">
				Kry-Rithisak<span class="text-(--text-gray)"> / </span>README<span class="text-(--text-gray)">.md</span>
			</p>

			<h1 class="text-center w-full border-b border-(--border-light) py-4 text-2xl md:text-3xl font-semibold">
				{languageStore.t('bio')?.title}
			</h1>

			<p class="py-4 font-semibold text-base md:text-lg">
				{languageStore.t('bio')?.description}
			</p>

			<a href="/contact">
				<button class="bg-(--sucess) text-white font-semibold py-1 px-3 rounded-md my-2 cursor-pointer">
					{languageStore.t('links')?.contact}
				</button>
			</a>

			<h2 class="w-full border-b border-(--border-light) py-2 text-xl md:text-2xl font-semibold">
				{languageStore.t('bio')?.techStack}
			</h2>

			<TechStacks />

			<p class="py-8 text-sm">{languageStore.t('inspiration')}</p>
		</div>

		<Pinned />
		<ContributionChart />
	</div>
</MainLayout>
