<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import { themeStore } from '$lib/stores/theme.svelte';

	interface Props {
		variant?: 'icon' | 'toggle';
	}

	let { variant = 'icon' }: Props = $props();

	let rotating = $state(false);
	let timeoutId: ReturnType<typeof setTimeout> | null = null;

	function handleToggle() {
		rotating = true;
		themeStore.toggleTheme();

		if (timeoutId) clearTimeout(timeoutId);
		timeoutId = setTimeout(() => {
			rotating = false;
		}, 300);
	}

	$effect(() => {
		return () => {
			if (timeoutId) clearTimeout(timeoutId);
		};
	});
</script>

{#if variant === 'toggle'}
	<div class="flex items-center justify-between w-full py-2">
		<span class="text-sm text-(--text-light)">
			{themeStore.isDark ? languageStore.t('themeTooltipLight') : languageStore.t('themeTooltipDark')}
		</span>

		<button
			onclick={handleToggle}
			aria-label="Toggle color theme"
			class={`cursor-pointer relative w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${
				themeStore.isDark ? 'bg-green-600' : 'bg-gray-300'
			}`}
		>
			<div
				class={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 flex items-center justify-center ${
					themeStore.isDark ? 'translate-x-5' : 'translate-x-0'
				}`}
			>
				{#if themeStore.isDark}
					<Icon name="MdDarkMode" size={10} class="text-gray-800" />
				{:else}
					<Icon name="MdLightMode" size={10} class="text-orange-500" />
				{/if}
			</div>
		</button>
	</div>
{:else}
	<div class="relative group hidden md:block">
		<button
			onclick={handleToggle}
			aria-label="Toggle color theme"
			class="icon-button border border-(--border-light) cursor-pointer"
		>
			<div class={`transition-transform duration-300 ${rotating ? 'rotate-180' : ''}`}>
				{#if themeStore.isDark}
					<Icon name="MdDarkMode" size={20} />
				{:else}
					<Icon name="MdLightMode" size={20} />
				{/if}
			</div>
		</button>

		<div
			class="absolute top-10 right-0 scale-0 group-hover:scale-100 transition-all duration-200 origin-top bg-gray-800 dark:bg-gray-100 text-white dark:text-gray-900 text-xs py-1 px-2 rounded whitespace-nowrap shadow-lg pointer-events-none"
		>
			{themeStore.isDark ? languageStore.t('themeTooltipLight') : languageStore.t('themeTooltipDark')}
			<div class="absolute -top-1 right-2 w-2 h-2 rotate-45 bg-gray-800 dark:bg-gray-100"></div>
		</div>
	</div>
{/if}
