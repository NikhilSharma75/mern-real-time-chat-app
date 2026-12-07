import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the browser talks only to :3000. Vite forwards API calls and the
// websocket to the backend, so cookies stay same-origin (no CORS, no SameSite problems).
const backend = "http://localhost:5000";

export default defineConfig({
	plugins: [react()],
	server: {
		port: 3000,
		proxy: {
			"/api": { target: backend, changeOrigin: true },
			"/socket.io": { target: backend, changeOrigin: true, ws: true },
		},
	},
});
