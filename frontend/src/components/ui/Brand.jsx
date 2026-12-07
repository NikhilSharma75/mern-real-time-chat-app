const Brand = ({ className = "" }) => (
	<span className={`inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight ${className}`}>
		<svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true">
			<rect width="64" height="64" rx="16" fill="currentColor" opacity=".18" />
			<path d="M14 20a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H29l-8 7v-7h-1a6 6 0 0 1-6-6z" fill="currentColor" />
			<path d="M50 28h2a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-1v6l-7-6h-8a4 4 0 0 1-3.2-1.6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".6" />
		</svg>
		ChatterBox
	</span>
);

export default Brand;
