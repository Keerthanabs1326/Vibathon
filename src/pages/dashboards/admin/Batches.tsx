import React, { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { useToast } from "../../../context/ToastContext";
import Select from "../../../components/ui/Select";

export default function Batches() {
  const { pushToast } = useToast();
  const [batches, setBatches] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [deptId, setDeptId] = useState("");
  const [startYear, setStartYear] = useState("");
  const [endYear, setEndYear] = useState("");

  useEffect(() => {
    void fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [batchesData, deptsData] = await Promise.all([
        api<any[]>("/api/admin/batches"),
        api<any[]>("/api/admin/departments"),
      ]);
      setBatches(batchesData);
      setDepartments(deptsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function createBatch(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/admin/batches", {
        method: "POST",
        json: { departmentId: deptId, startYear: parseInt(startYear), endYear: parseInt(endYear) },
      });
      pushToast({ tone: "success", title: "Success", description: "Batch created." });
      await fetchData();
    } catch (err: any) {
      pushToast({ tone: "error", title: "Error", description: err.message });
    }
  }

  async function deleteBatch(id: string) {
    if (!confirm("Delete this batch?")) return;
    try {
      await api(`/api/admin/batches/${id}`, { method: "DELETE" });
      pushToast({ tone: "success", title: "Success", description: "Batch deleted." });
      await fetchData();
    } catch (err: any) {
      pushToast({ tone: "error", title: "Error", description: err.message });
    }
  }

  if (loading) return <div className="p-8 text-slate-500 font-mono italic">Loading batches...</div>;

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col gap-2 md:flex-row md:items-center justify-between">
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Batches</h2>
          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
            Manage student batches and semester promotions
          </p>
        </div>
      </div>

      <div className="glass-card border-white/5 bg-slate-900/40 p-6">
        <form onSubmit={createBatch} className="flex gap-4 items-end mb-8">
          <div className="flex-1">
            <label className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 block mb-2">Department</label>
            <Select
              required
              value={deptId}
              onChange={(val) => setDeptId(val)}
              placeholder="Select Department"
              options={departments.map(d => ({ value: d.id, label: d.name }))}
            />
          </div>
          <div>
            <label className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 block mb-2">Start Year</label>
            <input
              type="number"
              required
              value={startYear}
              onChange={(e) => setStartYear(e.target.value)}
              className="w-28 bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="2023"
            />
          </div>
          <div>
            <label className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 block mb-2">End Year</label>
            <input
              type="number"
              required
              value={endYear}
              onChange={(e) => setEndYear(e.target.value)}
              className="w-28 bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="2027"
            />
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest px-6 py-3.5 rounded-xl transition-colors">
            + Create Batch
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-white/5 bg-white/5 text-[10px] font-black uppercase tracking-[0.22em] text-slate-600">
              <tr>
                <th className="px-4 py-4">Batch</th>
                <th className="px-4 py-4">Department</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {batches.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm italic text-slate-500">
                    No batches found.
                  </td>
                </tr>
              ) : (
                batches.map(b => {
                  const dept = departments.find(d => d.id === b.departmentId);
                  return (
                    <tr key={b.id} className="hover:bg-white/5">
                      <td className="px-4 py-4 text-sm font-bold text-white">{b.startYear}-{b.endYear}</td>
                      <td className="px-4 py-4">
                        <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs font-black text-slate-300">
                          {dept?.code || "N/A"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`rounded-xl border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${b.status === "active" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-slate-500/10 border-slate-500/20 text-slate-400"}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right space-x-4">
                        <button onClick={() => deleteBatch(b.id)} className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400">
                          Delete
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
