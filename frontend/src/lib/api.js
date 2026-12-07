let onUnauthorized = null;

// AuthContext registers a callback so any 401 on a protected call signs the user out cleanly.
export const setUnauthorizedHandler = (fn) => {
	onUnauthorized = fn;
};

export async function api(path, { method = "GET", body, signal } = {}) {
	let res;
	try {
		res = await fetch(`/api${path}`, {
			method,
			credentials: "same-origin",
			headers: body ? { "Content-Type": "application/json" } : undefined,
			body: body ? JSON.stringify(body) : undefined,
			signal,
		});
	} catch (error) {
		if (error.name === "AbortError") throw error;
		throw new Error("Can't reach the server. Check your connection and try again");
	}

	let data = null;
	try {
		data = await res.json();
	} catch {
		/* non-JSON body */
	}

	if (!res.ok) {
		if (res.status === 401 && !path.startsWith("/auth/")) onUnauthorized?.();
		const error = new Error(data?.error || "Something went wrong. Try again");
		error.status = res.status;
		throw error;
	}
	return data;
}
