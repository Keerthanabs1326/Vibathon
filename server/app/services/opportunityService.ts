import { AppError } from "../errors/AppError.ts";
import { repositories } from "../models/index.ts";
import type { Opportunity, SafeUser } from "../types/domain.ts";
import { createId } from "../utils/id.ts";
import { nowIso } from "../utils/time.ts";
import { activityService } from "./activityService.ts";

async function withAlumni(opp: Opportunity) {
  const user = await repositories.users.findById(opp.alumniId);
  return { ...opp, alumniName: user?.name || "Unknown Alumni" };
}

export const opportunityService = {
  async list(filters?: { type?: string; skills?: string; query?: string }) {
    const all = await repositories.opportunities.list();
    let results = all.filter((o) => o.status === "open");

    if (filters?.type) {
      results = results.filter((o) => o.type === filters.type);
    }
    if (filters?.skills) {
      const terms = filters.skills.toLowerCase().split(",").map((s) => s.trim());
      results = results.filter((o) =>
        terms.some((t) => o.skillsRequired.some((s) => s.toLowerCase().includes(t))),
      );
    }
    if (filters?.query) {
      const q = filters.query.toLowerCase();
      results = results.filter(
        (o) =>
          o.title.toLowerCase().includes(q) ||
          o.company.toLowerCase().includes(q) ||
          o.description.toLowerCase().includes(q),
      );
    }

    const enriched = await Promise.all(results.map(withAlumni));
    return enriched.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async create(
    alumni: SafeUser,
    input: {
      title: string;
      description: string;
      company: string;
      location: string;
      type: Opportunity["type"];
      skillsRequired: string[];
    },
  ) {
    if (alumni.role.toLowerCase() !== "alumni") {
      throw new AppError("Only alumni can post opportunities", 403);
    }

    const alumniProfile = await repositories.alumniProfiles.findByUserId(alumni.id);
    if (!alumniProfile?.isVerified) {
      throw new AppError("Your alumni profile must be verified before posting opportunities", 403);
    }

    const opp: Opportunity = {
      id: createId("opp"),
      alumniId: alumni.id,
      title: input.title,
      description: input.description,
      company: input.company,
      location: input.location,
      type: input.type,
      skillsRequired: input.skillsRequired,
      status: "open",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    await repositories.opportunities.create(opp);

    await activityService.record({
      actorId: alumni.id,
      actorName: alumni.name,
      actorRole: alumni.role,
      message: `posted a new ${opp.type} opportunity: ${opp.title} at ${opp.company}.`,
      entityType: "opportunity",
      entityId: opp.id,
    });

    return withAlumni(opp);
  },

  async close(alumni: SafeUser, opportunityId: string) {
    if (alumni.role.toLowerCase() !== "alumni") {
      throw new AppError("Only alumni can close their opportunities", 403);
    }

    const opp = await repositories.opportunities.findById(opportunityId);
    if (!opp) throw new AppError("Opportunity not found", 404);
    if (opp.alumniId !== alumni.id) throw new AppError("Forbidden", 403);

    const updated: Opportunity = { ...opp, status: "closed", updatedAt: nowIso() };
    await repositories.opportunities.update(updated);
    return withAlumni(updated);
  },

  async listByAlumni(alumniId: string) {
    const all = await repositories.opportunities.list();
    const mine = all.filter((o) => o.alumniId === alumniId);
    return Promise.all(mine.map(withAlumni));
  },
};
