import { useState } from "react";
import { api } from "../lib/api";
import { useAuthContext } from "../context/AuthContext";
import useChatStore from "../store/useChatStore";

// Shared by login/signup: runs the request, stores the user, exposes loading + error.
const useAuthRequest = (path) => {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const { setAuthUser } = useAuthContext();

	const run = async (body) => {
		setLoading(true);
		setError("");
		try {
			const user = await api(path, { method: "POST", body });
			useChatStore.getState().reset();
			setAuthUser(user);
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	};
	return { loading, error, setError, run };
};

export const useLogin = () => {
	const { loading, error, setError, run } = useAuthRequest("/auth/login");

	const login = (username, password) => {
		if (!username.trim() || !password) return setError("Enter your username and password");
		return run({ username, password });
	};
	return { loading, error, login };
};

export const useSignup = () => {
	const { loading, error, setError, run } = useAuthRequest("/auth/signup");

	const signup = (inputs) => {
		const { fullName, username, password, confirmPassword } = inputs;
		if (!fullName.trim() || !username.trim() || !password || !confirmPassword) return setError("Please fill in all fields");
		if (fullName.trim().length < 2) return setError("Full name must be at least 2 characters");
		if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.trim())) return setError("Username must be 3–20 characters: letters, numbers or underscores");
		if (password.length < 8) return setError("Password must be at least 8 characters");
		if (password !== confirmPassword) return setError("Passwords don't match");
		return run(inputs);
	};
	return { loading, error, signup };
};

export const useLogout = () => {
	const [loading, setLoading] = useState(false);
	const { setAuthUser } = useAuthContext();

	const logout = async () => {
		setLoading(true);
		try {
			await api("/auth/logout", { method: "POST" });
		} catch {
			/* even if the request fails, clear local state so the user isn't stuck */
		} finally {
			useChatStore.getState().reset();
			setAuthUser(null);
			setLoading(false);
		}
	};
	return { loading, logout };
};
