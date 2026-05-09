import type { Request, Response } from "express";
import { PDFParse } from "pdf-parse";
import { AppError } from "../errors/AppError.ts";
import { profileService } from "../services/profileService.ts";

export const profileController = {
  async getProfile(req: Request, res: Response) {
    res.json(await profileService.getProfile(req.authUser!));
  },

  async updateStudentProfile(req: Request, res: Response) {
    res.json(await profileService.updateStudentProfile(req.authUser!, req.body));
  },

  async updateAlumniProfile(req: Request, res: Response) {
    res.json(await profileService.updateAlumniProfile(req.authUser!, req.body));
  },

  async updateResume(req: Request, res: Response) {
    const uploadedFile = (req as Request & { file?: { buffer: Buffer; originalname: string } }).file;
    if (!uploadedFile) throw new AppError("Resume PDF is required", 400);

    const parser = new PDFParse({ data: uploadedFile.buffer });
    try {
      const result = await parser.getText();
      const resumeText = result.text.trim();
      if (!resumeText) throw new AppError("Could not extract text from the uploaded PDF", 400);
      res.json(
        await profileService.updateResume(req.authUser!, {
          resumeText,
          resumeFileName: uploadedFile.originalname,
        }),
      );
    } finally {
      await parser.destroy();
    }
  },
};
