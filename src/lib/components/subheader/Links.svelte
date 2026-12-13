<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import type { IconName } from '$lib/icons/iconData';

	let moreOpen = $state(false);
	let moreEl: HTMLDivElement | null = $state(null);

	const allLinks: { name: string; path: string; icon: IconName }[] = $derived([
		{ name: languageStore.t('links')?.welcome || 'Welcome', path: '/', icon: 'FaHome' },
		{ name: languageStore.t('links')?.portfolio || 'Portfolio', path: '/portfolio', icon: 'MdOutlineCode' },
		{ name: languageStore.t('links')?.devQuiz || 'Dev Quiz', path: '/dev-quiz', icon: 'LuBrain' },
		{ name: languageStore.t('links')?.contact || 'Get in Touch', path: '/contact', icon: 'RiMessage2Line' }
	]);

	const visibleLinks = $derived(allLinks.slice(0, 2));
	const overflowLinks = $derived(allLinks.slice(2));

	$effect(() => {
		const handler = (e: MouseEvent) => {
			if (moreEl && !moreEl.contains(e.target as Node)) {
				moreOpen = false;
			}
		};
		document.addEventListener('mousedown', handler);
		return () => document.removeEventListener('mousedown', handler);
	});

	function isActive(path: string): boolean {
		const current = page.url.pathname;
		if (path === '/') return current === '/' || current === '/welcome';
		return current === path || current.startsWith(`${path}/`);
	}
</script>

<div class="relative z-20 bg-(--light) border-b border-(--border-light)">
	<div class="flex items-end px-4 sm:px-6 md:px-10">
		<!-- Mobile -->
		<div class="flex items-end justify-between w-full md:hidden">
			<div class="flex items-end">
				{#each visibleLinks as link (link.path)}
					<a
						href={link.path}
						data-text={link.name}
						class={isActive(link.path) ? 'active nav-link' : 'inactive nav-link'}
					>
						<div class="flex items-center gap-1.5 whitespace-nowrap">
							<span class="flex-shrink-0"><Icon name={link.icon} size={14} /></span>
							<span class="text-sm">{link.name}</span>
						</div>
					</a>
				{/each}
			</div>

			{#if overflowLinks.length > 0}
				<div bind:this={moreEl} class="relative flex items-end pb-3">
					<button
						onclick={() => (moreOpen = !moreOpen)}
						class={`flex items-center justify-center w-7 h-7 rounded-md text-(--text-gray) transition-colors duration-150 cursor-pointer hover:bg-(--pixel-hover) hover:text-(--text-light) ${
							moreOpen ? 'bg-(--pixel-hover) text-(--text-light)' : ''
						}`}
						aria-label="More links"
					>
						<Icon name="BsThreeDots" size={16} />
					</button>

					{#if moreOpen}
						<div
							class="absolute top-[calc(100%+8px)] right-0 bg-(--pixel2) border border-(--border-light) rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.2)] min-w-[180px] z-50 overflow-hidden"
							style="animation: sp-panel 0.18s cubic-bezier(.16,1,.3,1)"
						>
							{#each overflowLinks as link (link.path)}
								<button
									onclick={() => {
										moreOpen = false;
										goto(link.path);
									}}
									class="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-(--text-light) hover:bg-(--pixel-hover) transition-colors duration-100 cursor-pointer"
								>
									<span class="text-(--text-gray) flex-shrink-0">
										<Icon name={link.icon} size={14} />
									</span>
									{link.name}
								</button>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</div>

		<!-- Desktop -->
		<div class="hidden md:flex items-end">
			{#each allLinks as link (link.path)}
				<a
					href={link.path}
					data-text={link.name}
					class={isActive(link.path) ? 'active nav-link' : 'inactive nav-link'}
				>
					<div class="flex items-center gap-1.5 whitespace-nowrap">
						<span class="flex-shrink-0"><Icon name={link.icon} size={14} /></span>
						<span class="text-sm">{link.name}</span>
					</div>
				</a>
			{/each}
		</div>
	</div>
</div>
