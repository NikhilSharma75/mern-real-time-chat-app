import { useSocketContext } from "../../context/SocketContext";
import { useAuthContext } from "../../context/AuthContext";
import { formatListStamp } from "../../lib/format";
import useChatStore from "../../store/useChatStore";
import Avatar from "../ui/Avatar";

const ConversationItem = ({ conversation }) => {
	const { authUser } = useAuthContext();
	const { onlineUsers } = useSocketContext();
	const selected = useChatStore((s) => s.selectedId === conversation._id);
	const isTyping = useChatStore((s) => Boolean(s.typing[conversation._id]));
	const selectConversation = useChatStore((s) => s.selectConversation);

	const { lastMessage, unread } = conversation;
	const hasUnread = unread > 0;
	const preview = lastMessage ? `${lastMessage.senderId === authUser._id ? "You: " : ""}${lastMessage.message}` : "No messages yet";

	return (
		<li>
			<button
				type="button"
				onClick={() => selectConversation(conversation._id)}
				aria-current={selected ? "true" : undefined}
				className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
					selected ? "bg-brand-soft" : "hover:bg-ink/5"
				}`}
			>
				<Avatar name={conversation.fullName} seed={conversation._id} online={onlineUsers.includes(conversation._id)} />

				<span className="min-w-0 flex-1">
					<span className="flex items-baseline justify-between gap-2">
						<span className={`truncate font-display text-[15px] ${hasUnread ? "font-bold" : "font-semibold"}`}>{conversation.fullName}</span>
						{lastMessage && (
							<time dateTime={lastMessage.createdAt} className={`shrink-0 text-xs ${hasUnread ? "font-semibold text-brand" : "text-muted"}`}>
								{formatListStamp(lastMessage.createdAt)}
							</time>
						)}
					</span>
					<span className="mt-0.5 flex items-center justify-between gap-2">
						{isTyping ? (
							<span className="truncate text-sm font-medium text-brand">typing…</span>
						) : (
							<span className={`truncate text-sm ${hasUnread ? "font-medium text-ink" : "text-muted"}`}>{preview}</span>
						)}
						{hasUnread && (
							<span
								aria-label={`${unread} unread message${unread > 1 ? "s" : ""}`}
								className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-signal px-1.5 text-[11px] font-bold text-white"
							>
								{unread > 99 ? "99+" : unread}
							</span>
						)}
					</span>
				</span>
			</button>
		</li>
	);
};

export default ConversationItem;
