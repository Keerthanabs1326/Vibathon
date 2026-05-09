import { useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../../lib/api";
import { useToast } from "../../../context/ToastContext";
import type { AdminStudentProfile } from "../../../types/platform";

export default function StudentManagement() {
  const { pushToast } = useToast();
  const [students, setStudents] = useState<AdminStudentProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { void fetchStudents(); }, []);

  async function fetchStudents() {
    setLoading(true);
    try {
      const users = await api<AdminStudentProfile[]>("/api/alumni"); // reuse alumni endpoint pattern
      // Actually fetch students via admin endpoint
      const data = await fetch("/api/admin/student-profiles").then((r) => r.json()).catch(() => []);
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function toggleStatus(id: string, currentStatus: string) {
    const newStatus = currentStatus === "onboarded" ? "pending" : "onboarded";
    try {
      await api(`/api/admin/students/${id}/status`, { method: "PUT", json: { status: newStatus } });
      pushToast({ tone: "success", title: "Success", description: "Status updated." });
      await fetchStudents();
    } catch (err: any) {
      pushToast({ tone: "error", title: "Error", description: err.message });
    }
  }

  async function deleteStudent(id: string) {
    if (!confirm("Permanently delete this student account?")) return;
    try {
      await api(`/api/admin/students/${id}`, { method: "DELETE" });
      pushToast({ tone: "success", title: "Deleted", description: "Student account removed." });
      await fetchStudents();
    } catch (err: any) {
      pushToast({ tone: "error", title: "Error", description: err.message });
    }
  }

  if (loading) return <div className="p-8 text-slate-500 font-mono italic">Loading students...</div>;

  return (
    <div className="space-y-8 max-w-7xl">
      <div className="flex flex-col gap-4 md:flex-row md:items-end justify-between">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Students</h2>
          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Manage student accounts and onboarding status</p>
        </div>
        <Link to="/admin/students/upload" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-3 rounded-xl transition-colors">
          <Upload className="w-4 h-4" /> Bulk Upload
        </Link>
      </div>

      <div className="glass-card border-white/5 bg-slate-900/40 p-6 overflow-x-auto">
        <table className="w-full text-left min-w-[700px]">
          <thead className="border-b border-white/5 bg-white/5 text-[10px] font-black uppercase tracking-[0.22em] text-slate-600">
            <tr>
              <th className="px-4 py-4">Student</th>
              <th className="px-4 py-4">Branch / CGPA</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {students.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-sm italic text-slate-500">No students found.</td></tr>
            ) : (
              students.map((s) => (
                <tr key={s.id} className="hover:bg-white/5">
                  <td className="px-4 py-4">
                    <p className="text-sm font-bold text-white">{s.name}</p>
                    <p className="text-xs text-slate-400 mt-1">{s.email}</p>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-400">
                    <p>{s.branch || "N/A"}</p>
                    <p className="mt-1">CGPA {s.cgpa ?? "N/A"}</p>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      onClick={() => toggleStatus(s.userId || s.id, s.onboardingStatus || "pending")}
                      className={`rounded-xl border px-3 py-1 text-[10px] font-black uppercase tracking-widest transition-colors ${s.onboardingStatus === "onboarded" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20" : "bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20"}`}
                    >
                      {s.onboardingStatus || "pending"}
                    </button>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button onClick={() => deleteStudent(s.userId || s.id)} className="text-slate-500 hover:text-red-400 transition-colors">
                      <Trash2 className="w-5 h-5 ml-auto" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
