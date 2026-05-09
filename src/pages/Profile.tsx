import { type FormEvent, useEffect, useRef, useState } from "react";
import { BrainCircuit, CheckCircle2, Linkedin, Save, Sparkles, Upload } from "lucide-react";
import { motion } from "motion/react";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { analyzeResume, matchAlumni } from "../services/GeminiService";
import type { AlumniMatch, AlumniProfile, ResumeAnalysis, StudentProfile } from "../types/platform";

export default function Profile() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [profile, setProfile] = useState<StudentProfile | AlumniProfile | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [matches, setMatches] = useState<AlumniMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api<StudentProfile | AlumniProfile>("/api/profile")
      .then(setProfile)
      .finally(() => setLoading(false));
  }, []);

  const isStudent = user?.role === "student";
  const isAlumni = user?.role === "alumni";

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const endpoint = isStudent ? "/api/profile/student" : "/api/profile/alumni";
      const updated = await api<typeof profile>(endpoint, { method: "PUT", json: profile });
      setProfile(updated);
      pushToast({ tone: "success", title: "Profile saved", description: "Your profile has been updated." });
    } catch (error) {
      pushToast({ tone: "error", title: "Save failed", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const runAnalysis = async () => {
    if (!profile || !isStudent) return;
    const sp = profile as StudentProfile;
    if (!sp.resumeText?.trim()) {
      pushToast({ tone: "info", title: "Resume required", description: "Paste or upload resume content first." });
      return;
    }
    setAnalyzing(true);
    try {
      const [analysisData, matchData] = await Promise.all([
        analyzeResume({ resumeText: sp.resumeText, targetRole: sp.targetRole }),
        matchAlumni({ resumeText: sp.resumeText, targetRole: sp.targetRole }),
      ]);
      setAnalysis(analysisData);
      setMatches(matchData);
      pushToast({ tone: "success", title: "Analysis complete", description: "Resume scored and alumni matches ready." });
    } catch (error) {
      pushToast({ tone: "error", title: "Analysis failed", description: error instanceof Error ? error.message : "Could not analyze." });
    } finally {
      setAnalyzing(false);
    }
  };

  const uploadResume = async (file: File) => {
    if (!profile) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      const updated = await api<StudentProfile>("/api/profile/resume", { method: "POST", body: formData });
      setProfile(updated);
      pushToast({ tone: "success", title: "Resume uploaded", description: "Skills extracted from your PDF." });
    } catch (error) {
      pushToast({ tone: "error", title: "Upload failed", description: error instanceof Error ? error.message : "Could not process PDF." });
    } finally {
      setUploading(false);
    }
  };

  if (loading || !profile) return <div className="p-8 text-slate-500 font-mono italic">Loading profile...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div>
        <h2 className="text-4xl font-black italic tracking-tighter text-white">
          {isAlumni ? "Alumni Profile" : "Student Profile"}
        </h2>
        <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
          {isAlumni ? "Your public profile visible to students seeking mentorship" : "Manage your profile and get matched with alumni mentors"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleSave} className="glass-card border-white/5 bg-slate-900/40 p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input className="glass-input p-4" value={profile.name} readOnly />
            <input className="glass-input p-4" value={profile.email} readOnly />

            {isStudent && (() => {
              const sp = profile as StudentProfile;
              return (
                <>
                  <input className="glass-input p-4" value={sp.branch || ""} onChange={(e) => setProfile({ ...sp, branch: e.target.value })} placeholder="Branch (e.g. CSE)" />
                  <input className="glass-input p-4" type="number" step="0.01" max="10" value={sp.cgpa ?? ""} onChange={(e) => setProfile({ ...sp, cgpa: e.target.value ? Number(e.target.value) : null })} placeholder="CGPA" />
                  <input className="glass-input p-4 md:col-span-2" value={sp.targetRole || ""} onChange={(e) => setProfile({ ...sp, targetRole: e.target.value })} placeholder="Target role (e.g. Software Engineer)" />
                  <input className="glass-input p-4 md:col-span-2" value={sp.skills || ""} onChange={(e) => setProfile({ ...sp, skills: e.target.value })} placeholder="Skills (comma separated)" />
                  <textarea className="glass-input min-h-[14rem] p-4 md:col-span-2" value={sp.resumeText || ""} onChange={(e) => setProfile({ ...sp, resumeText: e.target.value })} placeholder="Paste resume text here or upload a PDF..." />
                </>
              );
            })()}

            {isAlumni && (() => {
              const ap = profile as AlumniProfile;
              return (
                <>
                  <input className="glass-input p-4" value={ap.currentRole || ""} onChange={(e) => setProfile({ ...ap, currentRole: e.target.value })} placeholder="Current Role" />
                  <input className="glass-input p-4" value={ap.currentCompany || ""} onChange={(e) => setProfile({ ...ap, currentCompany: e.target.value })} placeholder="Current Company" />
                  <input className="glass-input p-4" value={ap.location || ""} onChange={(e) => setProfile({ ...ap, location: e.target.value })} placeholder="Location (e.g. Bengaluru)" />
                  <input className="glass-input p-4" value={ap.domain || ""} onChange={(e) => setProfile({ ...ap, domain: e.target.value })} placeholder="Domain (e.g. Software Engineering)" />
                  <input className="glass-input p-4" value={ap.branch || ""} onChange={(e) => setProfile({ ...ap, branch: e.target.value })} placeholder="Branch" />
                  <input className="glass-input p-4" type="number" value={ap.graduationYear || ""} onChange={(e) => setProfile({ ...ap, graduationYear: Number(e.target.value) })} placeholder="Graduation Year" />
                  <input className="glass-input p-4 md:col-span-2" value={ap.higherEducationInstitution || ""} onChange={(e) => setProfile({ ...ap, higherEducationInstitution: e.target.value })} placeholder="Higher Education Institution (if any)" />
                  <input className="glass-input p-4 md:col-span-2" value={ap.skills || ""} onChange={(e) => setProfile({ ...ap, skills: e.target.value })} placeholder="Skills (comma separated)" />
                  <div className="md:col-span-2 relative">
                    <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input className="glass-input p-4 pl-11 w-full" value={ap.linkedinUrl || ""} onChange={(e) => setProfile({ ...ap, linkedinUrl: e.target.value })} placeholder="LinkedIn URL" />
                  </div>
                  <textarea className="glass-input min-h-[8rem] p-4 md:col-span-2" value={ap.bio || ""} onChange={(e) => setProfile({ ...ap, bio: e.target.value })} placeholder="Short bio for students to read..." />
                  <textarea className="glass-input min-h-[8rem] p-4 md:col-span-2" value={ap.successStory || ""} onChange={(e) => setProfile({ ...ap, successStory: e.target.value })} placeholder="Share your success story (optional)..." />
                  <textarea className="glass-input min-h-[6rem] p-4 md:col-span-2" value={ap.achievements || ""} onChange={(e) => setProfile({ ...ap, achievements: e.target.value })} placeholder="Key achievements and milestones..." />
                </>
              );
            })()}
          </div>

          <div className="flex flex-col gap-3 lg:flex-row mt-2">
            {isStudent && (
              <>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-[10px] font-black uppercase tracking-[0.25em] text-white inline-flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  {uploading ? "Uploading..." : "Upload Resume PDF"}
                </button>
                <button type="button" onClick={runAnalysis} disabled={analyzing || uploading} className="rounded-2xl bg-violet-600 px-5 py-4 text-[10px] font-black uppercase tracking-[0.25em] text-white disabled:opacity-50 inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  {analyzing ? "Analyzing..." : "Analyze Resume"}
                </button>
              </>
            )}
            <button type="submit" disabled={saving} className="rounded-2xl bg-blue-600 px-5 py-4 text-[10px] font-black uppercase tracking-[0.25em] text-white disabled:opacity-50 inline-flex items-center gap-2">
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>

          <input ref={fileInputRef} type="file" className="hidden" accept=".pdf" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadResume(f); e.target.value = ""; }} />
        </form>

        <div className="space-y-6">
          {isStudent && (
            <>
              <div className="glass-card border-white/5 bg-slate-900/40 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-2xl border border-violet-500/20 bg-violet-500/10 p-3 text-violet-300"><Sparkles className="h-5 w-5" /></div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Resume Analysis</h3>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">AI-powered profile scoring</p>
                  </div>
                </div>
                {analysis ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-emerald-100">Resume Score</p>
                      <p className="mt-1 text-4xl font-black italic text-white">{analysis.score}<span className="ml-1 text-xs text-slate-500">/100</span></p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white mb-2">Extracted Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {analysis.extractedSkills.map((s) => (
                          <span key={s} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-300">{s}</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-300">{analysis.summary}</p>
                    <div className="space-y-2">
                      {analysis.suggestions.map((s) => (
                        <div key={s} className="rounded-2xl border border-white/5 bg-white/5 p-3 text-sm text-slate-300">{s}</div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-6 text-sm italic text-slate-500">
                    Run the analyzer to score your resume and get improvement suggestions.
                  </div>
                )}
              </div>

              <div className="glass-card border-blue-500/10 bg-gradient-to-br from-blue-600/15 to-transparent p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-300"><BrainCircuit className="h-5 w-5" /></div>
                  <div>
                    <h3 className="text-lg font-bold text-white">AI Alumni Matches</h3>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">Best mentors for your profile</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {matches.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-6 text-sm italic text-slate-500">
                      Run AI analysis to find your best alumni mentor matches.
                    </div>
                  ) : (
                    matches.slice(0, 4).map((match) => (
                      <div key={match.alumniId} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-bold text-white">{match.name || "Alumni"}</p>
                            <p className="mt-1 text-xs text-slate-400">{match.currentRole} {match.currentCompany ? `@ ${match.currentCompany}` : ""}</p>
                          </div>
                          <p className="text-2xl font-black italic text-blue-300">{match.score}%</p>
                        </div>
                        <div className="mt-2 space-y-1">
                          {match.reasons.map((r) => (
                            <p key={r} className="text-xs text-slate-300 flex items-center gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />{r}
                            </p>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          {isAlumni && (
            <div className="glass-card border-white/5 bg-slate-900/40 p-6">
              <h3 className="text-lg font-bold text-white mb-3">Profile Visibility</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Your profile is visible to all students on the platform. Students can search for you by domain, skills, company, location, and graduation batch.
              </p>
              <div className="mt-4 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-300">Verification Status</p>
                <p className="mt-1 text-sm font-bold text-white">
                  {(profile as AlumniProfile).isVerified ? "✓ Verified by Institution" : "⏳ Pending Admin Verification"}
                </p>
                {!(profile as AlumniProfile).isVerified && (
                  <p className="mt-2 text-xs text-slate-400">An admin will verify your identity using your roll number and graduation year.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
