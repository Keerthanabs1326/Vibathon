import { type FormEvent, useEffect, useState } from "react";
import { Calendar, ExternalLink, Plus, Users, Video, X } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { cn } from "../lib/utils";
import type { EventItem, EventType } from "../types/platform";

const TYPE_COLORS: Record<EventType, string> = {
  webinar: "bg-blue-500/10 border-blue-500/20 text-blue-400",
  talk: "bg-violet-500/10 border-violet-500/20 text-violet-400",
  workshop: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  reunion: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  collaboration: "bg-rose-500/10 border-rose-500/20 text-rose-400",
};

export default function Events() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [rsvping, setRsvping] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    type: "webinar" as EventType,
    link: "",
  });

  const canCreate = user?.role === "alumni" || user?.role === "admin";

  useEffect(() => { void load(); }, []);

  async function load() {
    setLoading(true);
    try {
      setEvents(await api<EventItem[]>("/api/events"));
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      await api("/api/events", { method: "POST", json: form });
      pushToast({ tone: "success", title: "Event scheduled", description: "Students have been notified." });
      setShowForm(false);
      setForm({ title: "", description: "", date: "", type: "webinar", link: "" });
      await load();
    } catch (error) {
      pushToast({ tone: "error", title: "Failed", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setCreating(false);
    }
  }

  async function toggleRsvp(event: EventItem) {
    setRsvping(event.id);
    try {
      if (event.hasRsvped) {
        await api(`/api/events/${event.id}/rsvp`, { method: "DELETE" });
        pushToast({ tone: "success", title: "RSVP cancelled", description: "You've been removed from the attendee list." });
      } else {
        await api(`/api/events/${event.id}/rsvp`, { method: "POST" });
        pushToast({ tone: "success", title: "RSVP confirmed", description: "You're registered for this event." });
      }
      await load();
    } catch (error) {
      pushToast({ tone: "error", title: "Failed", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setRsvping("");
    }
  }

  if (loading) return <div className="p-8 text-slate-500 font-mono italic">Loading events...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Campus Events</h2>
          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
            Talks, webinars, workshops, reunions, and project collaborations
          </p>
        </div>
        {canCreate && (
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-3 rounded-xl transition-colors">
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? "Cancel" : "Schedule Event"}
          </button>
        )}
      </div>

      {showForm && canCreate && (
        <form onSubmit={handleCreate} className="glass-card border-white/5 bg-slate-900/40 p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Schedule New Event</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input required className="glass-input p-4 md:col-span-2" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Event title" />
            <input required className="glass-input p-4" type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <select className="glass-input p-4 text-slate-200" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as EventType })}>
              <option value="webinar" className="bg-slate-900">Webinar</option>
              <option value="talk" className="bg-slate-900">Talk</option>
              <option value="workshop" className="bg-slate-900">Workshop</option>
              <option value="reunion" className="bg-slate-900">Reunion</option>
              <option value="collaboration" className="bg-slate-900">Project Collaboration</option>
            </select>
            <input className="glass-input p-4 md:col-span-2" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="Event link (Zoom, Meet, etc.)" />
            <textarea className="glass-input min-h-[8rem] p-4 md:col-span-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What will attendees learn or experience?" />
          </div>
          <button disabled={creating} className="rounded-2xl bg-blue-600 px-5 py-4 text-[10px] font-black uppercase tracking-[0.25em] text-white disabled:opacity-50">
            {creating ? "Scheduling..." : "Create Event"}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {events.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-white/10 bg-white/5 p-12 text-center text-sm italic text-slate-500">
            No events scheduled yet.
          </div>
        ) : (
          events.map((event) => (
            <div key={event.id} className="glass-card border-white/5 bg-slate-900/40 p-6 flex flex-col group cursor-default">
              <div className="flex items-start justify-between gap-4">
                <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-300">
                  <Video className="h-5 w-5" />
                </div>
                <span className={cn("rounded-xl border px-3 py-1 text-[10px] font-black uppercase tracking-widest", TYPE_COLORS[event.type])}>
                  {event.type}
                </span>
              </div>

              <div className="mt-4 flex-1">
                <h3 className="text-xl font-bold text-white">{event.title}</h3>
                <p className="mt-1 text-sm text-slate-400">by {event.organizerName}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">{event.description}</p>

                <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(event.date).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>{event.rsvpCount || 0} attending</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                {event.link && (
                  <a href={event.link} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-400 hover:text-white transition-colors">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <button
                  onClick={() => toggleRsvp(event)}
                  disabled={rsvping === event.id}
                  className={cn(
                    "flex-1 rounded-xl py-3 text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50",
                    event.hasRsvped
                      ? "bg-emerald-600/20 border border-emerald-500/20 text-emerald-400 hover:bg-red-600/20 hover:border-red-500/20 hover:text-red-400"
                      : "bg-blue-600 text-white hover:bg-blue-500",
                  )}
                >
                  {rsvping === event.id ? "..." : event.hasRsvped ? "Cancel RSVP" : "RSVP"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
