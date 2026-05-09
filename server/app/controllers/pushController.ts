import type { Request, Response } from "express";
import { pushService } from "../services/pushService.ts";

export const pushController = {
  getPublicKey(_req: Request, res: Response) {
    res.json({ publicKey: pushService.getPublicKey() });
  },

  async subscribe(req: Request, res: Response) {
    const { endpoint, keys } = req.body as {
      endpoint: string;
      keys: { p256dh: string; auth: string };
    };
    await pushService.subscribe(req.authUser!.id, { endpoint, keys });
    res.json({ ok: true });
  },

  async unsubscribe(req: Request, res: Response) {
    const { endpoint } = req.body as { endpoint: string };
    await pushService.unsubscribe(endpoint);
    res.json({ ok: true });
  },
};
