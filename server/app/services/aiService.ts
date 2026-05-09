import { GoogleGenAI } from "@google/genai";
import { repositories } from "../models/index.ts";
import type { AlumniMatchResult, ResumeAnalysis } from "../types/domain.ts";

const GEMINI_MODEL = "gemini-3-flash-preview";
const analysisCache = new Map<string, ResumeAnalysis>();

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return apiKey ? new GoogleGenAI({ apiKey }) : null;
}

const SKILL_DICTIONARY = [
  "React", "TypeScript", "JavaScript", "Node.js", "Express", "Next.js",
  "Redux", "HTML", "CSS", "Tailwind", "SQL", "PostgreSQL", "MongoDB",
  "MySQL", "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Python",
  "Java", "C++", "C", "FastAPI", "Django", "Flask", "Machine Learning",
  "Deep Learning", "Data Structures", "Algorithms", "Git", "REST",
  "GraphQL", "CI/CD", "Testing",
];

function extractSkills(text: string): string[] {
  const lowered = text.toLowerCase();
  return SKILL_DICTIONARY.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern =
      skill.length <= 3
        ? new RegExp(`(^|[^a-z0-9+#.])${escaped}($|[^a-z0-9+#.])`, "i")
        : new RegExp(escaped, "i");
    return pattern.test(lowered);
  });
}

function fallbackResumeAnalysis(text: string, targetRole?: string): ResumeAnalysis {
  const lowered = text.toLowerCase();
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const extractedSkills = extractSkills(text);
  const metrics = (text.match(/(\d+%|\d+\+|\d+\s*(users|students|requests|records|projects|months|days|ms))/gi) || []).length;
  const projectSignals = (lowered.match(/\b(project|built|developed|created|implemented|deployed|designed|optimized)\b/g) || []).length;
  const hasContact = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text);
  const hasLinks = /linkedin|github|portfolio|https?:\/\//i.test(lowered);
  const hasEducation = /cgpa|gpa|b\.?e\.?|b\.?tech|degree|university|college/i.test(lowered);

  const score = Math.round(
    Math.min(
      (hasContact ? 5 : 0) +
        (hasLinks ? 5 : 0) +
        (hasEducation ? 10 : 0) +
        Math.min(projectSignals * 4, 20) +
        Math.min(metrics * 4, 12) +
        Math.min(extractedSkills.length * 4, 24) +
        (words < 120 ? 6 : words <= 850 ? 14 : 10),
      100,
    ),
  );

  const suggestions: string[] = [];
  if (!hasLinks) suggestions.push("Add LinkedIn, GitHub, or portfolio links.");
  if (metrics < 2) suggestions.push("Quantify achievements with numbers and percentages.");
  if (extractedSkills.length < 5) suggestions.push(`Add a focused skills section for ${targetRole || "your target role"}.`);
  suggestions.push("Use action verbs and measurable outcomes in project descriptions.");

  return {
    extractedSkills,
    score,
    suggestions: suggestions.slice(0, 3),
    summary:
      words === 0
        ? "No resume text found. Upload or paste a readable resume."
        : `Resume shows ${extractedSkills.length} recognized skills and ${projectSignals} project signals. ${score >= 75 ? "Placement-ready with room for stronger metrics." : "Needs stronger evidence through quantified project impact."}`,
  };
}

function parseJsonResponse<T>(text: string, fallback: T): T {
  try { return JSON.parse(text) as T; } catch { /* */ }
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return fallback;
  try { return JSON.parse(match[0]) as T; } catch { return fallback; }
}

export const aiService = {
  async analyzeResume(input: { resumeText?: string; targetRole?: string }): Promise<ResumeAnalysis> {
    const resumeText = (input.resumeText || "").replace(/\s+/g, " ").trim().slice(0, 9000);
    if (!resumeText) return fallbackResumeAnalysis("", input.targetRole);

    const cacheKey = `${input.targetRole || ""}:${resumeText}`;
    const cached = analysisCache.get(cacheKey);
    if (cached) return cached;

    const fallback = fallbackResumeAnalysis(resumeText, input.targetRole);
    const aiClient = getAiClient();
    if (!aiClient) { analysisCache.set(cacheKey, fallback); return fallback; }

    try {
      const prompt = `You are a senior recruiter and ATS reviewer. Analyze the resume for the target role and return only valid JSON.
Required JSON schema:
{"extractedSkills":["skills present in resume"],"score":0-100,"suggestions":["exactly 3 specific improvements"],"summary":"2 concise sentences: strengths first, then biggest gap."}
Target role: ${input.targetRole || "Not specified"}
Resume:
${resumeText}`;

      const response = await aiClient.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: { responseMimeType: "application/json" },
      });

      const parsed = parseJsonResponse<ResumeAnalysis>(response.text, fallback);
      const normalized: ResumeAnalysis = {
        extractedSkills: Array.isArray(parsed.extractedSkills) ? parsed.extractedSkills.slice(0, 16) : fallback.extractedSkills,
        score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || fallback.score))),
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : fallback.suggestions,
        summary: String(parsed.summary || fallback.summary),
      };
      analysisCache.set(cacheKey, normalized);
      return normalized;
    } catch (error: any) {
      if (error?.status === 429) throw new Error("AI servers at capacity, please try again in 5 minutes.");
      console.error("Resume analysis fallback:", error);
      analysisCache.set(cacheKey, fallback);
      return fallback;
    }
  },

  /** Match a student's profile to alumni mentors */
  async matchAlumni(input: { userId: string; resumeText?: string }): Promise<AlumniMatchResult[]> {
    const profile = await repositories.studentProfiles.findByUserId(input.userId);
    const resumeText = input.resumeText?.trim() || profile?.resumeText || "";
    const studentSkills = new Set([
      ...(profile?.skills || []),
      ...extractSkills(resumeText),
    ].map((s) => s.toLowerCase()));

    const allAlumni = await repositories.alumniProfiles.list();
    const verified = allAlumni.filter((a) => a.isVerified);

    const matches: AlumniMatchResult[] = verified.map((alumni) => {
      const matchedSkills = alumni.skills.filter((s) => studentSkills.has(s.toLowerCase()));
      const skillScore = alumni.skills.length > 0 ? (matchedSkills.length / alumni.skills.length) * 60 : 30;
      const domainTerms = alumni.domain.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2);
      const domainScore = Math.min(
        domainTerms.filter((t) => resumeText.toLowerCase().includes(t)).length * 10,
        20,
      );
      const roleTerms = (alumni.currentRole || "").toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2);
      const roleScore = Math.min(
        roleTerms.filter((t) => resumeText.toLowerCase().includes(t)).length * 5,
        15,
      );
      const targetRoleTerms = (profile?.targetRole || "").toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2);
      const targetScore = Math.min(
        targetRoleTerms.filter((t) => alumni.domain.toLowerCase().includes(t) || (alumni.currentRole || "").toLowerCase().includes(t)).length * 5,
        15,
      );

      const score = Math.min(Math.round(skillScore + domainScore + roleScore + targetScore), 98);

      return {
        alumniId: alumni.userId,
        score,
        reasons: [
          matchedSkills.length
            ? `Shared skills: ${matchedSkills.slice(0, 3).join(", ")}`
            : "No direct skill overlap — good for learning new areas",
          alumni.currentCompany
            ? `Works at ${alumni.currentCompany} as ${alumni.currentRole || "professional"}`
            : `Domain: ${alumni.domain}`,
          alumni.location ? `Based in ${alumni.location}` : "Remote mentorship available",
        ],
      };
    });

    return matches.sort((a, b) => b.score - a.score).slice(0, 5);
  },
};
