import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrainCircuit, MapPin, Search, Building, GraduationCap, ExternalLink, MessageSquare } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { cn } from "../lib/utils";
import type { AlumniProfile, MentorshipRequest } from "../types/platform";

export default function AlumniDirectory() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [alumni, setAlumni] = useState<AlumniProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ domain: "", location: "", graduationYear: "", branch: "" });
  const [requesting, setRequesting] = useState<string>("");
  const [messageModal, setMessageModal] = useState<{ alumniId: string; name: string } | null>(null);
  const [message, setMessage] = useState("");
  const [sessionType, setSessionType] = useState<"call" | "campus_visit" | "chat">("call");
  const [myRequests, setMyRequests] = useState<MentorshipRequest[]>([]);

  useEffect(() => {
    void load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [alumniData, requestsData] = await Promise.all([
        api<AlumniProfile[]>("/api/alumni"),
        user?.role === "student" ? api<MentorshipRequest[]>("/api/mentorships") : Promise.resolve([]),
      ]);
      setAlumni(alumniData);
      setMyRequests(requestsData);
    } finally {
      setLoading(false);
    }
  }

  async function sendRequest(alumniId: string) {
    if (!message.trim()) {
      pushToast({ tone: "error", title: "Message required", description: "Please write a message to the alumni." });
      return;
    }
    setRequesting(alumniId);
    try {
      await api("/api/mentorships", {
        method: "POST",
        json: { alumniId, message, sessionType },
      });
      pushToast({ tone: "success", title: "Request sent", description: "The alumni has been notified." });
      setMessageModal(null);
      setMessage("");
      await load();
    } catch (error) {
      pushToast({ tone: "error", title: "Request failed", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setRequesting("");
    }
  }

  const requestedIds = new Set(myRequests.filter((r) => r.status === "pending").map((r) => r.alumniId));
  const acceptedIds = new Set(myRequests.filter((r) => r.status === "accepted").map((r) => r.alumniId));

  const filtered = alumni.filter((a) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      a.name?.toLowerCase().includes(q) ||
      a.domain?.toLowerCase().includes(q) ||
      a.currentCompany?.toLowerCase().includes(q) ||
      a.currentRole?.toLowerCase().includes(q) ||
      a.location?.toLowerCase().includes(q) ||
      a.skills?.toLowerCase().includes(q);

    const matchesDomain = !filters.domain || a.domain?.toLowerCase().includes(filters.domain.toLowerCase());
    const matchesLocation = !filters.location || a.location?.toLowerCase().includes(filters.location.toLowerCase());
    const matchesYear = !filters.graduationYear || String(a.graduationYear) === filters.graduationYear;
    const matchesBranch = !filters.branch || a.branch?.toLowerCase().includes(filters.branch.toLowerCase());

    return matchesSearch && matchesDomain && matchesLocation && matchesYear && matchesBranch;
  });

  if (loading) return <div className="p-8 text-slate-500 font-mono italic">Loading alumni directory...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Alumni Directory</h2>
          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
            Search and connect with verified alumni for mentorship and guidance
          </p>
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, domain, company, skills..." className="glass-input w-full p-4 pl-11" />
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { key: "domain", placeholder: "Domain (e.g. Software)" },
          { key: "location", placeholder: "Location" },
          { key: "graduationYear", placeholder: "Graduation Year" },
          { key: "branch", placeholder: "Branch (e.g. CSE)" },
        ].map(({ key, placeholder }) => (
          <input
            key={key}
            value={filters[key as keyof typeof filters]}
            onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}
            placeholder={placeholder}
            className="glass-input p-3 text-sm"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-white/10 bg-white/5 p-12 text-center text-sm italic text-slate-500">
            No alumni found matching your search.
          </div>
        ) : (
          filtered.map((a) => {
            const hasRequested = requestedIds.has(a.id);
            const isConnected = acceptedIds.has(a.id);

            return (
              <div key={a.id} className="glass-card border-white/5 bg-slate-900/40 p-6 flex flex-col group cursor-default">
                <div className="flex items-start gap-4">
                  <div className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 text-xl font-black text-white", a.avatarColor || "bg-violet-500")}>
                    {a.name?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white truncate">{a.name}</h3>
                      {a.isVerified && (
                        <span className="shrink-0 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-emerald-400">Verified</span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 mt-0.5">{a.currentRole}{a.currentCompany ? ` @ ${a.currentCompany}` : ""}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-400">
                  {a.domain && (
                    <div className="flex items-center gap-2">
                      <BrainCircuit className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                      <span>{a.domain}</span>
                    </div>
                  )}
                  {a.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                      <span>{a.location}</span>
                    </div>
                  )}
                  {a.graduationYear && (
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                      <span>Batch of {a.graduationYear} • {a.branch}</span>
                    </div>
                  )}
                  {a.higherEducationInstitution && (
                    <div className="flex items-center gap-2">
                      <Building className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                      <span>{a.higherEducationInstitution}</span>
                    </div>
                  )}
                </div>

                {a.skills && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {a.skills.split(",").slice(0, 4).map((s) => (
                      <span key={s} className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-slate-400">{s.trim()}</span>
                    ))}
                  </div>
                )}

                {a.bio && <p className="mt-3 text-xs text-slate-500 leading-relaxed line-clamp-2">{a.bio}</p>}

                <div className="mt-4 flex gap-2 mt-auto pt-4">
                  {a.linkedinUrl && (
                    <a href={a.linkedinUrl} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-400 hover:text-white transition-colors">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  {/* Direct message button — available to all logged-in users */}
                  <button
                    onClick={() => navigate("/messages")}
                    className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-400 hover:text-white transition-colors"
                    title="Send a direct message"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </button>
                  {user?.role === "student" && a.isVerified && (
                    <button
                      onClick={() => { setMessageModal({ alumniId: a.id, name: a.name || "Alumni" }); setMessage(""); }}
                      disabled={hasRequested || isConnected}
                      className={cn(
                        "flex-1 rounded-xl px-4 py-3 text-[10px] font-black uppercase tracking-widest transition-all",
                        isConnected ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/20" :
                        hasRequested ? "bg-white/5 text-slate-500 border border-white/10" :
                        "bg-blue-600 text-white hover:bg-blue-500",
                      )}
                    >
                      {isConnected ? "Connected" : hasRequested ? "Request Sent" : "Request Mentorship"}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Mentorship Request Modal */}
      {messageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md p-8 space-y-5">
            <div>
              <h3 className="text-xl font-bold text-white">Request Mentorship</h3>
              <p className="text-sm text-slate-400 mt-1">Sending to <strong className="text-white">{messageModal.name}</strong></p>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Session Type</label>
              <select value={sessionType} onChange={(e) => setSessionType(e.target.value as any)} className="w-full glass-input p-3">
                <option value="call" className="bg-slate-900">Video / Phone Call</option>
                <option value="campus_visit" className="bg-slate-900">Campus Visit</option>
                <option value="chat" className="bg-slate-900">Chat / Message</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Your Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full glass-input p-4"
                placeholder="Introduce yourself and explain what guidance you're looking for..."
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setMessageModal(null)} className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-[10px] font-black uppercase tracking-widest text-white">Cancel</button>
              <button
                onClick={() => sendRequest(messageModal.alumniId)}
                disabled={!!requesting}
                className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-500 py-3 text-[10px] font-black uppercase tracking-widest text-white disabled:opacity-50"
              >
                {requesting ? "Sending..." : "Send Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
