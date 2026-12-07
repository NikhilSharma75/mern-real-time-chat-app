import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, setUnauthorizedHandler } from "../lib/api";
import useChatStore from "../store/useChatStore";

const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuthContext = () => useContext(AuthContext);

export const AuthContextProvider = ({ children }) => {
	const [authUser, setAuthUser] = useState(null);
	const [checking, setChecking] = useState(true);

	// The server is the source of truth for who is logged in (not localStorage).
	useEffect(() => {
		const controller = new AbortController();
		api("/auth/me", { signal: controller.signal })
			.then(setAuthUser)
			.catch((error) => {
				if (error.name !== "AbortError") setAuthUser(null);
			})
			.finally(() => {
				if (!controller.signal.aborted) setChecking(false);
			});
		return () => controller.abort();
	}, []);

	useEffect(() => {
		setUnauthorizedHandler(() => {
			useChatStore.getState().reset();
			setAuthUser(null);
		});
		return () => setUnauthorizedHandler(null);
	}, []);

	const value = useMemo(() => ({ authUser, setAuthUser, checking }), [authUser, checking]);
	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
