const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{js,jsx}"],
	theme: {
		extend: {
			colors: {
				canvas: token("canvas"),
				panel: token("panel"),
				raised: token("raised"),
				ink: token("ink"),
				muted: token("muted"),
				line: token("line"),
				brand: token("brand"),
				"on-brand": token("on-brand"),
				"brand-soft": token("brand-soft"),
				"bubble-out": token("bubble-out"),
				"on-bubble-out": token("on-bubble-out"),
				"bubble-in": token("bubble-in"),
				signal: token("signal"),
			},
			fontFamily: {
				display: ['"Bricolage Grotesque Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
				sans: ['"Instrument Sans Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
			},
			keyframes: {
				"msg-in": { from: { opacity: 0, transform: "translateY(6px) scale(.98)" }, to: { opacity: 1, transform: "none" } },
				"pop-in": { from: { opacity: 0, transform: "scale(.95)" }, to: { opacity: 1, transform: "none" } },
				dot: { "0%,60%,100%": { opacity: 0.3, transform: "translateY(0)" }, "30%": { opacity: 1, transform: "translateY(-3px)" } },
			},
			animation: {
				"msg-in": "msg-in .18s ease-out",
				"pop-in": "pop-in .12s ease-out",
				dot: "dot 1.2s infinite",
			},
		},
	},
	plugins: [],
};
