<script lang="ts">
	import { fly } from 'svelte/transition';
	import Icon from '$lib/components/ui/Icon.svelte';
	import InlineText from './InlineText.svelte';
	import type { IconName } from '$lib/icons/iconData';

	const CALLOUT_STYLES: Record<string, { icon: IconName; box: string; iconClass: string }> = {
		tip: {
			icon: 'HiOutlineLightBulb',
			box: 'border-emerald-500/30 bg-emerald-500/10',
			iconClass: 'text-emerald-500'
		},
		info: {
			icon: 'FiInfo',
			box: 'border-sky-500/30 bg-sky-500/10',
			iconClass: 'text-sky-500'
		},
		warning: {
			icon: 'FiAlertTriangle',
			box: 'border-amber-500/30 bg-amber-500/10',
			iconClass: 'text-amber-500'
		},
		success: {
			icon: 'FiCheckCircle',
			box: 'border-emerald-500/30 bg-emerald-500/10',
			iconClass: 'text-emerald-500'
		},
		danger: {
			icon: 'FiAlertCircle',
			box: 'border-rose-500/30 bg-rose-500/10',
			iconClass: 'text-rose-500'
		}
	};

	interface Props {
		variant?: string;
		title?: string;
		text: string;
	}

	let { variant = 'info', title = '', text }: Props = $props();

	const style = $derived(CALLOUT_STYLES[variant] || CALLOUT_STYLES.info);
</script>

<div
	in:fly={{ y: 6, duration: 200 }}
	role="note"
	class={`my-3 flex w-full items-start gap-3 rounded-2xl border px-4 py-3 ${style.box}`}
>
	<Icon name={style.icon} class={`mt-0.5 h-4 w-4 shrink-0 ${style.iconClass}`} />
	<div class="min-w-0 text-sm leading-relaxed">
		{#if title}
			<p class="font-medium text-(--text-light)">{title}</p>
		{/if}
		<p class={title ? 'mt-0.5 text-(--text-gray)' : 'text-(--text-light)'}>
			<InlineText {text} />
		</p>
	</div>
</div>
