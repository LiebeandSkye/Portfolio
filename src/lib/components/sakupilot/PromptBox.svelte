<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';
	import Tooltip from '$lib/components/ui/Tooltip.svelte';
	import FileCard, { formatFileSize, type AttachmentItem } from '$lib/components/sakupilot/FileCard.svelte';

	interface Props {
		class?: string;
		value?: string;
		onSend?: () => void;
		attachments?: AttachmentItem[];
		onAttachFiles?: (files: File[]) => void;
		onRemoveAttachment?: (id: string) => void;
		projectContext?: { title: string } | null;
		onRemoveProject?: () => void;
		isThinking?: boolean;
		placeholder?: string;
		textareaEl?: HTMLTextAreaElement | null;
	}

	let {
		class: className = '',
		value = $bindable(''),
		onSend,
		attachments = [],
		onAttachFiles,
		onRemoveAttachment,
		projectContext = null,
		onRemoveProject,
		isThinking = false,
		placeholder = 'Message SakuPilot...',
		textareaEl = $bindable(null)
	}: Props = $props();

	let fileInputEl: HTMLInputElement | null = $state(null);
	let innerEl: HTMLDivElement | null = $state(null);
	let selectedDialogImage = $state<AttachmentItem | null>(null);
	let isListening = $state(false);
	let isDragOver = $state(false);
	let isFocused = $state(false);
	let boxHeight = $state<number | null>(null);
	let recognition: any = null;

	const imageAttachments = $derived(
		attachments.filter((att) => att.kind === 'image' || att.previewUrl)
	);
	const documentAttachments = $derived(
		attachments.filter((att) => att.kind !== 'image' && !att.previewUrl)
	);
	const hasUploading = $derived(attachments.some((att) => att.status === 'uploading'));
	const hasValue = $derived(Boolean(value?.trim().length > 0 || attachments.length > 0));
	const canSend = $derived(hasValue && !isThinking && !hasUploading);
	const hasContent = $derived(
		Boolean(value?.length > 0 || attachments.length > 0 || projectContext)
	);
	const isExpanded = $derived(isFocused || hasContent || isListening);

	$effect(() => {
		void value;
		void isFocused;
		if (!textareaEl) return;
		textareaEl.style.height = 'auto';
		const newHeight = Math.min(textareaEl.scrollHeight, 200);
		textareaEl.style.height = `${Math.max(newHeight, isFocused || value ? 48 : 40)}px`;
	});

	$effect(() => {
		if (!innerEl || typeof ResizeObserver === 'undefined') return;
		const update = () => {
			if (innerEl) boxHeight = innerEl.offsetHeight;
		};
		update();
		const observer = new ResizeObserver(update);
		observer.observe(innerEl);
		return () => observer.disconnect();
	});

	$effect(() => {
		if (typeof window === 'undefined') return;
		const SpeechRecognition =
			(window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

		if (SpeechRecognition) {
			const rec = new SpeechRecognition();
			rec.continuous = false;
			rec.interimResults = true;
			rec.lang = 'en-US';

			rec.onresult = (event: any) => {
				let transcript = '';
				for (let i = event.resultIndex; i < event.results.length; i++) {
					transcript += event.results[i][0].transcript;
				}
				if (transcript) {
					value = value ? `${value} ${transcript}` : transcript;
				}
			};
			rec.onerror = () => (isListening = false);
			rec.onend = () => (isListening = false);
			recognition = rec;
		}

		return () => {
			try {
				recognition?.stop();
			} catch {
				// ignore
			}
		};
	});

	function handleToggleSpeech() {
		if (!recognition) {
			alert('Speech recognition is not supported in this browser.');
			return;
		}
		if (isListening) {
			recognition.stop();
			isListening = false;
		} else {
			try {
				recognition.start();
				isListening = true;
			} catch {
				isListening = false;
			}
		}
	}

	function handleFileInputChange(event: Event & { currentTarget: HTMLInputElement }) {
		const files = Array.from(event.currentTarget.files || []);
		if (files.length > 0 && onAttachFiles) {
			onAttachFiles(files);
		}
		event.currentTarget.value = '';
	}

	function handlePaste(event: ClipboardEvent) {
		if (event.clipboardData?.files?.length && onAttachFiles) {
			onAttachFiles(Array.from(event.clipboardData.files));
		}
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		isDragOver = false;
		if (e.dataTransfer?.files?.length && onAttachFiles) {
			onAttachFiles(Array.from(e.dataTransfer.files));
		}
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			if (canSend) onSend?.();
		}
	}

	function handleContainerClick(e: MouseEvent) {
		const target = e.target as HTMLElement;
		if (target.tagName !== 'BUTTON' && target.tagName !== 'INPUT' && !target.closest('button')) {
			textareaEl?.focus();
		}
	}
