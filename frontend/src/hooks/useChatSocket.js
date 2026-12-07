import { useEffect } from "react";
import { useSocketContext } from "../context/SocketContext";
import { api } from "../lib/api";
import useChatStore, { usePrefs } from "../store/useChatStore";
import notificationSound from "../assets/sounds/notification.mp3";
import { refreshConversations } from "./useConversations";

const TYPING_TIMEOUT_MS = 4000;

// One global listener for the whole signed-in session: updates the sidebar for every chat,
// and the open conversation only for messages that actually belong to it.
const useChatSocket = () => {
	const { socket } = useSocketContext();

	useEffect(() => {
		if (!socket) return;
		const store = () => useChatStore.getState();
		const typingTimers = new Map();
		let firstConnect = true;

		const playSound = () => {
			if (!usePrefs.getState().soundOn) return;
			const audio = new Audio(notificationSound);
			audio.volume = 0.5;
			audio.play().catch(() => {}); // browsers block autoplay until the user has interacted
		};

		const onNewMessage = (message) => {
			const peerId = message.senderId;
			if (!store().conversations.some((c) => c._id === peerId)) refreshConversations(); // someone who signed up after we loaded
			const isOpen = store().selectedId === peerId;
			const reading = isOpen && document.visibilityState === "visible";

			store().receiveMessage(message, peerId, { unread: !reading });
			store().setTyping(peerId, false);
			if (reading) api(`/messages/read/${peerId}`, { method: "PATCH" }).catch(() => {});
			else playSound();
		};

		const onDeleted = ({ messageId }) => {
			store().removeMessage(messageId);
			refreshConversations();
		};

		const onNewUser = (user) => store().addConversation(user);

		const onRead = ({ by }) => store().markSentAsRead(by);

		const onTyping = ({ from, isTyping }) => {
			clearTimeout(typingTimers.get(from));
			store().setTyping(from, isTyping);
			if (isTyping) {
				// safety net in case the "stopped typing" event never arrives
				typingTimers.set(from, setTimeout(() => store().setTyping(from, false), TYPING_TIMEOUT_MS));
			}
		};

		// After a dropped connection we may have missed events, so resync the list.
		const onConnect = () => {
			if (!firstConnect) refreshConversations();
			firstConnect = false;
		};

		// Coming back to the tab with a chat open means its new messages have now been seen.
		const onVisible = () => {
			const { selectedId, conversations } = store();
			if (document.visibilityState !== "visible" || !selectedId) return;
			if (conversations.find((c) => c._id === selectedId)?.unread) {
				store().clearUnread(selectedId);
				api(`/messages/read/${selectedId}`, { method: "PATCH" }).catch(() => {});
			}
		};

		document.addEventListener("visibilitychange", onVisible);
		socket.on("newMessage", onNewMessage);
		socket.on("messageDeleted", onDeleted);
		socket.on("newUser", onNewUser);
		socket.on("messagesRead", onRead);
		socket.on("typing", onTyping);
		socket.on("connect", onConnect);

		return () => {
			document.removeEventListener("visibilitychange", onVisible);
			socket.off("newMessage", onNewMessage);
			socket.off("messageDeleted", onDeleted);
			socket.off("newUser", onNewUser);
			socket.off("messagesRead", onRead);
			socket.off("typing", onTyping);
			socket.off("connect", onConnect);
			typingTimers.forEach(clearTimeout);
		};
	}, [socket]);
};

export default useChatSocket;
