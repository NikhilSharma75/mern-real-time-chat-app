import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { app, server } from "./socket/socket.js";
import connectToMongoDB from "./db/connectToMongoDB.js";
import authRoutes from "./routes/auth.routes.js";
import messageRoutes from "./routes/message.routes.js";
import userRoutes from "./routes/user.routes.js";
import { apiLimiter, requireTrustedOrigin } from "./middleware/security.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.join(__dirname, "..", "frontend", "dist");

// Behind Render/Heroku/nginx, trust the first proxy so rate limiting sees real client IPs.
if (env.isProd) app.set("trust proxy", 1);

app.use(
	helmet({
		contentSecurityPolicy: {
			directives: { ...helmet.contentSecurityPolicy.getDefaultDirectives(), "upgrade-insecure-requests": null },
		},
	})
);
app.use(cors({ origin: env.clientUrls, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.use("/api", apiLimiter, requireTrustedOrigin);
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

if (fs.existsSync(distPath)) {
	app.use(express.static(distPath));
	app.get("*", (req, res) => res.sendFile(path.join(distPath, "index.html")));
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
	if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
	if (err.type === "entity.too.large") return res.status(413).json({ error: "Request too large" });
	console.error("Unhandled error:", err);
	res.status(500).json({ error: "Something went wrong on our side" });
});

await connectToMongoDB();
server.listen(env.port, () => console.log(`Server running on port ${env.port}`));
