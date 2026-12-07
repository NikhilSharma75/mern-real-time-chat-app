import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { IoHappyOutline, IoSend } from "react-icons/io5";
import { useSocketContext } from "../../context/SocketContext";
import { sendMessage } from "../../hooks/useMessages";
import { EMOJIS } from "../../lib/emojis";
import { Spinner } from "../ui/TextField";

const MAX_LENGTH = 2000;

const EmojiPicker = ({ onPick, onClose }) => {
	const ref = useRef(null);

	useEffect(() => {
		const onPointerDown = (e) => !ref.current?.contains(e.target) && !e.target.closest("[data-emoji-toggle]") && onClose();
		const onKey = (e) => e.key === "Escape" && onClose();
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKey);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKey);
		};
	}, [onClose]);

	return (
		<div ref={ref} role="dialog" aria-label="Emoji picker" className="absolute bottom-full left-0 z-10 mb-2 grid w-72 max-w-[calc(100vw-2rem)] animate-pop-in grid-cols-8 gap-0.5 rounded-2xl border border-line bg-raised p-2 shadow-lg">
			{EMOJIS.map((emoji) => (
				<button key={emoji} type="button" onClick={() => onPick(emoji)} className="grid h-8 place-items-center rounded-lg text-xl transition-colors hover:bg-ink/10">
					{emoji}
				</button>
			))}
		</div>
	);
};

const MessageInput = ({ peerId }) => {
	const [text, setText] = useState("");
	const [sending, setSending] = useState(false);
	const [pickerOpen, setPickerOpen] = useState(false);
	const { socket } = useSocketContext();
	const textareaRef = useRef(null);
	const typingRef = useRef(false);
	const idleTimer = useRef(null);

	const emitTyping = useCallback(
		(isTyping) => {
			if (typingRef.current === isTyping) return;
			typingRef.current = isTyping;
			socket?.emit("typing", { to: peerId, isTyping });
		},
		[socket, peerId]
	);

	// leaving the chat counts as "stopped typing"
	useEffect(
		() => () => {
			clearTimeout(idleTimer.current);
			emitTyping(false);
		},
		[emitTyping]
	);

	// grow with the content, up to a limit
	useLayoutEffect(() => {
		const el = textareaRef.current;
		if (!el) return;
		el.style.height = "auto";
		el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
	}, [text]);

	const handleChange = (value) => {
		setText(value);
		clearTimeout(idleTimer.current);
		if (value.trim()) {
			emitTyping(true);
			idleTimer.current = setTimeout(() => emitTyping(false), 2000);
		} else emitTyping(false);
	};

	const insertEmoji = (emoji) => {
		const el = textareaRef.current;
		const start = el?.selectionStart ?? text.length;
		const end = el?.selectionEnd ?? text.length;
		const next = (text.slice(0, start) + emoji + text.slice(end)).slice(0, MAX_LENGTH);
		handleChange(next);
		requestAnimationFrame(() => {
			el?.focus();
			el?.setSelectionRange(start + emoji.length, start + emoji.length);
		});
	};

	const submit = async () => {
		const value = text.trim();
		if (!value || sending) return;
		setText("");
		setPickerOpen(false);
		clearTimeout(idleTimer.current);
		emitTyping(false);
		setSending(true);
		try {
			await sendMessage(peerId, value);
		} catch (error) {
			toast.error(error.message);
			setText((current) => current || value); // give the text back so nothing is lost
		} finally {
			setSending(false);
			textareaRef.current?.focus();
		}
	};

	const handleKeyDown = (e) => {
		if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
			e.preventDefault();
			submit();
		}
	};

	const canSend = text.trim().length > 0 && !sending;

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				submit();
			}}
			className="relative flex items-end gap-2 border-t border-line bg-panel px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4"
		>
			{pickerOpen && <EmojiPicker onPick={insertEmoji} onClose={() => setPickerOpen(false)} />}

			<button
				type="button"
				data-emoji-toggle
				onClick={() => setPickerOpen((open) => !open)}
				aria-label="Add emoji"
				aria-expanded={pickerOpen}
				className="icon-btn h-11 w-11"
			>
				<IoHappyOutline size={22} />
			</button>

			<div className="relative min-w-0 flex-1">
				<label htmlFor="message-input" className="sr-only">
					Message
				</label>
				<textarea
					id="message-input"
					ref={textareaRef}
					rows={1}
					value={text}
					maxLength={MAX_LENGTH}
					placeholder="Write a message"
					onChange={(e) => handleChange(e.target.value)}
					onKeyDown={handleKeyDown}
					className="field block max-h-[140px] resize-none rounded-2xl py-3 leading-snug"
				/>
				{text.length > MAX_LENGTH - 200 && (
					<span className="absolute -top-5 right-2 text-xs text-muted">
						{text.length}/{MAX_LENGTH}
					</span>
				)}
			</div>

			<button type="submit" disabled={!canSend} aria-label="Send message" className="btn-primary h-11 w-11 shrink-0 rounded-full p-0">
				{sending ? <Spinner /> : <IoSend size={18} className="translate-x-px" />}
			</button>
		</form>
	);
};

export default MessageInput;
