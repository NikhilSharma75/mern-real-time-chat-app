import dotenv from "dotenv";

dotenv.config();

const missing = ["MONGO_DB_URI", "JWT_SECRET"].filter((key) => !process.env[key]);
if (missing.length) {
	console.error(`Missing required environment variables: ${missing.join(", ")}. Copy .env.example to .env and fill them in.`);
	process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
	console.error("JWT_SECRET must be at least 32 characters long.");
	process.exit(1);
}

const clientUrls = (process.env.CLIENT_URL || process.env.FRONTEND_URL || "http://localhost:3000")
	.split(",")
	.map((url) => url.trim().replace(/\/$/, ""))
	.filter(Boolean);

export const env = {
	isProd: process.env.NODE_ENV === "production",
	port: Number(process.env.PORT) || 5000,
	mongoUri: process.env.MONGO_DB_URI,
	jwtSecret: process.env.JWT_SECRET,
	clientUrls,
};
