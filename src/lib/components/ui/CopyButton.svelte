<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';

	interface Props {
		text: string;
		onCopy?: () => void;
		isNotificationActive?: boolean;
		class?: string;
	}

	let { text, onCopy, isNotificationActive = false, class: className = '' }: Props = $props();

	let copiedLocally = $state(false);
	const tooltipKey = $derived(
		isNotificationActive || copiedLocally ? 'copiedTooltip' : 'copyTooltip'
	);

	async function handleCopy() {
		if (isNotificationActive) return;

		try {
			await navigator.clipboard.writeText(text);
			copiedLocally = true;
			onCopy?.();
			setTimeout(() => {
				copiedLocally = false;
			}, 2000);
		} catch (err) {
			console.error('Copy failed:', err);
		}
	}
</script>

<div class="relative group">
	<button
		onclick={handleCopy}
		disabled={isNotificationActive}
		aria-label="Copy to clipboard"
		class={`p-2 text-(--text-gray) hover:text-(--text-light) transition-all cursor-pointer ${
			isNotificationActive ? 'opacity-50 cursor-not-allowed' : ''
		} ${className}`}
	>
		<Icon name="IoCopySharp" />
	</button>

	<div
		class="absolute top-full left-1/2 -translate-x-1/2 mt-1 scale-0 group-hover:scale-100 transition-all duration-200 origin-top bg-gray-800 dark:bg-gray-100 text-white dark:text-gray-900 text-xs py-1 px-2 rounded whitespace-nowrap shadow-lg pointer-events-none z-50"
	>
		{languageStore.t(tooltipKey)}
		<div
			class="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-gray-800 dark:bg-gray-100"
		></div>
	</div>
</div>
