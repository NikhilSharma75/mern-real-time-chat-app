import mongoose from "mongoose";

export const MESSAGE_MAX_LENGTH = 2000;

export const isValidObjectId = (id) => typeof id === "string" && /^[a-f\d]{24}$/i.test(id) && mongoose.isValidObjectId(id);

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

// Every validator checks `typeof === "string"` first. That is what stops
// NoSQL-injection payloads such as { "username": { "$ne": null } }.
export const validateSignup = (body = {}) => {
	const { fullName, username, password, confirmPassword } = body;

	if ([fullName, username, password, confirmPassword].some((v) => typeof v !== "string")) {
		return { error: "Please fill in all fields" };
	}

	const cleanName = fullName.trim().replace(/\s+/g, " ");
	const cleanUsername = username.trim().toLowerCase();

	if (cleanName.length < 2 || cleanName.length > 50) return { error: "Full name must be 2–50 characters" };
	if (!USERNAME_RE.test(cleanUsername)) {
		return { error: "Username must be 3–20 characters: letters, numbers or underscores" };
	}
	if (password.length < 8) return { error: "Password must be at least 8 characters" };
	if (Buffer.byteLength(password, "utf8") > 72) return { error: "Password is too long (72 bytes max)" };
	if (password !== confirmPassword) return { error: "Passwords don't match" };

	return { value: { fullName: cleanName, username: cleanUsername, password } };
};

export const validateLogin = (body = {}) => {
	const { username, password } = body;
	if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
		return { error: "Please enter your username and password" };
	}
	if (password.length > 128) return { error: "Invalid username or password" };
	return { value: { username: username.trim().toLowerCase(), password } };
};
