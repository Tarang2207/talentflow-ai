import React, { useState, useRef } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Candidate",
  });

  // Cursor spotlight state for the right auth panel
  const rightPanelRef = useRef(null);
  const [cursorPos, setCursorPos] = useState({ x: -500, y: -500 });
  const [cursorActive, setCursorActive] = useState(false);

  const { login, register, loading, error } = useAuthStore();
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const handleMouseMove = (e) => {
    if (!rightPanelRef.current) return;
    const rect = rightPanelRef.current.getBoundingClientRect();
    setCursorPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    if (!cursorActive) setCursorActive(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let result;

    if (isLogin) {
      result = await login(
        formData.email.trim().toLowerCase(),
        formData.password,
      );
    } else {
      result = await register({
        name: formData.name,
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role: formData.role ? formData.role.toLowerCase() : "candidate",
      });
    }

    if (result && result.success) {
      navigate("/", { replace: true });
    }
  };

  return (
    <div
      className={`min-h-screen grid grid-cols-1 lg:grid-cols-2 transition-colors duration-300 ${
        isDark ? "bg-[#0B0F19] text-slate-100" : "bg-[#FAFAFA] text-slate-900"
      }`}
    >
      {/* Self-contained Auth Page Keyframe Animations */}
      <style>{`
        @keyframes authFadeUp {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes authOrbFloat {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(16px, -14px) scale(1.07); }
        }
        @keyframes authGradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .auth-fade-up {
          opacity: 0;
          animation: authFadeUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .auth-delay-1 { animation-delay: 0.08s; }
        .auth-delay-2 { animation-delay: 0.18s; }
        .auth-delay-3 { animation-delay: 0.28s; }
        .auth-orb-1 { animation: authOrbFloat 9s ease-in-out infinite; }
        .auth-orb-2 { animation: authOrbFloat 11s ease-in-out infinite reverse; }
        .auth-gradient-text {
          background-size: 200% 200%;
          animation: authGradientShift 6s ease infinite;
        }
      `}</style>

      {/* Left Brand Hero Section */}
      <div
        className={`p-8 lg:p-16 hidden lg:flex flex-col justify-between relative overflow-hidden border-r transition-colors duration-300 ${
          isDark
            ? "bg-[#080B12] border-slate-800/80"
            : "bg-[#0B0F19] border-slate-900"
        }`}
      >
        {/* Ambient Animated Glow Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl auth-orb-1"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 w-96 h-96 rounded-full bg-emerald-500/15 blur-3xl auth-orb-2"
        />

        <Link
          to="/"
          className="auth-fade-up auth-delay-1 flex items-center space-x-3 z-10 w-fit group"
        >
          <div className="h-9 w-9 rounded-xl bg-[#4F46E5] flex items-center justify-center text-white font-black text-xl shadow-md group-hover:scale-105 transition-transform">
            🤖
          </div>
          <span className="text-white font-bold text-xl tracking-tight">
            TalentFlow AI
          </span>
        </Link>

        <div className="max-w-md z-10 my-auto space-y-6">
          <div className="auth-fade-up auth-delay-1 inline-flex items-center space-x-2 bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-semibold px-3 py-1.5 rounded-full">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>AI-Powered Hiring & Screening</span>
          </div>

          <h1 className="auth-fade-up auth-delay-2 text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
            Your next hire or your next role{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent auth-gradient-text">
              starts here.
            </span>
          </h1>

          <p className="auth-fade-up auth-delay-3 text-slate-400 text-base lg:text-lg leading-relaxed">
            Semantic resume matching and AI technical screening in one place.
          </p>
        </div>

        <div className="auth-fade-up auth-delay-3 text-slate-500 font-medium text-sm z-10">
          TalentFlow AI · Built for modern engineering teams
        </div>
      </div>

      {/* Right Auth Form Section */}
      <div
        ref={rightPanelRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setCursorActive(false)}
        className="flex flex-col items-center justify-center p-6 lg:p-12 relative overflow-hidden"
      >
        {/* Cursor-Following Radial Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
          style={{
            opacity: cursorActive ? 1 : 0,
            background: isDark
              ? `radial-gradient(460px circle at ${cursorPos.x}px ${cursorPos.y}px, rgba(99, 102, 241, 0.16), rgba(16, 185, 129, 0.06) 50%, transparent 75%)`
              : `radial-gradient(460px circle at ${cursorPos.x}px ${cursorPos.y}px, rgba(79, 70, 229, 0.08), rgba(16, 185, 129, 0.04) 50%, transparent 75%)`,
          }}
        />

        {/* Top-Right Action Bar: Theme Toggle + Back to Home Side-by-Side (No Overlap) */}
        <div className="auth-fade-up auth-delay-1 w-full lg:w-auto flex items-center justify-between lg:justify-end gap-3 lg:absolute lg:top-8 lg:right-8 mb-6 lg:mb-0 z-10">
          <Link to="/" className="flex items-center space-x-2 lg:hidden">
            <div className="h-8 w-8 rounded-xl bg-[#4F46E5] flex items-center justify-center text-white font-black text-base">
              🤖
            </div>
            <span className="font-bold text-base tracking-tight">
              TalentFlow AI
            </span>
          </Link>

          <div className="flex items-center gap-2.5 ml-auto">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => navigate("/")}
              className={`inline-flex items-center space-x-1.5 text-xs font-semibold border px-3.5 py-1.5 rounded-xl transition shadow-xs cursor-pointer ${
                isDark
                  ? "text-slate-200 hover:text-white bg-slate-900/90 hover:bg-slate-800 border-slate-700"
                  : "text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border-slate-200"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </button>
          </div>
        </div>

        {/* Auth Card with Smooth Entrance Animation */}
        <div
          className={`auth-fade-up auth-delay-2 relative z-10 w-full max-w-md p-8 lg:p-10 rounded-3xl border shadow-sm backdrop-blur-xs transition-colors duration-300 ${
            isDark
              ? "bg-slate-900/90 border-slate-800"
              : "bg-white/95 border-slate-100"
          }`}
        >
          <div className="mb-6">
            <h2
              className={`text-2xl font-bold tracking-tight ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              {isLogin ? "Welcome back" : "Create an account"}
            </h2>
            <p
              className={`text-sm mt-1 ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {isLogin
                ? "Sign in to access your AI hiring dashboard."
                : "Create an account to get started."}
            </p>
          </div>

          {/* Sign in / Register Switcher */}
          <div
            className={`p-1 rounded-2xl flex mb-6 ${
              isDark ? "bg-slate-800/90" : "bg-slate-100"
            }`}
          >
            <button
              type="button"
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2.5 text-sm rounded-xl transition-all duration-200 cursor-pointer ${
                isLogin
                  ? isDark
                    ? "bg-slate-950 text-white shadow-sm font-semibold"
                    : "bg-white text-slate-900 shadow-sm font-semibold"
                  : isDark
                    ? "text-slate-400 hover:text-slate-200 font-medium"
                    : "text-slate-500 hover:text-slate-900 font-medium"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2.5 text-sm rounded-xl transition-all duration-200 cursor-pointer ${
                !isLogin
                  ? isDark
                    ? "bg-slate-950 text-white shadow-sm font-semibold"
                    : "bg-white text-slate-900 shadow-sm font-semibold"
                  : isDark
                    ? "text-slate-400 hover:text-slate-200 font-medium"
                    : "text-slate-500 hover:text-slate-900 font-medium"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div
              className={`p-3 rounded-xl text-xs mb-4 border text-center font-medium ${
                isDark
                  ? "bg-rose-950/60 text-rose-300 border-rose-800/70"
                  : "bg-rose-50 text-rose-600 border-rose-100"
              }`}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                className={`block text-xs font-semibold mb-2 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                I am a
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, role: "Candidate" })
                  }
                  className={`py-2.5 px-4 rounded-xl text-sm transition-all duration-200 border cursor-pointer ${
                    formData.role === "Candidate"
                      ? "bg-[#4F46E5] text-white border-[#4F46E5] shadow-sm font-semibold"
                      : isDark
                        ? "bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800 font-medium"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-medium"
                  }`}
                >
                  Candidate
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, role: "Recruiter" })
                  }
                  className={`py-2.5 px-4 rounded-xl text-sm transition-all duration-200 border cursor-pointer ${
                    formData.role === "Recruiter"
                      ? "bg-[#4F46E5] text-white border-[#4F46E5] shadow-sm font-semibold"
                      : isDark
                        ? "bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800 font-medium"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-medium"
                  }`}
                >
                  Recruiter
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="auth-fade-up">
                <label
                  className={`block text-xs font-semibold mb-1 ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Jane Doe"
                  className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition ${
                    isDark
                      ? "bg-slate-800/90 border-slate-700 text-white placeholder-slate-500"
                      : "bg-white border-slate-200 text-slate-900"
                  }`}
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label
                className={`block text-xs font-semibold mb-1 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@company.com"
                className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition ${
                  isDark
                    ? "bg-slate-800/90 border-slate-700 text-white placeholder-slate-500"
                    : "bg-white border-slate-200 text-slate-900"
                }`}
                required
              />
            </div>

            <div>
              <label
                className={`block text-xs font-semibold mb-1 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition ${
                  isDark
                    ? "bg-slate-800/90 border-slate-700 text-white placeholder-slate-500"
                    : "bg-white border-slate-200 text-slate-900"
                }`}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 shadow-sm hover:shadow-md hover:shadow-indigo-500/20 text-sm disabled:opacity-50 mt-2 cursor-pointer group"
            >
              <span>{loading ? "Processing..." : "Continue"}</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
