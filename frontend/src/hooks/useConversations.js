import { useCallback } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import useChatStore from "../store/useChatStore";

// Imperative refresh of the sidebar list (used on load, reconnect and after deletes).
export const refreshConversations = async () => {
	try {
		useChatStore.getState().setConversations(await api("/users"));
	} catch (error) {
		toast.error(error.message, { id: "conversations-error" });
		useChatStore.setState({ conversationsLoading: false });
	}
};

export const useRefreshConversations = () => useCallback(refreshConversations, []);
