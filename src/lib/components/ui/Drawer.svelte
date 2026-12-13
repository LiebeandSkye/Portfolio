<script lang="ts">
	import { page } from '$app/state';
	import { portal } from '$lib/actions/portal';
	import Icon from '$lib/components/ui/Icon.svelte';
	import DarkTheme from '$lib/components/header/DarkTheme.svelte';
	import Language from '$lib/components/header/Language.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import Information from '$lib/data/contacts';
	import { languageStore } from '$lib/stores/language.svelte';
	import profile from '$lib/assets/Kry_Rithisak.optimized.jpg';
	import type { IconName } from '$lib/icons/iconData';

	interface Props {
		isOpen: boolean;
		toggleSidebar: () => void;
	}

	let { isOpen, toggleSidebar }: Props = $props();

	const LINK_DEFS: { path: string; icon: IconName; labelKey: string }[] = [
		{ path: '/', icon: 'FaHome', labelKey: 'links.welcome' },
		{ path: '/portfolio', icon: 'MdOutlineCode', labelKey: 'links.portfolio' },
		{ path: '/dev-quiz', icon: 'LuBrain', labelKey: 'links.devQuiz' },
		{ path: '/contact', icon: 'RiMessage2Line', labelKey: 'links.contact' }
	];

	const links = $derived(
		LINK_DEFS.map((l) => ({
			...l,
			name: languageStore.t<string>(l.labelKey)
		}))
	);

	let notificationShow = $state(false);
	let quote = $state<{ text: string; author: string }>({ text: '', author: '' });

	function randomizeQuote() {
		const quotes = languageStore.t<{ text: string; author: string }[]>('quotes');
		if (Array.isArray(quotes) && quotes.length > 0) {
			quote = quotes[Math.floor(Math.random() * quotes.length)];
		}
	}

	$effect(() => {
		// Re-run when language changes
		void languageStore.currentLang.code;
		randomizeQuote();
	});

	$effect(() => {
		if (typeof document === 'undefined') return;
		const body = document.body;

		if (isOpen) {
			const sw = window.innerWidth - document.documentElement.clientWidth;
			requestAnimationFrame(() => {
				body.style.overflow = 'hidden';
				body.style.paddingRight = `${sw}px`;
			});
		} else {
			body.style.overflow = '';
			body.style.paddingRight = '';
		}

		return () => {
			body.style.overflow = '';
			body.style.paddingRight = '';
		};
	});

	$effect(() => {
		if (!isOpen) return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') toggleSidebar();
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	});

	function handleCopy() {
		notificationShow = true;
		setTimeout(() => {
			notificationShow = false;
		}, 2500);
	}

	function isLinkActive(path: string): boolean {
		const current = page.url.pathname;
		if (path === '/') return current === '/';
		return current === path || current.startsWith(`${path}/`);
	}
</script>

