<script lang="ts">
	import { goto } from '$app/navigation';
	import { browser } from '$app/environment';
	import { fade, fly, scale } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';
	import Icon from '$lib/components/ui/Icon.svelte';

	import SakuPilotIcon from '$lib/assets/Tools/SakuPilotIcon.poster.png';
	import GroqIcon from '$lib/assets/Tools/chatgpt.png';
	import GeminiIcon from '$lib/assets/Models/gemini.jpg';

	import Projects from '$lib/data/projects';
	import { languageStore } from '$lib/stores/language.svelte';
	import { getGroqResponse } from '$lib/utils/groq';
	import { getProjectTechSummary } from '$lib/utils/projectContext';
	import MessageContent from '$lib/components/sakupilot/MessageContent.svelte';
	import BotMessage from '$lib/components/sakupilot/BotMessage.svelte';
	import TypingMessage from '$lib/components/sakupilot/TypingMessage.svelte';
	import CanvasWorkspace from '$lib/components/sakupilot/CanvasWorkspace.svelte';
	import PromptBox from '$lib/components/sakupilot/PromptBox.svelte';
	import FileCard, { type AttachmentItem } from '$lib/components/sakupilot/FileCard.svelte';
	import type { CanvasPayload } from '$lib/components/sakupilot/CodePlayground.svelte';
	import {
		createConversation,
		loadConversations,
		saveConversations,
		summarizeConversationTitle,
		upsertConversation,
		type Conversation
	} from '$lib/components/sakupilot/immersiveChatStorage';

	type ProjectItem = (typeof Projects)[number];

	interface ImmersiveAttachment extends AttachmentItem {
		type?: string;
		content?: string;
		note?: string;
		modelImage?: { mimeType: string; data: string } | null;
	}

	const TEXT_EXTENSIONS = [
		'txt',
		'md',
		'json',
		'csv',
		'js',
		'jsx',
		'ts',
		'tsx',
		'css',
		'html',
		'py',
		'java',
		'c',
		'cpp',
		'go',
		'rs',
		'xml',
		'yml',
		'yaml',
		'sql',
		'sh',
		'log'
	];

	function readFileAs(
		file: File,
		mode: 'dataUrl' | 'text',
		onProgress?: (pct: number) => void
	): Promise<string> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onprogress = (event) => {
				if (event.lengthComputable) onProgress?.((event.loaded / event.total) * 100);
			};
			reader.onload = () => resolve(String(reader.result ?? ''));
			reader.onerror = () => reject(reader.error);
			if (mode === 'dataUrl') reader.readAsDataURL(file);
			else reader.readAsText(file);
		});
	}

	function toModelImage(
		dataUrl: string,
		maxSide = 1536
	): Promise<{ mimeType: string; data: string } | null> {
		return new Promise((resolve) => {
			const img = new Image();
			img.onload = () => {
				const scaleFactor = Math.min(1, maxSide / Math.max(img.width, img.height));
				const canvas = document.createElement('canvas');
				canvas.width = Math.round(img.width * scaleFactor);
				canvas.height = Math.round(img.height * scaleFactor);
				const ctx = canvas.getContext('2d');
				if (!ctx) return resolve(null);
				ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
				resolve({
					mimeType: 'image/jpeg',
					data: canvas.toDataURL('image/jpeg', 0.85).split(',')[1]
				});
			};
			img.onerror = () => resolve(null);
			img.src = dataUrl;
		});
	}

	async function prepareAttachment(
		file: File,
		onProgress?: (pct: number) => void
	): Promise<Partial<ImmersiveAttachment>> {
		if (file.type.startsWith('image/')) {
			const previewUrl = await readFileAs(file, 'dataUrl', onProgress);
			return {
				previewUrl,
				modelImage: await toModelImage(previewUrl),
				note: 'Image attached and sent to the model as an image.'
			};
		}

		const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
		const isTextLike =
			file.type.startsWith('text/') ||
			file.type === 'application/json' ||
			TEXT_EXTENSIONS.includes(ext);

		if (!isTextLike) {
			onProgress?.(100);
			return {
				note: `${ext ? ext.toUpperCase() : 'This'} file was attached, but SakuPilot can't read its contents yet. Ask the user to paste the relevant text.`
			};
		}

		if (file.size > 1_500_000) {
			return {
				note: 'This file is larger than the current in-browser context limit. Ask the user to paste a relevant excerpt.'
			};
		}

		const content = await readFileAs(file, 'text', onProgress);
		return {
			content: content.slice(0, 45_000),
			note: content.length > 45_000 ? 'File was trimmed to fit the chat context.' : ''
		};
	}

	let scrollEl: HTMLDivElement | null = $state(null);
	let conversations = $state<Conversation[]>(browser ? loadConversations() : []);
	let activeConversation = $state<Conversation>(createConversation());
	let inputValue = $state('');
	let searchQuery = $state('');
	let isThinking = $state(false);
	let attachments = $state<ImmersiveAttachment[]>([]);
	let isSidebarOpen = $state(browser ? window.innerWidth >= 768 : true);
	let isSearchOpen = $state(false);
	let projectContext = $state<{
		id?: number;
		title: string;
		tech?: string;
		description?: string;
	} | null>(null);
	let dropdownOpenId = $state<string | null>(null);
	let typingMessage = $state<{ displayText: string } | null>(null);
	let editingConversationId = $state<string | null>(null);
	let editTitleValue = $state('');
	let selectedModel = $state<'groq' | 'gemini'>(
		browser && localStorage.getItem('sakupilot_model') === 'gemini' ? 'gemini' : 'groq'
	);
	let error = $state<{ code?: string; message?: string; details?: string; retryAfter?: number } | null>(
		null
	);
	let retryCountdown = $state(0);
	let activeCanvas = $state<CanvasPayload | null>(null);
	let isModelMenuOpen = $state(false);

	let userScrolledUp = false;
	let lastScrollTop = 0;
	let scrollRaf: number | null = null;

	$effect(() => {
		if (browser) localStorage.setItem('sakupilot_model', selectedModel);
	});

	$effect(() => {
		if (browser) saveConversations(conversations);
	});

	$effect(() => {
		if (retryCountdown > 0) {
			const timer = setTimeout(() => {
				retryCountdown -= 1;
			}, 1000);
			return () => clearTimeout(timer);
		}
	});

	$effect(() => {
		if (!browser) return;
		const handleClickOutside = (event: MouseEvent) => {
			const target = event.target as HTMLElement;
			if (!target.closest('.dropdown-container')) {
				dropdownOpenId = null;
			}
			if (!target.closest('.model-switcher-container')) {
				isModelMenuOpen = false;
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	});

	$effect(() => {
		if (!isSearchOpen) return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') isSearchOpen = false;
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	});

	const filteredConversations = $derived.by(() => {
		const query = searchQuery.trim().toLowerCase();
		if (!query) return conversations;
		return conversations.filter(
			(conversation) =>
				conversation.title.toLowerCase().includes(query) ||
				conversation.messages.some((message) => message.content.toLowerCase().includes(query))
		);
	});

	const { pinnedConversations, recentConversations } = $derived.by(() => {
		const pinned: Conversation[] = [];
		const recent: Conversation[] = [];
		filteredConversations.forEach((conv) => {
			if (conv.pinned) pinned.push(conv);
			else recent.push(conv);
		});
		const sortByDate = (a: Conversation, b: Conversation) =>
			new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
		pinned.sort(sortByDate);
		recent.sort(sortByDate);
		return { pinnedConversations: pinned, recentConversations: recent };
	});

	const projectOptions = $derived(
		Projects.map((project) => ({
			...project,
			displayTitle: languageStore.t<string>(`projects.${project.langKey}.title`)
		}))
	);

	function persistActiveConversation(conversation: Conversation) {
		activeConversation = conversation;
		if (conversation.messages.length > 0) {
			conversations = upsertConversation(conversations, conversation);
		}
	}

	function handleGoBack() {
		if (browser && window.history.length > 1) window.history.back();
		else goto('/portfolio');
	}

	function handleNewChat() {
		activeConversation = createConversation();
		attachments = [];
		inputValue = '';
		projectContext = null;
		if (browser && window.innerWidth < 768) isSidebarOpen = false;
		isSearchOpen = false;
	}

	function handleSelectConversation(conversation: Conversation) {
		activeConversation = conversation;
		attachments = [];
		projectContext = null;
		if (browser && window.innerWidth < 768) isSidebarOpen = false;
		isSearchOpen = false;
	}

	function handleDeleteConversation(conversationId: string) {
		conversations = conversations.filter((c) => c.id !== conversationId);
		if (activeConversation.id === conversationId) {
			activeConversation = createConversation();
		}
		dropdownOpenId = null;
	}

	function handlePinConversation(conversationId: string) {
		conversations = conversations.map((c) =>
			c.id === conversationId ? { ...c, pinned: !c.pinned } : c
		);
		if (activeConversation.id === conversationId) {
			activeConversation = { ...activeConversation, pinned: !activeConversation.pinned };
		}
		dropdownOpenId = null;
	}

	function handleRenameConversation(conversationId: string, currentTitle: string) {
		editingConversationId = conversationId;
		editTitleValue = currentTitle;
		dropdownOpenId = null;
	}

	function handleSaveRename(conversationId: string) {
		if (editTitleValue.trim()) {
			const trimmed = editTitleValue.trim();
			conversations = conversations.map((c) =>
				c.id === conversationId ? { ...c, title: trimmed } : c
			);
			if (activeConversation.id === conversationId) {
				activeConversation = { ...activeConversation, title: trimmed };
			}
		}
		editingConversationId = null;
	}

	function handleProjectSelect(project: ProjectItem & { displayTitle?: string }) {
		projectContext = {
			id: project.id,
			title: project.displayTitle || project.title,
			tech: getProjectTechSummary(project),
			description: project.description
		};
		if (browser && window.innerWidth < 768) isSidebarOpen = false;
	}

	async function handleAttachmentChange(files: File[]) {
		if (files.length === 0) return;

		const placeholders: ImmersiveAttachment[] = files.map((file) => ({
			id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
			name: file.name,
			type: file.type || 'unknown',
			kind: file.type.startsWith('image/') ? 'image' : 'document',
			size: file.size,
			status: 'uploading',
			progress: 0
		}));
		attachments = [...attachments, ...placeholders].slice(0, 6);

		const patchAttachment = (id: string, patch: Partial<ImmersiveAttachment>) => {
			attachments = attachments.map((att) => (att.id === id ? { ...att, ...patch } : att));
		};

		await Promise.all(
			files.map(async (file, index) => {
				const { id } = placeholders[index];
				try {
					const patch = await prepareAttachment(file, (progress) =>
						patchAttachment(id, { progress })
					);
					patchAttachment(id, { ...patch, status: 'ready', progress: 100 });
				} catch {
					patchAttachment(id, { status: 'error', note: 'Could not read this file.' });
				}
			})
		);
	}

	function removeAttachment(id: string) {
		attachments = attachments.filter((att) => att.id !== id);
	}

	function isNearBottom(): boolean {
		if (!scrollEl) return true;
		return scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight < 120;
	}

	function handleScroll() {
		if (!scrollEl) return;
		const scrollingUp = scrollEl.scrollTop < lastScrollTop;
		lastScrollTop = scrollEl.scrollTop;
		if (scrollingUp && !isNearBottom()) userScrolledUp = true;
		else if (isNearBottom()) userScrolledUp = false;
	}

	function scheduleScroll() {
		if (scrollRaf) return;
		scrollRaf = requestAnimationFrame(() => {
			scrollRaf = null;
			if (!userScrolledUp || isNearBottom()) {
				scrollEl?.scrollTo({
					top: scrollEl.scrollHeight,
					behavior: 'auto'
				});
			}
		});
	}

	$effect(() => {
		void activeConversation.messages.length;
		void isThinking;
		scrollEl?.scrollTo({ top: scrollEl.scrollHeight, behavior: 'smooth' });
	});

	async function handleSendMessage(textOverride?: string) {
		const text = typeof textOverride === 'string' ? textOverride : inputValue;
		if (!text.trim() && attachments.length === 0) return;
		if (attachments.some((att) => att.status === 'uploading')) return;

		const attachmentText = attachments
			.map(
				(att) =>
					`--- ATTACHMENT: ${att.name} (${att.type}) ---\n${att.content || att.note}\n--- END ATTACHMENT ---`
			)
			.join('\n\n');
		const prompt = [text.trim(), attachmentText ? `Attached context:\n${attachmentText}` : '']
			.filter(Boolean)
			.join('\n\n');

		const userMessage = {
			role: 'user' as const,
			content: text.trim() || `Uploaded ${attachments.length} attachment(s)`,
			files: attachments.map(({ name, type, kind, previewUrl, size }) => ({
				name,
				type,
				kind,
				previewUrl,
				size
			})),
			project: projectContext ? { title: projectContext.title } : undefined
		};

		const baseConversation =
			activeConversation.messages.length === 0
				? { ...activeConversation, title: summarizeConversationTitle(userMessage.content) }
				: activeConversation;

		const nextConversation: Conversation = {
			...baseConversation,
			messages: [...baseConversation.messages, userMessage],
			updatedAt: new Date().toISOString()
		};

		const currentAttachments = [...attachments];
		userScrolledUp = false;
		persistActiveConversation(nextConversation);
		const lastInput = text.trim();
		inputValue = '';
		attachments = [];
		isThinking = true;

		try {
			error = null;
			const apiHistory = nextConversation.messages
				.slice(0, -1)
				.map(({ role, content }) => ({ role, content }));

			const response = await getGroqResponse(prompt, apiHistory, projectContext, {
				mode: 'immersive',
				model: selectedModel,
				images: currentAttachments
					.filter((att) => Boolean(att.modelImage))
					.map((att) => ({ name: att.name, ...att.modelImage! })),
				onChunk: (accumulatedText) => {
					typingMessage = { displayText: accumulatedText };
					scheduleScroll();
				}
			});

			typingMessage = null;
			isThinking = false;

			if (response) {
				persistActiveConversation({
					...activeConversation,
					messages: [
						...activeConversation.messages,
						{ role: 'assistant', content: response, isNew: true }
					],
					updatedAt: new Date().toISOString()
				});
				scheduleScroll();
			}
		} catch (err: any) {
			console.error(err);
			error = err;
			inputValue = lastInput;
			typingMessage = null;

			persistActiveConversation({
				...activeConversation,
				messages: activeConversation.messages.slice(0, -1)
			});

			if (err?.code === 'RATE_LIMIT') {
				retryCountdown = err.retryAfter || 60;
			}
			isThinking = false;
		}
	}
</script>

<section
	class="flex h-full w-full overflow-hidden bg-(--light) text-(--text-light) relative border-t border-(--border-light) dark:border-(--dark-border)"
>
	{#if isSidebarOpen}
		<aside
			transition:fly={{ x: -290, duration: 220 }}
			class="fixed inset-y-0 left-0 z-[45] border-r border-(--border-light) bg-(--pixel2) md:static shadow-xl md:shadow-none overflow-hidden w-[290px] shrink-0"
		>
			<div class="w-[290px] h-full flex flex-col p-3">
				<div class="mb-3 flex items-center justify-between px-2 py-1">
					<span class="text-base font-bold tracking-tight text-(--text-light)">SakuPilot</span>
					<button
						class="rounded-md p-2 hover:bg-(--pixel-hover) md:hidden"
						onclick={() => (isSidebarOpen = false)}
						aria-label="Close sidebar"
					>
						<Icon name="FiX" />
					</button>
				</div>

				<button
					onclick={handleGoBack}
					class="mb-2 flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium hover:bg-(--pixel-hover) cursor-pointer"
				>
					<Icon name="FiArrowLeft" />
					{languageStore.t('sakupilot.immersive.goBack')}
				</button>

				<button
					onclick={handleNewChat}
					class="mb-2 flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium hover:bg-(--pixel-hover) cursor-pointer"
				>
					<Icon name="FiEdit3" />
					{languageStore.t('sakupilot.immersive.newChat')}
				</button>

				<details class="group mb-2 rounded-md">
					<summary
						class="flex cursor-pointer list-none items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-(--pixel-hover)"
					>
						<Icon name="FiFolder" />
						{languageStore.t('sakupilot.immersive.projects')}
					</summary>
					<div class="mt-1 space-y-1 pl-4">
						{#each projectOptions as project (project.id)}
							<button
								onclick={() => handleProjectSelect(project)}
								class="w-full truncate rounded-md px-3 py-2 text-left text-xs text-(--text-gray) hover:bg-(--pixel-hover) hover:text-(--text-light) cursor-pointer"
							>
								{project.displayTitle}
							</button>
						{/each}
					</div>
				</details>

				<button
					onclick={() => (isSearchOpen = true)}
					class="mb-5 flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium hover:bg-(--pixel-hover) cursor-pointer"
				>
					<Icon name="FiSearch" class="text-(--text-gray)" />
					{languageStore.t('sakupilot.immersive.searchChat')}
				</button>

				<p class="px-2 pb-2 text-xs font-semibold text-(--text-gray)">
					{languageStore.t('sakupilot.immersive.recent')}
				</p>

				<div class="no-scrollbar flex-1 space-y-3 overflow-y-auto pr-1">
					{#if pinnedConversations.length === 0 && recentConversations.length === 0}
						<p class="px-2 py-3 text-xs text-(--text-gray)">
							{languageStore.t('sakupilot.immersive.noSavedChats')}
						</p>
					{:else}
						{#if pinnedConversations.length > 0}
							<div class="space-y-1">
								<div
									class="flex items-center justify-between px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-(--text-gray)"
								>
									<span class="flex items-center gap-1.5">
										<Icon name="BsPinAngleFill" size={12} class="text-(--sucess)" />
										{languageStore.t('sakupilot.immersive.pinned') || 'Pinned'}
									</span>
									<span
										class="rounded-full bg-(--pixel) px-2 py-0.5 text-[10px] font-semibold text-(--text-gray)"
									>
										{pinnedConversations.length}
									</span>
								</div>
								<div class="space-y-1">
									{#each pinnedConversations as conversation (conversation.id)}
										<div
											class={`group relative flex items-center gap-1 rounded-md dropdown-container ${
												activeConversation.id === conversation.id
													? 'bg-(--pixel-hover) font-medium'
													: 'hover:bg-(--pixel-hover)'
											}`}
										>
											{#if editingConversationId === conversation.id}
												<div class="flex flex-1 items-center gap-2 px-2 py-1.5">
													<Icon name="BsPinAngleFill" class="shrink-0 text-(--sucess)" size={13} />
													<input
														bind:value={editTitleValue}
														onkeydown={(e) => {
															if (e.key === 'Enter') handleSaveRename(conversation.id);
															if (e.key === 'Escape') editingConversationId = null;
														}}
														onblur={() => handleSaveRename(conversation.id)}
														class="min-w-0 flex-1 border-b border-(--sucess) bg-transparent text-sm outline-none"
													/>
												</div>
											{:else}
												<button
													onclick={() => handleSelectConversation(conversation)}
													class="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 text-left text-sm cursor-pointer"
												>
													<Icon name="BsPinAngleFill" class="shrink-0 text-(--sucess)" size={13} />
													<span class="truncate">{conversation.title}</span>
												</button>
												<button
													onclick={(e) => {
														e.stopPropagation();
														handlePinConversation(conversation.id);
													}}
													class="rounded p-1 text-(--text-gray) opacity-100 md:opacity-0 hover:text-(--sucess) md:group-hover:opacity-100 transition-opacity cursor-pointer"
													title={languageStore.t('sakupilot.immersive.unpin') || 'Unpin'}
													aria-label="Unpin chat"
												>
													<Icon name="BsPinAngleFill" size={13} class="text-(--sucess)" />
												</button>
												<button
													onclick={(e) => {
														e.stopPropagation();
														dropdownOpenId =
															dropdownOpenId === conversation.id ? null : conversation.id;
													}}
													class="mr-1 rounded p-1.5 text-(--text-gray) opacity-100 md:opacity-0 hover:text-(--text-light) md:group-hover:opacity-100 cursor-pointer"
													aria-label={`More options for ${conversation.title}`}
												>
													<Icon name="FiMoreHorizontal" size={14} />
												</button>

												{#if dropdownOpenId === conversation.id}
													<div
														class="absolute right-0 top-full z-50 mt-1 w-40 overflow-hidden rounded-md border border-(--border-light) bg-(--pixel2) py-1 shadow-lg"
													>
														<button
															onclick={() => handlePinConversation(conversation.id)}
															class="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-(--text-light) hover:bg-(--pixel-hover) cursor-pointer"
														>
															<Icon name="BsPinAngleFill" size={13} class="text-(--sucess)" />
															{languageStore.t('sakupilot.immersive.unpin')}
														</button>
														<button
															onclick={() =>
																handleRenameConversation(conversation.id, conversation.title)}
															class="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-(--text-light) hover:bg-(--pixel-hover) cursor-pointer"
														>
															<Icon name="FiEdit2" size={12} />
															{languageStore.t('sakupilot.immersive.rename')}
														</button>
														<button
															onclick={() => handleDeleteConversation(conversation.id)}
															class="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-red-400 hover:bg-(--pixel-hover) cursor-pointer"
														>
															<Icon name="FiTrash2" size={12} />
															{languageStore.t('sakupilot.immersive.delete')}
														</button>
													</div>
												{/if}
											{/if}
										</div>
									{/each}
								</div>
							</div>
						{/if}

						{#if pinnedConversations.length > 0 && recentConversations.length > 0}
							<div class="my-2 border-t border-(--border-light)/40"></div>
						{/if}

						{#if recentConversations.length > 0}
							<div class="space-y-1">
								{#if pinnedConversations.length > 0}
									<div class="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-(--text-gray)">
										{languageStore.t('sakupilot.immersive.recent')}
									</div>
								{/if}
								<div class="space-y-1">
									{#each recentConversations as conversation (conversation.id)}
										<div
											class={`group relative flex items-center gap-1 rounded-md dropdown-container ${
												activeConversation.id === conversation.id
													? 'bg-(--pixel-hover) font-medium'
													: 'hover:bg-(--pixel-hover)'
											}`}
										>
											{#if editingConversationId === conversation.id}
												<div class="flex flex-1 items-center gap-2 px-2 py-1.5">
													<Icon name="FiMessageSquare" class="shrink-0 text-(--text-gray)" />
													<input
														bind:value={editTitleValue}
														onkeydown={(e) => {
															if (e.key === 'Enter') handleSaveRename(conversation.id);
															if (e.key === 'Escape') editingConversationId = null;
														}}
														onblur={() => handleSaveRename(conversation.id)}
														class="min-w-0 flex-1 border-b border-(--sucess) bg-transparent text-sm outline-none"
													/>
												</div>
											{:else}
												<button
													onclick={() => handleSelectConversation(conversation)}
													class="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 text-left text-sm cursor-pointer"
												>
													<Icon name="FiMessageSquare" class="shrink-0 text-(--text-gray)" />
													<span class="truncate">{conversation.title}</span>
												</button>
												<button
													onclick={(e) => {
														e.stopPropagation();
														handlePinConversation(conversation.id);
													}}
													class="rounded p-1 text-(--text-gray) opacity-0 hover:text-(--sucess) group-hover:opacity-100 transition-opacity cursor-pointer"
													title={languageStore.t('sakupilot.immersive.pinchat') || 'Pin chat'}
													aria-label="Pin chat"
												>
													<Icon name="BsPinAngle" size={13} />
												</button>
												<button
													onclick={(e) => {
														e.stopPropagation();
														dropdownOpenId =
															dropdownOpenId === conversation.id ? null : conversation.id;
													}}
													class="mr-1 rounded p-1.5 text-(--text-gray) opacity-100 md:opacity-0 hover:text-(--text-light) md:group-hover:opacity-100 cursor-pointer"
													aria-label={`More options for ${conversation.title}`}
												>
													<Icon name="FiMoreHorizontal" size={14} />
												</button>

												{#if dropdownOpenId === conversation.id}
													<div
														class="absolute right-0 top-full z-50 mt-1 w-40 overflow-hidden rounded-md border border-(--border-light) bg-(--pixel2) py-1 shadow-lg"
													>
														<button
															onclick={() => handlePinConversation(conversation.id)}
															class="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-(--text-light) hover:bg-(--pixel-hover) cursor-pointer"
														>
															<Icon name="BsPinAngle" size={13} />
															{languageStore.t('sakupilot.immersive.pinchat')}
														</button>
														<button
															onclick={() =>
																handleRenameConversation(conversation.id, conversation.title)}
															class="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-(--text-light) hover:bg-(--pixel-hover) cursor-pointer"
														>
															<Icon name="FiEdit2" size={12} />
															{languageStore.t('sakupilot.immersive.rename')}
														</button>
														<button
															onclick={() => handleDeleteConversation(conversation.id)}
															class="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-red-400 hover:bg-(--pixel-hover) cursor-pointer"
														>
															<Icon name="FiTrash2" size={12} />
															{languageStore.t('sakupilot.immersive.delete')}
														</button>
													</div>
												{/if}
											{/if}
										</div>
									{/each}
								</div>
							</div>
						{/if}
					{/if}
				</div>
			</div>
		</aside>
	{/if}

	{#if isSidebarOpen}
		<button
			class="fixed inset-0 z-40 bg-black/50 md:hidden"
			onclick={() => (isSidebarOpen = false)}
			aria-label="Close sidebar backdrop"
		></button>
	{/if}

	<div class="flex min-w-0 flex-1 flex-col bg-(--light) min-h-0">
		<div class="relative z-30 flex h-14 shrink-0 items-center px-3 md:px-5">
			<div class="flex items-center gap-1">
				<button
					class="rounded-md p-2 text-(--text-gray) hover:bg-(--pixel-hover) hover:text-(--text-light) transition-colors cursor-pointer"
					onclick={() => (isSidebarOpen = !isSidebarOpen)}
					aria-label="Toggle sidebar"
				>
					<Icon name="FiMenu" size={20} />
				</button>
			</div>

			<!-- Model Switcher -->
			<div class="model-switcher-container absolute left-1/2 -translate-x-1/2 z-50">
				<button
					onclick={() => (isModelMenuOpen = !isModelMenuOpen)}
					class="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-(--pixel-hover) transition-colors group cursor-pointer"
				>
					<span class="text-sm font-semibold text-(--text-light) flex items-center gap-2">
						SakuPilot <span class="text-(--text-gray) font-normal">-</span>
						{selectedModel === 'gemini' ? 'Gemini 3.5 Flash-lite' : 'GPT-OSS 120B'}
					</span>
					<Icon
						name="FiChevronDown"
						class={`text-(--text-gray) transition-transform duration-200 ${isModelMenuOpen ? 'rotate-180' : ''}`}
					/>
				</button>

				{#if isModelMenuOpen}
					<div
						transition:scale={{ duration: 180, start: 0.95 }}
						class="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 bg-(--pixel2) border border-(--border-light) rounded-xl shadow-2xl overflow-hidden p-1"
					>
						{#each [
							{ id: 'groq', name: 'GPT-OSS 120B', desc: 'Chatgpt', icon: GroqIcon },
							{ id: 'gemini', name: 'Gemini 3.5 Flash-lite', desc: 'Google AI', icon: GeminiIcon }
						] as m (m.id)}
							<button
								onclick={() => {
									selectedModel = m.id as 'groq' | 'gemini';
									isModelMenuOpen = false;
								}}
								class="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-(--pixel-hover) transition-colors text-left group cursor-pointer"
							>
								<div class="relative flex-shrink-0">
									<div
										class={`w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden ${
											selectedModel === m.id ? 'border-(--sucess)' : ''
										}`}
									>
										<img src={m.icon} alt={m.name} class="w-full h-full object-contain p-0.5" />
									</div>
								</div>
								<div class="flex-1 min-w-0">
									<div class="text-sm font-bold text-(--text-light) truncate">{m.name}</div>
									<div class="text-[10px] text-(--text-gray) uppercase tracking-wider">{m.desc}</div>
								</div>
								{#if selectedModel === m.id}
									<Icon name="FiCheck" class="text-(--sucess)" size={16} />
								{/if}
							</button>
						{/each}
					</div>
				{/if}
			</div>

			<button
				onclick={handleNewChat}
				class="ml-auto rounded-md p-2 text-(--text-gray) hover:bg-(--pixel-hover) hover:text-(--text-light) md:hidden"
				aria-label="New chat"
			>
				<Icon name="FiEdit3" size={20} />
			</button>
		</div>

		<div
			bind:this={scrollEl}
			onscroll={handleScroll}
			class="no-scrollbar flex-1 overflow-y-auto px-3 py-6 sm:px-5 md:px-6 min-h-0"
		>
			{#if activeConversation.messages.length === 0}
				<div class="mx-auto flex min-h-full max-w-[720px] flex-col items-center justify-center text-center">
					<div class="relative mb-6 flex flex-col items-center justify-center select-none">
						<div
							class="absolute -inset-6 rounded-full bg-gradient-to-b from-white/30 via-neutral-400/20 to-black/30 dark:from-white/15 dark:via-neutral-700/20 dark:to-black/60 blur-2xl pointer-events-none"
						></div>

						<div
							class="relative z-10 w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center select-none pointer-events-none animate-[floatY_3.2s_ease-in-out_infinite]"
						>
							<img
								src={SakuPilotIcon}
								alt="SakuPilot"
								class="w-full h-full object-contain filter drop-shadow-[0_16px_20px_rgba(0,0,0,0.45)] drop-shadow-[0_4px_8px_rgba(0,0,0,0.25)] drop-shadow-[0_1px_2px_rgba(255,255,255,0.2)] select-none pointer-events-none"
								draggable={false}
							/>
						</div>

						<div
							class="w-20 sm:w-24 h-3 -mt-1 rounded-[50%] bg-black/45 dark:bg-black/70 blur-[3px] select-none pointer-events-none"
						></div>
					</div>

					<h2 class="mb-3 text-2xl font-semibold md:text-3xl">
						{languageStore.t('sakupilot.immersive.whereToBegin')}
					</h2>
					<p class="mb-6 max-w-xl text-sm leading-6 text-(--text-gray)">
						{languageStore.t('sakupilot.immersive.description')}
					</p>
					<div class="grid w-full gap-2 sm:grid-cols-3">
						{#each [
							languageStore.t<string>('sakupilot.immersive.starter1'),
							languageStore.t<string>('sakupilot.immersive.starter2'),
							languageStore.t<string>('sakupilot.immersive.starter3')
						] as prompt (prompt)}
							<button
								onclick={() => handleSendMessage(prompt)}
								class="rounded-lg border border-(--border-light) bg-(--pixel2) px-4 py-3 text-left text-sm hover:bg-(--pixel-hover) cursor-pointer"
							>
								{prompt}
							</button>
						{/each}
					</div>
				</div>
			{:else}
				<div class="mx-auto flex max-w-[720px] flex-col gap-7">
					{#each activeConversation.messages as message, index (`${message.role}-${index}`)}
						{@const isUser = message.role === 'user'}
						{@const isLatestAssistant =
							!isUser &&
							index === activeConversation.messages.length - 1 &&
							!isThinking &&
							!typingMessage}

						<article class={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'} w-full min-w-0`}>
							{#if !isUser}
								<div
									class="relative mt-0.5 flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center select-none"
								>
									<div
										class="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/20 via-(--pixel2) to-black/20 dark:from-white/10 dark:via-(--pixel2) dark:to-black/40 border border-black/10 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_4px_12px_rgba(0,0,0,0.15)]"
									></div>
									<img
										src={SakuPilotIcon}
										alt="SakuPilot"
										class="relative z-10 w-full h-full object-contain p-1 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)] select-none pointer-events-none transition-transform duration-200 hover:scale-110"
										draggable={false}
									/>
								</div>
							{/if}

							<div
								class={`min-w-0 max-w-[88%] overflow-visible ${
									isUser ? 'rounded-2xl bg-(--pixel) px-4 py-3' : 'py-1 flex-1'
								}`}
							>
								{#if isUser && ((message.files && message.files.length > 0) || message.project)}
									<div class="mb-2 flex flex-wrap gap-2">
										{#if message.project}
											<span
												class="flex items-center gap-1.5 rounded-md border border-(--border-light) bg-(--pixel2) px-2 py-1 text-xs text-(--text-light) font-medium"
											>
												<Icon name="FiFolder" class="text-(--sucess)" size={12} />
												{typeof message.project === 'string'
													? message.project
													: message.project.title}
											</span>
										{/if}
										{#if message.files}
											{#each message.files as file, idx (`${file.name}-${idx}`)}
												{#if file.previewUrl}
													<img
														src={file.previewUrl}
														alt={file.name || 'attachment'}
														class="h-16 w-16 rounded-xl object-cover border border-(--border-light) shadow-xs"
													/>
												{:else}
													<FileCard file={{ id: `${file.name}-${idx}`, name: file.name, size: file.size || 0, status: 'ready' }} class="bg-(--pixel2)" />
												{/if}
											{/each}
										{/if}
									</div>
								{/if}

								{#if isUser}
									<MessageContent content={message.content} />
								{:else}
									<BotMessage
										content={message.content}
										onNavigate={(p) => goto(p)}
										onSendPrompt={handleSendMessage}
										onPopulateInput={(v) => (inputValue = v)}
										onOpenCanvas={(c) => (activeCanvas = c)}
										showSuggestions={isLatestAssistant}
									/>
								{/if}
							</div>
						</article>
					{/each}

					{#if typingMessage}
						<TypingMessage
							content={`${typingMessage.displayText}▌`}
							onNavigate={(p) => goto(p)}
						/>
					{/if}

					{#if isThinking && !typingMessage}
						<div class="flex items-center gap-3.5">
							<div
								class="relative flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center select-none"
							>
								<div
									class="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/20 via-(--pixel2) to-black/20 dark:from-white/10 dark:via-(--pixel2) dark:to-black/40 border border-black/10 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_4px_12px_rgba(0,0,0,0.2)] animate-pulse"
								></div>
								<img
									src={SakuPilotIcon}
									alt="SakuPilot"
									class="relative z-10 w-full h-full object-contain p-1 filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)] select-none pointer-events-none"
									draggable={false}
								/>
							</div>
							<span class="animate-thinking text-sm font-medium">
								{languageStore.t('sakupilot.immersive.thinking')}
							</span>
						</div>
					{/if}

					{#if error}
						{@const isRateLimit = error.code === 'RATE_LIMIT'}
						{@const isApiError = error.code === 'API_ERROR'}
						<div
							class="flex flex-col gap-3 p-4 rounded-2xl border border-red-500/20 bg-red-500/5 dark:bg-red-500/10"
						>
							<div class="flex items-start gap-3">
								<div
									class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-500/20 text-red-500"
								>
									<Icon name={isRateLimit ? 'FiClock' : 'FiAlertCircle'} size={18} />
								</div>
								<div class="flex-1 min-w-0">
									<h3 class="text-sm font-bold text-red-500 flex items-center gap-2">
										{isRateLimit
											? languageStore.t('sakupilot.immersive.rateLimitExceeded')
											: isApiError
												? languageStore.t('sakupilot.immersive.apiConnectionError')
												: languageStore.t('sakupilot.immersive.systemError')}
										{#if isRateLimit && retryCountdown > 0}
											<span class="px-2 py-0.5 rounded-full bg-red-500/20 text-[10px] font-mono">
												{Math.floor(retryCountdown / 60)}:{(retryCountdown % 60)
													.toString()
													.padStart(2, '0')}
											</span>
										{/if}
									</h3>
									<p class="text-sm text-(--text-gray) mt-1 leading-relaxed">
										{error.message || 'I encountered an unexpected issue while processing your request.'}
									</p>
									{#if error.details}
										<div
											class="mt-2 p-2 rounded bg-black/5 dark:bg-white/5 font-mono text-[10px] text-(--text-gray) break-all"
										>
											Error Code: {error.code} | {error.details}
										</div>
									{/if}
								</div>
							</div>

							<div class="flex items-center gap-2 mt-1">
								<button
									onclick={() => handleSendMessage()}
									disabled={isRateLimit && retryCountdown > 0}
									class="px-4 py-2 rounded-lg bg-red-500 text-white text-xs font-bold hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
								>
									{languageStore.t('sakupilot.immersive.tryAgain')}
								</button>
								{#if isRateLimit}
									<span class="text-[11px] text-(--text-gray)">
										{retryCountdown > 0 ? 'Wait for the timer to finish...' : 'Ready to retry.'}
									</span>
								{/if}
							</div>
						</div>
					{/if}
				</div>
			{/if}
		</div>

		<div class="shrink-0 bg-(--light) px-3 pb-6 pt-2 sm:px-5">
			<div class="mx-auto max-w-[760px]">
				<PromptBox
					bind:value={inputValue}
					onSend={() => handleSendMessage()}
					{attachments}
					onAttachFiles={handleAttachmentChange}
					onRemoveAttachment={removeAttachment}
					{projectContext}
					onRemoveProject={() => (projectContext = null)}
					{isThinking}
					placeholder={languageStore.t('sakupilot.immersive.messagePlaceholder')}
				/>
				<p class="mt-2 text-center text-[11px] text-(--text-gray)">
					{languageStore.t('sakupilot.immersive.disclaimer')}
				</p>
			</div>
		</div>
	</div>

	{#if activeCanvas}
		<CanvasWorkspace
			canvasData={activeCanvas}
			onClose={() => (activeCanvas = null)}
			onSendPrompt={handleSendMessage}
		/>
	{/if}
</section>

{#if isSearchOpen}
	<div
		use:portal
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-70 flex items-start justify-center bg-black/50 px-4 pt-20 backdrop-blur-[1px] cursor-pointer"
		onclick={() => (isSearchOpen = false)}
		role="dialog"
		aria-modal="true"
	>
		<div
			class="flex max-h-[70vh] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl border border-(--border-light) bg-(--pixel2) shadow-2xl cursor-default"
			onclick={(e) => e.stopPropagation()}
		>
			<div class="flex items-center gap-3 border-b border-(--border-light) px-5 py-4">
				<Icon name="FiSearch" class="shrink-0 text-(--text-gray)" />
				<input
					bind:value={searchQuery}
					placeholder={languageStore.t('sakupilot.immersive.searchChatsPlaceholder')}
					class="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-(--text-gray)"
					onkeydown={(e) => {
						if (e.key === 'Escape') isSearchOpen = false;
					}}
				/>
				<button
					onclick={() => (isSearchOpen = false)}
					class="rounded-md p-2 text-(--text-gray) hover:bg-(--pixel-hover) hover:text-(--text-light) cursor-pointer"
					aria-label="Close search"
				>
					<Icon name="FiX" />
				</button>
			</div>
			<div class="no-scrollbar flex-1 overflow-y-auto p-3">
				<button
					onclick={handleNewChat}
					class="mb-3 flex w-full items-center gap-3 rounded-xl bg-(--pixel-hover) px-4 py-3 text-left text-sm font-medium cursor-pointer"
				>
					<Icon name="FiEdit3" />
					{languageStore.t('sakupilot.immersive.newChat')}
				</button>

				{#if pinnedConversations.length === 0 && recentConversations.length === 0}
					<p class="px-4 py-5 text-sm text-(--text-gray)">
						{languageStore.t('sakupilot.immersive.noMatch')}
					</p>
				{:else}
					{#if pinnedConversations.length > 0}
						<div class="mb-3">
							<p
								class="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-(--text-gray)"
							>
								<Icon name="BsPinAngleFill" size={12} class="text-(--sucess)" />
								{languageStore.t('sakupilot.immersive.pinned') || 'Pinned'}
							</p>
							<div class="space-y-1">
								{#each pinnedConversations as conversation (conversation.id)}
									<button
										onclick={() => handleSelectConversation(conversation)}
										class="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm hover:bg-(--pixel-hover) cursor-pointer"
									>
										<Icon name="BsPinAngleFill" class="shrink-0 text-(--sucess)" size={14} />
										<span class="truncate">{conversation.title}</span>
									</button>
								{/each}
							</div>
						</div>
					{/if}

					{#if recentConversations.length > 0}
						<div>
							<p class="px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-(--text-gray)">
								{languageStore.t('sakupilot.immersive.recent')}
							</p>
							<div class="space-y-1">
								{#each recentConversations as conversation (conversation.id)}
									<button
										onclick={() => handleSelectConversation(conversation)}
										class="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm hover:bg-(--pixel-hover) cursor-pointer"
									>
										<Icon name="FiMessageSquare" class="shrink-0 text-(--text-gray)" />
										<span class="truncate">{conversation.title}</span>
									</button>
								{/each}
							</div>
						</div>
					{/if}
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	@keyframes floatY {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-8px);
		}
	}
</style>
