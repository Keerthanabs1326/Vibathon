import type { Request, Response } from "express";
import { chatService } from "../services/chatService.ts";

export const chatController = {
  async listConversations(req: Request, res: Response) {
    res.json(await chatService.listConversations(req.authUser!.id));
  },

  async getMessages(req: Request, res: Response) {
    const messages = await chatService.getMessages(req.authUser!.id, req.params.userId);
    res.json(messages);
  },

  async sendMessage(req: Request, res: Response) {
    const { to, text } = req.body as { to: string; text: string };
    const msg = await chatService.sendMessage(req.authUser!.id, to, text);
    res.status(201).json(msg);
  },

  async unreadCount(req: Request, res: Response) {
    const count = await chatService.unreadCount(req.authUser!.id);
    res.json({ count });
  },
};
