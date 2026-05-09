import React from "react";
import { cn } from "../lib/utils";
import mitLogo from "../assets/mit-logo.jpg";

export default function MITLogo({ className }: { className?: string }) {
  return (
    <div className={cn("relative group transition-transform hover:scale-110", className)}>
      <div className="absolute inset-0 rounded-[1.75rem] bg-orange-500/25 blur-xl opacity-60 transition-opacity group-hover:opacity-90"></div>
      <div className="relative h-full w-full overflow-hidden rounded-[1.75rem] border border-white/20 bg-white/95 p-1 shadow-2xl shadow-blue-950/40">
        <img
          src={mitLogo}
          alt="Maharaja Institute of Technology Mysore logo"
          className="h-full w-full rounded-[1.35rem] object-cover"
        />
      </div>
    </div>
  );
}
