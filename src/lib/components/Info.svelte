<script lang="ts">
	import { scale, fade } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';
	import Kry_rithisak from '$lib/assets/Kry_Rithisak.optimized.jpg';
	import Information from '$lib/data/contacts';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { notificationStore } from '$lib/stores/notification.svelte';
	import { languageStore } from '$lib/stores/language.svelte';

	let quote = $state<{ text: string; author: string }>({ text: '', author: '' });
	let isModalOpen = $state(false);

	function randomizeQuote() {
		const quotes = languageStore.t<{ text: string; author: string }[]>('quotes');
		if (Array.isArray(quotes) && quotes.length > 0) {
			quote = quotes[Math.floor(Math.random() * quotes.length)];
		}
	}

	$effect(() => {
		void languageStore.currentLang.code;
		randomizeQuote();
	});

	$effect(() => {
		if (!isModalOpen || typeof document === 'undefined') return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') isModalOpen = false;
		};
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', handleKeyDown);
		return () => {
			document.body.style.overflow = '';
			window.removeEventListener('keydown', handleKeyDown);
		};
	});

	function handleCopy() {
		notificationStore.addNotification(languageStore.t('copyMessage'), 'success');
	}
</script>

<div class="w-full hidden md:block">
	<div class="flex flex-col justify-center gap-5">
		<!-- Avatar -->
		<div class="relative w-full max-w-[280px] mx-auto">
			<div
				onclick={() => (isModalOpen = true)}
				role="button"
				tabindex="0"
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') isModalOpen = true;
				}}
				class="w-full aspect-square rounded-full overflow-hidden cursor-pointer border border-(--border-light) group"
			>
				<img
					src={Kry_rithisak}
					alt="Kry Rithisak"
					width="256"
					height="256"
					class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
					loading="lazy"
				/>
			</div>
			<!-- Status Badge -->
			<div class="absolute bottom-2 right-2 md:bottom-3 md:right-3 z-50 w-[30px] h-[30px] md:w-[34px] md:h-[34px]">
				<div
					class="absolute top-0 left-0 bg-(--light) border border-(--border-light) rounded-full flex items-center p-1.5 md:p-2 cursor-pointer shadow-lg hover:pr-3 md:hover:pr-4 group/badge transition-all duration-300"
				>
					<span class="shrink-0 leading-none text-base md:text-md">🚀</span>
					<span
						class="text-[10px] md:text-xs text-(--text-light) font-medium max-w-0 opacity-0 overflow-hidden whitespace-nowrap transition-all duration-300 group-hover/badge:max-w-xs group-hover/badge:ml-1.5 md:group-hover/badge:ml-2 group-hover/badge:opacity-100"
					>
						Hello World
					</span>
				</div>
			</div>
		</div>

		<!-- Name -->
		<div class="flex flex-col gap-1">
			<p class="font-semibold text-(--text-light) text-3xl break-words">
				{languageStore.t('name')}
			</p>
			<p class="text-(--text-gray) font-semibold text-lg leading-relaxed break-words">
				{languageStore.t('job')}
			</p>
		</div>

		<!-- Description -->
		<p class="text-(--text-light) leading-relaxed break-words">
			{languageStore.t('description')}
		</p>

		<!-- Contact info -->
		<div class="flex flex-col gap-1 border-t border-(--border-light) border-b py-8">
			{#each Information as info}
				<div class="flex items-center gap-3 min-w-0">
					<div class="flex items-center text-(--text-gray) shrink-0">
						<Icon name={info.icon} />
					</div>
					{#if info.copy}
						<div class="flex items-center min-w-0">
							<span class="text-(--text-light) truncate">{info.name}</span>
							<CopyButton text={info.name} onCopy={handleCopy} />
						</div>
					{:else}
						<a
							target="_blank"
							rel="noopener noreferrer"
							href={info.type === 'email' ? `mailto:${info.url}` : info.url}
							class={`text-(--text-light) truncate ${info.blue ? 'hover:text-blue-500 hover:underline' : ''}`}
						>
							{info.name}
						</a>
					{/if}
				</div>
			{/each}
		</div>

		<!-- Quote -->
		<div class="flex justify-between items-start">
			<div class="flex-1">
				<p class="text-(--sucess) leading-relaxed italic">{quote.text}</p>
				<p class="text-(--sucess) leading-relaxed text-sm mt-1">{quote.author}</p>
			</div>
			<button
				onclick={randomizeQuote}
				title={languageStore.t('randomizeBtn')}
				class="p-2 text-(--sucess) hover:bg-green-500/10 rounded-full transition-all duration-300 cursor-pointer flex-shrink-0"
			>
				<Icon name="FaRandom" size={16} />
			</button>
		</div>
	</div>

	{#if isModalOpen}
		<div
			use:portal
			transition:fade={{ duration: 150 }}
			onclick={() => (isModalOpen = false)}
			class="fixed inset-0 z-70 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0.98)_100%)] backdrop-blur-md cursor-pointer"
			role="dialog"
			aria-modal="true"
		>
			<div
				transition:scale={{ duration: 200, start: 0.92 }}
				onclick={(e) => e.stopPropagation()}
				class="relative max-w-[90vw] max-h-[85vh] md:max-w-[420px] overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-black/40 cursor-default"
			>
				<img
					src={Kry_rithisak}
					alt="Kry Rithisak closer look"
					class="w-full h-auto max-h-[85vh] object-contain select-none"
				/>
			</div>
		</div>
	{/if}
</div>
