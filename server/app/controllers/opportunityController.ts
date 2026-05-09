import type { Request, Response } from "express";
import { opportunityService } from "../services/opportunityService.ts";

export const opportunityController = {
  async list(req: Request, res: Response) {
    const { type, skills, query } = req.query as Record<string, string>;
    res.json(await opportunityService.list({ type, skills, query }));
  },

  async create(req: Request, res: Response) {
    res.status(201).json(await opportunityService.create(req.authUser!, req.body));
  },

  async close(req: Request, res: Response) {
    res.json(await opportunityService.close(req.authUser!, req.params.id));
  },

  async listMine(req: Request, res: Response) {
    res.json(await opportunityService.listByAlumni(req.authUser!.id));
  },
};
