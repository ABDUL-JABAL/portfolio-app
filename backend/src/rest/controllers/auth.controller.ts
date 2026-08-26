import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../../config/db";
import { AUTH_COOKIE_NAME, signAdminToken } from "../../config/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const isProd = process.env.NODE_ENV === "production";

export const login = async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Valid email and password are required" });
  }
  const { email, password } = parsed.data;

  const admin = await (
    prisma as typeof prisma & {
      admin: {
        findUnique: (args: { where: { email: string } }) => Promise<{
          id: string;
          email: string;
          name: string;
          passwordHash: string;
        } | null>;
      };
    }
  ).admin.findUnique({ where: { email } });
  if (!admin) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = signAdminToken({ id: admin.id, email: admin.email, name: admin.name });

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.json({ id: admin.id, email: admin.email, name: admin.name });
};

export const logout = async (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME);
  res.json({ message: "Logged out" });
};

export const me = async (req: Request, res: Response) => {
  if (!req.admin) return res.status(401).json({ error: "Not authenticated" });
  res.json(req.admin);
};
