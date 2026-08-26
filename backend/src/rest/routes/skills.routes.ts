import { Router } from "express";
import { getSkills, createSkill, updateSkill, deleteSkill } from "../controllers/skills.controller";
import { requireAuth } from "../../middleware/requireAuth";

const router = Router();

// Public — anyone can view
router.get("/", getSkills);

// Admin-only
router.post("/", requireAuth, createSkill);
router.put("/:id", requireAuth, updateSkill);
router.delete("/:id", requireAuth, deleteSkill);

export default router;
