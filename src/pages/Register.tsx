import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import MITLogo from "../components/MITLogo";
import type { User } from "../types/platform";

export default function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    graduationYear: "",
    branch: "",
    rollNumber: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload: Record<string, unknown> = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };
      if (formData.role === "alumni") {
        if (formData.graduationYear) payload.graduationYear = Number(formData.graduationYear);
        if (formData.branch) payload.branch = formData.branch;
        if (formData.rollNumber) payload.rollNumber = formData.rollNumber;
      }
      const user = await api<User>("/api/auth/register", { method: "POST", json: payload });
      login(user);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/4 -right-20 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] animate-pulse delay-1000" />

      <div className="max-w-md w-full glass-card p-10 relative z-10 shadow-2xl shadow-violet-900/20 hover:shadow-violet-500/10 transition-shadow duration-500">
        <div className="text-center">
          <MITLogo className="mx-auto h-24 w-24 mb-8" />
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase">Alumni Network</h2>
          <p className="mt-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] italic">Smart Alumni Networking & Engagement</p>
        </div>

        {error && (
          <div className="mt-6 bg-red-500/10 text-red-400 p-3 rounded-xl text-xs font-bold border border-red-500/20 uppercase tracking-wide">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
            <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full glass-input p-3" placeholder="John Doe" />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Email Address</label>
            <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full glass-input p-3" placeholder="you@university.edu" />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Password</label>
            <input type="password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full glass-input p-3" placeholder="Min. 6 characters" />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">I am a</label>
            <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full glass-input p-3">
              <option value="student" className="bg-slate-900">Student</option>
              <option value="alumni" className="bg-slate-900">Alumni</option>
            </select>
          </div>

          {formData.role === "alumni" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Graduation Year</label>
                  <input type="number" value={formData.graduationYear} onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })} className="w-full glass-input p-3" placeholder="2022" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Branch</label>
                  <input type="text" value={formData.branch} onChange={(e) => setFormData({ ...formData, branch: e.target.value })} className="w-full glass-input p-3" placeholder="CSE" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Roll Number (for verification)</label>
                <input type="text" value={formData.rollNumber} onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })} className="w-full glass-input p-3" placeholder="4MH18CS001" />
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="w-full py-5 px-4 rounded-2xl shadow-xl text-[10px] font-black uppercase tracking-[0.2em] text-white bg-blue-600 hover:bg-blue-500 transition-all btn-glow shadow-blue-600/20 disabled:opacity-50 mt-2">
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <div className="text-center text-xs">
            <span className="text-slate-500">Already registered? </span>
            <Link to="/login" className="font-bold text-blue-400 hover:text-blue-300">Sign In</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
