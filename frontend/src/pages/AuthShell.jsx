import Brand from "../components/ui/Brand";

const Bubble = ({ children, mine }) => (
	<div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
		<div className={`rounded-2xl px-4 py-2.5 text-[15px] ${mine ? "rounded-tr-sm bg-on-brand text-brand" : "rounded-tl-sm bg-on-brand/15 text-on-brand"}`}>{children}</div>
	</div>
);

// A static preview of the real conversation UI, shown beside the form on wide screens.
const Preview = () => (
	<div aria-hidden="true" className="w-full max-w-sm space-y-2.5">
		<Bubble>Are we still on for six?</Bubble>
		<Bubble mine>Yes! Leaving now</Bubble>
		<Bubble>Perfect, I’ll grab a table</Bubble>
		<div className="flex w-16 justify-center gap-1 rounded-2xl rounded-tl-sm bg-on-brand/15 px-4 py-3.5">
			{[0, 1, 2].map((i) => (
				<span key={i} className="h-1.5 w-1.5 animate-dot rounded-full bg-on-brand" style={{ animationDelay: `${i * 0.15}s` }} />
			))}
		</div>
	</div>
);

const AuthShell = ({ title, subtitle, children, footer }) => (
	<div className="grid min-h-full overflow-y-auto lg:grid-cols-[1.1fr_1fr]">
		<aside className="hidden flex-col justify-between bg-brand p-12 text-on-brand lg:flex">
			<Brand />
			<div className="space-y-10">
				<div className="max-w-md">
					<h2 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-balance">Talk to your people in real time.</h2>
					<p className="mt-4 text-lg opacity-85">See who’s online, watch replies appear as they’re typed, and know when your message has been read.</p>
				</div>
				<Preview />
			</div>
			<p className="text-sm opacity-70">Passwords are hashed and your login is kept in a secure cookie.</p>
		</aside>

		<main className="flex items-center justify-center px-5 py-10 sm:px-10">
			<div className="w-full max-w-sm">
				<Brand className="mb-8 text-brand lg:hidden" />
				<h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
				<p className="mb-7 mt-2 text-muted">{subtitle}</p>
				{children}
				<p className="mt-6 text-center text-sm text-muted">{footer}</p>
			</div>
		</main>
	</div>
);

export default AuthShell;
