import type { Request, Response } from "express";
import { authService } from "../services/authService.ts";
import { signAuthToken } from "../middleware/auth.ts";

function setAuthCookie(res: Response, userId: string) {
  res.cookie("token", signAuthToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export const authController = {
  async register(req: Request, res: Response) {
    const user = await authService.register(req.body);
    setAuthCookie(res, user.id);
    res.status(201).json(user);
  },

  async login(req: Request, res: Response) {
    const user = await authService.login(req.body.email, req.body.password);
    setAuthCookie(res, user.id);
    res.json(user);
  },

  logout(_req: Request, res: Response) {
    res.clearCookie("token");
    res.json({ message: "Logged out" });
  },

  me(req: Request, res: Response) {
    res.json(req.authUser);
  },
};
