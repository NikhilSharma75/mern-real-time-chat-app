import { IoArrowBack } from "react-icons/io5";
import { useSocketContext } from "../../context/SocketContext";
import { useLoadMessages } from "../../hooks/useMessages";
import useChatStore from "../../store/useChatStore";
import Avatar from "../ui/Avatar";
import MessageInput from "./MessageInput";
import Messages from "./Messages";

const ActiveChat = ({ peer }) => {
	const { onlineUsers } = useSocketContext();
	const selectConversation = useChatStore((s) => s.selectConversation);
	const isTyping = useChatStore((s) => Boolean(s.typing[peer._id]));
	const { loadingOlder, loadOlder } = useLoadMessages(peer._id);
	const online = onlineUsers.includes(peer._id);

	return (
		<section aria-label={`Conversation with ${peer.fullName}`} className="flex h-full min-h-0 w-full flex-col">
			<header className="flex items-center gap-3 border-b border-line bg-panel px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-4">
				<button type="button" onClick={() => selectConversation(null)} aria-label="Back to conversations" className="icon-btn md:hidden">
					<IoArrowBack size={20} />
				</button>
				<Avatar name={peer.fullName} seed={peer._id} online={online} size={42} />
				<div className="min-w-0 leading-tight">
					<h2 className="truncate font-display text-base font-semibold">{peer.fullName}</h2>
					<p className={`truncate text-[13px] ${isTyping ? "font-medium text-brand" : "text-muted"}`}>
						{isTyping ? "typing…" : online ? "Online" : `@${peer.username}`}
					</p>
				</div>
			</header>

			<Messages peerId={peer._id} loadOlder={loadOlder} loadingOlder={loadingOlder} />
			<MessageInput key={peer._id} peerId={peer._id} />
		</section>
	);
};

const EmptyState = () => (
	<div className="grid h-full w-full place-items-center px-6 text-center">
		<div className="max-w-xs">
			<svg className="mx-auto mb-5 text-brand" width="72" height="72" viewBox="0 0 64 64" aria-hidden="true">
				<rect width="64" height="64" rx="18" fill="currentColor" opacity=".15" />
				<path d="M14 20a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H29l-8 7v-7h-1a6 6 0 0 1-6-6z" fill="currentColor" />
			</svg>
			<h2 className="font-display text-xl font-semibold">Pick someone to talk to</h2>
			<p className="mt-2 text-sm text-muted">Choose a person from the list to open your conversation.</p>
		</div>
	</div>
);

const ChatWindow = () => {
	const selectedId = useChatStore((s) => s.selectedId);
	const peer = useChatStore((s) => s.conversations.find((c) => c._id === selectedId));

	return peer ? <ActiveChat key={peer._id} peer={peer} /> : <EmptyState />;
};

export default ChatWindow;
