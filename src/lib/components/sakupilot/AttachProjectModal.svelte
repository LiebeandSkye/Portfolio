<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import Kry_Rithisak from '$lib/assets/Kry_Rithisak.optimized.jpg';
	import type Projects from '$lib/data/projects';

	type ProjectItem = (typeof Projects)[number];

	interface Props {
		isOpen: boolean;
		onClose: () => void;
		filteredProjects: ProjectItem[];
		searchQuery: string;
		onSearchQueryChange: (val: string) => void;
		startChat: (project: ProjectItem | null) => void;
	}

	let {
		isOpen,
		onClose,
		filteredProjects,
		searchQuery,
		onSearchQueryChange,
		startChat
	}: Props = $props();
</script>

{#if isOpen}
	<div
		use:portal
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-70 flex items-center justify-center bg-black/70 backdrop-blur-[2px]"
	>
		<div
			transition:scale={{ duration: 180, start: 0.9 }}
			class="w-[95%] max-w-lg bg-(--pixel) border border-(--border-light) rounded-xl shadow-2xl overflow-hidden"
		>
			<div class="p-4 border-b border-(--border-light) flex justify-between items-center">
				<h3 class="font-semibold text-(--text-light)">Attach a Project</h3>
				<button
					type="button"
					onclick={onClose}
					class="cursor-pointer text-gray-400 hover:text-(--text-light)"
					aria-label="Close"
				>
					<Icon name="IoClose" size={20} />
				</button>
			</div>

			<div class="p-5">
				<div class="relative mb-4">
					<Icon name="IoSearchOutline" class="absolute left-3 top-3 text-gray-500" />
					<input
						type="text"
						placeholder="Search a project to attach"
						class="w-full bg-(--pixel2) border border-(--border-light) rounded-md pl-10 pr-4 py-2 text-sm outline-none focus:border-blue-500"
						value={searchQuery}
						oninput={(e) => onSearchQueryChange(e.currentTarget.value)}
					/>
				</div>

				<div class="max-h-[350px] overflow-y-auto github-scrollbar space-y-1">
					{#if filteredProjects.length === 0}
						<p class="text-center py-10 text-sm text-gray-500">
							{languageStore.t('portfolio.noMatches')}
						</p>
					{:else}
						<p class="text-[10px] font-bold text-gray-500 uppercase px-2 py-2">Portfolio</p>
						{#each filteredProjects as p (p.id)}
							<button
								type="button"
								onclick={() => startChat(p)}
								class="w-full flex items-center justify-between p-3 hover:bg-(--pixel-hover) rounded-lg cursor-pointer group text-left"
							>
								<div class="flex items-center gap-3">
									<div class="w-8 h-8 rounded-full overflow-hidden border border-(--border-light)">
										<img
											src={Kry_Rithisak}
											class="w-full h-full object-cover"
											alt=""
											width="32"
											height="32"
										/>
									</div>
									<span class="text-sm">
										Kry-Rithisak/<span class="text-(--text-light) font-medium">
											{languageStore.t(`projects.${p.langKey}.title`)}
										</span>
									</span>
								</div>
								<Icon name="GoArrowRight" class="text-gray-500 group-hover:text-(--text-light)" />
							</button>
						{/each}
					{/if}
				</div>
			</div>

			<div class="p-4 bg-(--pixel2) flex justify-between items-center">
				<button
					type="button"
					onclick={() => startChat(null)}
					class="text-xs text-blue-500 hover:underline font-medium cursor-pointer"
				>
					Continue with General Purpose Chat
				</button>
				<button
					type="button"
					onclick={onClose}
					class="px-5 py-2 bg-(--pixel2) hover:bg-(--pixel-hover) border border-(--border-light) rounded-md text-sm font-medium cursor-pointer"
				>
					Cancel
				</button>
			</div>
		</div>
	</div>
{/if}
