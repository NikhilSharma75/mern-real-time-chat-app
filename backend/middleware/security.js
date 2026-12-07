import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

// An Origin header is only trusted if it is a configured client URL or the same host as the request.
export const isAllowedOrigin = (origin, host) => {
	if (!origin) return true; // non-browser clients and same-origin GETs send none
	if (env.clientUrls.includes(origin)) return true;
	try {
		return new URL(origin).host === host;
	} catch {
		return false;
	}
};

// Defence in depth on top of SameSite=strict cookies: reject state-changing requests from foreign origins.
export const requireTrustedOrigin = (req, res, next) => {
	if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
	if (!isAllowedOrigin(req.get("origin"), req.get("host"))) {
		return res.status(403).json({ error: "Request blocked: untrusted origin" });
	}
	next();
};

const limiter = (options) =>
	rateLimit({ standardHeaders: "draft-7", legacyHeaders: false, ...options });

export const apiLimiter = limiter({
	windowMs: 60 * 1000,
	limit: 300,
	message: { error: "Too many requests. Slow down and try again shortly" },
});

export const loginLimiter = limiter({
	windowMs: 15 * 60 * 1000,
	limit: 10,
	skipSuccessfulRequests: true,
	message: { error: "Too many login attempts. Try again in 15 minutes" },
});

export const signupLimiter = limiter({
	windowMs: 60 * 60 * 1000,
	limit: 10,
	message: { error: "Too many sign-ups from this network. Try again later" },
});

// Used after protectRoute, so every request has a user.
export const sendLimiter = limiter({
	windowMs: 60 * 1000,
	limit: 60,
	keyGenerator: (req) => String(req.user._id),
	message: { error: "You're sending messages too fast. Wait a moment" },
});
