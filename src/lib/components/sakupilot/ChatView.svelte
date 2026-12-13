<script lang="ts">
	import { fly } from 'svelte/transition';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import MessageContent from '$lib/components/sakupilot/MessageContent.svelte';
	import BotMessage from '$lib/components/sakupilot/BotMessage.svelte';
	import SakuPilotIcon from '$lib/assets/Tools/SakuPilotIcon.poster.png';
	import type Projects from '$lib/data/projects';

	type ProjectItem = (typeof Projects)[number];

	export interface FloatingChatMessage {
		role: 'user' | 'assistant';
		content: string;
		files?: { name: string }[];
		project?: { title: string } | string;
	}

	interface Props {
		messages: FloatingChatMessage[];
		isThinking: boolean;
		suggestedQuestions: string[];
		selectedProject: ProjectItem | null;
		onSendMessage: (prompt?: string) => void;
		onPopulateInput: (prompt: string) => void;
		onNavigate: (path: string) => void;
	}

	let {
		messages,
		isThinking,
		suggestedQuestions,
		selectedProject,
		onSendMessage,
		onPopulateInput,
		onNavigate
	}: Props = $props();

	const lastAssistantIdx = $derived.by(() => {
		for (let i = messages.length - 1; i >= 0; i--) {
			if (messages[i]?.role === 'assistant') return i;
		}
		return -1;
	});
</script>

<div class="flex flex-col">
	<div class="sticky top-0 z-10 bg-(--pixel2) p-2">
		<p class="text-center text-[11px] text-[#8b949e]">SakuPilot uses AI. Check for mistakes.</p>
	</div>

	<div class="flex flex-col gap-4 px-4 py-4">
		{#if messages.length === 0 && suggestedQuestions.length > 0 && selectedProject}
			<div in:fly={{ y: 6, duration: 200 }} class="flex flex-col gap-2">
				<div class="flex items-center gap-2.5 mb-1">
					<div
						class="relative w-9 h-9 rounded-xl bg-gradient-to-b from-white/20 via-(--pixel2) to-black/20 dark:from-white/10 dark:via-(--pixel2) dark:to-black/40 border border-black/10 dark:border-white/10 flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_8px_rgba(0,0,0,0.15)] select-none"
					>
						<img
							src={SakuPilotIcon}
							alt="SakuPilot"
							class="w-full h-full object-contain p-0.5 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] select-none pointer-events-none"
							draggable={false}
						/>
					</div>
					<p class="text-xs text-(--text-gray)">
						Ask me anything about{' '}
						<span class="text-(--text-light) font-medium">
							{languageStore.t(`projects.${selectedProject.langKey}.title`)}
						</span>
					</p>
				</div>

				{#each suggestedQuestions as q, i (`${q}-${i}`)}
					<button
						type="button"
						in:fly={{ x: -6, duration: 180, delay: i * 60 }}
						onclick={() => onSendMessage(q)}
						class="group flex items-center gap-3 w-full text-left px-4 py-2.5 bg-(--pixel) border border-(--border-light) rounded-xl hover:bg-(--pixel-hover) hover:border-blue-500/30 transition-all duration-150 cursor-pointer"
					>
						<span
							class="w-1.5 h-1.5 rounded-full bg-(--text-gray) group-hover:bg-blue-400 flex-shrink-0 transition-colors"
						></span>
						<span class="text-sm text-(--text-light)">{q}</span>
					</button>
				{/each}
			</div>
		{/if}

		{#each messages as msg, i (i)}
			{@const isUser = msg.role === 'user'}
			{@const isLatestAssistant = !isUser && i === lastAssistantIdx && !isThinking}
			<div
				class={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start items-start'} w-full min-w-0`}
			>
				{#if !isUser}
					<div
						class="relative flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-b from-white/20 via-(--pixel2) to-black/20 dark:from-white/10 dark:via-(--pixel2) dark:to-black/40 border border-black/10 dark:border-white/10 flex items-center justify-center mt-0.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_8px_rgba(0,0,0,0.15)] select-none"
					>
						<img
							src={SakuPilotIcon}
							alt="SakuPilot"
							class="w-full h-full object-contain p-0.5 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] select-none pointer-events-none"
							draggable={false}
						/>
					</div>
				{/if}

				<div
					class={`min-w-0 max-w-[88%] rounded-xl text-sm min-h-[1.5em] overflow-visible ${
						isUser ? 'bg-(--pixel) px-3 py-2.5' : 'px-1 py-0.5 flex-1'
					}`}
				>
					{#if isUser && ((msg.files && msg.files.length > 0) || msg.project)}
						<div class="flex flex-wrap gap-1.5 mb-2">
							{#if msg.project}
								<div
									class="flex items-center gap-1.5 bg-(--pixel2) border border-(--border-light) rounded-md px-2 py-1"
								>
									<Icon name="HiOutlineCodeBracket" size={11} class="text-(--sucess) flex-shrink-0" />
									<span class="text-[11px] text-(--text-light) font-medium truncate max-w-[150px]">
										{typeof msg.project === 'string' ? msg.project : msg.project.title}
									</span>
								</div>
							{/if}
							{#if msg.files}
								{#each msg.files as file, fi (`${file.name}-${fi}`)}
									<div
										class="flex items-center gap-1.5 bg-(--pixel2) border border-(--border-light) rounded-md px-2 py-1"
									>
										<Icon name="IoDocumentOutline" size={11} class="text-(--text-gray) flex-shrink-0" />
										<span class="text-[11px] text-(--text-gray) truncate max-w-[110px]">
											{file.name}
										</span>
									</div>
								{/each}
							{/if}
						</div>
					{/if}

					{#if isUser}
						<div class="overflow-x-auto break-words whitespace-pre-wrap w-full min-w-0">
							<MessageContent content={msg.content} />
						</div>
					{:else}
						<BotMessage
							content={msg.content}
							{onNavigate}
							onSendPrompt={onSendMessage}
							{onPopulateInput}
							showSuggestions={isLatestAssistant}
						/>
					{/if}
				</div>
			</div>
		{/each}

		{#if isThinking}
			<div class="flex items-center gap-2.5">
				<div
					class="relative flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-b from-white/20 via-(--pixel2) to-black/20 dark:from-white/10 dark:via-(--pixel2) dark:to-black/40 border border-black/10 dark:border-white/10 flex items-center justify-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_8px_rgba(0,0,0,0.15)] select-none"
				>
					<img
						src={SakuPilotIcon}
						alt="SakuPilot"
						class="w-full h-full object-contain p-0.5 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] select-none pointer-events-none"
						draggable={false}
					/>
				</div>
				<span class="animate-thinking text-sm font-medium">SakuPilot is thinking...</span>
			</div>
		{/if}
	</div>
</div>
