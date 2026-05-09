import type { Request, Response } from "express";
import { aiService } from "../services/aiService.ts";

export const aiController = {
  async analyzeResume(req: Request, res: Response) {
    res.json(await aiService.analyzeResume(req.body));
  },

  async matchAlumni(req: Request, res: Response) {
    const matches = await aiService.matchAlumni({
      userId: req.authUser!.id,
      resumeText: req.body.resumeText,
    });
    res.json({ matches });
  },
};
