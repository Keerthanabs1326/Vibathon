import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Clock, MessageSquare, XCircle } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { cn } from "../lib/utils";
import type { MentorshipRequest, MentorshipStatus } from "../types/platform";

const STATUS_COLORS: Record<MentorshipStatus, string> = {
  pending: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  accepted: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  declined: "bg-red-500/10 border-red-500/20 text-red-400",
  completed: "bg-blue-500/10 border-blue-500/20 text-blue-400",
};

export default function Mentorships() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState("");
  const [scheduleModal, setScheduleModal] = useState<{ id: string; status: "accepted" | "declined" } | null>(null);
  const [scheduledAt, setScheduledAt] = useState("");
  const [feedbackModal, setFeedbackModal] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  const isAlumni = user?.role === "alumni";

  useEffect(() => { void load(); }, []);

  async function load() {
    setLoading(true);
    try {
      setRequests(await api<MentorshipRequest[]>("/api/mentorships"));
    } finally {
      setLoading(false);
    }
  }

  async function respond(id: string, status: "accepted" | "declined", at?: string) {
    setRespondingId(id);
    try {
      await api(`/api/mentorships/${id}/respond`, {
        method: "PATCH",
        json: { status, scheduledAt: at || undefined },
      });
      pushToast({ tone: "success", title: `Request ${status}`, description: "The student has been notified." });
      setScheduleModal(null);
      await load();
    } catch (error) {
      pushToast({ tone: "error", title: "Failed", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setRespondingId("");
    }
  }

  async function complete(id: string) {
    try {
      await api(`/api/mentorships/${id}/complete`, {
        method: "PATCH",
        json: { feedback },
      });
      pushToast({ tone: "success", title: "Session completed", description: "Thank you for your feedback." });
      setFeedbackModal(null);
      setFeedback("");
      await load();
    } catch (error) {
      pushToast({ tone: "error", title: "Failed", description: error instanceof Error ? error.message : "Please try again." });
    }
  }

  if (loading) return <div className="p-8 text-slate-500 font-mono italic">Loading mentorships...</div>;

  const pending = requests.filter((r) => r.status === "pending");
  const active = requests.filter((r) => r.status === "accepted");
  const past = requests.filter((r) => r.status === "completed" || r.status === "declined");

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">
          {isAlumni ? "Mentorship Requests" : "My Mentorships"}
        </h2>
        <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
          {isAlumni ? "Manage incoming requests from students" : "Track your mentorship connections"}
        </p>
      </div>

      {/* Pending */}
      {pending.length > 0 && (
        <Section title="Pending" count={pending.length}>
          {pending.map((r) => (
            <RequestCard key={r.id} request={r} isAlumni={isAlumni}>
              {isAlumni && (
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setScheduleModal({ id: r.id, status: "accepted" })}
                    disabled={respondingId === r.id}
                    className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-[10px] font-black uppercase tracking-widest text-white disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Accept
                  </button>
                  <button
                    onClick={() => respond(r.id, "declined")}
                    disabled={respondingId === r.id}
                    className="flex-1 rounded-xl bg-red-600/20 border border-red-500/20 hover:bg-red-600/30 py-3 text-[10px] font-black uppercase tracking-widest text-red-400 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <XCircle className="h-4 w-4" /> Decline
                  </button>
                </div>
              )}
            </RequestCard>
          ))}
        </Section>
      )}

      {/* Active */}
      {active.length > 0 && (
        <Section title="Active Sessions" count={active.length}>
          {active.map((r) => (
            <RequestCard key={r.id} request={r} isAlumni={isAlumni}>
              <div className="mt-4 flex gap-2">
                {r.scheduledAt && (
                  <div className="flex items-center gap-2 text-xs text-slate-400 flex-1">
                    <Calendar className="h-4 w-4 text-blue-400" />
                    <span>Scheduled: {new Date(r.scheduledAt).toLocaleString()}</span>
                  </div>
                )}
                <button
                  onClick={() => { setFeedbackModal(r.id); setFeedback(""); }}
                  className="rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-white"
                >
                  Mark Complete
                </button>
              </div>
            </RequestCard>
          ))}
        </Section>
      )}

      {/* Past */}
      {past.length > 0 && (
        <Section title="Past" count={past.length}>
          {past.map((r) => (
            <RequestCard key={r.id} request={r} isAlumni={isAlumni} />
          ))}
        </Section>
      )}

      {requests.length === 0 && (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-12 text-center text-sm italic text-slate-500">
          {isAlumni ? "No mentorship requests yet." : "You haven't sent any mentorship requests yet. Browse the alumni directory to get started."}
        </div>
      )}

      {/* Schedule Modal */}
      {scheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-sm p-8 space-y-5">
            <h3 className="text-xl font-bold text-white">Accept & Schedule</h3>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Proposed Date & Time (optional)</label>
              <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="w-full glass-input p-3" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setScheduleModal(null)} className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-[10px] font-black uppercase tracking-widest text-white">Cancel</button>
              <button onClick={() => respond(scheduleModal.id, "accepted", scheduledAt || undefined)} className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-[10px] font-black uppercase tracking-widest text-white">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-sm p-8 space-y-5">
            <h3 className="text-xl font-bold text-white">Session Feedback</h3>
            <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} rows={4} className="w-full glass-input p-4" placeholder="Share how the session went..." />
            <div className="flex gap-3">
              <button onClick={() => setFeedbackModal(null)} className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-[10px] font-black uppercase tracking-widest text-white">Cancel</button>
              <button onClick={() => complete(feedbackModal)} className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-500 py-3 text-[10px] font-black uppercase tracking-widest text-white">Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-black text-slate-400">{count}</span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{children}</div>
    </div>
  );
}

function RequestCard({ request: r, isAlumni, children }: { request: MentorshipRequest; isAlumni: boolean; children?: React.ReactNode }) {
  return (
    <div className="glass-card border-white/5 bg-slate-900/40 p-5 cursor-default">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-white">
            {isAlumni ? r.studentName : r.alumniName}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            {isAlumni ? r.studentEmail : `${r.alumniCurrentRole || ""} ${r.alumniCurrentCompany ? `@ ${r.alumniCurrentCompany}` : ""}`}
          </p>
        </div>
        <span className={cn("rounded-xl border px-3 py-1 text-[10px] font-black uppercase tracking-widest", STATUS_COLORS[r.status])}>
          {r.status}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <MessageSquare className="h-3.5 w-3.5" />
        <span className="capitalize">{r.sessionType?.replace("_", " ") || "call"}</span>
        <span>•</span>
        <Clock className="h-3.5 w-3.5" />
        <span>{new Date(r.createdAt).toLocaleDateString()}</span>
      </div>

      <p className="mt-3 text-sm text-slate-300 leading-relaxed line-clamp-3">{r.message}</p>

      {(r.feedbackFromStudent || r.feedbackFromAlumni) && (
        <div className="mt-3 rounded-xl border border-white/5 bg-white/5 p-3 text-xs text-slate-400">
          <p className="font-bold text-slate-300 mb-1">Feedback</p>
          {r.feedbackFromStudent && <p>Student: {r.feedbackFromStudent}</p>}
          {r.feedbackFromAlumni && <p>Alumni: {r.feedbackFromAlumni}</p>}
        </div>
      )}

      {children}
    </div>
  );
}
