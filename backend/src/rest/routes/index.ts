import { Router } from "express";
import projectsRoutes from "./projects.routes";
import skillsRoutes from "./skills.routes";
import contactRoutes from "./contact.routes";
import authRoutes from "./auth.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/projects", projectsRoutes);
router.use("/skills", skillsRoutes);
router.use("/contact", contactRoutes);

export default router;
