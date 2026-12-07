import express from "express";
import { login, logout, me, signup } from "../controllers/auth.controller.js";
import protectRoute from "../middleware/protectRoute.js";
import { loginLimiter, signupLimiter } from "../middleware/security.js";

const router = express.Router();

router.post("/signup", signupLimiter, signup);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", protectRoute, me);

export default router;
