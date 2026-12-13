<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import Kry_Rithisak from '$lib/assets/Kry_Rithisak.optimized.jpg';
	import SakuPilotIcon from '$lib/assets/Tools/SakuPilotIcon.poster.png';
	import type Projects from '$lib/data/projects';

	type ProjectItem = (typeof Projects)[number];

	interface Props {
		filteredProjects: ProjectItem[];
		searchQuery: string;
		onSearchQueryChange: (val: string) => void;
		startChat: (project: ProjectItem | null) => void;
	}

	let { filteredProjects, searchQuery, onSearchQueryChange, startChat }: Props = $props();
</script>

<div class="flex flex-col items-center p-6">
	<div class="relative w-24 h-24 flex items-center justify-center mb-6 mt-4 select-none">
		<div
			class="absolute inset-0 rounded-full bg-gradient-to-b from-white/30 via-neutral-500/20 to-black/40 dark:from-white/15 dark:via-neutral-700/20 dark:to-black/60 blur-[3px] opacity-90 pointer-events-none"
		></div>
		<div
			class="absolute inset-[3px] bg-gradient-to-b from-white/20 via-(--pixel2) to-black/20 dark:from-white/10 dark:via-(--pixel2) dark:to-black/40 border border-black/10 dark:border-white/10 rounded-full flex items-center justify-center p-2 shadow-[inset_0_2px_4px_rgba(255,255,255,0.2)] select-none"
		>
			<img
				src={SakuPilotIcon}
				alt="SakuPilot"
				class="w-full h-full object-contain filter drop-shadow-[0_8px_12px_rgba(0,0,0,0.35)] select-none pointer-events-none"
				draggable={false}
			/>
		</div>
	</div>

	<h2 class="text-2xl font-bold mb-3 text-(--text-light)">Ask SakuPilot</h2>
	<p class="text-center text-[#8b949e] text-[14px] px-4 mb-8">
		Select one of my projects to get started.
	</p>

	<div class="w-full border border-(--border-light) rounded-lg bg-(--pixel) overflow-hidden">
		<div class="flex items-center px-3 py-2.5 border-b border-(--border-light)">
			<Icon name="IoSearchOutline" class="text-[#8b949e] mr-2" size={18} />
			<input
				type="text"
				placeholder="Search a project to chat about"
				class="bg-transparent w-full text-sm outline-none placeholder:text-(--text-gray)"
				value={searchQuery}
				oninput={(e) => onSearchQueryChange(e.currentTarget.value)}
			/>
		</div>

		<div class="max-h-[140px] overflow-y-auto github-scrollbar">
			{#each filteredProjects as p (p.id)}
				<button
					type="button"
					onclick={() => startChat(p)}
					class="w-full flex items-center justify-between px-4 py-2 hover:bg-(--pixel-hover) group cursor-pointer"
				>
					<div class="flex items-center gap-3 text-sm">
						<div class="w-7 h-7 rounded-full overflow-hidden flex-shrink-0">
							<img
								src={Kry_Rithisak}
								class="w-full h-full object-cover"
								alt=""
								width="28"
								height="28"
								loading="lazy"
							/>
						</div>
						<span class="text-(--text-light)">
							Kry-Rithisak/<span class="font-medium">
								{languageStore.t(`projects.${p.langKey}.title`)}
							</span>
						</span>
					</div>
					<Icon name="GoArrowRight" class="text-[#8b949e]" />
				</button>
			{/each}
		</div>

		<button
			type="button"
			onclick={() => startChat(null)}
			class="w-full flex items-center justify-between px-4 py-4 hover:bg-(--pixel-hover) border-t border-(--border-light) transition-colors cursor-pointer"
		>
			<span class="text-sm font-medium text-(--text-light)">General purpose chat</span>
			<Icon name="GoArrowRight" class="text-[#8b949e]" />
		</button>
	</div>
</div>
