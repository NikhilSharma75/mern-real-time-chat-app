import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { io } from "../socket/socket.js";
import { MESSAGE_MAX_LENGTH, isValidObjectId } from "../utils/validators.js";

const pairFilter = (a, b) => ({
	$or: [
		{ senderId: a, receiverId: b },
		{ senderId: b, receiverId: a },
	],
});

export const sendMessage = async (req, res, next) => {
	try {
		const { id: receiverId } = req.params;
		const senderId = req.user._id;

		if (!isValidObjectId(receiverId)) return res.status(400).json({ error: "Invalid user" });
		if (String(senderId) === receiverId) return res.status(400).json({ error: "You can't message yourself" });

		const text = typeof req.body?.message === "string" ? req.body.message.trim() : "";
		if (!text) return res.status(400).json({ error: "Message can't be empty" });
		if (text.length > MESSAGE_MAX_LENGTH) {
			return res.status(400).json({ error: `Message is too long (max ${MESSAGE_MAX_LENGTH} characters)` });
		}

		if (!(await User.exists({ _id: receiverId }))) return res.status(404).json({ error: "User not found" });

		const newMessage = await Message.create({ senderId, receiverId, message: text });

		io.to(receiverId).emit("newMessage", newMessage);
		res.status(201).json(newMessage);
	} catch (error) {
		next(error);
	}
};

// Newest `limit` messages (oldest first). Pass ?before=<ISO date> to page further back.
export const getMessages = async (req, res, next) => {
	try {
		const { id: peerId } = req.params;
		if (!isValidObjectId(peerId)) return res.status(400).json({ error: "Invalid user" });

		const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);
		const filter = pairFilter(req.user._id, peerId);

		if (req.query.before !== undefined) {
			const before = typeof req.query.before === "string" ? new Date(req.query.before) : null;
			if (!before || Number.isNaN(before.getTime())) return res.status(400).json({ error: "Invalid date" });
			filter.createdAt = { $lt: before };
		}

		const docs = await Message.find(filter)
			.sort({ createdAt: -1, _id: -1 })
			.limit(limit + 1)
			.lean();

		const hasMore = docs.length > limit;
		if (hasMore) docs.pop();

		res.status(200).json({ messages: docs.reverse(), hasMore });
	} catch (error) {
		next(error);
	}
};

export const markAsRead = async (req, res, next) => {
	try {
		const { id: peerId } = req.params;
		if (!isValidObjectId(peerId)) return res.status(400).json({ error: "Invalid user" });

		const result = await Message.updateMany(
			{ senderId: peerId, receiverId: req.user._id, readAt: null },
			{ $set: { readAt: new Date() } }
		);

		if (result.modifiedCount > 0) io.to(peerId).emit("messagesRead", { by: String(req.user._id) });
		res.status(200).json({ updated: result.modifiedCount });
	} catch (error) {
		next(error);
	}
};

// Only the sender can delete their own message.
export const deleteMessage = async (req, res, next) => {
	try {
		const { id } = req.params;
		if (!isValidObjectId(id)) return res.status(400).json({ error: "Invalid message" });

		const message = await Message.findOneAndDelete({ _id: id, senderId: req.user._id });
		if (!message) return res.status(404).json({ error: "Message not found" });

		io.to(String(message.receiverId)).emit("messageDeleted", {
			messageId: id,
			peerId: String(req.user._id),
		});
		res.status(200).json({ messageId: id });
	} catch (error) {
		next(error);
	}
};
