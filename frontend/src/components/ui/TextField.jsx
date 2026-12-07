import { useId, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";

export const TextField = ({ label, hint, type = "text", ...props }) => {
	const id = useId();
	const [visible, setVisible] = useState(false);
	const isPassword = type === "password";

	return (
		<div>
			<label htmlFor={id} className="mb-1.5 block text-sm font-medium">
				{label}
			</label>
			<div className="relative">
				<input
					id={id}
					type={isPassword && visible ? "text" : type}
					aria-describedby={hint ? `${id}-hint` : undefined}
					className={`field ${isPassword ? "pr-11" : ""}`}
					{...props}
				/>
				{isPassword && (
					<button
						type="button"
						onClick={() => setVisible((v) => !v)}
						aria-label={visible ? "Hide password" : "Show password"}
						aria-pressed={visible}
						className="icon-btn absolute right-1 top-1/2 -translate-y-1/2"
					>
						{visible ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}
					</button>
				)}
			</div>
			{hint && (
				<p id={`${id}-hint`} className="mt-1.5 text-[13px] text-muted">
					{hint}
				</p>
			)}
		</div>
	);
};

export const Spinner = ({ className = "" }) => (
	<span
		role="status"
		aria-label="Loading"
		className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
	/>
);