<div use:portal>
	{#if isOpen}
		<div
			class="fixed inset-0 bg-black/65 backdrop-blur-[1px] z-70"
			onclick={toggleSidebar}
			aria-hidden="true"
		></div>
	{/if}

	<div
		role="dialog"
		aria-modal="true"
		aria-label="Navigation Menu"
		class={`fixed top-0 right-0 h-full w-74 md:w-100
			bg-(--light) text-(--text-light) dark:bg-(--dark-bg) dark:text-(--dark-text)
			shadow-2xl z-70 border-l border-(--border-light)
			overflow-y-auto github-scrollbar
			transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
			will-change-transform transform-gpu
			ring-1 ring-white/20 dark:ring-white/10
			${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
	>
		<!-- Close -->
		<div class="flex justify-end p-6">
			<button onclick={toggleSidebar} class="text-lg cursor-pointer" aria-label="Close Menu">
				<Icon name="RxCross2" />
			</button>
		</div>

		<!-- Profile -->
		<div class="px-8 pb-4">
			<div class="w-28 h-28 overflow-hidden mb-2">
				<img
					src={profile}
					alt="Kry Rithisak"
					width="112"
					height="112"
					class="w-full h-full rounded-full object-cover"
					loading="lazy"
				/>
			</div>
			<div class="flex flex-col gap-1">
				<p class="font-semibold text-(--text-light) text-xl">{languageStore.t('name')}</p>
				<p class="text-(--text-gray) font-semibold text-md leading-relaxed">
					{languageStore.t('job')}
				</p>
				<p class="text-gray-400 leading-relaxed text-xs">{languageStore.t('description')}</p>
			</div>
		</div>

		<!-- Settings -->
		<div class="px-8 py-2">
			<div class="flex flex-col gap-1 mb-1">
				<p class="text-gray-400 text-xs">Settings</p>
				<div class="w-full h-[1px] bg-(--border-light)"></div>
			</div>
			<DarkTheme variant="toggle" />
			<Language variant="selector" />
		</div>

		<!-- Links -->
		<div class="flex flex-col gap-2 px-8">
			<div class="flex flex-col gap-1 mb-1">
				<p class="text-gray-400 text-xs">Explore</p>
				<div class="w-full h-[1px] bg-(--border-light)"></div>
			</div>
			{#each links as link (link.path)}
				{@const active = isLinkActive(link.path)}
				<a
					href={link.path}
					onclick={toggleSidebar}
					class="group flex items-center gap-3 py-2 text-sm px-2 hover:bg-(--pixel-hover) rounded-lg transition-colors"
				>
					<div class={`flex items-center gap-2 transition-colors ${active ? '' : 'text-(--text-light)'}`}>
						<span class={`text-lg ${active ? '' : 'text-gray-400'}`}>
							<Icon name={link.icon} />
						</span>
						{link.name}
					</div>
					{#if active}
						<span
							class="w-1.5 h-1.5 bg-orange-500 rounded-full shadow-[0_0_8px_rgba(249,115,22,0.6)] mt-1"
						></span>
					{/if}
				</a>
			{/each}

			<a
				href="/sakupilot"
				onclick={toggleSidebar}
				class="group flex items-center justify-between gap-3 py-2.5 px-2 w-full
					text-sm text-(--text-light) hover:bg-(--pixel-hover) rounded-lg
					transition-all duration-200 cursor-pointer"
			>
				<div class="flex items-center gap-2">
					<span class="text-lg text-gray-400 group-hover:text-(--sucess) transition-colors">
						<Icon name="GoDependabot" />
					</span>
					<span>{languageStore.t('sakupilot.drawerLabel') || 'SakuPilot'}</span>
				</div>
				<span
					class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold
						bg-gradient-to-r from-blue-600/20 to-purple-600/20
						border border-blue-500/30 text-blue-400
						group-hover:border-blue-400/60 group-hover:text-blue-300
						shadow-[0_0_8px_rgba(59,130,246,0.12)]
						transition-all duration-200 whitespace-nowrap"
				>
					✦ {languageStore.t('sakupilot.drawerTag') || 'AI Chat'}
				</span>
			</a>
		</div>

		<!-- Social -->
		<div class="flex flex-col gap-1 px-8 mt-4">
			<div class="flex flex-col gap-1 mb-1">
				<p class="text-gray-400 text-xs">Connect with me</p>
				<div class="w-full h-[1px] bg-(--border-light)"></div>
			</div>
			<div class="flex flex-col py-2">
				{#each Information as info}
					<div
						class="flex items-center gap-2.5 hover:bg-(--pixel-hover) rounded-lg py-2 px-2 cursor-pointer"
					>
						<div class="text-(--text-gray) text-lg">
							<Icon name={info.icon} />
						</div>
						{#if info.copy}
							<div class="flex items-center gap-1">
								<span class="text-(--text-light) text-sm">{info.name}</span>
								<CopyButton
									text={info.name}
									isNotificationActive={notificationShow}
									onCopy={handleCopy}
								/>
							</div>
						{:else}
							<a
								target="_blank"
								rel="noopener noreferrer"
								href={info.type === 'email' ? `mailto:${info.url}` : info.url}
								class={`text-(--text-light) text-sm ${info.blue ? 'hover:underline' : 'hover:opacity-70'}`}
							>
								{info.name}
							</a>
						{/if}
					</div>
				{/each}
			</div>
		</div>

		<!-- Bottom -->
		<div class="flex flex-col gap-1 px-8 pb-8">
			<div class="flex flex-col gap-1 mb-1">
				<p class="text-gray-400 text-xs">Others</p>
				<div class="w-full h-[1px] bg-(--border-light)"></div>
			</div>
			<a
				href="/about-website"
				onclick={toggleSidebar}
				class="text-(--text-gray) flex items-center gap-2 px-2 py-1 mt-1 hover:bg-(--pixel-hover) rounded-lg cursor-pointer"
			>
				<Icon name="PiInfoDuotone" />
				<span class="text-(--text-light)">{languageStore.t('aboutWebsite')}</span>
			</a>
			<div class="w-full h-[1px] bg-(--border-light) md:hidden mt-2"></div>
			<div class="md:hidden mt-2">
				<div class="flex justify-between items-start mb-2">
					<div class="flex-1">
						<p class="text-(--sucess) leading-relaxed text-sm italic">{quote.text}</p>
						<p class="text-(--sucess) leading-relaxed text-xs mt-2">{quote.author}</p>
					</div>
					<button
						onclick={randomizeQuote}
						title={languageStore.t('randomizeBtn')}
						class="p-2 text-(--sucess) hover:bg-green-500/10 rounded-full transition-all cursor-pointer"
					>
						<Icon name="FaRandom" size={14} />
					</button>
				</div>
			</div>
		</div>
	</div>
</div>
