import { Server } from "socket.io";
import http from "http";
import express from "express";
import cookie from "cookie";
import { env } from "../config/env.js";
import User from "../models/user.model.js";
import { isAllowedOrigin } from "../middleware/security.js";
import { verifyToken } from "../utils/token.js";
import { isValidObjectId } from "../utils/validators.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
	cors: { origin: env.clientUrls, methods: ["GET", "POST"], credentials: true },
	maxHttpBufferSize: 1e4,
});

// userId -> number of open connections (one user can have several tabs)
const connections = new Map();

// Identity comes from the signed JWT cookie, never from anything the client sends.
io.use(async (socket, next) => {
	try {
		const { origin, host, cookie: cookieHeader } = socket.handshake.headers;

		// WebSocket upgrades are not covered by CORS, so check the Origin ourselves.
		if (!isAllowedOrigin(origin, host)) return next(new Error("Forbidden"));

		const token = cookie.parse(cookieHeader || "").jwt;
		if (!token) return next(new Error("Unauthorized"));

		const { userId } = verifyToken(token);
		if (!isValidObjectId(userId) || !(await User.exists({ _id: userId }))) return next(new Error("Unauthorized"));

		socket.data.userId = userId;
		next();
	} catch {
		next(new Error("Unauthorized"));
	}
});

const emitOnline = () => io.emit("getOnlineUsers", [...connections.keys()]);

io.on("connection", (socket) => {
	const { userId } = socket.data;

	socket.join(userId); // a room per user: io.to(userId) reaches every tab
	connections.set(userId, (connections.get(userId) || 0) + 1);
	emitOnline();

	// simple per-socket throttle: at most 10 typing events per second
	let windowStart = Date.now();
	let count = 0;

	socket.on("typing", (payload) => {
		const now = Date.now();
		if (now - windowStart > 1000) [windowStart, count] = [now, 0];
		if (++count > 10) return;

		const to = payload?.to;
		if (!isValidObjectId(to) || to === userId) return;
		io.to(to).emit("typing", { from: userId, isTyping: payload.isTyping === true });
	});

	socket.on("disconnect", () => {
		const left = (connections.get(userId) || 1) - 1;
		if (left <= 0) connections.delete(userId);
		else connections.set(userId, left);
		emitOnline();
	});
});

export { app, io, server };
