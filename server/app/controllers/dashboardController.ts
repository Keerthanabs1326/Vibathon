import type { Request, Response } from "express";
import { dashboardService } from "../services/dashboardService.ts";
import { repositories } from "../models/index.ts";

export const dashboardController = {
  async overview(req: Request, res: Response) {
    res.json(await dashboardService.getOverview(req.authUser!));
  },

  async adminStats(_req: Request, res: Response) {
    res.json(await dashboardService.getAdminStats());
  },

  async adminStudentProfiles(_req: Request, res: Response) {
    const users = await repositories.users.list();
    const students = users.filter((u) => u.role === "student");
    const profiles = await Promise.all(
      students.map(async (u) => {
        const profile = await repositories.studentProfiles.findByUserId(u.id);
        return {
          id: u.id,
          userId: u.id,
          name: u.name,
          email: u.email,
          avatarColor: u.avatarColor,
          headline: u.headline,
          branch: profile?.branch || "",
          cgpa: profile?.cgpa ?? null,
          skills: profile?.skills.join(", ") || "",
          resumeText: profile?.resumeText || "",
          resumeFileName: profile?.resumeFileName || "",
          targetRole: profile?.targetRole || "",
          graduationYear: profile?.graduationYear || new Date().getFullYear(),
          onboardingStatus: profile?.onboardingStatus || "pending",
          usn: profile?.usn || "",
        };
      }),
    );
    res.json(profiles);
  },
};
