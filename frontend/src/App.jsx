import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthContext } from "./context/AuthContext";
import Brand from "./components/ui/Brand";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import SignUp from "./pages/signup/SignUp";

const Splash = () => (
	<div className="grid h-full place-items-center text-brand" role="status" aria-label="Loading">
		<Brand className="animate-pulse" />
	</div>
);

function App() {
	const { authUser, checking } = useAuthContext();

	if (checking) return <Splash />;

	return (
		<>
			<Routes>
				<Route path="/" element={authUser ? <Home /> : <Navigate to="/login" replace />} />
				<Route path="/login" element={authUser ? <Navigate to="/" replace /> : <Login />} />
				<Route path="/signup" element={authUser ? <Navigate to="/" replace /> : <SignUp />} />
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
			<Toaster
				position="top-center"
				toastOptions={{
					style: { background: "rgb(var(--raised))", color: "rgb(var(--ink))", border: "1px solid rgb(var(--line))", fontSize: "14px" },
				}}
			/>
		</>
	);
}

export default App;
