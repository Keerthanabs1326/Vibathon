import { cn } from "../../lib/utils";

export default function StatusBadge({ value }: { value: string }) {
  const tone = getTone(value);

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest",
        tone,
      )}
    >
      {value}
    </span>
  );
}

function getTone(value: string) {
  const key = value.toLowerCase();
  if (key === "approved" || key === "selected") return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";
  if (key === "pending" || key === "shortlisted") return "border-amber-500/20 bg-amber-500/10 text-amber-300";
  if (key === "interview") return "border-blue-500/20 bg-blue-500/10 text-blue-300";
  if (key === "rejected") return "border-red-500/20 bg-red-500/10 text-red-300";
  return "border-white/10 bg-white/5 text-slate-300";
}
