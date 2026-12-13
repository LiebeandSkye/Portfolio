export const IMMERSIVE_CHAT_STORAGE_KEY = 'sakupilot:immersive-conversations';

export interface StoredMessage {
	id?: string;
	role: 'user' | 'assistant';
	content: string;
	isNew?: boolean;
	attachments?: Array<{ name: string; type?: string; size?: number; preview?: string }>;
	projectContext?: { id?: number; title: string; tech?: string; description?: string } | null;
	error?: boolean;
	[key: string]: any;
}

export interface Conversation {
	id: string;
	title: string;
	messages: StoredMessage[];
	createdAt: string;
	updatedAt: string;
	pinned?: boolean;
}

export const summarizeConversationTitle = (input: unknown): string => {
	const normalized = String(input || '')
		.replace(/\s+/g, ' ')
		.trim();
	if (!normalized) return 'New chat';
	return normalized.length > 51 ? `${normalized.slice(0, 48).trim()}...` : normalized;
};

export const createConversation = (seedText = ''): Conversation => {
	const now = new Date().toISOString();
	return {
		id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
		title: summarizeConversationTitle(seedText),
		messages: [],
		createdAt: now,
		updatedAt: now
	};
};

export const renameConversation = (conversation: Conversation, title: string): Conversation => {
	const now = new Date();
	const previous = Date.parse(conversation.updatedAt);
	const updatedAt =
		Number.isFinite(previous) && now.getTime() <= previous
			? new Date(previous + 1).toISOString()
			: now.toISOString();

	return {
		...conversation,
		title: summarizeConversationTitle(title),
		updatedAt
	};
};

export const loadConversations = (storage?: Storage): Conversation[] => {
	try {
		const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
		if (!store) return [];
		const raw = store.getItem(IMMERSIVE_CHAT_STORAGE_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
};

export const saveConversations = (conversations: Conversation[], storage?: Storage): void => {
	const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
	if (!store) return;
	const sanitized = conversations.map((conv) => ({
		...conv,
		messages: conv.messages.map((msg) => {
			const copy = { ...msg };
			delete copy.isNew;
			return copy;
		})
	}));
	store.setItem(IMMERSIVE_CHAT_STORAGE_KEY, JSON.stringify(sanitized));
};

export const upsertConversation = (
	conversations: Conversation[],
	conversation: Conversation
): Conversation[] => {
	const withoutCurrent = conversations.filter((item) => item.id !== conversation.id);
	return [conversation, ...withoutCurrent].slice(0, 30);
};
