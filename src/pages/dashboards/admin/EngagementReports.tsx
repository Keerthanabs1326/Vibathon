import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, BookOpen, Briefcase, Download, TrendingUp, Users } from "lucide-react";
import ChartCard from "../../../components/ui/ChartCard";
import KpiCard from "../../../components/ui/KpiCard";
import { api } from "../../../lib/api";
import { useToast } from "../../../context/ToastContext";

interface EngagementStats {
  totalAlumni: number;
  verifiedAlumni: number;
  totalMentorships: number;
  acceptedMentorships: number;
  completedMentorships: number;
  totalOpportunities: number;
  openOpportunities: number;
  byDomain: { name: string; value: number }[];
  byBatch: { name: string; value: number }[];
}

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899", "#84cc16"];

export default function EngagementReports() {
  const { pushToast } = useToast();
  const [stats, setStats] = useState<EngagementStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<EngagementStats>("/api/admin/alumni/engagement")
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  async function downloadReport() {
    try {
      const response = await fetch("/api/admin/alumni/export");
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `alumni-report-${new Date().toISOString().slice(0, 10)}.xls`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      pushToast({ tone: "success", title: "Report downloaded", description: "Alumni data exported successfully." });
    } catch {
      pushToast({ tone: "error", title: "Download failed", description: "Could not export report." });
    }
  }

  if (loading || !stats) {
    return <div className="p-8 text-slate-500 font-mono italic">Loading engagement reports...</div>;
  }

  const verificationRate = stats.totalAlumni > 0
    ? Math.round((stats.verifiedAlumni / stats.totalAlumni) * 100)
    : 0;

  const mentorshipCompletionRate = stats.acceptedMentorships > 0
    ? Math.round((stats.completedMentorships / stats.acceptedMentorships) * 100)
    : 0;

  const mentorshipStatusData = [
    { name: "Completed", value: stats.completedMentorships },
    { name: "Active", value: stats.acceptedMentorships - stats.completedMentorships },
    { name: "Other", value: stats.totalMentorships - stats.acceptedMentorships },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase italic tracking-tighter text-white">
            Engagement Reports
          </h2>
          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
            Alumni engagement metrics for accreditation and institutional rankings
          </p>
        </div>
        <button
          onClick={downloadReport}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-black uppercase tracking-widest px-4 py-3 rounded-xl transition-colors"
        >
          <Download className="h-4 w-4" /> Download Full Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Alumni"
          value={stats.totalAlumni}
          icon={<Users className="h-5 w-5" />}
        />
        <KpiCard
          label="Verification Rate"
          value={verificationRate}
          suffix="%"
          icon={<Award className="h-5 w-5" />}
          tone="emerald"
        />
        <KpiCard
          label="Total Mentorships"
          value={stats.totalMentorships}
          icon={<BookOpen className="h-5 w-5" />}
          tone="violet"
        />
        <KpiCard
          label="Completion Rate"
          value={mentorshipCompletionRate}
          suffix="%"
          icon={<TrendingUp className="h-5 w-5" />}
          tone="amber"
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="glass-card border-white/5 bg-slate-900/40 p-5 flex items-center gap-4">
          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-300">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Verified Alumni</p>
            <p className="text-2xl font-black text-white">{stats.verifiedAlumni}</p>
            <p className="text-xs text-slate-500">of {stats.totalAlumni} total</p>
          </div>
        </div>
        <div className="glass-card border-white/5 bg-slate-900/40 p-5 flex items-center gap-4">
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-emerald-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Completed Sessions</p>
            <p className="text-2xl font-black text-white">{stats.completedMentorships}</p>
            <p className="text-xs text-slate-500">of {stats.acceptedMentorships} accepted</p>
          </div>
        </div>
        <div className="glass-card border-white/5 bg-slate-900/40 p-5 flex items-center gap-4">
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3 text-amber-300">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Open Opportunities</p>
            <p className="text-2xl font-black text-white">{stats.openOpportunities}</p>
            <p className="text-xs text-slate-500">of {stats.totalOpportunities} posted</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        {stats.byDomain.length > 0 && (
          <ChartCard title="Alumni by Domain" subtitle="Distribution across professional domains">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={stats.byDomain} layout="vertical" margin={{ left: 16 }}>
                <XAxis type="number" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={120}
                />
                <Tooltip
                  contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 16 }}
                />
                <Bar dataKey="value" radius={[0, 10, 10, 0]}>
                  {stats.byDomain.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {stats.byBatch.length > 0 && (
          <ChartCard title="Alumni by Graduation Year" subtitle="Batch-wise alumni distribution">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={stats.byBatch}>
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 16 }}
                />
                <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                  {stats.byBatch.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {mentorshipStatusData.length > 0 && (
          <ChartCard title="Mentorship Outcomes" subtitle="Session completion and engagement">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <PieChart>
                <Pie
                  data={mentorshipStatusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={5}
                >
                  {mentorshipStatusData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 16 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* Summary for accreditation */}
        <div className="glass-card border-white/5 bg-slate-900/40 p-6">
          <h3 className="text-lg font-bold text-white mb-1">Accreditation Summary</h3>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-5">
            Key metrics for institutional ranking reports
          </p>
          <div className="space-y-4">
            {[
              { label: "Alumni Registered", value: stats.totalAlumni, note: "Total alumni accounts" },
              { label: "Identity Verified", value: `${stats.verifiedAlumni} (${verificationRate}%)`, note: "Verified via roll number & batch" },
              { label: "Mentorship Sessions", value: stats.totalMentorships, note: "Student-alumni connections" },
              { label: "Sessions Completed", value: `${stats.completedMentorships} (${mentorshipCompletionRate}%)`, note: "Successful mentorship outcomes" },
              { label: "Opportunities Posted", value: stats.totalOpportunities, note: "Jobs, internships, referrals" },
              { label: "Active Opportunities", value: stats.openOpportunities, note: "Currently open for students" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 rounded-2xl border border-white/5 bg-white/5 px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-white">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.note}</p>
                </div>
                <p className="text-lg font-black text-blue-300 shrink-0">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
