<script lang="ts">
	import MainLayout from '$lib/components/MainLayout.svelte';
	import PortfolioHeader from '$lib/components/portfolio/PortfolioHeader.svelte';
	import ProjectList from '$lib/components/project/ProjectList.svelte';
	import ProjectGrid from '$lib/components/project/ProjectGrid.svelte';
	import AboutWebsiteCard from '$lib/components/project/AboutWebsiteCard.svelte';
	import Projects from '$lib/data/projects';

	let selectedTags = $state<string[]>([]);
	let view = $state<'list' | 'grid'>('list');

	const allTags = (() => {
		const tags = new Set<string>();
		Projects.forEach((p) => p.tags.forEach((t) => tags.add(t)));
		return Array.from(tags).sort();
	})();

	const filteredProjects = $derived(
		selectedTags.length === 0
			? Projects
			: Projects.filter((p) => p.tags.some((t) => selectedTags.includes(t)))
	);

	function handleTagChange(tag: string) {
		selectedTags = selectedTags.includes(tag)
			? selectedTags.filter((t) => t !== tag)
			: [...selectedTags, tag];
	}
</script>

<MainLayout>
	<PortfolioHeader
		{allTags}
		{selectedTags}
		onTagChange={handleTagChange}
		onClearFilters={() => (selectedTags = [])}
		{view}
		onViewChange={(v) => (view = v)}
	/>

	<div class="mt-6">
		{#if view === 'list'}
			<ProjectList projects={filteredProjects} />
		{:else}
			<ProjectGrid projects={filteredProjects} />
		{/if}
		<AboutWebsiteCard />
	</div>
</MainLayout>
