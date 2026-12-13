<script lang="ts">
	import Projects from '$lib/data/projects';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import PrivateRepoModal from '$lib/components/project/PrivateRepoModal.svelte';

	let modalOpen = $state(false);
	let modalProjectTitle = $state('');

	const pinnedProjects = Projects.filter((p) => p.pinned === true);

	function handleCodeClick(project: (typeof Projects)[number]) {
		if (project.code === false) {
			modalProjectTitle = project.title;
			modalOpen = true;
		} else if (typeof project.code === 'string') {
			window.open(project.code, '_blank', 'noopener,noreferrer');
		}
	}
</script>

<div class="w-full max-w-4xl rounded-lg flex-shrink-0">
	<div class="flex items-center gap-2 mb-4">
		<Icon name="BsPinAngleFill" class="text-(--text-gray) -rotate-45" />
		<h2 class="text-(--text-light) text-sm font-semibold">{languageStore.t('pinned')}</h2>
	</div>

	{#if pinnedProjects.length > 0}
		<div
			class="flex flex-nowrap overflow-x-auto gap-4 pb-2 snap-x snap-mandatory scrollbar-hide md:grid md:grid-cols-2 md:overflow-visible"
		>
			{#each pinnedProjects as project (project.id)}
				{@const title = languageStore.t(`projects.${project.langKey}.title`)}
				{@const desc = languageStore.t(`projects.${project.langKey}.description`)}
				<div
					class="min-w-[85%] md:min-w-0 snap-start border border-(--border-light) rounded-md p-4 flex flex-col justify-between h-[140px] transition-colors hover:bg-(--pixel)"
				>
					<div>
						<div class="flex items-center mb-1 gap-5">
							<div class="flex items-center gap-2 text-[#58a6ff] min-w-0">
								<Icon name="FaBook" size={14} class="text-(--text-gray) flex-shrink-0" />
								<h3 class="font-semibold text-sm hover:underline cursor-pointer truncate max-w-[140px] w-full">
									<a href={`/portfolio/${project.id}`}>{title}</a>
								</h3>
							</div>
							<span
								class="text-(--text-gray) text-[10px] px-2 py-0.5 border border-(--border-light) rounded-full flex-shrink-0"
							>
								{project.code === false ? 'Private' : 'Public'}
							</span>
						</div>
						<p class="text-(--text-gray) text-xs mt-2 line-clamp-2">{desc}</p>
					</div>
					<div class="flex items-center gap-2 mt-3">
						<div
							class={`rounded-full w-3 h-3 flex-shrink-0 ${project.red ? 'bg-[#ff7b72]' : 'bg-[#58a6ff]'}`}
						></div>
						<p class="text-[11px] text-(--text-gray)">{project.bread}</p>
						<button
							onclick={() => handleCodeClick(project)}
							class="ml-auto text-[10px] text-(--text-gray) hover:text-[#58a6ff] hover:underline transition-colors duration-150 cursor-pointer"
						>
							{languageStore.t('sourceCode')}
						</button>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<p class="text-xs text-(--text-gray) italic">No pinned projects yet.</p>
	{/if}
</div>

<PrivateRepoModal
	isOpen={modalOpen}
	onClose={() => (modalOpen = false)}
	projectTitle={modalProjectTitle}
/>
