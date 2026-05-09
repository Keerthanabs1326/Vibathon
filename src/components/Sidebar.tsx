import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, UserCircle, LogOut, Calendar, Briefcase, BookOpen, Star, BarChart2, Mail, MessageSquare } from "lucide-react";
import MITLogo from "./MITLogo";
import { useAuth } from "../context/AuthContext";
import { cn } from "../lib/utils";
import { motion } from "motion/react";

export default function Sidebar({ isOpen, setIsOpen }: { isOpen?: boolean; setIsOpen?: (v: boolean) => void }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const studentMenuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Alumni Directory", path: "/alumni", icon: Users },
    { name: "Mentorships", path: "/mentorships", icon: BookOpen },
    { name: "Opportunities", path: "/opportunities", icon: Briefcase },
    { name: "Events", path: "/events", icon: Calendar },
    { name: "Messages", path: "/messages", icon: MessageSquare },
    { name: "Success Stories", path: "/success-stories", icon: Star },
    { name: "Profile", path: "/profile", icon: UserCircle },
  ];

  const alumniMenuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Mentorships", path: "/mentorships", icon: BookOpen },
    { name: "Opportunities", path: "/opportunities", icon: Briefcase },
    { name: "Events", path: "/events", icon: Calendar },
    { name: "Messages", path: "/messages", icon: MessageSquare },
    { name: "Success Stories", path: "/success-stories", icon: Star },
    { name: "Profile", path: "/profile", icon: UserCircle },
  ];

  const adminMenuItems = [
    { name: "Overview", path: "/admin", icon: LayoutDashboard },
    { name: "Alumni", path: "/alumni", icon: Users },
    { name: "Students", path: "/admin/students", icon: UserCircle },
    { name: "Departments", path: "/admin/departments", icon: BookOpen },
    { name: "Batches", path: "/admin/batches", icon: Calendar },
    { name: "Events", path: "/events", icon: Calendar },
    { name: "Reports", path: "/admin/reports", icon: BarChart2 },
    { name: "Outreach", path: "/admin/outreach", icon: Mail },
    { name: "Messages", path: "/messages", icon: MessageSquare },
  ];

  const menuItems =
    user?.role?.toLowerCase() === "admin"
      ? adminMenuItems
      : user?.role?.toLowerCase() === "alumni"
      ? alumniMenuItems
      : studentMenuItems;

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden" onClick={() => setIsOpen?.(false)} />
      )}
      <div className={cn(
        "w-72 h-full bg-slate-950/90 md:bg-slate-950/40 backdrop-blur-3xl border-r border-white/5 z-50 flex flex-col fixed md:relative transition-[transform,margin] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] shrink-0 overflow-y-auto overflow-x-hidden custom-scrollbar will-change-transform",
        isOpen ? "translate-x-0 ml-0" : "-translate-x-full md:-ml-72",
      )}>
        <div className="absolute right-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-blue-500/20 to-transparent" />

        <div className="p-10 flex flex-col gap-10">
          <div className="flex items-center gap-4 group">
            <MITLogo className="w-12 h-12" />
            <div>
              <span className="text-xl font-black tracking-tighter text-white block leading-none italic uppercase">Alumni Network</span>
              <span className="text-[9px] font-black tracking-[0.35em] text-blue-500 block mt-1 uppercase opacity-60">
                {user?.role?.toLowerCase() === "admin" ? "Institution Admin" : user?.role?.toLowerCase() === "alumni" ? "Alumni Portal" : "Student Portal"}
              </span>
            </div>
          </div>

          <nav className="space-y-3">
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em] ml-4 mb-4">Navigation</p>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => { if (window.innerWidth <= 768) setIsOpen?.(false); }}
                  className={cn(
                    "flex items-center space-x-4 px-5 py-4 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all relative group",
                    isActive
                      ? "bg-white/5 text-white border border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)]"
                      : "text-slate-500 hover:text-slate-200 border border-transparent hover:bg-white/5",
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute left-0 w-1 h-4 bg-blue-500 rounded-full"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <Icon className={cn("h-4 w-4 transition-colors", isActive ? "text-blue-500" : "group-hover:text-white")} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-8 space-y-6">
          <div className="bg-gradient-to-br from-blue-600/10 to-transparent p-6 rounded-3xl border border-blue-500/10 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-20 transition-opacity">
              <Star className="h-20 w-20 text-blue-400" />
            </div>
            <p className="text-[10px] font-black text-white italic tracking-tight mb-1">Smart Alumni Network</p>
            <p className="text-[9px] text-slate-500 font-bold leading-relaxed mb-4 uppercase tracking-tighter">
              {user?.role === "alumni" ? "Mentorship, opportunities, and events enabled." : "Connect with alumni for mentorship and career guidance."}
            </p>
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="w-3/4 h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
            </div>
          </div>

          <button
            onClick={logout}
            className="flex items-center justify-center space-x-3 px-6 py-4 w-full text-[11px] font-black text-white bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 uppercase tracking-[0.2em] rounded-2xl transition-all group"
          >
            <LogOut className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
}
