<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import DarkTheme from '$lib/components/header/DarkTheme.svelte';
	import Search from '$lib/components/header/Search.svelte';
	import Language from '$lib/components/header/Language.svelte';
	import Navigation from '$lib/components/header/Navigation.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import Tooltip from '$lib/components/ui/Tooltip.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import { sakuPilotStore } from '$lib/stores/sakupilot.svelte';
	import SakuPilotIcon from '$lib/assets/Tools/SakuPilotIcon.poster.png';

	const isImmersiveChat = $derived(page.url.pathname === '/sakupilot');

	function handleOpenChat() {
		sakuPilotStore.openChat();
	}

	function handleBotAction() {
		if (window.matchMedia('(max-width: 767px)').matches) {
			goto('/sakupilot');
			return;
		}
		sakuPilotStore.openChat();
	}
</script>

<div
	class="relative bg-(--light) dark:bg-(--dark-bg) px-6 md:px-8 py-3 flex justify-between items-center dark:border-(--dark-border) z-30"
>
	<!-- Left: logo + name -->
	<div class="flex items-center gap-4">
		<div
			class="border border-(--text-light) dark:border-(--dark-text) rounded-md w-10 h-9 flex items-center justify-center font-bold text-(--text-light) dark:text-(--dark-text)"
		>
			<a href="/">K</a>
		</div>
		<span class="font-semibold text-(--text-light) dark:text-(--dark-text) text-md hidden md:block">
			{languageStore.t('name')}
		</span>
	</div>

	<!-- Right: controls -->
	<div class="flex items-center gap-2 md:gap-3">
		<Search onOpenChat={handleOpenChat} />

		<div class="seperator hidden md:block"></div>

		<!-- Bot button -->
		<div class="items-center border border-(--border-light) dark:border-(--dark-border) rounded-md flex cursor-pointer">
			<div class="border-r border-(--border-light) dark:border-(--dark-border) cursor-pointer">
				<Tooltip text={languageStore.t('botTooltip')}>
					<button
						class="icon-button cursor-pointer"
						onclick={handleBotAction}
						aria-label="Open chat assistant"
					>
						<Icon name="GoDependabot" size={18} />
					</button>
				</Tooltip>
			</div>
			<div class="hidden md:block">
				<Tooltip text={languageStore.t('fullscreenTooltip')}>
					<button
						class="icon-button flex items-center gap-1.5 cursor-pointer"
						onclick={() => goto('/sakupilot')}
						aria-label="Open fullscreen SakuPilot"
					>
						<Icon name="MdFullscreen" size={18} />
					</button>
				</Tooltip>
			</div>
		</div>

		<!-- Floating sakupilot icon -->
		{#if !isImmersiveChat}
			<button
				onclick={handleOpenChat}
				aria-label="Open SakuPilot"
				class="fixed bottom-4 right-4 w-16 h-16 md:w-20 md:h-20 rounded-full bg-transparent flex items-center justify-center hover:scale-105 transition-transform z-40 cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.25)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
			>
				<img
					src={SakuPilotIcon}
					alt="SakuPilot"
					width="80"
					height="80"
					class="w-full h-full rounded-full object-contain select-none pointer-events-none"
					draggable={false}
				/>
			</button>
		{/if}

		<div class="seperator hidden md:block"></div>
		<DarkTheme />
		<div class="hidden md:block">
			<Language />
		</div>
		<Navigation />
	</div>
</div>
