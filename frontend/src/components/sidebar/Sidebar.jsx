import { useMemo, useState } from "react";
import { IoLogOutOutline, IoVolumeHighOutline, IoVolumeMuteOutline } from "react-icons/io5";
import { useAuthContext } from "../../context/AuthContext";
import { useLogout } from "../../hooks/useAuthActions";
import useChatStore, { usePrefs } from "../../store/useChatStore";
import Avatar from "../ui/Avatar";
import Brand from "../ui/Brand";
import { Spinner } from "../ui/TextField";
import ConversationItem from "./ConversationItem";
import SearchInput from "./SearchInput";

const ListSkeleton = () => (
	<div className="space-y-1 px-1" aria-hidden="true">
		{[0, 1, 2, 3, 4].map((i) => (
			<div key={i} className="flex animate-pulse items-center gap-3 px-3 py-2.5">
				<div className="h-11 w-11 rounded-full bg-line" />
				<div className="flex-1 space-y-2">
					<div className="h-3.5 w-2/5 rounded bg-line" />
					<div className="h-3 w-4/5 rounded bg-line/70" />
				</div>
			</div>
		))}
	</div>
);

const Sidebar = () => {
	const { authUser } = useAuthContext();
	const { loading, logout } = useLogout();
	const { soundOn, toggleSound } = usePrefs();
	const conversations = useChatStore((s) => s.conversations);
	const conversationsLoading = useChatStore((s) => s.conversationsLoading);
	const selectConversation = useChatStore((s) => s.selectConversation);
	const [query, setQuery] = useState("");

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return conversations;
		return conversations.filter((c) => c.fullName.toLowerCase().includes(q) || c.username.includes(q));
	}, [conversations, query]);

	return (
		<aside className="flex h-full min-h-0 w-full flex-col border-r border-line bg-panel">
			<header className="flex items-center justify-between px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))] text-brand">
				<Brand />
				<button
					type="button"
					onClick={toggleSound}
					aria-pressed={soundOn}
					aria-label={soundOn ? "Mute message sounds" : "Unmute message sounds"}
					title={soundOn ? "Sound on" : "Sound off"}
					className="icon-btn"
				>
					{soundOn ? <IoVolumeHighOutline size={20} /> : <IoVolumeMuteOutline size={20} />}
				</button>
			</header>

			<div className="px-4 pb-3">
				<SearchInput value={query} onChange={setQuery} onSubmit={() => filtered[0] && selectConversation(filtered[0]._id)} />
			</div>

			<nav aria-label="Conversations" className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
				{conversationsLoading ? (
					<ListSkeleton />
				) : filtered.length > 0 ? (
					<ul>
						{filtered.map((c) => (
							<ConversationItem key={c._id} conversation={c} />
						))}
					</ul>
				) : (
					<p className="px-4 py-10 text-center text-sm text-muted">
						{conversations.length === 0
							? "No one else has joined yet. Invite a friend to sign up and you can start chatting."
							: `No one matches “${query.trim()}”.`}
					</p>
				)}
			</nav>

			<footer className="flex items-center gap-3 border-t border-line px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
				<Avatar name={authUser.fullName} seed={authUser._id} size={38} />
				<div className="min-w-0 flex-1 leading-tight">
					<p className="truncate font-display text-sm font-semibold">{authUser.fullName}</p>
					<p className="truncate text-xs text-muted">@{authUser.username}</p>
				</div>
				<button type="button" onClick={logout} disabled={loading} aria-label="Log out" title="Log out" className="icon-btn">
					{loading ? <Spinner /> : <IoLogOutOutline size={20} />}
				</button>
			</footer>
		</aside>
	);
};

export default Sidebar;
