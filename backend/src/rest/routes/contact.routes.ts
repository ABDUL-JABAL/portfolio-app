import { Router } from "express";
import { sendMessage, getMessages, markAsRead } from "../controllers/contact.controller";

const router = Router();

router.post("/", sendMessage);
router.get("/", getMessages);
router.patch("/:id/read", markAsRead);

export default router;
