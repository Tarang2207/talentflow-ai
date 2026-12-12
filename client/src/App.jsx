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
import Navbar from "./components/Navbar";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import CandidatePortal from "./pages/CandidatePortal";
import AuthPage from "./pages/AuthPage";
import InterviewPage from "./pages/InterviewPage";
import ProtectedRoute from "./components/ProtectedRoute";
import CandidateAssessment from "./pages/CandidateAssessment";

function Home() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [roleNotice, setRoleNotice] = useState(null);

  // Cursor spotlight & scroll animation state
  const containerRef = useRef(null);
  const featuresSectionRef = useRef(null);
  const [cursorPos, setCursorPos] = useState({ x: -500, y: -500 });
  const [cursorActive, setCursorActive] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [featuresInView, setFeaturesInView] = useState(false);

  // Track page scroll progress & scroll-reveal for the Platform Features section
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
      className="bg-[#FAFAFA] min-h-screen relative overflow-hidden"
    >
      {/* Keyframe Animations for Load, Scroll Reveal & Ambient Motion */}
      <style>{`
        @keyframes tfFadeUp {
          0% {
            opacity: 0;
            transform: translateY(22px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes tfFloatSlow {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-7px);
          }
        }
        @keyframes tfOrbDrift {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          50% {
            transform: translate(18px, -14px) scale(1.06);
          }
        }
        @keyframes tfGradientFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .tf-animate-fade-up {
          opacity: 0;
          animation: tfFadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .tf-delay-1 { animation-delay: 0.08s; }
        .tf-delay-2 { animation-delay: 0.18s; }
        .tf-delay-3 { animation-delay: 0.28s; }
        .tf-delay-4 { animation-delay: 0.38s; }
        .tf-float-icon {
          animation: tfFloatSlow 3.6s ease-in-out infinite;
        }
        .tf-orb-1 {
          animation: tfOrbDrift 9s ease-in-out infinite;
        }
        .tf-orb-2 {
          animation: tfOrbDrift 11s ease-in-out infinite reverse;
        }
        .tf-animated-gradient {
          background-size: 200% 200%;
          animation: tfGradientFlow 6s ease infinite;
        }
      `}</style>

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
          background: `radial-gradient(520px circle at ${cursorPos.x}px ${cursorPos.y}px, rgba(79, 70, 229, 0.09), rgba(16, 185, 129, 0.04) 45%, transparent 75%)`,
        }}
      />

      {/* Ambient Floating Background Glows (Parallax with Scroll) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[340px] rounded-full bg-indigo-500/10 blur-3xl tf-orb-1"
        style={{ transform: `translate(-50%, ${scrollProgress * 0.4}px)` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-64 right-[-120px] w-[360px] h-[360px] rounded-full bg-emerald-400/10 blur-3xl tf-orb-2"
        style={{ transform: `translateY(${-scrollProgress * 0.5}px)` }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-12 pb-20 text-center">
        {/* Role Mismatch Notice Banner */}
        {roleNotice && (
          <div className="mb-8 max-w-2xl mx-auto bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl shadow-sm text-left relative flex items-start space-x-3 tf-animate-fade-up">
            <ShieldAlert className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-bold text-sm text-amber-950">
                {roleNotice.title}
              </h4>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed">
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
                  className="text-amber-800 hover:text-amber-950 font-semibold text-xs underline transition cursor-pointer"
                >
                  Switch account
                </button>
              </div>
            </div>
            <button
              onClick={() => setRoleNotice(null)}
              className="text-amber-500 hover:text-amber-800 p-1 rounded-lg transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Sparkle Badge */}
        <div className="tf-animate-fade-up tf-delay-1 inline-flex items-center space-x-2 bg-[#EEF2FF] border border-[#E0E7FF] text-[#4F46E5] text-xs font-semibold px-3.5 py-1.5 rounded-full mb-8 cursor-default shadow-2xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600" />
          </span>
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          <span>RAG-powered screening</span>
        </div>

        {/* Big H1 Typography with Animated Gradient Highlight */}
        <h1 className="tf-animate-fade-up tf-delay-2 text-5xl md:text-6xl font-extrabold text-[#0F172A] tracking-tight leading-[1.1] mb-6">
          Screen smarter. <br />
          <span className="bg-gradient-to-r from-[#0F172A] via-[#4F46E5] to-[#059669] bg-clip-text text-transparent tf-animated-gradient">
            Hire the right engineer faster.
          </span>
        </h1>

        {/* Subtitle text */}
        <p className="tf-animate-fade-up tf-delay-3 text-lg text-[#475569] max-w-2xl mx-auto mb-10 leading-relaxed">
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
            className="w-full sm:w-auto bg-white hover:bg-slate-50 active:scale-[0.99] text-[#334155] border border-slate-200 hover:border-slate-300 font-semibold px-6 py-3.5 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
          >
            I'm a recruiter
          </button>
        </div>

        {/* Scroll-Triggered Static Platform Features Section (Non-Clickable) */}
        <section
          ref={featuresSectionRef}
          aria-label="Platform Features"
          className="border-t border-slate-200/80 pt-14 cursor-default select-none"
        >
          <div
            className={`max-w-xl mx-auto mb-10 space-y-2 transition-all duration-700 ease-out ${
              featuresInView
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-6"
            }`}
          >
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#4F46E5] bg-[#EEF2FF] border border-[#E0E7FF] px-3 py-1 rounded-full">
              Platform Features
            </span>
            <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              What TalentFlow AI Includes
            </h2>
            <p className="text-sm text-[#64748B]">
              Core automated screening tools built for candidates and hiring
              teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {/* Feature 1 */}
            <div
              style={{ transitionDelay: "100ms" }}
              className={`bg-white/95 backdrop-blur-xs border border-slate-200/80 hover:border-indigo-200/90 p-7 rounded-3xl shadow-xs transition-all duration-700 ease-out cursor-default ${
                featuresInView
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-8 scale-95"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <div
                  className="inline-flex p-3.5 rounded-2xl bg-[#EEF2FF] text-[#4F46E5] tf-float-icon"
                  style={{ animationDelay: "0s" }}
                >
                  <Upload className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                  Feature 01
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-2">
                Resume vector matching
              </h3>
              <p className="text-[#475569] text-sm leading-relaxed">
                PDF resumes are embedded into 384-dimensional vectors and ranked
                against each job description.
              </p>
            </div>

            {/* Feature 2 */}
            <div
              style={{ transitionDelay: "240ms" }}
              className={`bg-white/95 backdrop-blur-xs border border-slate-200/80 hover:border-emerald-200/90 p-7 rounded-3xl shadow-xs transition-all duration-700 ease-out cursor-default ${
                featuresInView
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-8 scale-95"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <div
                  className="inline-flex p-3.5 rounded-2xl bg-[#ECFDF5] text-[#059669] tf-float-icon"
                  style={{ animationDelay: "0.6s" }}
                >
                  <Briefcase className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  Feature 02
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-2">
                Ranked match leaderboard
              </h3>
              <p className="text-[#475569] text-sm leading-relaxed">
                Recruiters view candidates instantly sorted by cosine similarity
                match score percentage.
              </p>
            </div>

            {/* Feature 3 */}
            <div
              style={{ transitionDelay: "380ms" }}
              className={`bg-white/95 backdrop-blur-xs border border-slate-200/80 hover:border-amber-200/90 p-7 rounded-3xl shadow-xs transition-all duration-700 ease-out cursor-default ${
                featuresInView
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-8 scale-95"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <div
                  className="inline-flex p-3.5 rounded-2xl bg-[#FFFBEB] text-[#D97706] tf-float-icon"
                  style={{ animationDelay: "1.2s" }}
                >
                  <Mic className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                  Feature 03
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-2">
                AI technical interview
              </h3>
              <p className="text-[#475569] text-sm leading-relaxed">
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
  const hideNavbar = ["/login", "/candidate", "/recruiter", "/interview"].some(
    (path) => location.pathname.startsWith(path),
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {!hideNavbar && <Navbar />}
      <main className="flex-grow">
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
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout />
    </BrowserRouter>
  );
}
