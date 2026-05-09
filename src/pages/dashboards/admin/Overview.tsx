import { useEffect, useState } from "react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BookOpen, CheckCircle2, Download, Users } from "lucide-react";
import ActivityTimeline from "../../../components/ui/ActivityTimeline";
import ChartCard from "../../../components/ui/ChartCard";
import KpiCard from "../../../components/ui/KpiCard";
import { useToast } from "../../../context/ToastContext";
import { api } from "../../../lib/api";
import type { AlumniProfile, DashboardOverview } from "../../../types/platform";

const COLORS = ["#f59e0b", "#10b981", "#ef4444", "#3b82f6", "#8b5cf6"];

export default function AdminOverview() {
  const { pushToast } = useToast();
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [pendingAlumni, setPendingAlumni] = useState<AlumniProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { void refresh(); }, []);

  async function refresh() {
    setLoading(true);
    try {
      const data = await api<DashboardOverview>("/api/dashboard/overview");
      setOverview(data);
      // Fetch unverified alumni
      const allAlumni = await api<AlumniProfile[]>("/api/alumni");
      setPendingAlumni(allAlumni.filter((a) => !a.isVerified));
    } finally {
      setLoading(false);
    }
  }

  async function verifyAlumni(alumniId: string) {
    try {
      await api(`/api/admin/alumni/${alumniId}/verify`, { method: "POST" });
      pushToast({ tone: "success", title: "Alumni verified", description: "The alumni profile is now publicly visible." });
      await refresh();
    } catch (error) {
      pushToast({ tone: "error", title: "Failed", description: error instanceof Error ? error.message : "Could not verify." });
    }
  }

  async function downloadAlumni() {
    try {
      const response = await fetch("/api/admin/alumni/export");
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `alumni-${new Date().toISOString().slice(0, 10)}.xls`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      pushToast({ tone: "error", title: "Download failed", description: error instanceof Error ? error.message : "Could not export." });
    }
  }

  if (loading || !overview) return <div className="p-8 text-slate-500 font-mono italic">Loading admin dashboard...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase italic tracking-tighter text-white">Admin Dashboard</h2>
          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
            Alumni verification, engagement analytics, and platform governance
          </p>
        </div>
        <button onClick={downloadAlumni} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-black uppercase tracking-widest px-4 py-3 rounded-xl transition-colors">
          <Download className="h-4 w-4" /> Export Alumni
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Users" value={overview.kpis.totalUsers || 0} icon={<Users className="h-5 w-5" />} />
        <KpiCard label="Total Alumni" value={overview.kpis.totalAlumni || 0} icon={<BookOpen className="h-5 w-5" />} tone="violet" />
        <KpiCard label="Pending Verifications" value={overview.kpis.pendingVerifications || 0} icon={<CheckCircle2 className="h-5 w-5" />} tone="amber" />
        <KpiCard label="Total Mentorships" value={overview.kpis.totalMentorships || 0} icon={<Users className="h-5 w-5" />} tone="emerald" />
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        {(overview.charts.mentorshipStatus || []).length > 0 && (
          <ChartCard title="Mentorship Status" subtitle="Platform-wide mentorship health">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <PieChart>
                <Pie data={overview.charts.mentorshipStatus} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={5}>
                  {(overview.charts.mentorshipStatus || []).map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 16 }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {(overview.charts.opportunitiesByType || []).length > 0 && (
          <ChartCard title="Opportunities by Type" subtitle="Alumni-posted opportunities breakdown">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={overview.charts.opportunitiesByType}>
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 16 }} />
                <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                  {(overview.charts.opportunitiesByType || []).map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.05fr_0.95fr]">
        {/* Pending Alumni Verifications */}
        <div className="glass-card border-white/5 bg-slate-900/40 p-6">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-white">Pending Alumni Verifications</h3>
            <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-600">
              Verify alumni identity using roll number and graduation year
            </p>
          </div>
          <div className="space-y-4">
            {pendingAlumni.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-6 text-sm italic text-slate-500">
                No pending verifications. All alumni are verified.
              </div>
            ) : (
              pendingAlumni.map((a) => (
                <div key={a.id} className="glass-card border-white/5 bg-white/5 p-5 cursor-default">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-base font-bold text-white">{a.name}</p>
                      <p className="mt-1 text-sm text-slate-400">{a.email}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Batch {a.graduationYear} • {a.branch}
                        {a.rollNumber ? ` • Roll: ${a.rollNumber}` : ""}
                      </p>
                      {a.currentCompany && (
                        <p className="mt-1 text-xs text-slate-500">{a.currentRole} @ {a.currentCompany}</p>
                      )}
                    </div>
                    <button
                      onClick={() => verifyAlumni(a.id)}
                      className="rounded-xl bg-emerald-600 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white hover:bg-emerald-500 transition-colors"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <ActivityTimeline items={overview.timeline || []} />
      </div>
    </div>
  );
}
