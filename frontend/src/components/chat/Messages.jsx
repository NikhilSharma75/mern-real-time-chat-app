import { Fragment, useLayoutEffect, useRef } from "react";
import { useAuthContext } from "../../context/AuthContext";
import { dayKey, formatDay } from "../../lib/format";
import useChatStore from "../../store/useChatStore";
import { Spinner } from "../ui/TextField";
import Message from "./Message";

const GROUP_GAP_MS = 5 * 60 * 1000;

const TypingBubble = () => (
	<div className="mt-3 flex animate-msg-in justify-start" role="status" aria-label="typing">
		<div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-line bg-bubble-in px-4 py-3">
			{[0, 1, 2].map((i) => (
				<span key={i} className="h-1.5 w-1.5 animate-dot rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
			))}
		</div>
	</div>
);

const Skeleton = () => (
	<div className="animate-pulse space-y-3 pt-2" aria-hidden="true">
		{[["w-48", false], ["w-64", false], ["w-40", true], ["w-56", true], ["w-52", false]].map(([w, mine], i) => (
			<div key={i} className={`flex ${mine ? "justify-end" : ""}`}>
				<div className={`h-10 rounded-2xl bg-line ${w}`} />
			</div>
		))}
	</div>
);

const Messages = ({ peerId, loadOlder, loadingOlder }) => {
	const { authUser } = useAuthContext();
	const messages = useChatStore((s) => s.messages);
	const loading = useChatStore((s) => s.messagesLoading);
	const hasMore = useChatStore((s) => s.hasMore);
	const peerTyping = useChatStore((s) => Boolean(s.typing[peerId]));

	const scrollRef = useRef(null);
	const stickRef = useRef(true); // true while the reader is at (or near) the bottom
	const initialisedRef = useRef(false);
	const anchorRef = useRef(null); // remembers scroll position while older messages load above

	useLayoutEffect(() => {
		const el = scrollRef.current;
		if (!el || loading) return;

		if (anchorRef.current && messages[0]?._id !== anchorRef.current.firstId) {
			el.scrollTop = el.scrollHeight - anchorRef.current.height; // keep the reader where they were
			anchorRef.current = null;
			return;
		}
		if (!initialisedRef.current) {
			el.scrollTop = el.scrollHeight;
			initialisedRef.current = true;
			return;
		}
		const last = messages[messages.length - 1];
		if (stickRef.current || last?.senderId === authUser._id || peerTyping) {
			el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
		}
	}, [messages, loading, peerTyping, authUser._id]);

	const handleScroll = (e) => {
		const el = e.currentTarget;
		stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
	};

	const handleLoadOlder = async () => {
		const el = scrollRef.current;
		anchorRef.current = { firstId: messages[0]?._id, height: el.scrollHeight };
		await loadOlder();
		requestAnimationFrame(() => (anchorRef.current = null));
	};

	return (
		<div ref={scrollRef} onScroll={handleScroll} className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-2 sm:px-6" aria-live="polite">
			{loading ? (
				<Skeleton />
			) : (
				<>
					{hasMore && (
						<div className="flex justify-center pt-2">
							<button
								type="button"
								onClick={handleLoadOlder}
								disabled={loadingOlder}
								className="inline-flex items-center gap-2 rounded-full border border-line bg-raised px-4 py-1.5 text-sm font-medium text-muted transition-colors hover:text-ink disabled:opacity-60"
							>
								{loadingOlder && <Spinner />}
								Load earlier messages
							</button>
						</div>
					)}

					{messages.length === 0 && (
						<p className="mx-auto mt-16 max-w-xs text-center text-sm text-muted">No messages yet. Write the first one below.</p>
					)}

					{messages.map((message, i) => {
						const prev = messages[i - 1];
						const newDay = !prev || dayKey(prev.createdAt) !== dayKey(message.createdAt);
						const startsGroup =
							newDay || prev.senderId !== message.senderId || new Date(message.createdAt) - new Date(prev.createdAt) > GROUP_GAP_MS;

						return (
							<Fragment key={message._id}>
								{newDay && (
									<div className="my-4 flex justify-center">
										<span className="rounded-full bg-ink/10 px-3 py-1 text-xs font-medium text-muted">{formatDay(message.createdAt)}</span>
									</div>
								)}
								<Message message={message} fromMe={message.senderId === authUser._id} startsGroup={startsGroup} />
							</Fragment>
						);
					})}

					{peerTyping && <TypingBubble />}
				</>
			)}
		</div>
	);
};

export default Messages;
