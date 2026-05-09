import { AppError } from "../errors/AppError.ts";
import { repositories } from "../models/index.ts";
import type { AlumniProfile, SafeUser, StudentProfile } from "../types/domain.ts";

function extractSkillsFromText(text: string): string[] {
  const normalizedText = text.toLowerCase();
  const skillDictionary = [
    "React", "TypeScript", "JavaScript", "Node.js", "Express", "Next.js",
    "SQL", "PostgreSQL", "MongoDB", "Python", "Java", "C++", "AWS",
    "Docker", "Kubernetes", "FastAPI", "Machine Learning", "Data Structures",
    "Algorithms", "Testing", "Git", "REST", "GraphQL",
  ];
  return skillDictionary.filter((skill) =>
    normalizedText.includes(skill.toLowerCase()),
  );
}

function mergeSkills(existing: string[], extracted: string[]): string[] {
  const merged = new Map<string, string>();
  for (const skill of [...existing, ...extracted]) {
    const normalized = skill.trim();
    if (normalized) merged.set(normalized.toLowerCase(), normalized);
  }
  return Array.from(merged.values());
}

export const profileService = {
  async getProfile(user: SafeUser) {
    if (user.role.toLowerCase() === "student") {
      const profile = await repositories.studentProfiles.findByUserId(user.id);
      if (!profile) throw new AppError("Student profile not found", 404);
      return { ...user, ...profile, skills: profile.skills.join(", ") };
    }

    if (user.role.toLowerCase() === "alumni") {
      const profile = await repositories.alumniProfiles.findByUserId(user.id);
      if (!profile) throw new AppError("Alumni profile not found", 404);
      return { ...user, ...profile, skills: profile.skills.join(", ") };
    }

    return user;
  },

  async updateStudentProfile(
    user: SafeUser,
    input: {
      branch: string;
      cgpa: number | null;
      skills: string[] | string;
      resumeText: string;
      resumeFileName?: string;
      targetRole: string;
      graduationYear: number;
    },
  ) {
    if (user.role.toLowerCase() !== "student") {
      throw new AppError("Only students can update student profiles", 403);
    }

    const existing = await repositories.studentProfiles.findByUserId(user.id);
    if (!existing) throw new AppError("Student profile not found", 404);

    const skillsArray = Array.isArray(input.skills)
      ? input.skills
      : input.skills.split(",").map((s) => s.trim()).filter(Boolean);

    const nextProfile: StudentProfile = {
      ...existing,
      branch: input.branch,
      cgpa: input.cgpa,
      skills: skillsArray,
      resumeText: input.resumeText,
      resumeFileName: input.resumeFileName || existing.resumeFileName,
      targetRole: input.targetRole,
      graduationYear: input.graduationYear,
    };

    await repositories.studentProfiles.upsert(nextProfile);
    return { ...user, ...nextProfile, skills: nextProfile.skills.join(", ") };
  },

  async updateAlumniProfile(
    user: SafeUser,
    input: Partial<Omit<AlumniProfile, "userId" | "isVerified" | "verifiedAt">>,
  ) {
    if (user.role.toLowerCase() !== "alumni") {
      throw new AppError("Only alumni can update alumni profiles", 403);
    }

    const existing = await repositories.alumniProfiles.findByUserId(user.id);
    if (!existing) throw new AppError("Alumni profile not found", 404);

    const skillsArray = Array.isArray(input.skills)
      ? input.skills
      : typeof input.skills === "string"
      ? (input.skills as string).split(",").map((s) => s.trim()).filter(Boolean)
      : existing.skills;

    const nextProfile: AlumniProfile = {
      ...existing,
      ...input,
      skills: skillsArray,
      userId: user.id,
      isVerified: existing.isVerified,
      verifiedAt: existing.verifiedAt,
    };

    await repositories.alumniProfiles.upsert(nextProfile);
    return { ...user, ...nextProfile, skills: nextProfile.skills.join(", ") };
  },

  async updateResume(user: SafeUser, input: { resumeText: string; resumeFileName?: string }) {
    if (user.role.toLowerCase() !== "student") {
      throw new AppError("Only students can update resumes", 403);
    }

    const existing = await repositories.studentProfiles.findByUserId(user.id);
    if (!existing) throw new AppError("Student profile not found", 404);

    const nextSkills = mergeSkills(existing.skills, extractSkillsFromText(input.resumeText));
    const nextProfile: StudentProfile = {
      ...existing,
      resumeText: input.resumeText,
      resumeFileName: input.resumeFileName || existing.resumeFileName,
      skills: nextSkills,
    };

    await repositories.studentProfiles.upsert(nextProfile);
    return { ...user, ...nextProfile, skills: nextProfile.skills.join(", ") };
  },
};
