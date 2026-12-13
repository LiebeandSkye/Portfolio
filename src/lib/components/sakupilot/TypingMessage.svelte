<script lang="ts">
	import BotMessage from '$lib/components/sakupilot/BotMessage.svelte';
	import SakuPilotIcon from '$lib/assets/Tools/SakuPilotIcon.poster.png';

	interface Props {
		content: string;
		onNavigate?: (path: string) => void;
	}

	let { content, onNavigate }: Props = $props();
</script>

<div class="flex gap-3 justify-start items-start w-full min-w-0">
	<div
		class="relative mt-0.5 flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center select-none"
	>
		<div
			class="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/20 via-(--pixel2) to-black/20 dark:from-white/10 dark:via-(--pixel2) dark:to-black/40 border border-black/10 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_4px_12px_rgba(0,0,0,0.15)]"
		></div>
		<img
			src={SakuPilotIcon}
			alt="SakuPilot"
			class="relative z-10 w-full h-full object-contain p-1 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)] select-none pointer-events-none"
			draggable={false}
		/>
	</div>
	<div class="min-w-0 max-w-[88%] rounded-xl text-sm overflow-visible py-1">
		<BotMessage {content} {onNavigate} isTyping={true} />
	</div>
</div>
