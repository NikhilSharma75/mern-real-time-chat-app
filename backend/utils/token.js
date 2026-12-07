import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
	httpOnly: true, // not readable from JavaScript (XSS)
	sameSite: "strict", // not sent on cross-site requests (CSRF)
	secure: env.isProd, // HTTPS only in production
	path: "/",
};

export const signToken = (userId) =>
	jwt.sign({ userId }, env.jwtSecret, { expiresIn: "7d", algorithm: "HS256" });

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });

export const setAuthCookie = (res, userId) => {
	res.cookie("jwt", signToken(userId), { ...cookieOptions, maxAge: MAX_AGE_MS });
};

export const clearAuthCookie = (res) => {
	res.clearCookie("jwt", cookieOptions);
};
