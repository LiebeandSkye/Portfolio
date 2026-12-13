<script lang="ts">
	import { fly } from 'svelte/transition';
	import Icon from '$lib/components/ui/Icon.svelte';
	import Tooltip from '$lib/components/ui/Tooltip.svelte';
	import AutoResizeTextarea from '$lib/components/ui/AutoResizeTextarea.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import type Projects from '$lib/data/projects';

	type ProjectItem = (typeof Projects)[number];

	interface Props {
		inputValue: string;
		attachedFiles: File[];
		removeFile: (idx: number) => void;
		selectedProject: ProjectItem | null;
		onClearProject: () => void;
		textareaEl?: HTMLTextAreaElement | null;
		onPaste: (e: ClipboardEvent) => void;
		onSendMessage: () => void;
		onOpenFileModal: () => void;
	}

	let {
		inputValue = $bindable(''),
		attachedFiles,
		removeFile,
		selectedProject,
		onClearProject,
		textareaEl = $bindable(null),
		onPaste,
		onSendMessage,
		onOpenFileModal
	}: Props = $props();
</script>

<div
	in:fly={{ y: 10, duration: 200 }}
	class="flex-shrink-0 p-4 bg-(--pixel2) border-t border-(--border-light)"
>
	{#if attachedFiles.length > 0}
		<div class="flex flex-wrap gap-2 mb-3">
			{#each attachedFiles as file, idx (`${file.name}-${idx}`)}
				<div
					class="relative group bg-(--pixel) border border-(--border-light) rounded-lg p-2 flex items-center gap-2 min-w-[100px]"
				>
					<Icon name="IoDocumentOutline" class="text-(--text-gray)" size={14} />
					<div class="flex flex-col">
						<span class="text-[11px] font-bold text-(--text-gray) truncate max-w-[80px]">
							{file.name}
						</span>
						<span class="text-[9px] text-gray-500 uppercase">File</span>
					</div>
					<button
						type="button"
						onclick={() => removeFile(idx)}
						class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
						aria-label="Remove file"
					>
						<Icon name="IoClose" size={10} />
					</button>
				</div>
			{/each}
		</div>
	{/if}

	{#if selectedProject}
		<div
			class="flex items-center gap-2 p-1.5 px-3 bg-(--pixel) border border-(--border-light) rounded-md w-fit text-[11px] mb-2"
		>
			<Icon name="HiOutlineCodeBracket" class="text-(--text-gray)" size={12} />
			<span class="text-(--text-light)">
				Kry-Rithisak/{languageStore.t(`projects.${selectedProject.langKey}.title`)}
			</span>
			<button
				type="button"
				onclick={onClearProject}
				class="cursor-pointer text-(--text-gray) hover:text-(--text-light)"
				aria-label="Remove project context"
			>
				<Icon name="IoClose" size={12} />
			</button>
		</div>
	{/if}

	<div
		class="flex items-end gap-2 bg-(--pixel) border border-(--border-light) rounded-xl px-3 py-3 focus-within:ring-1 ring-blue-500 transition-all"
	>
		<AutoResizeTextarea
			bind:textareaEl
			bind:value={inputValue}
			onpaste={onPaste}
			placeholder="Ask SakuPilot"
			class="bg-transparent flex-1 text-sm outline-none overflow-y-auto overflow-x-hidden break-words github-scrollbar resize-none leading-5 placeholder:text-(--text-gray) text-(--text-light)"
			minRows={1}
			maxRows={8}
			onkeydown={(e) => {
				if (e.key === 'Enter' && !e.shiftKey) {
					e.preventDefault();
					onSendMessage();
				}
			}}
		/>
		<div class="flex items-center gap-2.5 text-[#8b949e] flex-shrink-0 pb-0.5">
			<Tooltip text="Attach file" shortcut="⌘A">
				<button
					type="button"
					onclick={onOpenFileModal}
					class="hover:text-(--text-light) cursor-pointer transition-colors"
					aria-label="Attach file"
				>
					<Icon name="IoAttachOutline" size={20} />
				</button>
			</Tooltip>
			<Tooltip text="Send" shortcut="Enter">
				<button
					type="button"
					onclick={onSendMessage}
					aria-label="Send message"
					class={`cursor-pointer transition-colors ${
						inputValue.trim() || attachedFiles.length > 0
							? 'text-blue-500 hover:text-blue-400'
							: 'text-gray-600'
					}`}
				>
					<Icon name="IoSend" size={18} />
				</button>
			</Tooltip>
		</div>
	</div>
</div>
