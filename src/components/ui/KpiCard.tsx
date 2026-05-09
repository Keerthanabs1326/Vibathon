import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

const TONE = {
  blue: {
    icon: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    glow: "kpi-glow-blue",
    bar: "bg-blue-500",
  },
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    glow: "kpi-glow-emerald",
    bar: "bg-emerald-500",
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    glow: "kpi-glow-amber",
    bar: "bg-amber-500",
  },
  violet: {
    icon: "bg-violet-500/10 text-violet-300 border-violet-500/20",
    glow: "kpi-glow-violet",
    bar: "bg-violet-500",
  },
};

export default function KpiCard({
  label,
  value,
  icon,
  tone = "blue",
  suffix,
  sub,
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone?: keyof typeof TONE;
  suffix?: string;
  sub?: string;
}) {
  const t = TONE[tone];

  return (
    <div
      className={cn(
        "glass-card border-white/5 bg-slate-900/40 p-6 cursor-default transition-all duration-300",
        t.glow,
      )}
    >
      <div className="flex items-start justify-between">
        <div className={cn("rounded-2xl border p-3", t.icon)}>{icon}</div>
        <div className={cn("h-1.5 w-1.5 rounded-full mt-1 badge-pulse", t.bar)} />
      </div>
      <div className="mt-5">
        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">{label}</p>
        <h3 className="mt-1.5 text-3xl font-black italic tracking-tight text-white">
          {value}
          {suffix && <span className="ml-1 text-sm text-slate-500 font-bold not-italic">{suffix}</span>}
        </h3>
        {sub && <p className="mt-1 text-xs text-slate-600">{sub}</p>}
      </div>
    </div>
  );
}
