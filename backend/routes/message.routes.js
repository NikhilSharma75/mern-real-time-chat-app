import express from "express";
import { deleteMessage, getMessages, markAsRead, sendMessage } from "../controllers/message.controller.js";
import protectRoute from "../middleware/protectRoute.js";
import { sendLimiter } from "../middleware/security.js";

const router = express.Router();

router.use(protectRoute);

router.post("/send/:id", sendLimiter, sendMessage);
router.patch("/read/:id", markAsRead);
router.delete("/:id", deleteMessage);
router.get("/:id", getMessages);

export default router;
