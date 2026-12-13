<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';

	interface Props {
		isOpen: boolean;
		onCancel: () => void;
		onConfirm: () => void;
	}

	let { isOpen, onCancel, onConfirm }: Props = $props();
</script>

{#if isOpen}
	<div
		use:portal
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-80 flex items-center justify-center bg-black/80 backdrop-blur-[2px]"
	>
		<div
			transition:scale={{ duration: 180, start: 0.9 }}
			class="w-[90%] max-w-[400px] bg-(--pixel2) border border-(--border-light) rounded-xl shadow-2xl p-6"
		>
			<h3 class="text-xl font-bold text-(--text-light) mb-4">Are you sure?</h3>
			<p class="text-(--text-light) text-sm mb-8 leading-relaxed">
				Your current conversation with SakuPilot will be lost and cannot be recovered.
			</p>
			<div class="flex justify-end gap-3">
				<button
					type="button"
					onclick={onCancel}
					class="px-5 py-2.5 rounded-lg text-sm font-semibold border border-(--border-light) text-(--text-light) hover:bg-(--pixel-hover) transition-colors cursor-pointer"
				>
					Cancel
				</button>
				<button
					type="button"
					onclick={onConfirm}
					class="px-5 py-2.5 rounded-lg text-sm font-semibold bg-(--text-light) text-(--text-dark) hover:bg-(--pixel-hover2) transition-colors cursor-pointer"
				>
					I'm sure
				</button>
			</div>
		</div>
	</div>
{/if}
