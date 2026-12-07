import { useState } from "react";
import { IoCheckmark, IoCheckmarkDone, IoTrashOutline } from "react-icons/io5";
import { deleteMessage } from "../../hooks/useMessages";
import { formatTime } from "../../lib/format";

const DeleteControl = ({ id, open }) => {
	const [confirming, setConfirming] = useState(false);

	if (confirming) {
		return (
			<span className="absolute right-full top-1/2 mr-2 flex -translate-y-1/2 animate-pop-in items-center gap-1 rounded-full border border-line bg-raised p-1 text-xs shadow-sm">
				<button type="button" onClick={() => deleteMessage(id)} className="rounded-full bg-signal px-2.5 py-1 font-semibold text-white">
					Delete
				</button>
				<button type="button" onClick={() => setConfirming(false)} className="rounded-full px-2.5 py-1 font-medium text-muted hover:text-ink">
					Keep
				</button>
			</span>
		);
	}

	return (
		<button
			type="button"
			onClick={() => setConfirming(true)}
			aria-label="Delete message"
			className={`icon-btn absolute right-full top-1/2 mr-1 h-8 w-8 -translate-y-1/2 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 ${open ? "opacity-100" : "opacity-0"}`}
		>
			<IoTrashOutline size={16} />
		</button>
	);
};

const Message = ({ message, fromMe, startsGroup }) => {
	const seen = Boolean(message.readAt);
	const [toolsOpen, setToolsOpen] = useState(false); // tapping your own message reveals delete on touch screens

	return (
		<div className={`group flex ${fromMe ? "justify-end" : "justify-start"} ${startsGroup ? "mt-3" : "mt-0.5"}`}>
			<div className={`relative max-w-[82%] sm:max-w-[70%] ${message.fresh ? "animate-msg-in" : ""}`}>
				{fromMe && <DeleteControl id={message._id} open={toolsOpen} />}
				<div
					onClick={fromMe ? () => setToolsOpen((open) => !open) : undefined}
					className={`rounded-2xl px-3.5 py-2 text-[15px] leading-snug shadow-sm ${
						fromMe
							? `bg-bubble-out text-on-bubble-out ${startsGroup ? "rounded-tr-sm" : ""}`
							: `border border-line bg-bubble-in text-ink ${startsGroup ? "rounded-tl-sm" : ""}`
					}`}
				>
					<p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{message.message}</p>
					<span className={`mt-1 flex items-center justify-end gap-1 text-[11px] ${fromMe ? "text-on-bubble-out/75" : "text-muted"}`}>
						<time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
						{fromMe &&
							(seen ? (
								<IoCheckmarkDone size={15} aria-label="Seen" className="text-cyan-200" />
							) : (
								<IoCheckmark size={15} aria-label="Sent" />
							))}
					</span>
				</div>
			</div>
		</div>
	);
};

export default Message;
