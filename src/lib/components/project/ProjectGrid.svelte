<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import PrivateRepoModal from '$lib/components/project/PrivateRepoModal.svelte';
	import { getDominantLanguage } from '$lib/utils/projectLanguages';
	import type Projects from '$lib/data/projects';

	interface Props {
		projects: typeof Projects;
	}

	let { projects }: Props = $props();

	let modalOpen = $state(false);
	let modalProjectTitle = $state('');

	function handleCodeClick(project: (typeof Projects)[number]) {
		if (project.code === false) {
			modalProjectTitle = project.title;
			modalOpen = true;
		} else if (typeof project.code === 'string') {
			window.open(project.code, '_blank', 'noopener,noreferrer');
		}
	}
</script>

{#if projects.length === 0}
	<div class="col-span-full py-20 text-center border border-(--border-light) rounded-lg">
		<p class="text-(--text-gray)">{languageStore.t('portfolio.noMatches')}</p>
	</div>
{:else}
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
		{#each projects as project (project.id)}
			{@const projectTitle = languageStore.t(`projects.${project.langKey}.title`)}
			{@const projectDesc = languageStore.t(`projects.${project.langKey}.description`)}
			{@const dominantLang = getDominantLanguage(project)}
			{@const isPrivate = project.code === false}

			<div
				class="hover:bg-(--pixel) border border-(--border-light) rounded-xl overflow-hidden transition-all flex flex-col group"
			>
				<div class="relative aspect-video overflow-hidden border-b border-(--border-light) bg-(--pixel)">
					{#if project.thumbnail}
						<img
							src={project.thumbnail}
							alt={projectTitle}
							loading="lazy"
							class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
						/>
					{:else}
						<div class="w-full h-full flex items-center justify-center text-(--text-gray) text-xs">
							No preview
						</div>
					{/if}
				</div>

				<div class="p-5 flex flex-col flex-1">
					<div class="flex items-center gap-2 mb-2">
						<h3 class="text-[#58a6ff] text-lg font-bold hover:underline cursor-pointer">
							<a href={`/portfolio/${project.id}`}>{projectTitle}</a>
						</h3>
						<span
							class="text-(--text-gray-dark) text-[10px] border border-(--border-light) rounded-full px-2 py-0.5 font-medium uppercase tracking-wide flex-shrink-0"
						>
							{isPrivate ? 'Private' : 'Public'}
						</span>
					</div>

					<p class="text-(--text-gray) text-sm mb-6 line-clamp-2 leading-relaxed flex-1">
						{projectDesc}
					</p>

					<div class="flex items-center gap-4 text-xs text-(--text-gray) mt-auto">
						<div class="flex items-center gap-1">
							<Icon name="GoDotFill" color={dominantLang.color} />
							<span class="text-(--text-light)">{dominantLang.label}</span>
						</div>
						{#if project.demo}
							<a
								href={project.demo}
								target="_blank"
								rel="noreferrer"
								class="flex items-center gap-1.5 hover:text-[#58a6ff] hover:underline transition-colors"
							>
								<Icon name="IoEyeOutline" />
								{languageStore.t('portfolio.btnDemo')}
							</a>
						{/if}
						<button
							onclick={() => handleCodeClick(project)}
							class="flex items-center gap-1.5 hover:text-[#58a6ff] hover:underline transition-colors cursor-pointer"
						>
							<Icon name="IoCodeOutline" />
							{languageStore.t('portfolio.btnCode')}
						</button>
					</div>
				</div>
			</div>
		{/each}
	</div>

	<PrivateRepoModal
		isOpen={modalOpen}
		onClose={() => (modalOpen = false)}
		projectTitle={modalProjectTitle}
	/>
{/if}
