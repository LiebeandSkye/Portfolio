<script lang="ts">
	import Projects from '$lib/data/projects';
	import Icon from '$lib/components/ui/Icon.svelte';

	interface Props {
		selectedTags: string[];
		onTagChange: (tag: string) => void;
		onClearFilters: () => void;
	}

	let { selectedTags, onTagChange, onClearFilters }: Props = $props();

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

	const allTags = (() => {
		const set = new Set<string>();
		Projects.forEach((p) => p.tags?.forEach((tag) => set.add(tag)));
		return Array.from(set).sort();
	})();

	const filteredTags = $derived(
		allTags.filter((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
	);

	function handleClear() {
		onClearFilters();
		isOpen = false;
	}
</script>

<div class="relative" bind:this={dropdownEl}>
	<button
		onclick={() => (isOpen = !isOpen)}
		class="flex items-center gap-2 bg-(--pixel) border border-(--border-light) rounded-md px-3 py-1 text-sm font-medium text-(--text-light) hover:bg-(--pixel-hover) transition-colors cursor-pointer"
	>
		<span>Filter by Tag</span>
		{#if selectedTags.length > 0}
			<span
				class="bg-(--sucess) text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0"
			>
				{selectedTags.length}
			</span>
		{/if}
		<Icon
			name="FaCaretDown"
			class={`text-(--text-gray) text-xs transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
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

			<div class="max-h-64 overflow-y-auto github-scrollbar">
				<button
					type="button"
					onclick={handleClear}
					class="w-full flex items-center px-3 py-2 text-sm cursor-pointer hover:bg-(--pixel-hover) border-b border-(--border-light) text-(--text-light) text-left"
				>
					<div class="w-5 flex items-center flex-shrink-0">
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
						<div class="w-5 flex items-center flex-shrink-0">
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
