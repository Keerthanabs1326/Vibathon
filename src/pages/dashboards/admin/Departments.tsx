import React, { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { useToast } from "../../../context/ToastContext";

export default function Departments() {
  const { pushToast } = useToast();
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  useEffect(() => {
    void fetchDepartments();
  }, []);

  async function fetchDepartments() {
    setLoading(true);
    try {
      const data = await api<any[]>("/api/admin/departments");
      setDepartments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function createDepartment(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/admin/departments", {
        method: "POST",
        json: { name, code },
      });
      pushToast({ tone: "success", title: "Success", description: "Department created." });
      setName("");
      setCode("");
      await fetchDepartments();
    } catch (err: any) {
      pushToast({ tone: "error", title: "Error", description: err.message });
    }
  }

  async function deleteDepartment(id: string) {
    if (!confirm("Delete this department?")) return;
    try {
      await api(`/api/admin/departments/${id}`, { method: "DELETE" });
      pushToast({ tone: "success", title: "Success", description: "Department deleted." });
      await fetchDepartments();
    } catch (err: any) {
      pushToast({ tone: "error", title: "Error", description: err.message });
    }
  }

  if (loading) return <div className="p-8 text-slate-500 font-mono italic">Loading departments...</div>;

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col gap-2 md:flex-row md:items-center justify-between">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Departments</h2>
          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
            Manage Institution departments
          </p>
        </div>
      </div>

      <div className="glass-card border-white/5 bg-slate-900/40 p-6">
        <form onSubmit={createDepartment} className="flex gap-4 items-end mb-8">
          <div className="flex-1">
            <label className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 block mb-2">Department Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="Computer Science"
            />
          </div>
          <div>
            <label className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 block mb-2">Code</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-32 bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors uppercase"
              placeholder="CSE"
            />
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest px-6 py-3.5 rounded-xl transition-colors">
            + Add Department
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-white/5 bg-white/5 text-[10px] font-black uppercase tracking-[0.22em] text-slate-600">
              <tr>
                <th className="px-4 py-4">Name</th>
                <th className="px-4 py-4">Code</th>
                <th className="px-4 py-4">Created</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {departments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm italic text-slate-500">
                    No departments found.
                  </td>
                </tr>
              ) : (
                departments.map(d => (
                  <tr key={d.id} className="hover:bg-white/5">
                    <td className="px-4 py-4 text-sm font-bold text-white">{d.name}</td>
                    <td className="px-4 py-4">
                      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs font-black text-slate-300">
                        {d.code}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-400">{new Date(d.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-4 text-right">
                      <button onClick={() => deleteDepartment(d.id)} className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
