import type { Request, Response } from "express";
import { alumniService } from "../services/alumniService.ts";
import { emailService } from "../services/emailService.ts";
import { repositories } from "../models/index.ts";
import { AppError } from "../errors/AppError.ts";

export const alumniController = {
  async search(req: Request, res: Response) {
    const { domain, skills, company, location, graduationYear, branch, higherEducation, query } = req.query as Record<string, string>;
    res.json(
      await alumniService.search({
        domain,
        skills,
        company,
        location,
        graduationYear: graduationYear ? Number(graduationYear) : undefined,
        branch,
        higherEducation,
        query,
      }),
    );
  },

  async getById(req: Request, res: Response) {
    res.json(await alumniService.getById(req.params.alumniId));
  },

  async verify(req: Request, res: Response) {
    res.json(await alumniService.verifyAlumni(req.authUser!, req.params.alumniId));
  },

  async engagementStats(_req: Request, res: Response) {
    res.json(await alumniService.getEngagementStats());
  },

  async exportAlumni(_req: Request, res: Response) {
    const today = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Type", "application/vnd.ms-excel; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="alumni-${today}.xls"`);
    res.send(await alumniService.buildAlumniExport());
  },

  /** Admin: send targeted outreach email to alumni filtered by batch/branch/location */
  async sendOutreach(req: Request, res: Response) {
    const { subject, body, filters } = req.body as {
      subject: string;
      body: string;
      filters?: {
        graduationYear?: number;
        branch?: string;
        location?: string;
        domain?: string;
      };
    };

    if (!subject?.trim() || !body?.trim()) {
      throw new AppError("Subject and body are required", 400);
    }

    // Find matching alumni
    const profiles = await alumniService.search({
      graduationYear: filters?.graduationYear,
      branch: filters?.branch,
      location: filters?.location,
      domain: filters?.domain,
    });

    const verifiedProfiles = profiles.filter((p) => p.isVerified);
    if (verifiedProfiles.length === 0) {
      throw new AppError("No verified alumni match the selected filters", 404);
    }

    const emails = verifiedProfiles.map((p) => p.email).filter(Boolean);
    await emailService.sendTargetedOutreach(emails, subject, body);

    res.json({ sent: emails.length, recipients: verifiedProfiles.map((p) => ({ name: p.name, email: p.email })) });
  },

  /** Global search across alumni, events, opportunities */
  async globalSearch(req: Request, res: Response) {
    const q = (req.query.q as string || "").trim().toLowerCase();
    if (!q || q.length < 2) {
      return res.json({ alumni: [], events: [], opportunities: [] });
    }

    const [alumniResults, allEvents, allOpportunities] = await Promise.all([
      alumniService.search({ query: q }),
      repositories.events.list(),
      repositories.opportunities.list(),
    ]);

    const events = allEvents
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q),
      )
      .slice(0, 5)
      .map((e) => ({ id: e.id, title: e.title, date: e.date, type: e.type }));

    const opportunities = allOpportunities
      .filter(
        (o) =>
          o.status === "open" &&
          (o.title.toLowerCase().includes(q) ||
            o.company.toLowerCase().includes(q) ||
            o.description.toLowerCase().includes(q)),
      )
      .slice(0, 5)
      .map((o) => ({ id: o.id, title: o.title, company: o.company, type: o.type }));

    return res.json({
      alumni: alumniResults.slice(0, 5).map((a) => ({
        id: a.userId,
        name: a.name,
        currentRole: a.currentRole,
        currentCompany: a.currentCompany,
        domain: a.domain,
      })),
      events,
      opportunities,
    });
  },

  /** Public: get success stories from verified alumni */
  async successStories(_req: Request, res: Response) {
    const profiles = await repositories.alumniProfiles.list();
    const users = await repositories.users.list();
    const userMap = new Map(users.map((u) => [u.id, u]));

    const stories = profiles
      .filter((p) => p.isVerified && (p.successStory?.trim() || p.achievements?.trim()))
      .map((p) => {
        const user = userMap.get(p.userId);
        return {
          id: p.userId,
          name: user?.name || "Alumni",
          avatarColor: user?.avatarColor || "bg-violet-500",
          currentRole: p.currentRole,
          currentCompany: p.currentCompany,
          graduationYear: p.graduationYear,
          branch: p.branch,
          domain: p.domain,
          successStory: p.successStory,
          achievements: p.achievements,
          linkedinUrl: p.linkedinUrl,
        };
      })
      .sort((a, b) => b.graduationYear - a.graduationYear);

    res.json(stories);
  },
};
