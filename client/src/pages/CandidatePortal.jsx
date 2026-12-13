import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import API from "../api/axios";
import ThemeToggle from "../components/ThemeToggle";
import {
  Home,
  UploadCloud,
  FileText,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  ArrowRight,
  Award,
  Search,
  Sparkles,
  Clock,
  Eye,
  X,
  ExternalLink,
} from "lucide-react";

export default function CandidatePortal() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5001";

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [myResume, setMyResume] = useState(null);

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [jobSearch, setJobSearch] = useState("");

  const [mySessions, setMySessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);

  useEffect(() => {
    const fetchAllPortalData = async () => {
      try {
        const { data: resumeData } = await API.get("/resumes/my-resume");
        setMyResume(resumeData);
      } catch (err) {
        console.warn("No active resume found:", err.message);
      }

      try {
        setLoadingJobs(true);
        const { data: jobsData } = await API.get("/jobs");
        if (Array.isArray(jobsData)) {
          setJobs(jobsData);
        }
      } catch (err) {
        console.warn("Error fetching jobs:", err.message);
      } finally {
        setLoadingJobs(false);
      }

      try {
        setLoadingSessions(true);
        const { data: sessionsData } = await API.get("/interviews/my-sessions");
        if (Array.isArray(sessionsData)) {
          setMySessions(sessionsData);
        }
      } catch (err) {
        console.warn("Error fetching interview sessions:", err.message);
      } finally {
        setLoadingSessions(false);
      }
    };

    fetchAllPortalData();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUploadResume = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatusMsg({
        type: "error",
        text: "Please select a resume file first.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
      setUploading(true);
      setStatusMsg(null);
      const { data } = await API.post("/resumes/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setStatusMsg({
        type: "success",
        text: "Resume uploaded and parsed successfully!",
      });
      if (data.resume) {
        setMyResume(data.resume);
        setFile(null);
      }
    } catch (err) {
      console.error("Resume Upload Error:", err);
      setStatusMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to upload resume",
      });
    } finally {
      setUploading(false);
    }
  };

  const getSessionJobId = (session) =>
    typeof session?.job === "object" ? session?.job?._id : session?.job;

  const completedSessions = mySessions.filter(
    (s) => s.status === "Completed" || (s.responses && s.responses.length > 0),
  );

  const averageAiScore =
    completedSessions.length > 0
      ? Math.round(
          completedSessions.reduce((sum, s) => sum + (s.overallScore || 0), 0) /
            completedSessions.length,
        )
      : null;

  const shortlistedCount = mySessions.filter((s) =>
    ["Shortlisted", "Hired"].includes(s.recruiterStatus),
  ).length;

  const getRecruiterBadgeStyle = (status) => {
    switch (status) {
      case "Hired":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Shortlisted":
        return "bg-indigo-100 text-indigo-800 border-indigo-200";
      case "Rejected":
        return "bg-rose-100 text-rose-700 border-rose-200";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  const getResumePdfUrl = (resume) => {
    if (!resume) return null;
    const rawPath = resume.filePath || `uploads/${resume.fileName}`;
    const normalized = rawPath.replace(/\\/g, "/");

    // Return permanent Cloudinary HTTPS URL directly
    if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
      return normalized;
    }

    // Legacy local disk path (strip trailing /api from BACKEND_URL)
    const uploadsIdx = normalized.indexOf("uploads/");
    const cleanPath =
      uploadsIdx !== -1
        ? normalized.substring(uploadsIdx)
        : normalized.replace(/^\/+/, "");
    const serverOrigin = BACKEND_URL.replace(/\/api\/?$/, "");
    return `${serverOrigin}/${cleanPath}`;
  };

  const filteredJobs = jobs.filter((job) => {
    const q = jobSearch.trim().toLowerCase();
    if (!q) return true;
    const title = (job.title || "").toLowerCase();
    const company = (job.company || "").toLowerCase();
    const skills = Array.isArray(job.requiredSkills)
      ? job.requiredSkills.join(" ").toLowerCase()
      : "";
    return title.includes(q) || company.includes(q) || skills.includes(q);
  });

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col relative overflow-hidden">
      {/* Ambient Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-[520px] h-[260px] rounded-full bg-indigo-500/10 blur-3xl tf-orb-1"
      />

      {/* TOP NAVIGATION BAR */}
      <header className="bg-[#0B0F19] text-white px-6 py-4 border-b border-slate-800 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center space-x-6">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="h-9 w-9 rounded-xl bg-[#4F46E5] flex items-center justify-center text-white font-black text-xl shadow-md group-hover:scale-105 transition-transform">
              🤖
            </div>
            <span className="text-white font-bold text-xl tracking-tight">
              TalentFlow AI
            </span>
          </Link>

          <button
            onClick={() => navigate("/")}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs transition border border-slate-700/50 cursor-pointer"
          >
            <Home className="h-4 w-4 text-indigo-400" />
            <span>Back to Home</span>
          </button>
        </div>

        <div className="flex items-center space-x-4">
          <ThemeToggle forceDarkSurface />

          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-full bg-[#4F46E5] text-white font-bold flex items-center justify-center text-xs">
              {user?.name ? user.name.charAt(0).toUpperCase() : "C"}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-white">
                {user?.name || "Candidate"}
              </p>
              <p className="text-[10px] text-slate-400 capitalize">
                {user?.role || "Candidate"}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="text-slate-400 hover:text-rose-400 p-2 rounded-lg transition cursor-pointer"
            title="Log Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto p-6 md:p-10 space-y-8">
        {/* Header & Quick Stats */}
        <div className="tf-animate-fade-up tf-delay-1 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Candidate Portal
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Manage your parsed resume, complete AI technical screenings, and
              track hiring decisions.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-white px-4 py-2.5 rounded-2xl border border-slate-100 shadow-xs hover:-translate-y-0.5 transition-transform duration-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Assessments
              </span>
              <span className="text-base font-extrabold text-[#0F172A]">
                {completedSessions.length}
              </span>
            </div>

            <div className="bg-white px-4 py-2.5 rounded-2xl border border-slate-100 shadow-xs hover:-translate-y-0.5 transition-transform duration-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Avg AI Score
              </span>
              <span className="text-base font-extrabold text-[#4F46E5]">
                {averageAiScore !== null ? `${averageAiScore}%` : "—"}
              </span>
            </div>

            <div className="bg-white px-4 py-2.5 rounded-2xl border border-slate-100 shadow-xs hover:-translate-y-0.5 transition-transform duration-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Shortlisted
              </span>
              <span className="text-base font-extrabold text-[#059669]">
                {shortlistedCount}
              </span>
            </div>
          </div>
        </div>

        {statusMsg && (
          <div
            className={`tf-animate-fade-up p-4 rounded-2xl border text-sm flex items-center justify-between ${
              statusMsg.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-rose-50 border-rose-200 text-rose-900"
            }`}
          >
            <div className="flex items-center space-x-2">
              {statusMsg.type === "success" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
              )}
              <span className="font-semibold">{statusMsg.text}</span>
            </div>
            <button
              onClick={() => setStatusMsg(null)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT COLUMN: RESUME UPLOAD & PARSED SKILLS */}
          <div className="tf-animate-fade-up tf-delay-2 lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <UploadCloud className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Your Resume Profile
                  </h2>
                </div>
                {myResume && (
                  <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    Active
                  </span>
                )}
              </div>

              <form onSubmit={handleUploadResume} className="space-y-4">
                <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 transition-all duration-200 rounded-2xl p-6 text-center bg-slate-50/50 cursor-pointer relative group">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <FileText className="h-8 w-8 text-slate-400 group-hover:text-indigo-500 group-hover:-translate-y-1 transition-all duration-200 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-700">
                    {file
                      ? file.name
                      : myResume
                        ? "Drop a new PDF/DOCX to update resume"
                        : "Click or drop PDF/DOCX resume here"}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Max file size 10MB · Automatically indexed for vector match
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={uploading || !file}
                  className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold py-3 px-4 rounded-xl transition shadow-sm text-sm disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {uploading
                      ? "Parsing Skills with AI..."
                      : myResume
                        ? "Update & Re-Parse Resume"
                        : "Upload & Parse Resume"}
                  </span>
                </button>
              </form>

              {myResume && (
                <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                  <div>
                    <p className="text-xs font-bold text-slate-700 mb-2">
                      Active Resume on File:
                    </p>
                    <a
                      href={getResumePdfUrl(myResume)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-indigo-50/60 p-3 rounded-xl border border-indigo-100 hover:border-indigo-300 text-xs flex items-center justify-between transition group cursor-pointer"
                    >
                      <p className="font-semibold text-indigo-900 truncate group-hover:text-indigo-600 pr-2">
                        {myResume.originalName || myResume.fileName}
                      </p>
                      <span className="text-[11px] text-indigo-600 font-bold shrink-0 flex items-center space-x-1">
                        <span>Open PDF</span>
                        <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </span>
                    </a>
                  </div>

                  {Array.isArray(myResume.extractedSkills) &&
                    myResume.extractedSkills.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-slate-700 mb-2">
                          AI-Extracted Skills ({myResume.extractedSkills.length}
                          ):
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {myResume.extractedSkills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200/70 hover:scale-105 transition-transform duration-150 cursor-default"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: MY APPLICATIONS & OPEN ROLE ASSESSMENTS */}
          <div className="tf-animate-fade-up tf-delay-3 lg:col-span-7 space-y-6">
            {/* MY APPLICATIONS & ASSESSMENT STATUS */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Award className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    My Applications & Assessment History
                  </h2>
                </div>
                <span className="text-xs font-semibold text-slate-400">
                  {mySessions.length} total
                </span>
              </div>

              {loadingSessions ? (
                <p className="text-xs text-slate-400 p-4 animate-pulse">
                  Loading your assessment history...
                </p>
              ) : mySessions.length === 0 ? (
                <div className="bg-slate-50/70 p-6 rounded-2xl border border-slate-200/70 text-center space-y-1.5">
                  <Clock className="h-7 w-7 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">
                    No AI assessments completed yet
                  </p>
                  <p className="text-xs text-slate-400">
                    Start an AI screening below to get scored and appear on the
                    Recruiter Leaderboard.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {mySessions.map((session) => {
                    const roleTitle =
                      session.job?.title || "Technical Screening Assessment";
                    const companyName =
                      session.job?.company || "TalentFlow Partner";
                    const recruiterStatus =
                      session.recruiterStatus || "Pending";
                    const isDone = session.status === "Completed";

                    return (
                      <div
                        key={session._id}
                        className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <h3 className="font-bold text-sm text-slate-900 truncate">
                            {roleTitle}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {companyName} ·{" "}
                            {new Date(session.updatedAt).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0 ml-auto">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${getRecruiterBadgeStyle(
                              recruiterStatus,
                            )}`}
                          >
                            {recruiterStatus}
                          </span>

                          {isDone ? (
                            <span className="text-xs font-extrabold bg-[#EEF2FF] text-[#4F46E5] px-3 py-1 rounded-full border border-indigo-100">
                              {session.overallScore ?? 0}% AI
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold bg-slate-200/70 text-slate-600 px-2.5 py-1 rounded-full">
                              In Progress
                            </span>
                          )}

                          <button
                            onClick={() => setSelectedSession(session)}
                            className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold px-3 py-1.5 rounded-xl transition shadow-xs flex items-center space-x-1 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Feedback</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* AVAILABLE OPENINGS & INTERVIEWS */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <Briefcase className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Available Role Assessments
                  </h2>
                </div>

                {jobs.length > 0 && (
                  <div className="relative w-full sm:w-56">
                    <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={jobSearch}
                      onChange={(e) => setJobSearch(e.target.value)}
                      placeholder="Search role or skill..."
                      className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
              </div>

              {loadingJobs ? (
                <p className="text-xs text-slate-400 p-4 animate-pulse">
                  Loading open roles...
                </p>
              ) : filteredJobs.length === 0 ? (
                <p className="text-xs text-slate-400 p-4">
                  {jobs.length === 0
                    ? "No job openings published yet."
                    : "No open roles match your search."}
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredJobs.map((job) => {
                    const existingSession = mySessions.find(
                      (s) => getSessionJobId(s) === job._id,
                    );
                    const isCompleted = existingSession?.status === "Completed";

                    return (
                      <div
                        key={job._id}
                        className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:border-indigo-200 transition group"
                      >
                        <div className="space-y-1 min-w-0 pr-2">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-bold text-sm text-slate-900 truncate">
                              {job.title}
                            </h3>
                            {isCompleted && (
                              <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                                Scored {existingSession.overallScore ?? 0}%
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {job.company || "TechCorp Solutions"}
                            {job.location ? ` · ${job.location}` : ""}
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            navigate(
                              `/interview/${job._id}/${myResume?._id || "demo-resume"}`,
                            )
                          }
                          className={`text-xs font-semibold px-4 py-2 rounded-xl transition shadow-sm shrink-0 flex items-center space-x-1.5 cursor-pointer ${
                            isCompleted
                              ? "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                              : "bg-[#4F46E5] hover:bg-[#4338CA] text-white"
                          }`}
                        >
                          <span>
                            {isCompleted
                              ? "View / Retake"
                              : "Start AI Assessment"}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* SESSION FEEDBACK BREAKDOWN MODAL */}
      {selectedSession && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full rounded-3xl p-6 lg:p-8 shadow-xl border border-slate-100 relative space-y-5 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedSession(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-8 space-y-1">
              <div className="flex items-center space-x-2">
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getRecruiterBadgeStyle(
                    selectedSession.recruiterStatus || "Pending",
                  )}`}
                >
                  Recruiter Status:{" "}
                  {selectedSession.recruiterStatus || "Pending"}
                </span>
                <span className="text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                  Overall AI Score: {selectedSession.overallScore ?? 0}%
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] pt-1">
                {selectedSession.job?.title || "AI Technical Screening"}
              </h3>
              <p className="text-xs text-slate-500">
                Submitted on{" "}
                {new Date(selectedSession.updatedAt).toLocaleString()}
              </p>
            </div>

            {Array.isArray(selectedSession.responses) &&
            selectedSession.responses.length > 0 ? (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {selectedSession.responses
                  .slice()
                  .sort(
                    (a, b) => (a.questionIndex ?? 0) - (b.questionIndex ?? 0),
                  )
                  .map((resp, idx) => {
                    const qScore = resp.score ?? 0;
                    const badgeStyle =
                      qScore >= 75
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : qScore >= 50
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-rose-50 text-rose-700 border-rose-200";

                    return (
                      <div
                        key={idx}
                        className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-xs font-bold text-[#0F172A]">
                            <span className="text-indigo-600 mr-1.5">
                              Q{(resp.questionIndex ?? idx) + 1}.
                            </span>
                            {resp.question ||
                              selectedSession.questions?.[resp.questionIndex]
                                ?.question ||
                              `Question ${idx + 1}`}
                          </p>
                          <span
                            className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border shrink-0 ${badgeStyle}`}
                          >
                            {qScore}%
                          </span>
                        </div>

                        <div className="bg-white p-2.5 rounded-xl border border-slate-200/70">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                            Your Answer
                          </span>
                          <p className="text-xs text-slate-700 whitespace-pre-wrap">
                            {resp.answer || "No response recorded."}
                          </p>
                        </div>

                        {resp.feedback && (
                          <p className="text-[11px] text-indigo-700 bg-indigo-50/70 px-2.5 py-1.5 rounded-lg border border-indigo-100">
                            <span className="font-bold">AI Feedback:</span>{" "}
                            {resp.feedback}
                          </p>
                        )}
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-center">
                <p className="text-xs text-slate-500">
                  No per-question feedback recorded for this session yet.
                </p>
              </div>
            )}

            <button
              onClick={() => setSelectedSession(null)}
              className="w-full bg-slate-900 text-white font-semibold py-2.5 rounded-xl text-xs hover:bg-slate-800 transition cursor-pointer"
            >
              Close Feedback
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
