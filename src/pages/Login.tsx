import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import MITLogo from "../components/MITLogo";
import type { User } from "../types/platform";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api<User>("/api/auth/login", {
        method: "POST",
        json: { email, password },
      });
      login(data);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-950 px-4">
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] animate-pulse delay-1000" />

      <div className="max-w-md w-full glass-card p-10 relative z-10 shadow-2xl shadow-blue-900/20 hover:shadow-blue-500/10 transition-shadow duration-500">
        <div className="text-center">
          <MITLogo className="mx-auto h-24 w-24 mb-8" />
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase">Alumni Network</h2>
          <p className="mt-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] italic">
            Smart Alumni Networking & Engagement
          </p>
        </div>

        {error && (
          <div className="mt-6 bg-red-500/10 text-red-400 p-3 rounded-xl text-xs font-bold border border-red-500/20 uppercase tracking-wide">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full glass-input p-3"
              placeholder="you@university.edu"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full glass-input p-3"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 px-4 rounded-2xl shadow-xl text-[10px] font-black uppercase tracking-[0.2em] text-white bg-blue-600 hover:bg-blue-500 transition-all btn-glow shadow-blue-600/20 disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

          <div className="text-center text-xs pt-2">
            <span className="text-slate-500">New here? </span>
            <Link to="/register" className="font-bold text-blue-400 hover:text-blue-300">
              Create Account
            </Link>
          </div>
        </form>

        {/* Demo credentials hint */}
        <div className="mt-8 rounded-2xl border border-white/5 bg-white/5 p-4 space-y-2">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Demo Credentials</p>
          <div className="space-y-1 text-xs text-slate-400 font-mono">
            <p><span className="text-slate-300">Admin:</span> shreyassamz15@gmail.com / 152004</p>
            <p><span className="text-slate-300">Alumni:</span> alumni@alumni.edu / alumni123</p>
            <p><span className="text-slate-300">Student:</span> student@alumni.edu / student123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
