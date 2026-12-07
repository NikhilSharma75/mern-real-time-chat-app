import { create } from "zustand";
import { persist } from "zustand/middleware";

const time = (c) => (c.lastMessage ? new Date(c.lastMessage.createdAt).getTime() : 0);
const sortConversations = (list) =>
	[...list].sort((a, b) => time(b) - time(a) || a.fullName.localeCompare(b.fullName));

const useChatStore = create((set, get) => ({
	conversations: [],
	conversationsLoading: true,
	selectedId: null,
	messages: [],
	messagesLoading: false,
	hasMore: false,
	typing: {}, // { [userId]: true }

	setConversations: (conversations) => set({ conversations: sortConversations(conversations), conversationsLoading: false }),

	addConversation: (user) =>
		set((s) =>
			s.conversations.some((c) => c._id === user._id)
				? {}
				: { conversations: sortConversations([...s.conversations, { ...user, lastMessage: null, unread: 0 }]) }
		),

	selectConversation: (id) => {
		if (get().selectedId === id) return;
		set({ selectedId: id, messages: [], hasMore: false, messagesLoading: Boolean(id) });
	},

	setMessages: (messages, hasMore) => set({ messages, hasMore, messagesLoading: false }),
	setMessagesLoading: (messagesLoading) => set({ messagesLoading }),
	prependMessages: (older, hasMore) =>
		set((s) => {
			const known = new Set(s.messages.map((m) => m._id));
			return { messages: [...older.filter((m) => !known.has(m._id)), ...s.messages], hasMore };
		}),

	// Adds to the open chat (if it is the one this message belongs to) and updates the sidebar row.
	receiveMessage: (message, peerId, { unread }) =>
		set((s) => {
			const isOpen = s.selectedId === peerId;
			const alreadyThere = s.messages.some((m) => m._id === message._id);
			const conversations = s.conversations.map((c) =>
				c._id === peerId
					? {
							...c,
							lastMessage: {
								_id: message._id,
								message: message.message,
								senderId: message.senderId,
								createdAt: message.createdAt,
							},
							unread: unread ? c.unread + 1 : isOpen ? 0 : c.unread,
						}
					: c
			);
			return {
				messages: isOpen && !alreadyThere ? [...s.messages, { ...message, fresh: true }] : s.messages, // fresh = animate in
				conversations: sortConversations(conversations),
			};
		}),

	removeMessage: (messageId) => set((s) => ({ messages: s.messages.filter((m) => m._id !== messageId) })),

	// The other person opened the chat: everything I sent them is now read.
	markSentAsRead: (peerId) =>
		set((s) =>
			s.selectedId === peerId
				? { messages: s.messages.map((m) => (m.receiverId === peerId && !m.readAt ? { ...m, readAt: new Date().toISOString() } : m)) }
				: {}
		),

	clearUnread: (peerId) =>
		set((s) => ({ conversations: s.conversations.map((c) => (c._id === peerId ? { ...c, unread: 0 } : c)) })),

	setTyping: (userId, isTyping) =>
		set((s) => {
			if (Boolean(s.typing[userId]) === isTyping) return {};
			const typing = { ...s.typing };
			if (isTyping) typing[userId] = true;
			else delete typing[userId];
			return { typing };
		}),

	reset: () =>
		set({ conversations: [], conversationsLoading: true, selectedId: null, messages: [], messagesLoading: false, hasMore: false, typing: {} }),
}));

export default useChatStore;

// Preferences that survive reloads.
export const usePrefs = create(
	persist(
		(set) => ({
			soundOn: true,
			toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
		}),
		{ name: "chatterbox-prefs" }
	)
);
