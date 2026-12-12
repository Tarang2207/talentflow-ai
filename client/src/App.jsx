import React, { useState, useEffect, useRef } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  Upload,
  Briefcase,
  Mic,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  X,
} from "lucide-react";
import { useAuthStore } from "./store/useAuthStore";
import { useThemeStore } from "./store/useThemeStore";
import Navbar from "./components/Navbar";
import ThemeToggle from "./components/ThemeToggle";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import CandidatePortal from "./pages/CandidatePortal";
import AuthPage from "./pages/AuthPage";
import InterviewPage from "./pages/InterviewPage";
import ProtectedRoute from "./components/ProtectedRoute";
import CandidateAssessment from "./pages/CandidateAssessment";

function Home() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme } = useThemeStore();
  const isDark = theme === "dark";

  const [roleNotice, setRoleNotice] = useState(null);

  const containerRef = useRef(null);
  const featuresSectionRef = useRef(null);
  const [cursorPos, setCursorPos] = useState({ x: -500, y: -500 });
  const [cursorActive, setCursorActive] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [featuresInView, setFeaturesInView] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0
          ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
          : 0;
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFeaturesInView(true);
        }
      },
      { threshold: 0.15 },
    );

    if (featuresSectionRef.current) {
      observer.observe(featuresSectionRef.current);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setCursorPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    if (!cursorActive) setCursorActive(true);
  };

  const handleCandidateClick = () => {
    setRoleNotice(null);
    if (!user) {
      navigate("/login");
    } else if (user.role?.toLowerCase() === "candidate") {
      navigate("/candidate");
    } else {
      setRoleNotice({
        title: "Recruiter Account Detected",
        message:
          "You are currently signed in as a Recruiter. The Candidate Portal is intended for job applicants.",
        targetRole: "Recruiter",
        actionPath: "/recruiter",
        actionLabel: "Go to Recruiter Dashboard",
      });
    }
  };

  const handleRecruiterClick = () => {
    setRoleNotice(null);
    if (!user) {
      navigate("/login");
    } else if (user.role?.toLowerCase() === "recruiter") {
      navigate("/recruiter");
    } else {
      setRoleNotice({
        title: "Candidate Account Detected",
        message:
          "You are currently signed in as a Candidate. The Recruiter Dashboard is reserved for hiring managers and recruiters.",
        targetRole: "Candidate",
        actionPath: "/candidate",
        actionLabel: "Go to Candidate Portal",
      });
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCursorActive(false)}
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
        isDark ? "bg-[#0B0F19] text-slate-100" : "bg-[#FAFAFA] text-[#0F172A]"
      }`}
    >
      {/* Top Scroll Progress Indicator */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 z-50 bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-gradient-to-r from-[#4F46E5] via-indigo-500 to-[#059669] transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Cursor-Following Radial Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{
          opacity: cursorActive ? 1 : 0,
          background: isDark
            ? `radial-gradient(540px circle at ${cursorPos.x}px ${cursorPos.y}px, rgba(99, 102, 241, 0.18), rgba(16, 185, 129, 0.08) 45%, transparent 75%)`
            : `radial-gradient(520px circle at ${cursorPos.x}px ${cursorPos.y}px, rgba(79, 70, 229, 0.09), rgba(16, 185, 129, 0.04) 45%, transparent 75%)`,
        }}
      />

      {/* Ambient Floating Background Glows */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[340px] rounded-full blur-3xl tf-orb-1 ${
          isDark ? "bg-indigo-500/20" : "bg-indigo-500/10"
        }`}
        style={{ transform: `translate(-50%, ${scrollProgress * 0.4}px)` }}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-64 right-[-120px] w-[360px] h-[360px] rounded-full blur-3xl tf-orb-2 ${
          isDark ? "bg-emerald-500/15" : "bg-emerald-400/10"
        }`}
        style={{ transform: `translateY(${-scrollProgress * 0.5}px)` }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-12 pb-20 text-center">
        {/* Role Mismatch Notice Banner */}
        {roleNotice && (
          <div
            className={`mb-8 max-w-2xl mx-auto border p-4 rounded-2xl shadow-sm text-left relative flex items-start space-x-3 tf-animate-fade-up ${
              isDark
                ? "bg-amber-950/60 border-amber-800/80 text-amber-100"
                : "bg-amber-50 border-amber-200 text-amber-900"
            }`}
          >
            <ShieldAlert
              className={`h-6 w-6 shrink-0 mt-0.5 ${
                isDark ? "text-amber-400" : "text-amber-600"
              }`}
            />
            <div className="flex-1">
              <h4
                className={`font-bold text-sm ${
                  isDark ? "text-amber-200" : "text-amber-950"
                }`}
              >
                {roleNotice.title}
              </h4>
              <p
                className={`text-xs mt-1 leading-relaxed ${
                  isDark ? "text-amber-200/80" : "text-amber-800"
                }`}
              >
                {roleNotice.message}
              </p>
              <div className="mt-3 flex items-center space-x-3">
                <button
                  onClick={() => navigate(roleNotice.actionPath)}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  {roleNotice.actionLabel}
                </button>
                <button
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  className={`font-semibold text-xs underline transition cursor-pointer ${
                    isDark
                      ? "text-amber-300 hover:text-white"
                      : "text-amber-800 hover:text-amber-950"
                  }`}
                >
                  Switch account
                </button>
              </div>
            </div>
            <button
              onClick={() => setRoleNotice(null)}
              className="text-amber-500 hover:text-amber-400 p-1 rounded-lg transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Sparkle Badge */}
        <div
          className={`tf-animate-fade-up tf-delay-1 inline-flex items-center space-x-2 border text-xs font-semibold px-3.5 py-1.5 rounded-full mb-8 cursor-default shadow-2xs ${
            isDark
              ? "bg-indigo-500/15 border-indigo-400/30 text-indigo-300"
              : "bg-[#EEF2FF] border-[#E0E7FF] text-[#4F46E5]"
          }`}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
          </span>
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          <span>RAG-powered screening</span>
        </div>

        {/* Big H1 Typography */}
        <h1
          className={`tf-animate-fade-up tf-delay-2 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6 ${
            isDark ? "text-white" : "text-[#0F172A]"
          }`}
        >
          Screen smarter. <br />
          <span
            className={`bg-clip-text text-transparent tf-animated-gradient ${
              isDark
                ? "bg-gradient-to-r from-white via-indigo-400 to-emerald-400"
                : "bg-gradient-to-r from-[#0F172A] via-[#4F46E5] to-[#059669]"
            }`}
          >
            Hire the right engineer faster.
          </span>
        </h1>

        {/* Subtitle text */}
        <p
          className={`tf-animate-fade-up tf-delay-3 text-lg max-w-2xl mx-auto mb-10 leading-relaxed ${
            isDark ? "text-slate-300" : "text-[#475569]"
          }`}
        >
          Upload a resume, get an instant semantic match score, then take an
          AI-led technical interview.
        </p>

        {/* Smart CTA Actions */}
        <div className="tf-animate-fade-up tf-delay-4 flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <button
            onClick={handleCandidateClick}
            className="w-full sm:w-auto bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white font-semibold px-6 py-3.5 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/25 flex items-center justify-center space-x-2 group cursor-pointer"
          >
            <span>I'm a candidate</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform duration-200" />
          </button>

          <button
            onClick={handleRecruiterClick}
            className={`w-full sm:w-auto border font-semibold px-6 py-3.5 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
              isDark
                ? "bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700 hover:border-slate-600"
                : "bg-white hover:bg-slate-50 text-[#334155] border-slate-200 hover:border-slate-300"
            }`}
          >
            I'm a recruiter
          </button>
        </div>

        {/* Scroll-Triggered Static Platform Features Section (Non-Clickable) */}
        <section
          ref={featuresSectionRef}
          aria-label="Platform Features"
          className={`border-t pt-14 cursor-default select-none ${
            isDark ? "border-slate-800" : "border-slate-200/80"
          }`}
        >
          <div
            className={`max-w-xl mx-auto mb-10 space-y-2 transition-all duration-700 ease-out ${
              featuresInView
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-6"
            }`}
          >
            <span
              className={`inline-block text-[11px] font-bold uppercase tracking-widest border px-3 py-1 rounded-full ${
                isDark
                  ? "text-indigo-300 bg-indigo-500/15 border-indigo-400/30"
                  : "text-[#4F46E5] bg-[#EEF2FF] border-[#E0E7FF]"
              }`}
            >
              Platform Features
            </span>
            <h2
              className={`text-2xl font-extrabold tracking-tight ${
                isDark ? "text-white" : "text-[#0F172A]"
              }`}
            >
              What TalentFlow AI Includes
            </h2>
            <p
              className={`text-sm ${
                isDark ? "text-slate-400" : "text-[#64748B]"
              }`}
            >
              Core automated screening tools built for candidates and hiring
              teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {/* Feature 1 */}
            <div
              style={{ transitionDelay: "100ms" }}
              className={`backdrop-blur-xs border p-7 rounded-3xl shadow-xs transition-all duration-700 ease-out cursor-default ${
                isDark
                  ? "bg-slate-900/90 border-slate-800 hover:border-indigo-500/40"
                  : "bg-white/95 border-slate-200/80 hover:border-indigo-200/90"
              } ${
                featuresInView
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-8 scale-95"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <div
                  className={`inline-flex p-3.5 rounded-2xl tf-float-icon ${
                    isDark
                      ? "bg-indigo-500/15 text-indigo-400"
                      : "bg-[#EEF2FF] text-[#4F46E5]"
                  }`}
                  style={{ animationDelay: "0s" }}
                >
                  <Upload className="h-6 w-6" />
                </div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                    isDark
                      ? "text-indigo-300 bg-indigo-500/15"
                      : "text-indigo-600 bg-indigo-50"
                  }`}
                >
                  Feature 01
                </span>
              </div>
              <h3
                className={`text-lg font-bold mb-2 ${
                  isDark ? "text-white" : "text-[#0F172A]"
                }`}
              >
                Resume vector matching
              </h3>
              <p
                className={`text-sm leading-relaxed ${
                  isDark ? "text-slate-300" : "text-[#475569]"
                }`}
              >
                PDF resumes are embedded into 384-dimensional vectors and ranked
                against each job description.
              </p>
            </div>

            {/* Feature 2 */}
            <div
              style={{ transitionDelay: "240ms" }}
              className={`backdrop-blur-xs border p-7 rounded-3xl shadow-xs transition-all duration-700 ease-out cursor-default ${
                isDark
                  ? "bg-slate-900/90 border-slate-800 hover:border-emerald-500/40"
                  : "bg-white/95 border-slate-200/80 hover:border-emerald-200/90"
              } ${
                featuresInView
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-8 scale-95"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <div
                  className={`inline-flex p-3.5 rounded-2xl tf-float-icon ${
                    isDark
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-[#ECFDF5] text-[#059669]"
                  }`}
                  style={{ animationDelay: "0.6s" }}
                >
                  <Briefcase className="h-6 w-6" />
                </div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                    isDark
                      ? "text-emerald-300 bg-emerald-500/15"
                      : "text-emerald-700 bg-emerald-50"
                  }`}
                >
                  Feature 02
                </span>
              </div>
              <h3
                className={`text-lg font-bold mb-2 ${
                  isDark ? "text-white" : "text-[#0F172A]"
                }`}
              >
                Ranked match leaderboard
              </h3>
              <p
                className={`text-sm leading-relaxed ${
                  isDark ? "text-slate-300" : "text-[#475569]"
                }`}
              >
                Recruiters view candidates instantly sorted by cosine similarity
                match score percentage.
              </p>
            </div>

            {/* Feature 3 */}
            <div
              style={{ transitionDelay: "380ms" }}
              className={`backdrop-blur-xs border p-7 rounded-3xl shadow-xs transition-all duration-700 ease-out cursor-default ${
                isDark
                  ? "bg-slate-900/90 border-slate-800 hover:border-amber-500/40"
                  : "bg-white/95 border-slate-200/80 hover:border-amber-200/90"
              } ${
                featuresInView
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-8 scale-95"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <div
                  className={`inline-flex p-3.5 rounded-2xl tf-float-icon ${
                    isDark
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-[#FFFBEB] text-[#D97706]"
                  }`}
                  style={{ animationDelay: "1.2s" }}
                >
                  <Mic className="h-6 w-6" />
                </div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                    isDark
                      ? "text-amber-300 bg-amber-500/15"
                      : "text-amber-700 bg-amber-50"
                  }`}
                >
                  Feature 03
                </span>
              </div>
              <h3
                className={`text-lg font-bold mb-2 ${
                  isDark ? "text-white" : "text-[#0F172A]"
                }`}
              >
                AI technical interview
              </h3>
              <p
                className={`text-sm leading-relaxed ${
                  isDark ? "text-slate-300" : "text-[#475569]"
                }`}
              >
                Interactive step-by-step technical screening questions with
                instant evaluation breakdown.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function MainLayout() {
  const location = useLocation();
  const { theme } = useThemeStore();
  const isDark = theme === "dark";

  const hideNavbar = ["/login", "/candidate", "/recruiter", "/interview"].some(
    (path) => location.pathname.startsWith(path),
  );

  // RecruiterDashboard uses a clean corner toggle; Home, Login, Candidate & Interview have built-in header toggles
  const showCornerToggle = location.pathname.startsWith("/recruiter");

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isDark ? "bg-[#0B0F19] text-slate-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Comprehensive Site-Wide Animations + Light & Dark Theme Rules */}
      <style>{`
        /* --- Global Keyframes --- */
        @keyframes tfPageEnter {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes tfFadeUp {
          0% { opacity: 0; transform: translateY(22px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes tfCardSlideUp {
          0% { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes tfRowReveal {
          0% { opacity: 0; transform: translateX(-10px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes tfModalBackdrop {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes tfModalPop {
          0% { opacity: 0; transform: scale(0.94) translateY(14px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes tfFloatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes tfOrbDrift {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(18px, -14px) scale(1.06); }
        }
        @keyframes tfGradientFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        /* --- Route Transition Wrapper --- */
        .tf-page-transition {
          animation: tfPageEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        /* --- Utility Animation Classes --- */
        .tf-animate-fade-up {
          opacity: 0;
          animation: tfFadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .tf-delay-1 { animation-delay: 0.08s; }
        .tf-delay-2 { animation-delay: 0.16s; }
        .tf-delay-3 { animation-delay: 0.24s; }
        .tf-delay-4 { animation-delay: 0.32s; }
        .tf-delay-5 { animation-delay: 0.40s; }
        .tf-float-icon { animation: tfFloatSlow 3.6s ease-in-out infinite; }
        .tf-orb-1 { animation: tfOrbDrift 9s ease-in-out infinite; }
        .tf-orb-2 { animation: tfOrbDrift 11s ease-in-out infinite reverse; }
        .tf-animated-gradient {
          background-size: 200% 200%;
          animation: tfGradientFlow 6s ease infinite;
        }

        /* --- Automatic Animations Across Recruiter Dashboard, Candidate Portal & Interview --- */
        main .rounded-3xl:not(.cursor-default) {
          animation: tfCardSlideUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease, background-color 0.3s ease;
        }
        main .rounded-3xl:not(.cursor-default):hover {
          box-shadow: 0 12px 28px -10px rgba(79, 70, 229, 0.12);
        }

        /* Staggered Entrance for Leaderboard Candidates, Jobs & Q&A Rows */
        main .space-y-3 > .rounded-2xl,
        main .space-y-3 > .rounded-3xl {
          animation: tfRowReveal 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
          transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease, background-color 0.25s ease;
        }
        main .space-y-3 > :nth-child(1) { animation-delay: 0.04s; }
        main .space-y-3 > :nth-child(2) { animation-delay: 0.09s; }
        main .space-y-3 > :nth-child(3) { animation-delay: 0.14s; }
        main .space-y-3 > :nth-child(4) { animation-delay: 0.19s; }
        main .space-y-3 > :nth-child(5) { animation-delay: 0.24s; }
        main .space-y-3 > :nth-child(n+6) { animation-delay: 0.28s; }

        main .space-y-3 > .rounded-2xl:hover,
        main .space-y-3 > .rounded-3xl:not(.cursor-default):hover {
          transform: translateY(-2px);
        }

        /* Tactile Button Feedback Site-Wide */
        main button:not(:disabled) {
          transition: transform 0.18s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;
        }
        main button:not(:disabled):active {
          transform: scale(0.97);
        }

        /* Modal Backdrop & Dialog Pop-In Animation */
        main .fixed.inset-0 {
          animation: tfModalBackdrop 0.22s ease-out both;
        }
        main .fixed.inset-0 > div {
          animation: tfModalPop 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        /* --- Dark Mode Palette Rules --- */
        html.dark,
        html.dark body {
          background-color: #0B0F19;
          color: #F1F5F9;
          color-scheme: dark;
        }
        html.dark .bg-\\[\\#FAFAFA\\],
        html.dark .bg-slate-50 {
          background-color: #0B0F19 !important;
        }
        html.dark .bg-white,
        html.dark .bg-white\\/95,
        html.dark .bg-white\\/90 {
          background-color: #111827 !important;
        }
        html.dark .bg-slate-50\\/50,
        html.dark .bg-slate-50\\/70,
        html.dark .bg-slate-50\\/90,
        html.dark .bg-slate-100,
        html.dark .bg-slate-200\\/70 {
          background-color: #1E293B !important;
        }
        html.dark .hover\\:bg-slate-50:hover,
        html.dark .hover\\:bg-slate-100:hover {
          background-color: #1F2937 !important;
        }
        html.dark .bg-\\[\\#EEF2FF\\],
        html.dark .bg-indigo-50,
        html.dark .bg-indigo-50\\/50,
        html.dark .bg-indigo-50\\/60,
        html.dark .bg-indigo-50\\/70,
        html.dark .bg-indigo-100 {
          background-color: rgba(79, 70, 229, 0.16) !important;
        }
        html.dark .bg-\\[\\#ECFDF5\\],
        html.dark .bg-emerald-50,
        html.dark .bg-emerald-100 {
          background-color: rgba(16, 185, 129, 0.15) !important;
        }
        html.dark .bg-\\[\\#FFFBEB\\],
        html.dark .bg-amber-50,
        html.dark .bg-amber-100 {
          background-color: rgba(245, 158, 11, 0.15) !important;
        }
        html.dark .bg-rose-50,
        html.dark .bg-rose-100 {
          background-color: rgba(244, 63, 94, 0.15) !important;
        }
        html.dark .text-\\[\\#0F172A\\],
        html.dark .text-slate-900,
        html.dark .text-slate-800 {
          color: #F8FAFC !important;
        }
        html.dark .text-slate-700,
        html.dark .text-slate-600,
        html.dark .text-\\[\\#334155\\],
        html.dark .text-\\[\\#475569\\] {
          color: #CBD5E1 !important;
        }
        html.dark .text-slate-500,
        html.dark .text-slate-400,
        html.dark .text-\\[\\#64748B\\] {
          color: #94A3B8 !important;
        }
        html.dark .text-indigo-900,
        html.dark .text-indigo-800,
        html.dark .text-indigo-700 {
          color: #C7D2FE !important;
        }
        html.dark .text-emerald-900,
        html.dark .text-emerald-800,
        html.dark .text-emerald-700 {
          color: #6EE7B7 !important;
        }
        html.dark .text-amber-950,
        html.dark .text-amber-900,
        html.dark .text-amber-800,
        html.dark .text-amber-700 {
          color: #FDE68A !important;
        }
        html.dark .text-rose-900,
        html.dark .text-rose-800,
        html.dark .text-rose-700 {
          color: #FECDD3 !important;
        }
        html.dark .border-slate-100,
        html.dark .border-slate-200,
        html.dark .border-slate-200\\/70,
        html.dark .border-slate-200\\/80 {
          border-color: #1F2937 !important;
        }
        html.dark .border-\\[\\#E0E7FF\\],
        html.dark .border-indigo-100,
        html.dark .border-indigo-200 {
          border-color: rgba(99, 102, 241, 0.32) !important;
        }
        html.dark .border-emerald-100,
        html.dark .border-emerald-200 {
          border-color: rgba(16, 185, 129, 0.3) !important;
        }
        html.dark .border-amber-200 {
          border-color: rgba(245, 158, 11, 0.3) !important;
        }
        html.dark .border-rose-200 {
          border-color: rgba(244, 63, 94, 0.3) !important;
        }
        html.dark input,
        html.dark textarea,
        html.dark select {
          background-color: #1E293B !important;
          color: #F8FAFC !important;
          border-color: #334155 !important;
        }
        html.dark input::placeholder,
        html.dark textarea::placeholder {
          color: #64748B !important;
        }
      `}</style>

      {!hideNavbar && <Navbar />}

      {showCornerToggle && (
        <div className="fixed top-3.5 right-6 z-50">
          <ThemeToggle />
        </div>
      )}

      <main className="flex-grow">
        <div key={location.pathname} className="tf-page-transition">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<AuthPage />} />
            <Route
              path="/candidate"
              element={
                <ProtectedRoute allowedRoles={["Candidate", "candidate"]}>
                  <CandidatePortal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter"
              element={
                <ProtectedRoute allowedRoles={["Recruiter", "recruiter"]}>
                  <RecruiterDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interview/:jobId/:resumeId"
              element={
                <ProtectedRoute
                  allowedRoles={[
                    "Candidate",
                    "candidate",
                    "Recruiter",
                    "recruiter",
                  ]}
                >
                  <InterviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interview/:jobId/:candidateId"
              element={<CandidateAssessment />}
            />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const initTheme = useThemeStore((state) => state.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <BrowserRouter>
      <MainLayout />
    </BrowserRouter>
  );
}
