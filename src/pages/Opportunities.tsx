import { type FormEvent, useEffect, useState } from "react";
import { Briefcase, MapPin, Plus, Search, X } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { cn } from "../lib/utils";
import type { Opportunity, OpportunityType } from "../types/platform";

const TYPE_COLORS: Record<OpportunityType, string> = {
  "Full-time": "bg-blue-500/10 border-blue-500/20 text-blue-400",
  Internship: "bg-violet-500/10 border-violet-500/20 text-violet-400",
  Referral: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  Project: "bg-amber-500/10 border-amber-500/20 text-amber-400",
};

export default function Opportunities() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    company: "",
    location: "Remote",
    type: "Full-time" as OpportunityType,
    skillsRequired: "",
  });

  const isAlumni = user?.role === "alumni";

  useEffect(() => { void load(); }, []);

  async function load() {
    setLoading(true);
    try {
      setOpportunities(await api<Opportunity[]>("/api/opportunities"));
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api("/api/opportunities", {
        method: "POST",
        json: {
          ...form,
          skillsRequired: form.skillsRequired.split(",").map((s) => s.trim()).filter(Boolean),
        },
      });
      pushToast({ tone: "success", title: "Opportunity posted", description: "Students can now see your posting." });
      setShowForm(false);
      setForm({ title: "", description: "", company: "", location: "Remote", type: "Full-time", skillsRequired: "" });
      await load();
    } catch (error) {
      pushToast({ tone: "error", title: "Failed", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  async function closeOpportunity(id: string) {
    try {
      await api(`/api/opportunities/${id}/close`, { method: "PATCH" });
      pushToast({ tone: "success", title: "Closed", description: "Opportunity marked as closed." });
      await load();
    } catch (error) {
      pushToast({ tone: "error", title: "Failed", description: error instanceof Error ? error.message : "Please try again." });
    }
  }

  const filtered = opportunities.filter((o) => {
    const q = search.toLowerCase();
    const matchesSearch = !q || o.title.toLowerCase().includes(q) || o.company.toLowerCase().includes(q) || o.description.toLowerCase().includes(q);
    const matchesType = !typeFilter || o.type === typeFilter;
    return matchesSearch && matchesType;
  });

  if (loading) return <div className="p-8 text-slate-500 font-mono italic">Loading opportunities...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Opportunities</h2>
          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
            Jobs, internships, referrals, and project collaborations posted by alumni
          </p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="glass-input p-4 pl-11 w-56" />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="glass-input p-4 text-slate-200">
            <option value="" className="bg-slate-900">All Types</option>
            <option value="Full-time" className="bg-slate-900">Full-time</option>
            <option value="Internship" className="bg-slate-900">Internship</option>
            <option value="Referral" className="bg-slate-900">Referral</option>
            <option value="Project" className="bg-slate-900">Project</option>
          </select>
          {isAlumni && (
            <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-3 rounded-xl transition-colors">
              {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showForm ? "Cancel" : "Post Opportunity"}
            </button>
          )}
        </div>
      </div>

      {/* Create Form */}
      {showForm && isAlumni && (
        <form onSubmit={handleCreate} className="glass-card border-white/5 bg-slate-900/40 p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Post New Opportunity</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input required className="glass-input p-4" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Role title" />
            <input required className="glass-input p-4" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" />
            <input className="glass-input p-4" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" />
            <select className="glass-input p-4 text-slate-200" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as OpportunityType })}>
              <option value="Full-time" className="bg-slate-900">Full-time</option>
              <option value="Internship" className="bg-slate-900">Internship</option>
              <option value="Referral" className="bg-slate-900">Referral</option>
              <option value="Project" className="bg-slate-900">Project Collaboration</option>
            </select>
            <input className="glass-input p-4 md:col-span-2" value={form.skillsRequired} onChange={(e) => setForm({ ...form, skillsRequired: e.target.value })} placeholder="Skills required (comma separated)" />
            <textarea required className="glass-input min-h-[8rem] p-4 md:col-span-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the opportunity..." />
          </div>
          <button type="submit" disabled={submitting} className="rounded-2xl bg-blue-600 px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white disabled:opacity-50">
            {submitting ? "Posting..." : "Post Opportunity"}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-white/10 bg-white/5 p-12 text-center text-sm italic text-slate-500">
            No opportunities found.
          </div>
        ) : (
          filtered.map((opp) => (
            <div key={opp.id} className="glass-card glass-card-blue border-white/5 bg-slate-900/40 p-6 flex flex-col group cursor-default">
              <div className="flex items-start justify-between gap-4">
                <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-300">
                  <Briefcase className="h-5 w-5" />
                </div>
                <span className={cn("rounded-xl border px-3 py-1 text-[10px] font-black uppercase tracking-widest", TYPE_COLORS[opp.type])}>
                  {opp.type}
                </span>
              </div>

              <div className="mt-4 flex-1">
                <h3 className="text-lg font-bold text-white">{opp.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{opp.company}</p>
                <p className="mt-1 text-xs text-slate-500">Posted by {opp.alumniName}</p>

                <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{opp.location}</span>
                </div>

                {opp.skillsRequired.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {opp.skillsRequired.slice(0, 4).map((s) => (
                      <span key={s} className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-slate-400">{s}</span>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-sm leading-relaxed text-slate-500 line-clamp-3">{opp.description}</p>
              </div>

              {isAlumni && opp.alumniId === user?.id && opp.status === "open" && (
                <button onClick={() => closeOpportunity(opp.id)} className="mt-4 rounded-xl border border-white/10 bg-white/5 py-2.5 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors">
                  Close Opportunity
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
