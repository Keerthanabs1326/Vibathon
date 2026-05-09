import type { Validator } from "../middleware/validate.ts";
import type { Role } from "../types/domain.ts";

function success<T>(value: T) { return { value, errors: [] as string[] }; }
function failure(...errors: string[]) { return { errors }; }

export const registerValidator: Validator<{
  name: string; email: string; password: string; role: Role;
  graduationYear?: number; branch?: string; rollNumber?: string;
}> = (payload) => {
  const body = payload as Record<string, unknown>;
  const errors: string[] = [];
  if (!body.name) errors.push("Name is required");
  if (!body.email) errors.push("Email is required");
  const roleStr = String(body.role || "").toLowerCase();
  if (!["student", "alumni", "admin"].includes(roleStr)) errors.push("Role must be student, alumni, or admin");
  if (!body.password || String(body.password).length < 6) errors.push("Password must be at least 6 characters");
  if (errors.length) return failure(...errors);
  return success({
    name: String(body.name),
    email: String(body.email),
    password: String(body.password),
    role: roleStr as Role,
    graduationYear: body.graduationYear ? Number(body.graduationYear) : undefined,
    branch: body.branch ? String(body.branch) : undefined,
    rollNumber: body.rollNumber ? String(body.rollNumber) : undefined,
  });
};

export const loginValidator: Validator<{ email: string; password: string }> = (payload) => {
  const body = payload as Record<string, unknown>;
  const errors: string[] = [];
  if (!body.email) errors.push("Email is required");
  if (!body.password) errors.push("Password is required");
  if (errors.length) return failure(...errors);
  return success({ email: String(body.email), password: String(body.password) });
};

export const studentProfileValidator: Validator<{
  branch: string; cgpa: number | null; skills: string;
  resumeText: string; resumeFileName?: string; targetRole: string; graduationYear: number;
}> = (payload) => {
  const body = payload as Record<string, unknown>;
  return success({
    branch: String(body.branch || ""),
    cgpa: body.cgpa === null || body.cgpa === undefined || body.cgpa === "" ? null : Number(body.cgpa),
    skills: String(body.skills || ""),
    resumeText: String(body.resumeText || ""),
    resumeFileName: body.resumeFileName ? String(body.resumeFileName) : undefined,
    targetRole: String(body.targetRole || "Software Engineer"),
    graduationYear: Number(body.graduationYear || new Date().getFullYear() + 4),
  });
};

export const alumniProfileValidator: Validator<Record<string, unknown>> = (payload) => {
  const body = payload as Record<string, unknown>;
  return success({
    graduationYear: body.graduationYear ? Number(body.graduationYear) : undefined,
    branch: body.branch ? String(body.branch) : undefined,
    rollNumber: body.rollNumber ? String(body.rollNumber) : undefined,
    currentCompany: body.currentCompany ? String(body.currentCompany) : undefined,
    currentRole: body.currentRole ? String(body.currentRole) : undefined,
    location: body.location ? String(body.location) : undefined,
    higherEducationInstitution: body.higherEducationInstitution ? String(body.higherEducationInstitution) : undefined,
    domain: body.domain ? String(body.domain) : undefined,
    skills: body.skills ? String(body.skills) : undefined,
    bio: body.bio ? String(body.bio) : undefined,
    linkedinUrl: body.linkedinUrl ? String(body.linkedinUrl) : undefined,
    successStory: body.successStory ? String(body.successStory) : undefined,
    achievements: body.achievements ? String(body.achievements) : undefined,
  });
};

export const mentorshipRequestValidator: Validator<{
  alumniId: string; message: string; sessionType?: "call" | "campus_visit" | "chat";
}> = (payload) => {
  const body = payload as Record<string, unknown>;
  if (!body.alumniId) return failure("Alumni ID is required");
  if (!body.message) return failure("Message is required");
  return success({
    alumniId: String(body.alumniId),
    message: String(body.message),
    sessionType: (body.sessionType as "call" | "campus_visit" | "chat") || "call",
  });
};

export const opportunityValidator: Validator<{
  title: string; description: string; company: string;
  location: string; type: string; skillsRequired: string[];
}> = (payload) => {
  const body = payload as Record<string, unknown>;
  if (!body.title) return failure("Title is required");
  if (!body.company) return failure("Company is required");
  return success({
    title: String(body.title),
    description: String(body.description || ""),
    company: String(body.company),
    location: String(body.location || "Remote"),
    type: String(body.type || "Full-time") as any,
    skillsRequired: normalizeList(body.skillsRequired),
  });
};

export const eventValidator: Validator<{
  title: string; description: string; date: string; type: string; link: string;
}> = (payload) => {
  const body = payload as Record<string, unknown>;
  if (!body.title) return failure("Title is required");
  return success({
    title: String(body.title),
    description: String(body.description || ""),
    date: String(body.date || new Date().toISOString()),
    type: String(body.type || "webinar") as any,
    link: String(body.link || ""),
  });
};

export const notificationReadValidator: Validator<{ notificationId?: string }> = (payload) => {
  const body = payload as Record<string, unknown>;
  return success({ notificationId: body.notificationId ? String(body.notificationId) : undefined });
};

export const resumeAnalysisValidator: Validator<{ resumeText?: string; targetRole?: string }> = (payload) => {
  const body = payload as Record<string, unknown>;
  return success({
    resumeText: body.resumeText ? String(body.resumeText) : undefined,
    targetRole: body.targetRole ? String(body.targetRole) : undefined,
  });
};

// Keep profileValidator as alias for backward compat
export const profileValidator = studentProfileValidator;

function normalizeList(input: unknown): string[] {
  if (Array.isArray(input)) return input.map((i) => String(i).trim()).filter(Boolean);
  if (typeof input === "string") return input.split(",").map((i) => i.trim()).filter(Boolean);
  return [];
}
