<script lang="ts">
	import { goto } from '$app/navigation';
	import { fly } from 'svelte/transition';
	import Icon from '$lib/components/ui/Icon.svelte';
	import Tooltip from '$lib/components/ui/Tooltip.svelte';
	import Projects from '$lib/data/projects';
	import { getGroqResponse } from '$lib/utils/groq';
	import { getProjectTechSummary } from '$lib/utils/projectContext';
	import { languageStore } from '$lib/stores/language.svelte';
	import { notificationStore } from '$lib/stores/notification.svelte';
	import SakuPilotIcon from '$lib/assets/Tools/SakuPilotIcon.poster.png';

	import HomeView from '$lib/components/sakupilot/HomeView.svelte';
	import ChatView, { type FloatingChatMessage } from '$lib/components/sakupilot/ChatView.svelte';
	import TypingMessage from '$lib/components/sakupilot/TypingMessage.svelte';
	import ChatInput from '$lib/components/sakupilot/ChatInput.svelte';
	import AttachProjectModal from '$lib/components/sakupilot/AttachProjectModal.svelte';
	import AttachFileModal from '$lib/components/sakupilot/AttachFileModal.svelte';
	import ConfirmNewChatModal from '$lib/components/sakupilot/ConfirmNewChatModal.svelte';

	type ProjectItem = (typeof Projects)[number];

	interface Props {
		isOpen: boolean;
		onClose: () => void;
	}

	let { isOpen, onClose }: Props = $props();

	let view = $state<'home' | 'chat'>('home');
	let selectedProject = $state<ProjectItem | null>(null);
	let searchQuery = $state('');
	let isModalOpen = $state(false);
	let isFileModalOpen = $state(false);
	let isThinking = $state(false);
	let attachedFiles = $state<File[]>([]);
	let messages = $state<FloatingChatMessage[]>([]);
	let inputValue = $state('');
	let stagedFiles = $state<File[]>([]);
	let isUploading = $state(false);
	let isConfirmModalOpen = $state(false);
	let typingMessage = $state<{ displayText: string } | null>(null);

	let messagesEndEl: HTMLDivElement | null = $state(null);
	let messagesContainerEl: HTMLDivElement | null = $state(null);
	let textareaEl: HTMLTextAreaElement | null = $state(null);
	let userScrolledUp = false;
	let lastScrollTop = 0;
	let scrollRaf: number | null = null;

	const filteredProjects = $derived(
		Projects.filter((p) =>
			languageStore
				.t<string>(`projects.${p.langKey}.title`)
				.toLowerCase()
				.includes(searchQuery.toLowerCase())
		)
	);

	const suggestedQuestions = $derived.by(() => {
		if (!selectedProject) return [];
		const fromT = languageStore.t<string[] | string>(`projects.${selectedProject.langKey}.botQuestions`);
		if (Array.isArray(fromT)) return fromT;
		return [
			languageStore.t('bot.whatIsAbout') || 'What is this project about?',
			languageStore.t('bot.techStack') || 'What tech stack was used?',
			languageStore.t('bot.role') || 'What was your role?'
		];
	});

	function isNearBottom(): boolean {
		if (!messagesContainerEl) return true;
		return (
			messagesContainerEl.scrollHeight -
				messagesContainerEl.scrollTop -
				messagesContainerEl.clientHeight <
			120
		);
	}

	function scrollToBottom(force = false) {
		if (force || !userScrolledUp) {
			messagesEndEl?.scrollIntoView({ behavior: 'smooth' });
		}
	}

	function scheduleScroll() {
		if (scrollRaf) return;
		scrollRaf = requestAnimationFrame(() => {
			scrollRaf = null;
			if (!userScrolledUp || isNearBottom()) {
				messagesEndEl?.scrollIntoView({ behavior: 'auto' });
			}
		});
	}

	function handleScroll() {
		if (!messagesContainerEl) return;
		const scrollingUp = messagesContainerEl.scrollTop < lastScrollTop;
		lastScrollTop = messagesContainerEl.scrollTop;
		if (scrollingUp && !isNearBottom()) userScrolledUp = true;
		else if (isNearBottom()) userScrolledUp = false;
	}

	$effect(() => {
		if (messages.length > 0 && messages[messages.length - 1]?.role === 'user') {
			userScrolledUp = false;
			scrollToBottom(true);
		}
	});

	$effect(() => {
		if (isThinking) scrollToBottom();
	});

	$effect(() => {
		if (typeof window === 'undefined') return;
		const isMobile = () => window.innerWidth < 768;
		if (isOpen && isMobile()) {
			const y = window.scrollY;
			document.body.style.overflow = 'hidden';
			document.body.style.position = 'fixed';
			document.body.style.width = '100%';
			document.body.style.top = `-${y}px`;

			return () => {
				document.body.style.overflow = '';
				document.body.style.position = '';
				document.body.style.width = '';
				document.body.style.top = '';
				window.scrollTo(0, y);
			};
		}
	});

	function handleNavigate(path: string) {
		onClose();
		setTimeout(() => goto(path), 150);
	}

	function readFileContent(file: File): Promise<string> {
		return new Promise((res, rej) => {
			const r = new FileReader();
			r.onload = (e) => res(String(e.target?.result ?? ''));
			r.onerror = rej;
			r.readAsText(file);
		});
	}

	async function handleSendMessage(textOverride?: string) {
		const text = typeof textOverride === 'string' ? textOverride : inputValue;
		if (!text.trim() && attachedFiles.length === 0) return;

		isThinking = true;
		let fileContext = '';
		const filesMeta = attachedFiles.map((f) => ({ name: f.name }));

		if (attachedFiles.length > 0) {
			const contents = await Promise.all(
				attachedFiles.map(async (file) => {
					const c = await readFileContent(file);
					return `--- FILE: ${file.name} ---\n${c}\n--- END FILE ---`;
				})
			);
			fileContext = '\n\nAttached Files:\n' + contents.join('\n\n');
		}

		const projectTitle = selectedProject
			? languageStore.t<string>(`projects.${selectedProject.langKey}.title`)
			: null;
		const projectContext = selectedProject
			? {
					id: selectedProject.id,
					title: projectTitle || selectedProject.title,
					tech: getProjectTechSummary(selectedProject),
					description: selectedProject.description
				}
			: null;

		const historySnapshot = messages.map((m) => ({ role: m.role, content: m.content }));
		messages = [
			...messages,
			{
				role: 'user',
				content: text || `Uploaded ${attachedFiles.length} file(s)`,
				files: filesMeta.length > 0 ? filesMeta : undefined,
				project: projectTitle ? { title: projectTitle } : undefined
			}
		];
		inputValue = '';
		attachedFiles = [];

		try {
			const response = await getGroqResponse(
				`${text}${fileContext}`,
				historySnapshot,
				projectContext,
				{
					onChunk: (accumulatedText) => {
						isThinking = false;
						typingMessage = { displayText: accumulatedText };
						scheduleScroll();
					}
				}
			);

			typingMessage = null;
			if (response) {
				messages = [...messages, { role: 'assistant', content: response }];
				scheduleScroll();
			}
		} catch (err: any) {
			console.error('SakuPilot API error:', err);
			notificationStore.addNotification(
				err?.message || 'Failed to get a response. Please try again.',
				'error'
			);
			inputValue = text;
		} finally {
			isThinking = false;
			typingMessage = null;
		}
	}

	function startChat(project: ProjectItem | null) {
		selectedProject = project;
		messages = [];
		typingMessage = null;
		view = 'chat';
		isModalOpen = false;
		searchQuery = '';
	}

	function handleStartNewChat() {
		if (messages.length > 0) isConfirmModalOpen = true;
		else view = 'home';
	}

	function confirmNewChat() {
		messages = [];
		typingMessage = null;
		selectedProject = null;
		view = 'home';
		isConfirmModalOpen = false;
	}

	function handleFileUpload(files: FileList | null) {
		if (!files) return;
		const allowedTypes = [
			'text/css',
			'text/html',
			'application/javascript',
			'application/json',
			'text/plain'
		];
		const next: File[] = [];
		Array.from(files).forEach((file) => {
			const extOk = /\.(js|jsx|ts|tsx|css|html|py|json)$/i.test(file.name);
			if (!extOk && !allowedTypes.includes(file.type)) {
				notificationStore.addNotification('File type is not supported', 'error');
				return;
			}
			next.push(file);
		});
		if (next.length) stagedFiles = [...stagedFiles, ...next];
	}

	function confirmUpload() {
		if (!stagedFiles.length) return;
		isUploading = true;
		setTimeout(() => {
			attachedFiles = [...attachedFiles, ...stagedFiles];
			stagedFiles = [];
			isUploading = false;
			isFileModalOpen = false;
		}, 1500);
	}

	function removeFile(i: number) {
		attachedFiles = attachedFiles.filter((_, idx) => idx !== i);
	}

	function handlePaste(e: ClipboardEvent) {
		e.preventDefault();
		const text =
			e.clipboardData?.getData('text/plain').replace(/\r\n/g, '\n').replace(/\r/g, '\n') || '';
		const target = e.target as HTMLTextAreaElement;
		const start = target.selectionStart ?? inputValue.length;
		const end = target.selectionEnd ?? inputValue.length;
		inputValue = inputValue.slice(0, start) + text + inputValue.slice(end);
		requestAnimationFrame(() => {
			textareaEl?.setSelectionRange(start + text.length, start + text.length);
		});
	}
