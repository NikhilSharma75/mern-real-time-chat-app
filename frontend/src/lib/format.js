export const formatTime = (date) =>
	new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const DAY = 24 * 60 * 60 * 1000;

export const dayKey = (date) => startOfDay(new Date(date));

// "Today", "Yesterday", "Mon, 3 Mar", or with the year for older dates
export const formatDay = (date) => {
	const d = new Date(date);
	const diff = Math.round((startOfDay(new Date()) - startOfDay(d)) / DAY);
	if (diff === 0) return "Today";
	if (diff === 1) return "Yesterday";
	const sameYear = d.getFullYear() === new Date().getFullYear();
	return d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) });
};

// Short stamp for the conversation list: time today, otherwise date
export const formatListStamp = (date) => {
	const d = new Date(date);
	const diff = Math.round((startOfDay(new Date()) - startOfDay(d)) / DAY);
	if (diff === 0) return formatTime(d);
	if (diff === 1) return "Yesterday";
	if (diff < 7) return d.toLocaleDateString([], { weekday: "short" });
	return d.toLocaleDateString([], { day: "numeric", month: "short" });
};

export const initials = (name = "") =>
	name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("") || "?";

// Stable hue per user so each person keeps the same avatar colour everywhere.
export const hueFor = (seed = "") => {
	let hash = 0;
	for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % 360;
	return hash;
};
