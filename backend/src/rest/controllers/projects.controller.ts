import { Request, Response } from "express";
import { prisma } from "../../config/db";

export const uploadProjectImage = (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ error: "An image file is required" });
  }
  return res.status(201).json({ imageUrl: `/uploads/${req.file.filename}` });
};

export const getProjects = async (_req: Request, res: Response) => {
  const projects = await prisma.project.findMany({
    distinct: ["title"],
    orderBy: { order: "asc" },
  });
  res.json(projects);
};

export const getProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const project = await prisma.project.findUnique({ where: { id } });

    if (!project) {
      res.status(404).json({ error: "Project not found" }); // Missing 'return'!
    } else {
      res.json(project); // Missing 'return'!
    }
  } catch (error) {
    res.status(500).json({ error: "Server error" }); // Missing 'return'!
  }
};

export const createProject = async (req: Request, res: Response) => {
  const { title, description, imageUrl, techStack, githubUrl, liveUrl, order } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: "title and description are required" });
  }
  const project = await prisma.project.create({
    data: { title, description, imageUrl, techStack: techStack ?? [], githubUrl, liveUrl, order: order ?? 0 },
  });
  return res.status(201).json(project);
};

export const updateProject = async (req: Request, res: Response) => {
  const project = await prisma.project.update({
    where: { id: req.params.id },
    data: req.body,
  });
  res.json(project);
};

export const deleteProject = async (req: Request, res: Response) => {
  await prisma.project.delete({ where: { id: req.params.id } });
  res.status(204).send();
};
