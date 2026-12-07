import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import { setAuthCookie, clearAuthCookie } from "../utils/token.js";
import { validateLogin, validateSignup } from "../utils/validators.js";
import { toPublicUser } from "../utils/publicUser.js";
import { io } from "../socket/socket.js";

const BCRYPT_ROUNDS = 12;
// Compared against when the username doesn't exist, so response time doesn't reveal which usernames are real.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_ROUNDS);

export const signup = async (req, res, next) => {
	try {
		const { error, value } = validateSignup(req.body);
		if (error) return res.status(400).json({ error });

		const { fullName, username, password } = value;

		if (await User.exists({ username })) {
			return res.status(409).json({ error: "That username is already taken" });
		}

		const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

		let user;
		try {
			user = await User.create({ fullName, username, password: hashedPassword });
		} catch (err) {
			if (err.code === 11000) return res.status(409).json({ error: "That username is already taken" });
			throw err;
		}

		setAuthCookie(res, user._id);
		io.emit("newUser", toPublicUser(user)); // people already online see the newcomer without refreshing
		res.status(201).json(toPublicUser(user));
	} catch (error) {
		next(error);
	}
};

export const login = async (req, res, next) => {
	try {
		const { error, value } = validateLogin(req.body);
		if (error) return res.status(400).json({ error });

		const user = await User.findOne({ username: value.username }).select("+password");
		const isPasswordCorrect = await bcrypt.compare(value.password, user?.password ?? DUMMY_HASH);

		if (!user || !isPasswordCorrect) {
			return res.status(401).json({ error: "Invalid username or password" });
		}

		setAuthCookie(res, user._id);
		res.status(200).json(toPublicUser(user));
	} catch (error) {
		next(error);
	}
};

export const logout = (req, res) => {
	clearAuthCookie(res);
	res.status(200).json({ message: "Logged out successfully" });
};

// Lets the frontend confirm the session with the server instead of trusting localStorage.
export const me = (req, res) => {
	res.status(200).json(toPublicUser(req.user));
};
