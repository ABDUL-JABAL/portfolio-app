import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../../config/db";

const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  subject: z.string().optional(),
  message: z.string().min(1, "Message is required"),
});

export const sendMessage = async (req: Request, res: Response) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten().fieldErrors });
  }
  const contact = await prisma.contactMessage.create({ data: parsed.data });
  return res.status(201).json({ message: "Message sent successfully", contact });
};

export const getMessages = async (_req: Request, res: Response) => {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  res.json(messages);
};

export const markAsRead = async (req: Request, res: Response) => {
  const message = await prisma.contactMessage.update({
    where: { id: req.params.id },
    data: { read: true },
  });
  res.json(message);
};

export const deleteMessage = async (req: Request, res: Response) => {
  await prisma.contactMessage.delete({ where: { id: req.params.id } });
  res.status(204).send();
};
