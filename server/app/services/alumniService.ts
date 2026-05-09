import { repositories } from "../models/index.ts";
import type { AlumniProfile, SafeUser } from "../types/domain.ts";
import { AppError } from "../errors/AppError.ts";

export interface AlumniSearchFilters {
  domain?: string;
  skills?: string;
  company?: string;
  location?: string;
  graduationYear?: number;
  branch?: string;
  higherEducation?: string;
  query?: string;
}

export const alumniService = {
  /** List all verified alumni with their user info, optionally filtered */
  async search(filters: AlumniSearchFilters = {}) {
    const allProfiles = await repositories.alumniProfiles.list();
    const users = await repositories.users.list();

    const userMap = new Map(users.map((u) => [u.id, u]));

    let results = allProfiles.map((profile) => {
      const user = userMap.get(profile.userId);
      return {
        ...profile,
        id: profile.userId,           // frontend uses `a.id`
        name: user?.name || "Unknown",
        email: user?.email || "",
        avatarColor: user?.avatarColor || "bg-violet-500",
        headline: user?.headline || "Alumni",
        skills: Array.isArray(profile.skills)
          ? profile.skills.join(", ")  // frontend expects comma-separated string
          : (profile.skills ?? ""),
      };
    });

    const q = filters.query?.toLowerCase();
    if (q) {
      results = results.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.domain.toLowerCase().includes(q) ||
          a.currentCompany?.toLowerCase().includes(q) ||
          a.currentRole?.toLowerCase().includes(q) ||
          a.location?.toLowerCase().includes(q) ||
          a.skills.toLowerCase().includes(q),
      );
    }

    if (filters.domain) {
      results = results.filter((a) =>
        a.domain.toLowerCase().includes(filters.domain!.toLowerCase()),
      );
    }
    if (filters.skills) {
      const skillTerms = filters.skills.toLowerCase().split(",").map((s) => s.trim());
      results = results.filter((a) =>
        skillTerms.some((term) => a.skills.toLowerCase().includes(term)),
      );
    }
    if (filters.company) {
      results = results.filter((a) =>
        a.currentCompany?.toLowerCase().includes(filters.company!.toLowerCase()),
      );
    }
    if (filters.location) {
      results = results.filter((a) =>
        a.location?.toLowerCase().includes(filters.location!.toLowerCase()),
      );
    }
    if (filters.graduationYear) {
      results = results.filter((a) => a.graduationYear === filters.graduationYear);
    }
    if (filters.branch) {
      results = results.filter((a) =>
        a.branch.toLowerCase().includes(filters.branch!.toLowerCase()),
      );
    }
    if (filters.higherEducation) {
      results = results.filter((a) =>
        a.higherEducationInstitution
          ?.toLowerCase()
          .includes(filters.higherEducation!.toLowerCase()),
      );
    }

    return results;
  },

  async getById(alumniId: string) {
    const profile = await repositories.alumniProfiles.findByUserId(alumniId);
    if (!profile) throw new AppError("Alumni not found", 404);
    const user = await repositories.users.findById(alumniId);
    return {
      ...profile,
      id: profile.userId,
      name: user?.name || "Unknown",
      email: user?.email || "",
      avatarColor: user?.avatarColor || "bg-violet-500",
      headline: user?.headline || "Alumni",
      skills: Array.isArray(profile.skills) ? profile.skills.join(", ") : (profile.skills ?? ""),
    };
  },

  /** Admin: verify an alumni account */
  async verifyAlumni(admin: SafeUser, alumniId: string) {
    if (admin.role.toLowerCase() !== "admin") throw new AppError("Forbidden", 403);
    const profile = await repositories.alumniProfiles.findByUserId(alumniId);
    if (!profile) throw new AppError("Alumni profile not found", 404);
    const updated: AlumniProfile = {
      ...profile,
      isVerified: true,
      verifiedAt: new Date().toISOString(),
    };
    return repositories.alumniProfiles.upsert(updated);
  },

  /** Admin: get engagement analytics */
  async getEngagementStats() {
    const allProfiles = await repositories.alumniProfiles.list();
    const users = await repositories.users.list();
    const mentorships = await repositories.mentorships.list();
    const opportunities = await repositories.opportunities.list();

    const alumniUsers = users.filter((u) => u.role === "alumni");
    const verified = allProfiles.filter((p) => p.isVerified).length;

    const domainCounts: Record<string, number> = {};
    for (const p of allProfiles) {
      if (p.domain) domainCounts[p.domain] = (domainCounts[p.domain] || 0) + 1;
    }

    const batchCounts: Record<number, number> = {};
    for (const p of allProfiles) {
      batchCounts[p.graduationYear] = (batchCounts[p.graduationYear] || 0) + 1;
    }

    return {
      totalAlumni: alumniUsers.length,
      verifiedAlumni: verified,
      totalMentorships: mentorships.length,
      acceptedMentorships: mentorships.filter((m) => m.status === "accepted").length,
      completedMentorships: mentorships.filter((m) => m.status === "completed").length,
      totalOpportunities: opportunities.length,
      openOpportunities: opportunities.filter((o) => o.status === "open").length,
      byDomain: Object.entries(domainCounts).map(([name, value]) => ({ name, value })),
      byBatch: Object.entries(batchCounts)
        .map(([year, value]) => ({ name: String(year), value }))
        .sort((a, b) => Number(a.name) - Number(b.name)),
    };
  },

  /** Admin: export alumni data as XLS-compatible HTML */
  async buildAlumniExport() {
    const profiles = await this.search();

    function esc(v: string | number | null | undefined) {
      return String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    const cols: Array<[string, (p: typeof profiles[0]) => string | number | null]> = [
      ["Name", (p) => p.name],
      ["Email", (p) => p.email],
      ["Graduation Year", (p) => p.graduationYear],
      ["Branch", (p) => p.branch],
      ["Roll Number", (p) => p.rollNumber],
      ["Current Company", (p) => p.currentCompany],
      ["Current Role", (p) => p.currentRole],
      ["Location", (p) => p.location],
      ["Domain", (p) => p.domain],
      ["Skills", (p) => p.skills],
      ["Higher Education", (p) => p.higherEducationInstitution],
      ["LinkedIn", (p) => p.linkedinUrl],
      ["Verified", (p) => (p.isVerified ? "Yes" : "No")],
      ["Success Story", (p) => p.successStory],
    ];

    const header = cols.map(([label]) => `<th>${esc(label)}</th>`).join("");
    const rows = profiles
      .map(
        (p) =>
          `<tr>${cols.map(([, fn]) => `<td>${esc(fn(p))}</td>`).join("")}</tr>`,
      )
      .join("");

    return `<!doctype html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head><meta charset="UTF-8"/>
<style>table{border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:8px;mso-number-format:"\\@"}th{background:#0f172a;color:#fff;font-weight:700}</style>
</head><body><table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></body></html>`;
  },
};
