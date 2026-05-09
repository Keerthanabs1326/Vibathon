import { api } from "../lib/api";
import type { AlumniMatch, ResumeAnalysis } from "../types/platform";

export async function analyzeResume(payload: { resumeText?: string; targetRole?: string }) {
  return api<ResumeAnalysis>("/api/ai/resume/analyze", {
    method: "POST",
    json: payload,
  });
}

export async function matchAlumni(payload: { resumeText?: string; targetRole?: string }) {
  const response = await api<{ matches: AlumniMatch[] }>("/api/ai/alumni/match", {
    method: "POST",
    json: payload,
  });
  return response.matches;
}
