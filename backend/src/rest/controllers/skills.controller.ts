import { Request, Response } from "express";
import { prisma } from "../../config/db";

export const getSkills = async (_req: Request, res: Response) => {
  const skills = await prisma.skill.findMany({
    distinct: ["name"],
    orderBy: { order: "asc" },
  });
  res.json(skills);
};

export const createSkill = async (req: Request, res: Response) => {
  const { name, percentage, category, order } = req.body;
  if (!name || percentage === undefined) {
    return res.status(400).json({ error: "name and percentage are required" });
  }
  const skill = await prisma.skill.create({
    data: { name, percentage, category: category ?? "general", order: order ?? 0 },
  });
  return res.status(201).json(skill);
};

export const updateSkill = async (req: Request, res: Response) => {
  const skill = await prisma.skill.update({ where: { id: req.params.id }, data: req.body });
  res.json(skill);
};

export const deleteSkill = async (req: Request, res: Response) => {
  await prisma.skill.delete({ where: { id: req.params.id } });
  res.status(204).send();
};
