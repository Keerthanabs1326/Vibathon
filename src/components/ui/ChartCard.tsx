import type { ReactNode } from "react";

export default function ChartCard({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`glass-card border-white/5 bg-slate-900/40 p-6 transition-all duration-300 hover:border-blue-500/20 hover:shadow-[0_0_32px_rgba(59,130,246,0.1)] ${className ?? ""}`}
    >
      <div className="mb-6">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        {subtitle && (
          <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-600">
            {subtitle}
          </p>
        )}
      </div>
      <div className="h-72">{children}</div>
    </div>
  );
}