</script>

<div
	onclick={handleContainerClick}
	onfocusin={() => (isFocused = true)}
	onfocusout={(e) => {
		if (!e.currentTarget.contains(e.relatedTarget as Node)) isFocused = false;
	}}
	ondragover={(e) => {
		e.preventDefault();
		isDragOver = true;
	}}
	ondragleave={(e) => {
		e.preventDefault();
		isDragOver = false;
	}}
	ondrop={handleDrop}
	style:height={boxHeight ? `${boxHeight}px` : 'auto'}
	style="transition: height 260ms cubic-bezier(0.32, 0.72, 0, 1)"
	class={`overflow-hidden rounded-[28px] shadow-sm transition-[border-color,box-shadow,background-color] duration-200 bg-white border border-(--border-light) dark:bg-(--dark-bg) focus-within:border-(--sucess) focus-within:ring-1 focus-within:ring-(--sucess) ${
		isDragOver ? 'border-blue-500 bg-blue-50/50 dark:bg-neutral-800/80 ring-2 ring-blue-500/20' : ''
	} cursor-text relative ${className}`}
>
	<div
		bind:this={innerEl}
		style={isExpanded
			? 'grid-template-columns: 1fr auto; grid-template-areas: "tray tray" "input input" "plus actions";'
			: 'grid-template-columns: auto 1fr auto; grid-template-areas: "plus input actions";'}
		class="grid items-center p-2"
	>
		<input
			type="file"
			bind:this={fileInputEl}
			onchange={handleFileInputChange}
			class="hidden"
			multiple
			accept=".txt,.md,.json,.csv,.js,.jsx,.ts,.tsx,.css,.html,.py,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,image/*"
		/>

		{#if projectContext || attachments.length > 0}
			<div
				style="grid-area: tray"
				class="flex flex-wrap items-center gap-2 px-2 pt-1 pb-1.5 border-b border-black/5 dark:border-white/5 mb-1"
			>
				{#if projectContext}
					<div
						class="flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 dark:bg-blue-500/15 px-2.5 py-1 text-xs text-blue-600 dark:text-blue-400 font-medium"
					>
						<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 shrink-0">
							<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
						</svg>
						<span class="max-w-[200px] truncate">{projectContext.title}</span>
						{#if onRemoveProject}
							<button
								type="button"
								onclick={(e) => {
									e.stopPropagation();
									onRemoveProject();
								}}
								class="flex h-4 w-4 items-center justify-center rounded-full hover:bg-blue-500/20 text-blue-600 dark:text-blue-300 transition-colors cursor-pointer"
								aria-label="Remove project context"
							>
								<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3 w-3">
									<line x1="18" y1="6" x2="6" y2="18" />
									<line x1="6" y1="6" x2="18" y2="18" />
								</svg>
							</button>
						{/if}
					</div>
				{/if}

				{#each documentAttachments as file (file.id)}
					<FileCard {file} onRemove={onRemoveAttachment} />
				{/each}

				{#each imageAttachments as img (img.id)}
					{@const isImgUploading = img.status === 'uploading' || !(img.previewUrl || img.url)}
					<div
						class="relative group shrink-0 rounded-[1rem] p-0.5"
						title={`${img.name} · ${formatFileSize(img.size)}`}
					>
						<button
							type="button"
							disabled={isImgUploading}
							class="block cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none disabled:cursor-default disabled:hover:scale-100"
							onclick={(e) => {
								e.stopPropagation();
								selectedDialogImage = img;
							}}
						>
							{#if img.previewUrl || img.url}
								<img
									src={img.previewUrl || img.url}
									alt={img.name || 'Preview'}
									class="h-14 w-14 rounded-[1rem] border border-black/10 object-cover shadow-xs dark:border-white/10"
								/>
							{:else}
								<div
									class="flex h-14 w-14 items-center justify-center rounded-[1rem] border border-black/10 bg-neutral-100 text-neutral-500 dark:border-white/10 dark:bg-neutral-800"
								>
									<svg viewBox="0 0 24 24" fill="none" class="animate-spin h-5 w-5">
										<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
										<path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
									</svg>
								</div>
							{/if}
						</button>
						{#if onRemoveAttachment}
							<button
								type="button"
								onmousedown={(e) => e.preventDefault()}
								onclick={(e) => {
									e.stopPropagation();
									onRemoveAttachment(img.id);
								}}
								class="absolute top-1.5 right-1.5 z-10 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-black/60 text-white transition-all hover:bg-black/90 cursor-pointer dark:bg-black/70"
								aria-label={`Remove ${img.name}`}
							>
								<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3 w-3">
									<line x1="18" y1="6" x2="6" y2="18" />
									<line x1="6" y1="6" x2="18" y2="18" />
								</svg>
							</button>
						{/if}
					</div>
				{/each}
			</div>
		{/if}

		<textarea
			bind:this={textareaEl}
			rows={1}
			bind:value
			onpaste={handlePaste}
			onkeydown={handleKeyDown}
			{placeholder}
			style="grid-area: input"
			class={`github-scrollbar w-full resize-none border-0 bg-transparent px-3 py-2 text-foreground dark:text-white placeholder:text-muted-foreground dark:placeholder:text-gray-300 focus:ring-0 focus-visible:outline-none text-sm leading-6 ${
				isExpanded ? 'min-h-[48px]' : 'min-h-[40px]'
			}`}
		></textarea>

		<div style="grid-area: plus" class={`flex items-center ${isExpanded ? 'p-1 pt-0.5' : ''}`}>
			<Tooltip text="Attach image or file" position="top">
				<button
					type="button"
					onmousedown={(e) => e.preventDefault()}
					onclick={() => fileInputEl?.click()}
					class="flex h-8 w-8 items-center justify-center rounded-full text-foreground dark:text-white transition-colors hover:bg-black/5 dark:hover:bg-[#515151] focus-visible:outline-none cursor-pointer"
				>
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" class="h-6 w-6">
						<path d="M12 5V19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						<path d="M5 12H19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
					<span class="sr-only">Attach files</span>
				</button>
			</Tooltip>
		</div>

		<div style="grid-area: actions" class={`flex items-center gap-2 ${isExpanded ? 'p-1 pt-0.5' : ''}`}>
			<Tooltip text={isListening ? 'Listening... click to stop' : 'Record voice'} position="top">
				<button
					type="button"
					onmousedown={(e) => e.preventDefault()}
					onclick={handleToggleSpeech}
					class={`flex h-8 w-8 items-center justify-center rounded-full transition-colors focus-visible:outline-none cursor-pointer ${
						isListening
							? 'bg-red-500/15 text-red-500 animate-pulse'
							: 'text-foreground dark:text-white hover:bg-black/5 dark:hover:bg-[#515151]'
					}`}
				>
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5">
						<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
						<path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
						<line x1="12" y1="19" x2="12" y2="23"></line>
					</svg>
					<span class="sr-only">Record voice</span>
				</button>
			</Tooltip>

			<Tooltip text="Send message" position="top">
				<button
					type="button"
					onmousedown={(e) => e.preventDefault()}
					onclick={() => onSend?.()}
					disabled={!canSend}
					class="flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none bg-black text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80 disabled:bg-black/40 dark:disabled:bg-[#515151] cursor-pointer disabled:cursor-not-allowed"
				>
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" class="h-6 w-6">
						<path d="M12 5.25L12 18.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
						<path d="M18.75 12L12 5.25L5.25 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
					<span class="sr-only">Send message</span>
				</button>
			</Tooltip>
		</div>
	</div>
</div>

{#if selectedDialogImage}
	<div
		use:portal
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-70 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
		onclick={() => (selectedDialogImage = null)}
	>
		<div
			transition:scale={{ duration: 200, start: 0.95 }}
			onclick={(e) => e.stopPropagation()}
			class="relative w-full max-w-[90vw] md:max-w-[800px] bg-white dark:bg-(--dark-bg) rounded-[28px] overflow-hidden shadow-2xl p-1.5 border border-neutral-200 dark:border-neutral-700/60"
			role="dialog"
			aria-modal="true"
		>
			<img
				src={selectedDialogImage.previewUrl || selectedDialogImage.url}
				alt={selectedDialogImage.name || 'Full size preview'}
				class="w-full max-h-[85vh] object-contain rounded-[24px]"
			/>
			<button
				type="button"
				onclick={() => (selectedDialogImage = null)}
				class="absolute right-3 top-3 z-10 rounded-full bg-black/60 dark:bg-black/70 p-1.5 hover:bg-black/80 dark:hover:bg-black/90 transition-all cursor-pointer text-white"
				aria-label="Close"
			>
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5 text-white">
					<line x1="18" y1="6" x2="6" y2="18" />
					<line x1="6" y1="6" x2="18" y2="18" />
				</svg>
			</button>
		</div>
	</div>
{/if}
