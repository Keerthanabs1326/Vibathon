import { useAuth } from "../context/AuthContext";
import StudentDashboard from "./dashboards/StudentDashboard";
import AlumniDashboard from "./dashboards/AlumniDashboard";

export default function Dashboard() {
  const { user } = useAuth();

  if (user?.role === "student") return <StudentDashboard />;
  if (user?.role === "alumni") return <AlumniDashboard />;

  return <div className="p-8 text-slate-500">Access denied</div>;
}