</script>

{#if isOpen}
	<div
		transition:fly={{ y: 40, duration: 220 }}
		class="fixed inset-0 md:inset-auto md:bottom-2 md:right-3 md:w-[580px] md:h-[640px] bg-(--pixel2) border-t md:border border-(--border-light) md:rounded-xl flex flex-col z-60 text-[#e6edf3] overflow-hidden"
	>
		<!-- Header -->
		<div class="flex-shrink-0 p-4 border-b border-(--border-light) flex justify-between items-center">
			<div class="flex items-center gap-2">
				<div
					class="relative w-7 h-7 rounded-lg bg-gradient-to-b from-white/20 via-(--pixel2) to-black/20 dark:from-white/10 dark:via-(--pixel2) dark:to-black/40 border border-black/10 dark:border-white/10 flex items-center justify-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] select-none"
				>
					<img
						src={SakuPilotIcon}
						alt="SakuPilot"
						class="w-full h-full object-contain p-0.5 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] select-none pointer-events-none"
						draggable={false}
					/>
				</div>
				<span class="text-sm font-semibold text-(--text-light)">SakuPilot</span>
			</div>
			<div class="flex items-center gap-1">
				<Tooltip text="New conversation">
					<button
						onclick={handleStartNewChat}
						class="p-1.5 hover:bg-(--pixel-hover) rounded-md transition-colors cursor-pointer text-(--text-light)"
						aria-label="New conversation"
					>
						<Icon name="IoAddOutline" size={20} />
					</button>
				</Tooltip>
				<Tooltip text="View Projects">
					<button
						onclick={() => (isModalOpen = true)}
						class="p-1.5 hover:bg-(--pixel-hover) rounded-md transition-colors cursor-pointer text-(--text-light)"
						aria-label="View Projects"
					>
						<Icon name="HiOutlineCodeBracket" size={18} />
					</button>
				</Tooltip>
				<Tooltip text="Close">
					<button
						onclick={onClose}
						class="p-1.5 hover:bg-(--pixel-hover) rounded-md transition-colors ml-1 cursor-pointer text-(--text-light)"
						aria-label="Close"
					>
						<Icon name="IoClose" size={20} />
					</button>
				</Tooltip>
			</div>
		</div>

		<!-- Content -->
		<div
			bind:this={messagesContainerEl}
			onscroll={handleScroll}
			class="flex-1 overflow-y-auto overflow-x-hidden github-scrollbar min-h-0"
		>
			{#if view === 'home'}
				<HomeView
					{filteredProjects}
					{searchQuery}
					onSearchQueryChange={(val) => (searchQuery = val)}
					{startChat}
				/>
			{:else}
				<ChatView
					{messages}
					{isThinking}
					{suggestedQuestions}
					{selectedProject}
					onSendMessage={handleSendMessage}
					onPopulateInput={(promptText) => {
						inputValue = promptText;
						requestAnimationFrame(() => textareaEl?.focus());
					}}
					onNavigate={handleNavigate}
				/>

				{#if typingMessage}
					<TypingMessage
						content={`${typingMessage.displayText}▌`}
						onNavigate={handleNavigate}
					/>
				{/if}

				<div bind:this={messagesEndEl} class="h-px"></div>
			{/if}
		</div>

		{#if view !== 'home'}
			<ChatInput
				bind:inputValue
				{attachedFiles}
				{removeFile}
				{selectedProject}
				onClearProject={() => (selectedProject = null)}
				bind:textareaEl
				onPaste={handlePaste}
				onSendMessage={() => handleSendMessage()}
				onOpenFileModal={() => (isFileModalOpen = true)}
			/>
		{/if}
	</div>
{/if}

<AttachProjectModal
	isOpen={isModalOpen}
	onClose={() => (isModalOpen = false)}
	{filteredProjects}
	{searchQuery}
	onSearchQueryChange={(val) => (searchQuery = val)}
	{startChat}
/>

<AttachFileModal
	isOpen={isFileModalOpen}
	onClose={() => (isFileModalOpen = false)}
	{stagedFiles}
	onStagedFilesChange={(files) => (stagedFiles = files)}
	{isUploading}
	{confirmUpload}
	onFileUpload={handleFileUpload}
/>

<ConfirmNewChatModal
	isOpen={isConfirmModalOpen}
	onCancel={() => (isConfirmModalOpen = false)}
	onConfirm={confirmNewChat}
/>
