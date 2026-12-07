import mongoose from "mongoose";
import { MESSAGE_MAX_LENGTH } from "../utils/validators.js";

const messageSchema = new mongoose.Schema(
	{
		senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
		receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
		message: { type: String, required: true, trim: true, maxlength: MESSAGE_MAX_LENGTH },
		readAt: { type: Date, default: null },
	},
	{ timestamps: true }
);

messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 });
messageSchema.index({ receiverId: 1, readAt: 1 });

export default mongoose.model("Message", messageSchema);
