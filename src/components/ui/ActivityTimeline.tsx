import type { ActivityItem } from "../../types/platform";

const ENTITY_COLORS: Record<string, string> = {
  mentorship: "bg-blue-400",
  opportunity: "bg-violet-400",
  event: "bg-amber-400",
  profile: "bg-emerald-400",
  system: "bg-slate-400",
};

export default function ActivityTimeline({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return (
      <div className="glass-card border-dashed border-white/10 bg-slate-900/30 p-8 text-sm italic text-slate-500 text-center">
        No recent activity yet.
      </div>
    );
  }

  return (
    <div className="glass-card border-white/5 bg-slate-900/40 p-6 transition-all duration-300 hover:border-blue-500/15 hover:shadow-[0_0_24px_rgba(59,130,246,0.08)]">
      <h3 className="mb-6 text-lg font-bold text-white">Activity Timeline</h3>
      <div className="space-y-5">
        {items.map((item, i) => {
          const dot = ENTITY_COLORS[item.entityType] ?? "bg-blue-400";
          return (
            <div key={item.id} className="flex gap-4 group">
              <div className="mt-1 flex flex-col items-center">
                <div
                  className={`h-2.5 w-2.5 rounded-full ${dot} ring-2 ring-slate-900 group-hover:ring-slate-800 transition-all`}
                />
                {i < items.length - 1 && (
                  <div className="mt-2 h-full w-px bg-gradient-to-b from-white/10 to-transparent" />
                )}
              </div>
              <div className="pb-2 flex-1 min-w-0">
                <p className="text-sm text-white leading-snug">
                  <span className="font-bold">{item.actorName}</span>{" "}
                  <span className="text-slate-300">{item.message}</span>
                </p>
                <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-600">
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
