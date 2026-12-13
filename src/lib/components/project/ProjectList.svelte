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
	<div class="py-20 text-center border-b border-(--border-light)">
		<p class="text-(--text-gray)">{languageStore.t('portfolio.noMatches')}</p>
	</div>
{:else}
	<div class="w-full">
		{#each projects as project (project.id)}
			{@const projectTitle = languageStore.t(`projects.${project.langKey}.title`)}
			{@const projectDesc = languageStore.t(`projects.${project.langKey}.description`)}
			{@const dominantLang = getDominantLanguage(project)}
			{@const isPrivate = project.code === false}

			<div class="py-6 border-b border-(--border-light) last:border-0">
				<div class="flex items-center gap-2 mb-1">
					<h3 class="text-[#58a6ff] text-xl font-semibold hover:underline cursor-pointer">
						<a href={`/portfolio/${project.id}`}>{projectTitle}</a>
					</h3>
					<span
						class="text-(--text-gray-dark) text-xs border border-(--border-light) rounded-full px-2 py-0.5 font-medium flex-shrink-0"
					>
						{isPrivate ? 'Private' : languageStore.t('portfolio.statusPublic')}
					</span>
				</div>

				<p class="text-(--text-gray) text-sm mb-4 max-w-3xl leading-relaxed">
					{projectDesc}
				</p>

				<div class="flex items-center gap-4 text-xs text-(--text-gray)">
					<div class="flex items-center gap-1">
						<Icon name="GoDotFill" color={dominantLang.color} />
						<span class="text-(--text-light)">{dominantLang.label}</span>
					</div>
					{#if project.demo}
						<a
							href={project.demo}
							target="_blank"
							rel="noreferrer"
							class="flex items-center gap-1.5 hover:text-(--sucess) transition-colors"
						>
							<Icon name="IoEyeOutline" />
							{languageStore.t('portfolio.btnDemo')}
						</a>
					{/if}
					<button
						onclick={() => handleCodeClick(project)}
						class="flex items-center gap-1.5 hover:text-(--sucess) transition-colors cursor-pointer"
					>
						<Icon name="IoCodeOutline" />
						{languageStore.t('portfolio.btnCode')}
					</button>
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
