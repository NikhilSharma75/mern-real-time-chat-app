import { IoClose, IoSearch } from "react-icons/io5";

const SearchInput = ({ value, onChange, onSubmit }) => (
	<form
		role="search"
		onSubmit={(e) => {
			e.preventDefault();
			onSubmit?.();
		}}
		className="relative"
	>
		<label htmlFor="search-people" className="sr-only">
			Search people
		</label>
		<IoSearch aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" size={17} />
		<input
			id="search-people"
			type="search"
			autoComplete="off"
			placeholder="Search people"
			value={value}
			maxLength={50}
			onChange={(e) => onChange(e.target.value)}
			onKeyDown={(e) => e.key === "Escape" && onChange("")}
			className="field rounded-full py-2 pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
		/>
		{value && (
			<button type="button" onClick={() => onChange("")} aria-label="Clear search" className="icon-btn absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2">
				<IoClose size={16} />
			</button>
		)}
	</form>
);

export default SearchInput;
