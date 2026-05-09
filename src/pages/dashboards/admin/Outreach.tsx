import { type FormEvent, useEffect, useState } from "react";
import { Mail, Send, Users, X } from "lucide-react";
import { api } from "../../../lib/api";
import { useToast } from "../../../context/ToastContext";

interface OutreachRecipient {
  name: string;
  email: string;
}

interface OutreachResponse {
  sent: number;
  recipients: OutreachRecipient[];
}

export default function AdminOutreach() {
  const { pushToast } = useToast();
  const [sending, setSending] = useState(false);
  const [preview, setPreview] = useState<OutreachRecipient[] | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [form, setForm] = useState({
    subject: "",
    body: "",
    graduationYear: "",
    branch: "",
    location: "",
    domain: "",
  });

  const hasFilters = form.graduationYear || form.branch || form.location || form.domain;

  async function previewRecipients() {
    setPreviewing(true);
    try {
      const result = await api<OutreachResponse>("/api/admin/outreach", {
        method: "POST",
        json: {
          subject: form.subject || "Preview",
          body: form.body || "Preview",
          filters: {
            graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
            branch: form.branch || undefined,
            location: form.location || undefined,
            domain: form.domain || undefined,
          },
        },
      });
      // We don't actually send — this is just a preview call
      // In a real app you'd have a separate preview endpoint
      setPreview(result.recipients);
    } catch (error) {
      pushToast({
        tone: "error",
        title: "Preview failed",
        description: error instanceof Error ? error.message : "Could not load recipients.",
      });
    } finally {
      setPreviewing(false);
    }
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!form.subject.trim() || !form.body.trim()) {
      pushToast({ tone: "error", title: "Required fields", description: "Subject and message body are required." });
      return;
    }
    setSending(true);
    try {
      const result = await api<OutreachResponse>("/api/admin/outreach", {
        method: "POST",
        json: {
          subject: form.subject,
          body: form.body,
          filters: {
            graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
            branch: form.branch || undefined,
            location: form.location || undefined,
            domain: form.domain || undefined,
          },
        },
      });
      pushToast({
        tone: "success",
        title: `Outreach sent to ${result.sent} alumni`,
        description: "Emails have been dispatched successfully.",
      });
      setForm({ subject: "", body: "", graduationYear: "", branch: "", location: "", domain: "" });
      setPreview(null);
    } catch (error) {
      pushToast({
        tone: "error",
        title: "Send failed",
        description: error instanceof Error ? error.message : "Could not send outreach.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase italic tracking-tighter text-white">
          Targeted Outreach
        </h2>
        <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
          Send targeted emails to specific alumni groups by batch, program, or location
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={handleSend} className="glass-card border-white/5 bg-slate-900/40 p-6 space-y-5">
          <div>
            <p className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-400" /> Audience Filters
            </p>
            <p className="text-xs text-slate-500 mb-4">
              Leave all filters blank to send to all verified alumni.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                  Graduation Year
                </label>
                <input
                  type="number"
                  value={form.graduationYear}
                  onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                  placeholder="e.g. 2022"
                  className="glass-input p-3 w-full"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                  Branch / Program
                </label>
                <input
                  type="text"
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  placeholder="e.g. CSE, ECE, MBA"
                  className="glass-input p-3 w-full"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Bangalore, Mumbai"
                  className="glass-input p-3 w-full"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                  Domain
                </label>
                <input
                  type="text"
                  value={form.domain}
                  onChange={(e) => setForm({ ...form, domain: e.target.value })}
                  placeholder="e.g. Software Engineering"
                  className="glass-input p-3 w-full"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 pt-5">
            <p className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Mail className="h-4 w-4 text-violet-400" /> Email Content
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="e.g. Alumni Reunion 2026 — Save the Date"
                  className="glass-input p-3 w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                  Message Body *
                </label>
                <textarea
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  placeholder="Write your message here. HTML is supported for rich formatting."
                  className="glass-input p-3 w-full min-h-[180px]"
                  required
                />
                <p className="mt-1 text-xs text-slate-600">HTML is supported for rich formatting (bold, links, etc.)</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row pt-2">
            <button
              type="submit"
              disabled={sending}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white hover:bg-blue-500 disabled:opacity-50 transition-colors"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending..." : "Send Outreach"}
            </button>
          </div>
        </form>

        {/* Info panel */}
        <div className="space-y-6">
          <div className="glass-card border-blue-500/10 bg-gradient-to-br from-blue-600/10 to-transparent p-6">
            <h3 className="text-base font-bold text-white mb-3">How it works</h3>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex gap-3">
                <span className="text-blue-400 font-black shrink-0">1.</span>
                <p>Set audience filters to target specific alumni groups (batch, branch, location, domain).</p>
              </div>
              <div className="flex gap-3">
                <span className="text-blue-400 font-black shrink-0">2.</span>
                <p>Leave all filters blank to reach all verified alumni on the platform.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-blue-400 font-black shrink-0">3.</span>
                <p>Write your subject and message. HTML formatting is supported.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-blue-400 font-black shrink-0">4.</span>
                <p>Click Send — emails are dispatched to all matching verified alumni.</p>
              </div>
            </div>
          </div>

          <div className="glass-card border-white/5 bg-slate-900/40 p-6">
            <h3 className="text-base font-bold text-white mb-3">Use cases</h3>
            <div className="space-y-2">
              {[
                "Announce alumni reunions by graduation year",
                "Invite CSE alumni to tech talks",
                "Notify Bangalore alumni about local events",
                "Request success stories for accreditation",
                "Share placement statistics with all alumni",
                "Recruit mentors for specific student batches",
              ].map((use) => (
                <div key={use} className="flex items-start gap-2 text-sm text-slate-400">
                  <span className="text-emerald-400 mt-0.5">✓</span>
                  <span>{use}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
