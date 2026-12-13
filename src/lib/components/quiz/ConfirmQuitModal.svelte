<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';
	import Icon from '$lib/components/ui/Icon.svelte';

	interface Props {
		isOpen: boolean;
		onCancel: () => void;
		onConfirm: () => void;
		currentQuestion?: number;
		totalQuestions?: number;
	}

	let { isOpen, onCancel, onConfirm, currentQuestion, totalQuestions }: Props = $props();

	$effect(() => {
		if (!isOpen || typeof document === 'undefined') return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onCancel();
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
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
		onclick={onCancel}
	>
		<div
			transition:scale={{ duration: 180, start: 0.92 }}
			class="w-full max-w-[400px] bg-(--pixel) border border-(--border-light) rounded-2xl shadow-2xl overflow-hidden"
			onclick={(e) => e.stopPropagation()}
			role="dialog"
			aria-modal="true"
		>
			<div
				class="flex items-center justify-between px-4 py-3 border-b border-(--border-light)/60 bg-(--pixel-hover)/40"
			>
				<div class="flex items-center gap-2">
					<span class="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block"></span>
					<span class="text-xs font-mono text-(--text-gray) font-medium">devquiz / exit</span>
				</div>
				<button
					onclick={onCancel}
					class="p-1 rounded-md text-(--text-gray) hover:text-(--text-light) hover:bg-(--pixel-hover) transition-colors cursor-pointer"
					aria-label="Close"
				>
					<Icon name="FaXmark" size={14} />
				</button>
			</div>

			<div class="p-6 flex flex-col items-center text-center">
				<div
					class="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-4 shadow-sm"
				>
					<Icon name="FaTriangleExclamation" size={22} />
				</div>

				<h3 class="text-lg sm:text-xl font-bold text-(--text-light) mb-2">
					Quit Quiz Session?
				</h3>

				<p class="text-xs sm:text-sm text-(--text-gray) leading-relaxed mb-4">
					Are you sure you want to quit? Your current session progress and answered questions will be lost.
				</p>

				{#if currentQuestion !== undefined && totalQuestions !== undefined}
					<div
						class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 mb-6"
					>
						<span>Progress: Question {currentQuestion} of {totalQuestions}</span>
					</div>
				{/if}

				<div class="flex items-center justify-end gap-3 w-full">
					<button
						type="button"
						onclick={onCancel}
						class="flex-1 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold border border-(--border-light) bg-(--pixel) hover:bg-(--pixel-hover) text-(--text-light) transition-colors cursor-pointer whitespace-nowrap"
					>
						Keep Playing
					</button>
					<button
						type="button"
						onclick={onConfirm}
						class="flex-1 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
					>
						<Icon name="FaArrowRightFromBracket" size={13} class="shrink-0" />
						<span>Quit Quiz</span>
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}
