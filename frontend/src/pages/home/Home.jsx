import { useEffect } from "react";
import ChatWindow from "../../components/chat/ChatWindow";
import Sidebar from "../../components/sidebar/Sidebar";
import useChatSocket from "../../hooks/useChatSocket";
import { refreshConversations } from "../../hooks/useConversations";
import useChatStore from "../../store/useChatStore";

const Home = () => {
	useChatSocket();
	const hasSelection = useChatStore((s) => s.selectedId !== null);
	const unreadTotal = useChatStore((s) => s.conversations.reduce((sum, c) => sum + c.unread, 0));

	useEffect(() => {
		refreshConversations();
	}, []);

	useEffect(() => {
		document.title = unreadTotal ? `(${unreadTotal}) ChatterBox` : "ChatterBox";
		return () => {
			document.title = "ChatterBox";
		};
	}, [unreadTotal]);

	// On phones one pane shows at a time; from md up they sit side by side.
	return (
		<div className="mx-auto flex h-full max-w-[1480px] bg-canvas shadow-sm md:border-x md:border-line">
			<div className={`${hasSelection ? "hidden md:flex" : "flex"} h-full w-full shrink-0 md:w-[340px] lg:w-[390px]`}>
				<Sidebar />
			</div>
			<main className={`${hasSelection ? "flex" : "hidden md:flex"} h-full min-w-0 flex-1`}>
				<ChatWindow />
			</main>
		</div>
	);
};

export default Home;
