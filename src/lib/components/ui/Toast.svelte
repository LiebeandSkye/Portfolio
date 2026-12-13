<script lang="ts">
	import type { NotificationType } from '$lib/stores/notification.svelte';

	interface Props {
		message: string;
		type?: NotificationType;
		duration?: number;
		onClose: () => void;
	}

	let { message, type = 'info', duration = 4200, onClose }: Props = $props();

	let remaining = $state(duration);
	let isPaused = $state(false);
	let lastTick = Date.now();

	$effect(() => {
		if (remaining <= 0) {
			onClose();
			return;
		}
		if (isPaused) return;

		lastTick = Date.now();
		const interval = setInterval(() => {
			const now = Date.now();
			const delta = now - lastTick;
			lastTick = now;
			remaining = Math.max(0, remaining - delta);
		}, 16);

		return () => clearInterval(interval);
	});

	const progress = $derived((remaining / duration) * 100);

	const config: Record<NotificationType, { iconBg: string; icon: string; bar: string }> = {
		success: {
			iconBg: 'bg-green-500',
			icon: '✓',
			bar: 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500'
		},
		error: {
			iconBg: 'bg-red-500',
			icon: '!',
			bar: 'bg-red-400'
		},
		info: {
			iconBg: 'bg-blue-500',
			icon: 'i',
			bar: 'bg-blue-400'
		},
		warning: {
			iconBg: 'bg-yellow-500',
			icon: '⚠',
			bar: 'bg-yellow-400'
		}
	};

	const c = $derived(config[type] || config.info);
</script>

<div
	role="status"
	class="relative w-[340px] sm:w-[370px] rounded-xl overflow-hidden shadow-lg bg-white dark:bg-[#1e2228] cursor-default select-none"
	onmouseenter={() => (isPaused = true)}
	onmouseleave={() => (isPaused = false)}
>
	<div class="flex items-center gap-3 px-4 py-4 pr-10">
		<div
			class={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-[11px] ${c.iconBg}`}
		>
			{c.icon}
		</div>

		<span class="text-[13.5px] font-normal text-gray-700 dark:text-gray-200 leading-snug">
			{message}
		</span>
	</div>

	<button
		onclick={onClose}
		class="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-0.5 cursor-pointer"
		aria-label="Close"
	>
		<svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
			<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
		</svg>
	</button>

	<div class="h-[3px] bg-gray-100 dark:bg-white/5 w-full">
		<div class={`h-full ${c.bar} transition-none`} style:width={`${progress}%`}></div>
	</div>
</div>
