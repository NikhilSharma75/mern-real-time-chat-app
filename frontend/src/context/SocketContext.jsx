import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { useAuthContext } from "./AuthContext";

const SocketContext = createContext({ socket: null, onlineUsers: [] });

// eslint-disable-next-line react-refresh/only-export-components
export const useSocketContext = () => useContext(SocketContext);

export const SocketContextProvider = ({ children }) => {
	const [socket, setSocket] = useState(null);
	const [onlineUsers, setOnlineUsers] = useState([]);
	const { authUser } = useAuthContext();
	const userId = authUser?._id;

	useEffect(() => {
		if (!userId) return;

		// Same origin as the page. The server identifies us from the httpOnly session cookie,
		// so there is nothing to send and nothing to spoof.
		const s = io({ withCredentials: true });
		s.on("getOnlineUsers", setOnlineUsers);
		setSocket(s);

		return () => {
			s.off("getOnlineUsers", setOnlineUsers);
			s.close();
			setSocket(null);
			setOnlineUsers([]);
		};
	}, [userId]);

	const value = useMemo(() => ({ socket, onlineUsers }), [socket, onlineUsers]);
	return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};
