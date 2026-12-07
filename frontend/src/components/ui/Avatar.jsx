import { hueFor, initials } from "../../lib/format";

// Avatars are generated locally from the person's name: no third-party image service,
// nothing to fail to load, and the colour is stable per user.
const Avatar = ({ name, seed, size = 44, online = false }) => (
	<span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
		<span
			aria-hidden="true"
			className="grid h-full w-full select-none place-items-center rounded-full font-display font-semibold text-white"
			style={{ background: `hsl(${hueFor(seed || name)} 42% 36%)`, fontSize: size * 0.38 }}
		>
			{initials(name)}
		</span>
		{online && (
			<span
				title="Online"
				className="absolute bottom-0 right-0 block rounded-full border-2 border-panel bg-emerald-500"
				style={{ width: size * 0.3, height: size * 0.3 }}
			/>
		)}
	</span>
);

export default Avatar;
