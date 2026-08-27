import { Router } from "express";
import { sendMessage, getMessages, markAsRead, deleteMessage } from "../controllers/contact.controller";
import { requireAuth } from "../../middleware/requireAuth";

const router = Router();

// Public — anyone can send a message
router.post("/", sendMessage);

// Admin-only — reading the inbox
router.get("/", requireAuth, getMessages);
router.patch("/:id/read", requireAuth, markAsRead);
router.delete("/:id", requireAuth, deleteMessage);

export default router;
