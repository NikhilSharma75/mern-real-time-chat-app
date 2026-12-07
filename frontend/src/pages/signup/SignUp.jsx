import { useState } from "react";
import { Link } from "react-router-dom";
import { Spinner, TextField } from "../../components/ui/TextField";
import { useSignup } from "../../hooks/useAuthActions";
import AuthShell from "../AuthShell";
import { FormError } from "../login/Login";

const SignUp = () => {
	const [inputs, setInputs] = useState({ fullName: "", username: "", password: "", confirmPassword: "" });
	const { loading, error, signup } = useSignup();
	const set = (key) => (e) => setInputs((prev) => ({ ...prev, [key]: e.target.value }));

	const handleSubmit = (e) => {
		e.preventDefault();
		signup(inputs);
	};

	return (
		<AuthShell
			title="Create your account"
			subtitle="It takes a few seconds. No email needed."
			footer={
				<>
					Already have an account?{" "}
					<Link to="/login" className="font-semibold text-brand hover:underline">
						Log in
					</Link>
				</>
			}
		>
			<form onSubmit={handleSubmit} className="space-y-4" noValidate>
				<TextField label="Full name" value={inputs.fullName} onChange={set("fullName")} autoComplete="name" maxLength={50} autoFocus />
				<TextField
					label="Username"
					value={inputs.username}
					onChange={set("username")}
					autoComplete="username"
					autoCapitalize="none"
					spellCheck={false}
					maxLength={20}
					hint="3–20 characters: letters, numbers or underscores."
				/>
				<TextField label="Password" type="password" value={inputs.password} onChange={set("password")} autoComplete="new-password" maxLength={72} hint="At least 8 characters." />
				<TextField label="Confirm password" type="password" value={inputs.confirmPassword} onChange={set("confirmPassword")} autoComplete="new-password" maxLength={72} />
				<FormError message={error} />
				<button type="submit" className="btn-primary w-full" disabled={loading}>
					{loading ? <Spinner /> : "Create account"}
				</button>
			</form>
		</AuthShell>
	);
};

export default SignUp;
