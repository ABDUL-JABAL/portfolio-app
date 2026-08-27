import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { getProjects, getProject, createProject, updateProject, deleteProject, uploadProjectImage } from "../controllers/projects.controller";
import { requireAuth } from "../../middleware/requireAuth";

const router = Router();
const uploadDirectory = path.resolve(process.cwd(), "uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });
const upload = multer({
	storage: multer.diskStorage({
		destination: uploadDirectory,
		filename: (_req, file, callback) => {
			callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`);
		},
	}),
	limits: { fileSize: 5 * 1024 * 1024 },
	fileFilter: (_req, file, callback) => {
		callback(null, file.mimetype.startsWith("image/"));
	},
});

// Public — anyone can view
router.get("/", getProjects);
router.get("/:id", getProject);

// Admin-only — create/update/delete
router.post("/upload", requireAuth, upload.single("image"), uploadProjectImage);
router.post("/", requireAuth, createProject);
router.put("/:id", requireAuth, updateProject);
router.delete("/:id", requireAuth, deleteProject);

export default router;
