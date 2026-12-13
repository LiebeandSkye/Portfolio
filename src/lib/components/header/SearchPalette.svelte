<script lang="ts">
	import { portal } from '$lib/actions/portal';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import type { IconName } from '$lib/icons/iconData';

	export interface SearchResultItem {
		id: string;
		path?: string;
		icon?: IconName;
		label: string;
		desc?: string;
		action: string;
		pilotAction?: 'openChat' | 'openImmersive';
		_type: 'page' | 'project' | 'pilot';
	}

	interface Props {
		isOpen: boolean;
		query: string;
		onQueryChange: (val: string) => void;
		onKeyDown: (e: KeyboardEvent) => void;
		onClose: () => void;
		allResults: SearchResultItem[];
		filteredPages: Omit<SearchResultItem, '_type'>[];
		filteredProjects: Omit<SearchResultItem, '_type'>[];
		filteredPilot: Omit<SearchResultItem, '_type'>[];
		getFlatIndex: (type: 'page' | 'project' | 'pilot', i: number) => number;
		activeIndex: number;
		onActiveIndexChange: (index: number) => void;
		onSelect: (item: SearchResultItem) => void;
		avatarSrc: string;
	}

	let {
		isOpen,
		query,
		onQueryChange,
		onKeyDown,
		onClose,
		allResults,
		filteredPages,
		filteredProjects,
		filteredPilot,
		getFlatIndex,
		activeIndex,
		onActiveIndexChange,
		onSelect,
		avatarSrc
	}: Props = $props();

	let inputEl: HTMLInputElement | null = $state(null);
	let listEl: HTMLDivElement | null = $state(null);

	$effect(() => {
		if (!isOpen || typeof document === 'undefined') return;
		const y = window.scrollY;
		document.body.style.overflow = 'hidden';
		document.body.style.position = 'fixed';
		document.body.style.width = '100%';
		document.body.style.top = `-${y}px`;

		const id = setTimeout(() => inputEl?.focus(), 60);

		return () => {
			clearTimeout(id);
			document.body.style.overflow = '';
			document.body.style.position = '';
			document.body.style.width = '';
			document.body.style.top = '';
			window.scrollTo(0, y);
		};
	});

	$effect(() => {
		void activeIndex;
		if (!listEl) return;
		const el = listEl.querySelector('[data-active="true"]');
		el?.scrollIntoView({ block: 'nearest' });
	});

	const noResults = $derived(allResults.length === 0);
</script>

