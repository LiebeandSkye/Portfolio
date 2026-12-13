<script lang="ts">
	import { goto } from '$app/navigation';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import Projects from '$lib/data/projects';
	import Kry_Rithisak from '$lib/assets/Kry_Rithisak.optimized.jpg';
	import SearchPalette, { type SearchResultItem } from '$lib/components/header/SearchPalette.svelte';
	import type { IconName } from '$lib/icons/iconData';

	interface Props {
		onOpenChat?: () => void;
	}

	let { onOpenChat }: Props = $props();

	const PAGE_DEFS: { id: string; path: string; icon: IconName; labelKey: string; actionKey: string }[] = [
		{ id: 'welcome', path: '/', icon: 'FaHome', labelKey: 'links.welcome', actionKey: 'search.visit' },
		{ id: 'portfolio', path: '/portfolio', icon: 'MdOutlineCode', labelKey: 'links.portfolio', actionKey: 'search.visit' },
		{ id: 'dev-quiz', path: '/dev-quiz', icon: 'FaBrain', labelKey: 'links.devQuiz', actionKey: 'search.visit' },
		{ id: 'contact', path: '/contact', icon: 'RiMessage2Line', labelKey: 'links.contact', actionKey: 'search.visit' }
	];

	const PILOT_DEFS: { id: string; icon: IconName; labelKey: string; actionKey: string; pilotAction: 'openChat' | 'openImmersive' }[] = [
		{ id: 'pilot-chat', icon: 'GoDependabot', labelKey: 'search.quickChat', actionKey: 'search.startConversation', pilotAction: 'openChat' },
		{ id: 'pilot-immersive', icon: 'MdFullscreen', labelKey: 'search.immersive', actionKey: 'search.startConversation', pilotAction: 'openImmersive' }
	];

	let isOpen = $state(false);
	let query = $state('');
	let activeIndex = $state(0);

	const pages = $derived(
		PAGE_DEFS.map((p) => ({
			...p,
			label: languageStore.t<string>(p.labelKey) || p.id,
			action: languageStore.t<string>(p.actionKey) || 'Visit'
		}))
	);

	const pilotEntries = $derived(
		PILOT_DEFS.map((e) => ({
			...e,
			label: languageStore.t<string>(e.labelKey) || e.id,
			action: languageStore.t<string>(e.actionKey) || 'Start conversation'
		}))
	);

	const projects = $derived(
		Projects.map((p) => ({
			id: `project-${p.id}`,
			path: `/portfolio/${p.id}`,
			label: languageStore.t<string>(`projects.${p.langKey}.title`) || p.title || '',
			desc: languageStore.t<string>(`projects.${p.langKey}.description`) || '',
			action: languageStore.t<string>('search.jumpTo') || 'Jump to'
		}))
	);

	const q = $derived(query.trim().toLowerCase());
	const filteredPages = $derived(
		q ? pages.filter((p) => p.label.toLowerCase().includes(q)) : pages
	);
	const filteredProjects = $derived(
		q
			? projects.filter(
					(p) => p.label.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
				)
			: projects
	);
	const filteredPilot = $derived(
		q ? pilotEntries.filter((e) => e.label.toLowerCase().includes(q)) : pilotEntries
	);

	const allResults: SearchResultItem[] = $derived([
		...filteredPages.map((p) => ({ ...p, _type: 'page' as const })),
		...filteredProjects.map((p) => ({ ...p, _type: 'project' as const })),
		...filteredPilot.map((e) => ({ ...e, _type: 'pilot' as const }))
	]);

	function open() {
		isOpen = true;
		query = '';
		activeIndex = 0;
	}

	function close() {
		isOpen = false;
		query = '';
		activeIndex = 0;
	}

	$effect(() => {
		const handler = (e: KeyboardEvent) => {
			const tag = document.activeElement?.tagName;
			if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
				e.preventDefault();
				open();
			}
			if (e.key === 'Escape' && isOpen) close();
		};
		window.addEventListener('keydown', handler);
		return () => window.removeEventListener('keydown', handler);
	});

	function handleQueryChange(val: string) {
		query = val;
		activeIndex = 0;
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			activeIndex = Math.min(activeIndex + 1, allResults.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			activeIndex = Math.max(activeIndex - 1, 0);
		} else if (e.key === 'Enter') {
			e.preventDefault();
			const item = allResults[activeIndex];
			if (item) handleSelect(item);
		}
	}

	function handleSelect(item: SearchResultItem) {
		close();
		if (item._type === 'pilot') {
			if (item.pilotAction === 'openChat') {
				onOpenChat?.();
			} else if (item.pilotAction === 'openImmersive') {
				goto('/sakupilot');
			}
		} else if (item.path) {
			goto(item.path);
		}
	}

	function getFlatIndex(type: 'page' | 'project' | 'pilot', i: number): number {
		if (type === 'page') return i;
		if (type === 'project') return filteredPages.length + i;
		return filteredPages.length + filteredProjects.length + i;
	}
</script>

<!-- Desktop button -->
<div class="hidden md:block">
	<button
		onclick={open}
		class="flex items-center gap-2 pl-3 pr-2 py-1.5
			border border-(--border-light)
			rounded-md text-sm bg-transparent
			text-(--text-gray)
			hover:border-[#0969da] hover:bg-(--pixel)
			transition-all duration-150 cursor-pointer
			min-w-[190px] text-left"
	>
		<Icon name="CiSearch" size={15} class="flex-shrink-0" />
		<span class="flex-1 text-[13px]">{languageStore.t('searchPlaceholder') || 'Search...'}</span>
		<kbd
			class="text-[10px] bg-(--pixel) border border-(--border-light) rounded px-1.5 py-0.5 text-(--text-gray) font-sans"
		>
			/
		</kbd>
	</button>
</div>

<!-- Mobile button -->
<button
	onclick={open}
	aria-label="Open search"
	class="icon-button border border-(--border-light) md:hidden flex items-center justify-center p-2 rounded-md transition-all"
>
	<Icon name="CiSearch" size={20} class="text-(--text-light)" />
</button>

<SearchPalette
	{isOpen}
	{query}
	onQueryChange={handleQueryChange}
	onKeyDown={handleKeyDown}
	onClose={close}
	{allResults}
	{filteredPages}
	{filteredProjects}
	{filteredPilot}
	{getFlatIndex}
	{activeIndex}
	onActiveIndexChange={(idx) => (activeIndex = idx)}
	onSelect={handleSelect}
	avatarSrc={Kry_Rithisak}
/>
