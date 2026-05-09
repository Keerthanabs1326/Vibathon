import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, FileSpreadsheet, UploadCloud } from "lucide-react";
import { api } from "../../../lib/api";
import { useToast } from "../../../context/ToastContext";
import Select from "../../../components/ui/Select";

export default function StudentBulkUpload() {
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deptId, setDeptId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ successCount: number; errors: string[] } | null>(null);

  useEffect(() => {
    Promise.all([api<any[]>("/api/admin/batches"), api<any[]>("/api/admin/departments")])
      .then(([b, d]) => { setBatches(b.filter((x: any) => x.status === "active")); setDepartments(d); })
      .finally(() => setLoading(false));
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !deptId || !batchId) {
      pushToast({ tone: "error", title: "Error", description: "All fields and file are required." });
      return;
    }
    setUploading(true);
    setResult(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("departmentId", deptId);
    formData.append("batchId", batchId);
    try {
      const response = await fetch("/api/admin/students/upload", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload failed");
      setResult(data);
      if (data.errors.length === 0) {
        pushToast({ tone: "success", title: "Success", description: `Uploaded ${data.successCount} students.` });
        setTimeout(() => navigate("/admin/students"), 2000);
      } else {
        pushToast({ tone: "warning", title: "Partial Success", description: `${data.successCount} uploaded, ${data.errors.length} errors.` });
      }
    } catch (err: any) {
      pushToast({ tone: "error", title: "Upload failed", description: err.message });
    } finally {
      setUploading(false);
    }
  }

  if (loading) return <div className="p-8 text-slate-500 font-mono italic">Loading...</div>;

  return (
    <div className="space-y-8 max-w-3xl">
      <Link to="/admin/students" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Students
      </Link>
      <div>
        <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">Bulk Upload Students</h2>
        <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Onboard students via Excel and send welcome emails</p>
      </div>
      <div className="glass-card border-white/5 bg-slate-900/40 p-8">
        <div className="mb-8 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 flex gap-4">
          <FileSpreadsheet className="w-8 h-8 text-blue-400 shrink-0" />
          <div className="text-sm text-slate-300">
            <p className="font-bold text-white mb-1">Excel Format Required</p>
            <p>Columns: <strong className="text-slate-300">Name</strong>, <strong className="text-slate-300">Email</strong>, <strong className="text-slate-300">USN</strong></p>
          </div>
        </div>
        <form onSubmit={handleUpload} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 block mb-2">Department</label>
              <Select required value={deptId} onChange={setDeptId} placeholder="Select Department" options={departments.map((d) => ({ value: d.id, label: d.name }))} />
            </div>
            <div>
              <label className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 block mb-2">Batch</label>
              <Select required value={batchId} onChange={setBatchId} placeholder="Select Batch" options={batches.filter((b) => !deptId || b.departmentId === deptId).map((b) => ({ value: b.id, label: `${b.startYear}-${b.endYear}` }))} />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 block mb-2">Excel File (.xlsx)</label>
            <div className="relative border-2 border-dashed border-white/10 rounded-xl p-8 hover:border-blue-500/50 transition-colors bg-slate-950/50 text-center">
              <input type="file" required accept=".xlsx,.xls" onChange={(e) => setFile(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <UploadCloud className="w-10 h-10 text-slate-500 mx-auto mb-4" />
              <p className="text-sm font-bold text-white">{file ? file.name : "Click or drag to upload"}</p>
            </div>
          </div>
          <button type="submit" disabled={uploading} className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[10px] font-black uppercase tracking-widest px-6 py-4 rounded-xl transition-colors">
            {uploading ? "Processing..." : "Upload & Provision Accounts"}
          </button>
        </form>
        {result && (
          <div className="mt-8 p-6 rounded-xl border border-white/5 bg-slate-950/80 space-y-4">
            <div className="flex gap-4 text-xs font-black uppercase tracking-widest">
              <span className="text-emerald-400">{result.successCount} Successful</span>
              <span className="text-red-400">{result.errors.length} Failed</span>
            </div>
            {result.errors.length > 0 && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 max-h-48 overflow-y-auto">
                <ul className="list-disc pl-4 text-xs text-red-300 space-y-1">
                  {result.errors.map((err, i) => <li key={i}>{err}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
