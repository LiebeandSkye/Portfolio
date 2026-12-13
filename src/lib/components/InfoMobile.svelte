<script lang="ts">
	import { scale, fade } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';
	import Kry_rithisak from '$lib/assets/Kry_Rithisak.optimized.jpg';
	import { languageStore } from '$lib/stores/language.svelte';

	let isModalOpen = $state(false);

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
</script>

<div class="md:hidden border border-(--border-light) w-full py-4 px-4 flex flex-col">
	<div class="flex items-center gap-4">
		<div
			onclick={() => (isModalOpen = true)}
			role="button"
			tabindex="0"
			onkeydown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') isModalOpen = true;
			}}
			class="w-26 h-26 md:w-64 md:h-64 rounded-full overflow-hidden md:mx-1 mx-2 cursor-pointer active:scale-95 border border-(--border-light) transition-all duration-300 flex-shrink-0"
		>
			<img
				src={Kry_rithisak}
				alt="Kry Rithisak"
				width="104"
				height="104"
				class="w-full h-full object-cover"
			/>
		</div>
		<div class="flex flex-col gap-1">
			<p class="font-semibold text-(--text-light) text-3xl">{languageStore.t('name')}</p>
			<p class="text-(--text-gray) font-semibold text-lg leading-relaxed">
				{languageStore.t('job')}
			</p>
		</div>
	</div>

	<div
		class="mt-5 px-3 border border-[#30363d] rounded-[6px] text-sm text-(--text-light) w-full flex items-center min-h-[38px] cursor-pointer hover:border-white/20 transition-all select-none gap-2"
	>
		<span class="text-base leading-none">🚀</span>
		<span class="font-semibold">Hello World</span>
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
				class="relative max-w-[90vw] max-h-[85vh] overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-black/40 cursor-default"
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