{#if isOpen}
	<div
		use:portal
		class="fixed inset-0 z-70 flex justify-center items-start"
		style="background: rgba(0,0,0,0.55); backdrop-filter: blur(2px); animation: sp-backdrop 0.18s ease;"
		onmousedown={(e) => {
			if (e.target === e.currentTarget) onClose();
		}}
	>
		<div
			class="w-[84%] mt-[2vh] bg-(--pixel2) border border-(--border-light) rounded-xl overflow-hidden flex flex-col h-auto shadow-[0_24px_80px_rgba(0,0,0,0.4)]"
			style="animation: sp-panel 0.2s cubic-bezier(.16,1,.3,1);"
			onmousedown={(e) => e.stopPropagation()}
			role="dialog"
			aria-modal="true"
			aria-label="Search"
		>
			<!-- Input row -->
			<div class="flex items-center gap-3 px-4 py-3 border-b border-(--border-light) flex-shrink-0">
				<Icon name="CiSearch" size={17} class="text-(--text-gray) flex-shrink-0" />
				<input
					bind:this={inputEl}
					type="text"
					value={query}
					oninput={(e) => onQueryChange(e.currentTarget.value)}
					onkeydown={onKeyDown}
					placeholder={languageStore.t('search.placeholder') || 'Search this website...'}
					class="flex-1 bg-transparent text-(--text-light) text-sm outline-none placeholder:text-(--text-gray)"
					autocomplete="off"
					spellcheck={false}
				/>
				<button
					onclick={onClose}
					class="hidden md:flex items-center text-[11px] text-(--text-gray) border border-(--border-light) rounded px-1.5 py-0.5 hover:text-(--text-light) hover:border-(--text-gray) transition-colors cursor-pointer flex-shrink-0 font-mono"
				>
					ESC
				</button>
				<button
					onclick={onClose}
					class="md:hidden text-(--text-gray) hover:text-(--text-light) cursor-pointer flex-shrink-0 transition-colors"
					aria-label="Close search"
				>
					<Icon name="IoClose" size={17} />
				</button>
			</div>

			<!-- Results -->
			<div bind:this={listEl} class="overflow-y-auto github-scrollbar overflow-x-clip" style="max-height: 360px;">
				{#if noResults}
					<p class="py-10 text-center text-sm text-(--text-gray)">
						{languageStore.t('portfolio.noMatches') || 'No results found'}
					</p>
				{:else}
					{#if filteredPages.length > 0}
						<div>
							<div class="px-4 pt-3 pb-1">
								<span class="text-[11px] font-semibold text-(--text-gray) uppercase tracking-wider">
									{languageStore.t('search.pages') || 'Pages'}
								</span>
							</div>
							{#each filteredPages as page, i (page.id)}
								{@const fi = getFlatIndex('page', i)}
								{@const isActive = activeIndex === fi}
								<button
									data-active={isActive}
									onclick={() => onSelect({ ...page, _type: 'page' })}
									onmouseenter={() => onActiveIndexChange(fi)}
									class={`group w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors duration-75 cursor-pointer border-l-2 ${
										isActive
											? 'bg-(--pixel) border-l-(--sucess)'
											: 'bg-transparent border-l-transparent hover:bg-(--pixel)'
									}`}
								>
									<div class="flex-1 min-w-0 mr-4">
										<span class="flex items-center gap-3">
											{#if page.icon}
												<span class="text-(--text-gray) flex-shrink-0">
													<Icon name={page.icon} size={14} />
												</span>
											{/if}
											<span class="text-(--text-light) text-sm">{page.label}</span>
										</span>
									</div>
									<div class="flex-shrink-0">
										<span class="text-xs text-(--text-gray) group-hover:text-(--text-light) transition-colors">
											{page.action}
										</span>
									</div>
								</button>
							{/each}
						</div>
					{/if}

					<div class="w-full h-[0.5px] mt-4 -mb-2 bg-(--border-light)"></div>

					{#if filteredProjects.length > 0}
						<div>
							<div class="px-4 pt-3 pb-1">
								<span class="text-[11px] font-semibold text-(--text-gray) uppercase tracking-wider">
									{languageStore.t('search.projects') || 'Projects'}
								</span>
							</div>
							{#each filteredProjects as proj, i (proj.id)}
								{@const fi = getFlatIndex('project', i)}
								{@const isActive = activeIndex === fi}
								<button
									data-active={isActive}
									onclick={() => onSelect({ ...proj, _type: 'project' })}
									onmouseenter={() => onActiveIndexChange(fi)}
									class={`group w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors duration-75 cursor-pointer border-l-2 ${
										isActive
											? 'bg-(--pixel) border-l-(--sucess)'
											: 'bg-transparent border-l-transparent hover:bg-(--pixel)'
									}`}
								>
									<div class="flex-1 min-w-0 mr-4">
										<span class="flex items-center gap-3 min-w-0">
											<span class="w-5 h-5 rounded-full overflow-hidden flex-shrink-0 border border-(--border-light)">
												<img src={avatarSrc} class="w-full h-full object-cover" alt="" />
											</span>
											<span class="text-sm text-(--text-gray) truncate">
												Kry-Rithisak/<span class="text-(--text-light) font-semibold">{proj.label}</span>
											</span>
										</span>
									</div>
									<div class="flex-shrink-0">
										<span class="text-xs text-(--text-gray) group-hover:text-(--text-light) transition-colors">
											{proj.action}
										</span>
									</div>
								</button>
							{/each}
						</div>
					{/if}

					<div class="w-full h-[0.5px] mt-4 -mb-2 bg-(--border-light)"></div>

					{#if filteredPilot.length > 0}
						<div>
							<div class="px-4 pt-3 pb-1">
								<span class="text-[11px] font-semibold text-(--text-gray) uppercase tracking-wider">
									SakuPilot
								</span>
							</div>
							{#each filteredPilot as entry, i (entry.id)}
								{@const fi = getFlatIndex('pilot', i)}
								{@const isActive = activeIndex === fi}
								<button
									data-active={isActive}
									onclick={() => onSelect({ ...entry, _type: 'pilot' })}
									onmouseenter={() => onActiveIndexChange(fi)}
									class={`group w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors duration-75 cursor-pointer border-l-2 ${
										isActive
											? 'bg-(--pixel) border-l-(--sucess)'
											: 'bg-transparent border-l-transparent hover:bg-(--pixel)'
									}`}
								>
									<div class="flex-1 min-w-0 mr-4">
										<span class="flex items-center gap-3">
											{#if entry.icon}
												<span class="text-(--sucess) flex-shrink-0">
													<Icon name={entry.icon} size={14} />
												</span>
											{/if}
											<span class="text-(--text-light) text-sm">{entry.label}</span>
										</span>
									</div>
									<div class="flex-shrink-0">
										<span class="text-xs text-(--text-gray) group-hover:text-(--text-light) transition-colors">
											{entry.action}
										</span>
									</div>
								</button>
							{/each}
						</div>
					{/if}
				{/if}
			</div>

			<!-- Footer hints -->
			<div class="flex items-center gap-3 px-4 py-2 text-[11px] text-(--text-gray) select-none flex-shrink-0">
				<span>
					<kbd class="bg-(--pixel) border border-(--border-light) rounded px-1 py-0.5 font-mono text-[10px] text-(--text-gray)">
						↑↓
					</kbd> navigate
				</span>
				<span>
					<kbd class="bg-(--pixel) border border-(--border-light) rounded px-1 py-0.5 font-mono text-[10px] text-(--text-gray)">
						↵
					</kbd> open
				</span>
				<span>
					<kbd class="bg-(--pixel) border border-(--border-light) rounded px-1 py-0.5 font-mono text-[10px] text-(--text-gray)">
						esc
					</kbd> close
				</span>
				<span class="ml-auto hidden md:inline">
					Press <kbd class="bg-(--pixel) border border-(--border-light) rounded px-1 py-0.5 font-mono text-[10px] text-(--text-gray)">/</kbd> to search
				</span>
			</div>
		</div>
	</div>
{/if}

<style>
	@keyframes -global-sp-backdrop {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
</style>
