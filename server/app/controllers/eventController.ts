import type { Request, Response } from "express";
import { eventService } from "../services/eventService.ts";

export const eventController = {
  async list(req: Request, res: Response) {
    res.json(await eventService.list(req.authUser?.id));
  },

  async create(req: Request, res: Response) {
    res.status(201).json(await eventService.create(req.authUser!, req.body));
  },

  async rsvp(req: Request, res: Response) {
    res.json(await eventService.rsvp(req.authUser!, req.params.id));
  },

  async cancelRsvp(req: Request, res: Response) {
    res.json(await eventService.cancelRsvp(req.authUser!, req.params.id));
  },

  async participants(req: Request, res: Response) {
    res.json(await eventService.getParticipants(req.authUser!, req.params.id));
  },
};
