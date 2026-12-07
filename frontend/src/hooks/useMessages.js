import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import useChatStore from "../store/useChatStore";
import { refreshConversations } from "./useConversations";

// Loads the open conversation's history and marks it as read.
export const useLoadMessages = (peerId) => {
	const [loadingOlder, setLoadingOlder] = useState(false);

	useEffect(() => {
		if (!peerId) return;
		const controller = new AbortController(); // a slow response for a previous chat is discarded
		const store = useChatStore.getState();

		api(`/messages/${peerId}`, { signal: controller.signal })
			.then(({ messages, hasMore }) => {
				store.setMessages(messages, hasMore);
				if (useChatStore.getState().conversations.find((c) => c._id === peerId)?.unread) {
					store.clearUnread(peerId);
					api(`/messages/read/${peerId}`, { method: "PATCH" }).catch(() => {});
				}
			})
			.catch((error) => {
				if (error.name === "AbortError") return;
				useChatStore.getState().setMessagesLoading(false);
				toast.error(error.message);
			});

		return () => controller.abort();
	}, [peerId]);

	const loadOlder = useCallback(async () => {
		const { messages } = useChatStore.getState();
		if (!peerId || !messages.length) return;
		setLoadingOlder(true);
		try {
			const { messages: older, hasMore } = await api(`/messages/${peerId}?before=${encodeURIComponent(messages[0].createdAt)}`);
			if (useChatStore.getState().selectedId === peerId) useChatStore.getState().prependMessages(older, hasMore);
		} catch (error) {
			toast.error(error.message);
		} finally {
			setLoadingOlder(false);
		}
	}, [peerId]);

	return { loadingOlder, loadOlder };
};

export const sendMessage = async (peerId, text) => {
	const message = await api(`/messages/send/${peerId}`, { method: "POST", body: { message: text } });
	useChatStore.getState().receiveMessage(message, peerId, { unread: false });
	return message;
};

export const deleteMessage = async (messageId) => {
	try {
		await api(`/messages/${messageId}`, { method: "DELETE" });
		useChatStore.getState().removeMessage(messageId);
		refreshConversations(); // the sidebar preview may have pointed at this message
	} catch (error) {
		toast.error(error.message);
	}
};
