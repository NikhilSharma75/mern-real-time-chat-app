import User from "../models/user.model.js";
import { verifyToken } from "../utils/token.js";
import { isValidObjectId } from "../utils/validators.js";

const protectRoute = async (req, res, next) => {
	try {
		const token = req.cookies?.jwt;
		if (!token) return res.status(401).json({ error: "Please log in to continue" });

		let decoded;
		try {
			decoded = verifyToken(token);
		} catch {
			return res.status(401).json({ error: "Your session has expired. Please log in again" });
		}

		if (!isValidObjectId(decoded.userId)) return res.status(401).json({ error: "Invalid session" });

		const user = await User.findById(decoded.userId);
		if (!user) return res.status(401).json({ error: "Account no longer exists" });

		req.user = user;
		next();
	} catch (error) {
		next(error);
	}
};

export default protectRoute;
