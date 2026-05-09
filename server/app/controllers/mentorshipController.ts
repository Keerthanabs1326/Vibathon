import type { Request, Response } from "express";
import { mentorshipService } from "../services/mentorshipService.ts";

export const mentorshipController = {
  async send(req: Request, res: Response) {
    res.status(201).json(await mentorshipService.sendRequest(req.authUser!, req.body));
  },

  async respond(req: Request, res: Response) {
    const { status, scheduledAt } = req.body;
    res.json(await mentorshipService.respond(req.authUser!, req.params.id, status, scheduledAt));
  },

  async complete(req: Request, res: Response) {
    res.json(await mentorshipService.complete(req.authUser!, req.params.id, req.body.feedback || ""));
  },

  async listMine(req: Request, res: Response) {
    res.json(await mentorshipService.listForUser(req.authUser!));
  },

  async listAll(req: Request, res: Response) {
    res.json(await mentorshipService.listAll(req.authUser!));
  },
};
