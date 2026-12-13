<script lang="ts">
	import { goto } from '$app/navigation';
	import Projects from '$lib/data/projects';
	import Icon from '$lib/components/ui/Icon.svelte';
	import TagFilter from '$lib/components/portfolio/TagFilter.svelte';
	import { sakuPilotStore } from '$lib/stores/sakupilot.svelte';

	interface Props {
		allTags: string[];
		selectedTags: string[];
		onTagChange: (tag: string) => void;
		onClearFilters: () => void;
		view: 'list' | 'grid';
		onViewChange: (view: 'list' | 'grid') => void;
	}

	let { allTags, selectedTags, onTagChange, onClearFilters, view, onViewChange }: Props = $props();

	let isOpen = $state(false);
	let searchTerm = $state('');
	let dropdownEl: HTMLDivElement | null = $state(null);

	$effect(() => {
		const handler = (e: MouseEvent) => {
			if (dropdownEl && !dropdownEl.contains(e.target as Node)) {
				isOpen = false;
			}
		};
		document.addEventListener('mousedown', handler);
		return () => document.removeEventListener('mousedown', handler);
	});

	const filteredTags = $derived(
		allTags.filter((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
	);

	function handleRandom() {
		if (!Projects.length) return;
		const random = Projects[Math.floor(Math.random() * Projects.length)];
		goto(`/portfolio/${random.id}`);
	}
</script>

<div class="py-4 border-b border-(--border-light)">
	<!-- Desktop -->
	<div class="hidden md:flex items-center justify-between">
		<div class="flex items-center gap-3">
			<p class="text-(--text-light) text-sm font-medium">Layout</p>

			<div class="flex bg-(--pixel) rounded-md border border-(--border-light) overflow-hidden">
				<button
					onclick={() => onViewChange('list')}
					class={`px-3 py-1 flex items-center gap-2 text-sm font-semibold border-r border-(--border-light) transition-colors cursor-pointer ${
						view === 'list' ? 'text-(--text-light)' : 'text-(--text-gray) hover:bg-(--pixel-hover)'
					}`}
				>
					<Icon name="TiThList" class={view === 'list' ? 'text-red-400' : ''} /> list
				</button>
				<button
					onclick={() => onViewChange('grid')}
					class={`px-3 py-1 flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${
						view === 'grid' ? 'text-(--text-light)' : 'text-(--text-gray) hover:bg-(--pixel-hover)'
					}`}
				>
					<Icon name="IoGrid" class={view === 'grid' ? 'text-red-400' : ''} /> grid
				</button>
			</div>

			<div class="w-[1px] h-5 bg-(--border-light) mx-1"></div>

			<div class="relative" bind:this={dropdownEl}>
				<button
					onclick={() => (isOpen = !isOpen)}
					class="flex items-center gap-2 bg-(--pixel) border border-(--border-light) rounded-md px-4 py-1 text-sm font-semibold text-(--text-light) hover:bg-(--pixel-hover) transition-colors cursor-pointer"
				>
					Filter by Tag
					<Icon
						name="FaCaretDown"
						class={`text-(--text-gray) text-[10px] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
					/>
				</button>

				{#if isOpen}
					<div
						class="absolute left-0 mt-2 w-72 bg-(--pixel) border border-(--border-light) rounded-lg shadow-2xl z-50 overflow-hidden"
						style="animation: sp-panel 0.18s cubic-bezier(.16,1,.3,1)"
					>
						<div class="p-2 border-b border-(--border-light)">
							<div class="relative">
								<Icon name="FaSearch" class="absolute left-3 top-2.5 text-(--text-gray) text-xs" />
								<input
									type="text"
									placeholder="Search tags"
									bind:value={searchTerm}
									class="w-full bg-(--pixel2) border border-(--border-light) rounded-md py-1.5 pl-8 pr-3 text-sm text-(--text-light) focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
								/>
							</div>
						</div>
						<div class="max-h-56 overflow-y-auto github-scrollbar">
							<button
								type="button"
								onclick={() => {
									onClearFilters();
									isOpen = false;
								}}
								class="w-full flex items-center px-3 py-2 text-sm cursor-pointer hover:bg-(--pixel-hover) border-b border-(--border-light) text-(--text-light) text-left"
							>
								<div class="w-6 flex-shrink-0">
									{#if selectedTags.length === 0}
										<Icon name="FaCheck" class="text-[10px]" />
									{/if}
								</div>
								<span class="font-medium">All</span>
							</button>
							{#each filteredTags as tag (tag)}
								<button
									type="button"
									onclick={() => onTagChange(tag)}
									class="w-full flex items-center px-3 py-2 text-sm cursor-pointer hover:bg-(--pixel-hover) border-b border-(--border-light) last:border-0 text-(--text-light) text-left"
								>
									<div class="w-6 flex-shrink-0">
										{#if selectedTags.includes(tag)}
											<Icon name="FaCheck" class="text-[10px]" />
										{/if}
									</div>
									<span>{tag}</span>
								</button>
							{/each}
						</div>
					</div>
				{/if}
			</div>

			<button
				onclick={handleRandom}
				class="flex items-center gap-2 bg-(--pixel) border border-(--border-light) rounded-md px-3 py-1 text-sm font-medium text-(--text-light) hover:bg-(--pixel-hover) transition-colors cursor-pointer"
			>
				<Icon name="FaRandom" class="text-xs" /> Random
			</button>
		</div>

		<button
			onclick={sakuPilotStore.openChat}
			class="flex items-center gap-2 bg-(--sucess) text-white border border-(--sucess) rounded-md px-4 py-1.5 text-sm font-semibold hover:bg-(--sucess-hover) transition-colors cursor-pointer"
		>
			<Icon name="HiOutlineSparkles" class="text-lg" /> Ask SakuPilot
		</button>
	</div>

	<!-- Mobile -->
	<div class="flex flex-col gap-2 md:hidden">
		<div class="flex items-center gap-3">
			<span class="text-(--text-light) text-sm font-medium">Layout</span>
			<div class="flex bg-(--pixel) rounded-md border border-(--border-light) overflow-hidden">
				<button
					onclick={() => onViewChange('list')}
					class={`px-3 py-1.5 flex items-center gap-1.5 text-sm font-semibold border-r border-(--border-light) transition-colors cursor-pointer ${
						view === 'list' ? 'text-(--text-light)' : 'text-(--text-gray) hover:bg-(--pixel-hover)'
					}`}
				>
					<Icon name="TiThList" class={view === 'list' ? 'text-red-400' : ''} /> list
				</button>
				<button
					onclick={() => onViewChange('grid')}
					class={`px-3 py-1.5 flex items-center gap-1.5 text-sm font-semibold transition-colors cursor-pointer ${
						view === 'grid' ? 'text-(--text-light)' : 'text-(--text-gray) hover:bg-(--pixel-hover)'
					}`}
				>
					<Icon name="IoGrid" class={view === 'grid' ? 'text-red-400' : ''} /> grid
				</button>
			</div>
		</div>

		<div class="flex gap-2">
			<button
				onclick={handleRandom}
				class="flex-1 flex items-center justify-center gap-2 bg-(--pixel) border border-(--border-light) rounded-md py-2 text-sm font-semibold text-(--text-light) hover:bg-(--pixel-hover) transition-colors cursor-pointer"
			>
				<Icon name="FaRandom" class="text-xs" /> Random
			</button>
			<button
				onclick={sakuPilotStore.openChat}
				class="flex-1 flex items-center justify-center gap-2 bg-(--sucess) text-white border border-(--sucess) rounded-md py-2 text-sm font-semibold hover:bg-(--sucess-hover) transition-colors cursor-pointer"
			>
				<Icon name="HiOutlineSparkles" class="text-base" /> Ask SakuPilot
			</button>
		</div>

		<TagFilter {selectedTags} {onTagChange} {onClearFilters} />
	</div>
</div>
