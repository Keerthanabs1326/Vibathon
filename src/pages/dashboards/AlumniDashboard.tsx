import { useEffect, useState } from "react";
import { BookOpen, Briefcase, Calendar, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip } from "recharts";
import ActivityTimeline from "../../components/ui/ActivityTimeline";
import ChartCard from "../../components/ui/ChartCard";
import KpiCard from "../../components/ui/KpiCard";
import { api } from "../../lib/api";
import type { DashboardOverview, EventItem } from "../../types/platform";

const PIE_COLORS = ["#f59e0b", "#10b981", "#ef4444", "#3b82f6"];

export default function AlumniDashboard() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<DashboardOverview>("/api/dashboard/overview")
      .then(setOverview)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !overview) return <div className="p-8 text-slate-500 font-mono italic">Loading dashboard...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase italic tracking-tighter text-white">Alumni Dashboard</h2>
        <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
          Manage mentorship requests, opportunities, and events
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Pending Requests" value={overview.kpis.mentorshipRequests || 0} icon={<Users className="h-5 w-5" />} tone="amber" />
        <KpiCard label="Active Mentorships" value={overview.kpis.activeMentorships || 0} icon={<BookOpen className="h-5 w-5" />} tone="emerald" />
        <KpiCard label="Sessions Completed" value={overview.kpis.completedSessions || 0} icon={<Calendar className="h-5 w-5" />} tone="violet" />
        <KpiCard label="Opportunities Posted" value={overview.kpis.opportunitiesPosted || 0} icon={<Briefcase className="h-5 w-5" />} />
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.35fr_0.95fr]">
        <div className="space-y-8">
          {(overview.charts.mentorshipStatus || []).length > 0 && (
            <ChartCard title="Mentorship Pipeline" subtitle="Request status breakdown">
              <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                <PieChart>
                  <Pie data={overview.charts.mentorshipStatus} dataKey="value" nameKey="name" innerRadius={75} outerRadius={110} paddingAngle={6}>
                    {(overview.charts.mentorshipStatus || []).map((entry, index) => (
                      <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 16 }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          <ActivityTimeline items={overview.timeline || []} />
        </div>

        <div className="space-y-8">
          <div className="glass-card border-white/5 bg-slate-900/40 p-6">
            <h3 className="text-lg font-bold text-white">Upcoming Events</h3>
            <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-600">Your scheduled events</p>
            <div className="mt-5 space-y-4">
              {(overview.events || []).length === 0 ? (
                <p className="text-sm italic text-slate-500">No upcoming events.</p>
              ) : (
                (overview.events || []).map((event: EventItem) => (
                  <div key={event.id} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                    <p className="text-sm font-bold text-white">{event.title}</p>
                    <p className="mt-1 text-xs text-slate-400">{event.rsvpCount || 0} attending</p>
                    <p className="mt-2 text-xs text-slate-500">{new Date(event.date).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="glass-card border-violet-500/10 bg-gradient-to-br from-violet-600/15 to-transparent p-6">
            <h3 className="text-lg font-bold text-white">Quick Actions</h3>
            <div className="mt-4 space-y-3">
              <Link to="/mentorships" className="block rounded-xl bg-violet-600 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white text-center hover:bg-violet-500 transition-colors">
                Manage Mentorship Requests
              </Link>
              <Link to="/opportunities" className="block rounded-xl bg-white/10 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white text-center hover:bg-white/20 transition-colors">
                Post an Opportunity
              </Link>
              <Link to="/events" className="block rounded-xl bg-white/10 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white text-center hover:bg-white/20 transition-colors">
                Schedule an Event
              </Link>
              <Link to="/profile" className="block rounded-xl bg-white/10 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white text-center hover:bg-white/20 transition-colors">
                Update Alumni Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
