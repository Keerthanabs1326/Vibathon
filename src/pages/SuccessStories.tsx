import { useEffect, useState } from "react";
import { Award, Briefcase, ExternalLink, GraduationCap, MapPin, Star } from "lucide-react";
import { api } from "../lib/api";
import { cn } from "../lib/utils";

interface SuccessStory {
  id: string;
  name: string;
  avatarColor: string;
  currentRole?: string | null;
  currentCompany?: string | null;
  graduationYear: number;
  branch: string;
  domain: string;
  successStory?: string | null;
  achievements?: string | null;
  linkedinUrl?: string | null;
}

export default function SuccessStories() {
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    api<SuccessStory[]>("/api/alumni/success-stories")
      .then(setStories)
      .finally(() => setLoading(false));
  }, []);

  const filtered = stories.filter((s) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.domain.toLowerCase().includes(q) ||
      s.branch.toLowerCase().includes(q) ||
      s.currentCompany?.toLowerCase().includes(q) ||
      s.currentRole?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase italic tracking-tighter text-white">
            Success Stories
          </h2>
          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
            Alumni achievements and career milestones
          </p>
        </div>
        <div className="relative w-full max-w-xs">
          <Star className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by name, domain, company..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-slate-500 font-mono italic">Loading success stories...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-12 text-center">
          <Star className="mx-auto h-10 w-10 text-slate-600 mb-4" />
          <p className="text-slate-400 font-bold">No success stories yet.</p>
          <p className="text-slate-600 text-sm mt-1">
            Alumni can add their success story and achievements from their profile page.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filtered.map((story) => (
            <div
              key={story.id}
              className="glass-card border-white/5 bg-slate-900/40 p-6 flex flex-col gap-5 glass-card-amber cursor-default"
            >
              {/* Header */}
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 text-xl font-black uppercase text-white shadow-lg",
                    story.avatarColor || "bg-violet-600",
                  )}
                >
                  {story.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-base font-bold text-white">{story.name}</p>
                    <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-amber-400">
                      Alumni
                    </span>
                  </div>
                  {story.currentRole && (
                    <p className="mt-1 text-sm text-slate-300 flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                      {story.currentRole}
                      {story.currentCompany && (
                        <span className="text-slate-500">@ {story.currentCompany}</span>
                      )}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5" />
                      {story.branch} · {story.graduationYear}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {story.domain}
                    </span>
                  </div>
                </div>
                {story.linkedinUrl && (
                  <a
                    href={story.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white transition-colors"
                    aria-label="LinkedIn profile"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>

              {/* Success Story */}
              {story.successStory && (
                <div className="rounded-2xl border border-amber-500/10 bg-amber-500/5 p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-400 mb-2">
                    Success Story
                  </p>
                  <p className="text-sm leading-relaxed text-slate-300">{story.successStory}</p>
                </div>
              )}

              {/* Achievements */}
              {story.achievements && (
                <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5" /> Achievements
                  </p>
                  <p className="text-sm leading-relaxed text-slate-400">{story.achievements}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
