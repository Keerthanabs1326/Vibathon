import type { Request, Response } from "express";
import { notificationService } from "../services/notificationService.ts";

export const notificationController = {
  async list(req: Request, res: Response) {
    const items = await notificationService.listForUser(req.authUser!.id);
    res.json({ items, unreadCount: await notificationService.unreadCount(req.authUser!.id) });
  },

  async markRead(req: Request, res: Response) {
    const items = await notificationService.markAsRead(req.authUser!.id, req.body.notificationId);
    res.json({ items, unreadCount: await notificationService.unreadCount(req.authUser!.id) });
  },
};
