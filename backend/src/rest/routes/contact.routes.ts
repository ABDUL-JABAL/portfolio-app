import { Router } from "express";
import { sendMessage, getMessages, markAsRead } from "../controllers/contact.controller";
import { requireAuth } from "../../middleware/requireAuth";

const router = Router();

// Public — anyone can send a message
router.post("/", sendMessage);

// Admin-only — reading the inbox
router.get("/", requireAuth, getMessages);
router.patch("/:id/read", requireAuth, markAsRead);

export default router;
