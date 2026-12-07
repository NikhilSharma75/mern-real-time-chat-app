import { useState } from "react";
import { Link } from "react-router-dom";
import { IoAlertCircleOutline } from "react-icons/io5";
import { Spinner, TextField } from "../../components/ui/TextField";
import { useLogin } from "../../hooks/useAuthActions";
import AuthShell from "../AuthShell";

export const FormError = ({ message }) =>
	message ? (
		<div role="alert" className="flex items-start gap-2 rounded-xl border border-signal/40 bg-signal/10 px-3.5 py-2.5 text-sm text-signal">
			<IoAlertCircleOutline size={18} className="mt-px shrink-0" />
			<span>{message}</span>
		</div>
	) : null;

const Login = () => {
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const { loading, error, login } = useLogin();

	const handleSubmit = (e) => {
		e.preventDefault();
		login(username, password);
	};

	return (
		<AuthShell
			title="Welcome back"
			subtitle="Log in to pick up your conversations."
			footer={
				<>
					New to ChatterBox?{" "}
					<Link to="/signup" className="font-semibold text-brand hover:underline">
						Create an account
					</Link>
				</>
			}
		>
			<form onSubmit={handleSubmit} className="space-y-4" noValidate>
				<TextField label="Username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={20} autoFocus />
				<TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} />
				<FormError message={error} />
				<button type="submit" className="btn-primary w-full" disabled={loading}>
					{loading ? <Spinner /> : "Log in"}
				</button>
			</form>
		</AuthShell>
	);
};

export default Login;
