import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
	{
		fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
		username: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
			match: /^[a-z0-9_]{3,20}$/,
		},
		password: { type: String, required: true, select: false },
	},
	{ timestamps: true }
);

export default mongoose.model("User", userSchema);
