import User from "../models/user.model.js";
import Message from "../models/message.model.js";

// Everyone except me, each with the last message and unread count for the sidebar.
export const getUsersForSidebar = async (req, res, next) => {
	try {
		const me = req.user._id;

		const [users, summaries] = await Promise.all([
			User.find({ _id: { $ne: me } }).select("fullName username").sort({ fullName: 1 }).lean(),
			Message.aggregate([
				{ $match: { $or: [{ senderId: me }, { receiverId: me }] } },
				{ $sort: { createdAt: -1 } },
				{
					$group: {
						_id: { $cond: [{ $eq: ["$senderId", me] }, "$receiverId", "$senderId"] },
						lastMessage: {
							$first: { _id: "$_id", message: "$message", senderId: "$senderId", createdAt: "$createdAt" },
						},
						unread: {
							$sum: {
								$cond: [
									{ $and: [{ $eq: ["$receiverId", me] }, { $eq: [{ $ifNull: ["$readAt", null] }, null] }] },
									1,
									0,
								],
							},
						},
					},
				},
			]),
		]);

		const byPeer = new Map(summaries.map((s) => [String(s._id), s]));

		const result = users
			.map((user) => {
				const summary = byPeer.get(String(user._id));
				return { ...user, lastMessage: summary?.lastMessage ?? null, unread: summary?.unread ?? 0 };
			})
			.sort((a, b) => {
				const ta = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
				const tb = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
				return tb - ta || a.fullName.localeCompare(b.fullName);
			});

		res.status(200).json(result);
	} catch (error) {
		next(error);
	}
};
