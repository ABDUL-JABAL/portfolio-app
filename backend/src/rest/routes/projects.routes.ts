import { Router } from "express";
import { getProjects, getProject, createProject, updateProject, deleteProject } from "../controllers/projects.controller";
import { requireAuth } from "../../middleware/requireAuth";

const router = Router();

// Public — anyone can view
router.get("/", getProjects);
router.get("/:id", getProject);

// Admin-only — create/update/delete
router.post("/", requireAuth, createProject);
router.put("/:id", requireAuth, updateProject);
router.delete("/:id", requireAuth, deleteProject);

export default router;
