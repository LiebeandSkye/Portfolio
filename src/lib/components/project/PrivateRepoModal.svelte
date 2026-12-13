<script lang="ts">
	import { portal } from '$lib/actions/portal';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import sorryImg from '$lib/assets/Tools/Sakupilot_sorry.png';

	interface Props {
		isOpen: boolean;
		onClose: () => void;
		projectTitle?: string;
	}

	let { isOpen, onClose, projectTitle = '' }: Props = $props();

	$effect(() => {
		if (!isOpen || typeof document === 'undefined') return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose();
		};
		document.addEventListener('keydown', handleKeyDown);
		document.body.style.overflow = 'hidden';
		return () => {
			document.removeEventListener('keydown', handleKeyDown);
			document.body.style.overflow = '';
		};
	});
</script>

{#if isOpen}
	<div
		use:portal
		class="fixed inset-0 z-70 flex items-center justify-center p-4"
		onclick={onClose}
	>
		<div
			class="pr-anim-backdrop absolute inset-0 bg-black/70"
			style="animation: prRepoBackdropIn 0.18s ease-out forwards"
		></div>

		<div
			class="relative z-10 w-full max-w-[420px]"
			onclick={(e) => e.stopPropagation()}
			role="dialog"
			aria-modal="true"
			aria-labelledby="private-repo-title"
		>
			<div
				class="pr-anim-mascot absolute left-1/2 -top-[86px] -translate-x-1/2 z-20 w-[220px] flex flex-col items-center pointer-events-none"
				style="animation: prRepoMascotIn 0.5s 0.05s cubic-bezier(0.34, 1.56, 0.64, 1) both"
				aria-hidden="true"
			>
				<div
					class="absolute top-[18px] left-1/2 -translate-x-1/2 w-[150px] h-[150px] rounded-full opacity-70 dark:opacity-40"
					style="background: radial-gradient(circle, rgba(84,174,255,0.35) 0%, rgba(84,174,255,0) 70%); filter: blur(6px);"
				></div>

				<img
					src={sorryImg}
					alt=""
					class="pr-anim-float w-[132px] h-[132px] object-contain relative"
					style="transform: rotate(-4deg); filter: drop-shadow(0 22px 16px rgba(0,0,0,0.30)) drop-shadow(0 8px 8px rgba(0,0,0,0.20)); animation: prRepoFloat 3.6s ease-in-out 0.6s infinite;"
				/>

				<div
					class="pr-anim-shadow w-[86px] h-[14px] rounded-full bg-black/25 dark:bg-black/50 mt-1"
					style="filter: blur(4px); animation: prRepoShadowPulse 3.6s ease-in-out 0.6s infinite;"
				></div>
			</div>

			<div
				class="relative bg-white dark:bg-[#0d1117] border border-[#d0d7de] dark:border-[#30363d] rounded-2xl shadow-[0_16px_40px_rgba(140,149,159,0.28)] dark:shadow-[0_16px_40px_rgba(1,4,9,0.7)] overflow-hidden"
			>
				<div
					class="h-[3px] w-full bg-gradient-to-r from-[#54aeff] via-[#0969da] to-[#54aeff] dark:from-[#1f6feb] dark:via-[#58a6ff] dark:to-[#1f6feb]"
				></div>

				<div
					class="flex items-center gap-3 px-4 py-2.5 border-b border-[#d0d7de] dark:border-[#30363d] bg-[#f6f8fa] dark:bg-[#161b22]"
				>
					<div class="flex gap-1.5 flex-shrink-0" aria-hidden="true">
						<span class="w-[9px] h-[9px] rounded-full bg-[#ff5f56]"></span>
						<span class="w-[9px] h-[9px] rounded-full bg-[#ffbd2e]"></span>
						<span class="w-[9px] h-[9px] rounded-full bg-[#27c93f]"></span>
					</div>

					<div class="flex-1 min-w-0 flex justify-center">
						<div
							class="inline-flex items-center gap-1.5 max-w-full px-3 py-[5px] rounded-md bg-white dark:bg-[#0d1117] border border-[#d8dee4] dark:border-[#30363d]"
						>
							<Icon
								name="IoLockClosed"
								class="text-[#656d76] dark:text-[#7d8590] flex-shrink-0"
								size={11}
							/>
							<span class="text-[12px] font-mono text-[#59636e] dark:text-[#8b949e] truncate">
								github.com/{projectTitle || 'user/repository'}
							</span>
						</div>
					</div>

					<button
						onclick={onClose}
						class="flex-shrink-0 p-1 rounded-md text-[#656d76] dark:text-[#7d8590] hover:text-[#1f2328] dark:hover:text-[#e6edf3] hover:bg-[#eaeef2] dark:hover:bg-[#21262d] transition-colors duration-100 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da]"
						aria-label="Close"
					>
						<Icon name="IoMdClose" size={16} />
					</button>
				</div>

				<div class="relative px-6 pt-[52px] pb-6 flex flex-col items-center text-center overflow-hidden">
					<div
						class="absolute inset-0 opacity-[0.035] dark:opacity-[0.05] pointer-events-none"
						style="background-image: repeating-linear-gradient(135deg, #1f2328 0 1px, transparent 1px 14px)"
						aria-hidden="true"
					></div>

					<span
						class="relative inline-flex items-center gap-1.5 mb-3 px-2.5 py-[3px] rounded-full bg-[#f6f8fa] dark:bg-[#161b22] border border-[#d0d7de] dark:border-[#30363d] text-[10px] font-semibold uppercase tracking-wide text-[#656d76] dark:text-[#7d8590]"
					>
						Private repository
					</span>

					<h2
						id="private-repo-title"
						class="relative text-[#1f2328] dark:text-[#e6edf3] font-semibold text-[18px] leading-tight mb-2"
					>
						{languageStore.t('privateRepo.title')}
					</h2>

					<p class="relative text-[13px] text-[#59636e] dark:text-[#8b949e] leading-relaxed mb-4 text-left">
						{languageStore.t('privateRepo.body')}
					</p>

					<div
						class="relative w-full rounded-md bg-[#ddf4ff]/60 dark:bg-[#388bfd1a] border-l-4 border-[#54aeff] dark:border-[#1f6feb] px-3 py-2.5 mb-5 text-left"
					>
						<p class="text-xs text-[#0969da] dark:text-[#58a6ff] leading-relaxed">
							{languageStore.t('privateRepo.note')}
						</p>
					</div>

					<button
						onclick={onClose}
						class="relative w-full py-[7px] px-4 rounded-md bg-[#f6f8fa] dark:bg-[#21262d] border border-[rgba(31,35,40,0.15)] dark:border-[#30363d] text-[#24292f] dark:text-[#c9d1d9] text-sm font-medium hover:bg-[#f3f4f6] dark:hover:bg-[#30363d] active:bg-[#ebecf0] dark:active:bg-[#282e33] transition-colors duration-100 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969da]"
					>
						{languageStore.t('privateRepo.close')}
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	@keyframes -global-prRepoBackdropIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes -global-prRepoMascotIn {
		from {
			opacity: 0;
			transform: translateX(-50%) scale(0.7) translateY(14px);
		}
		to {
			opacity: 1;
			transform: translateX(-50%) scale(1) translateY(0);
		}
	}
	@keyframes -global-prRepoFloat {
		0%,
		100% {
			transform: rotate(-4deg) translateY(0);
		}
		50% {
			transform: rotate(-2deg) translateY(-6px);
		}
	}
	@keyframes -global-prRepoShadowPulse {
		0%,
		100% {
			transform: scale(1);
			opacity: 0.25;
		}
		50% {
			transform: scale(0.82);
			opacity: 0.15;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pr-anim-backdrop,
		.pr-anim-mascot,
		.pr-anim-float,
		.pr-anim-shadow {
			animation: none !important;
		}
	}
</style>
