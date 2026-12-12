import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const isDark = theme === "dark";

  const dashboardPath =
    user?.role?.toLowerCase() === "recruiter" ? "/recruiter" : "/candidate";

  return (
    <header
      className={`sticky top-0 z-30 border-b px-6 py-3.5 transition-colors duration-300 backdrop-blur-md ${
        isDark
          ? "bg-[#0B0F19]/90 border-slate-800 text-white"
          : "bg-white/90 border-slate-200/80 text-slate-900"
      }`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center space-x-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#4F46E5] flex items-center justify-center text-white font-black text-lg shadow-sm">
            🤖
          </div>
          <span className="font-extrabold text-lg tracking-tight">
            TalentFlow AI
          </span>
        </Link>

        <div className="flex items-center space-x-3">
          {/* Visible Light / Dark Mode Switch */}
          <ThemeToggle />

          {user ? (
            <>
              <button
                onClick={() => navigate(dashboardPath)}
                className="bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
              >
                Dashboard
              </button>
              <button
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                title="Log Out"
                className={`p-2 rounded-xl border transition cursor-pointer ${
                  isDark
                    ? "border-slate-700 text-slate-300 hover:text-rose-400 hover:bg-slate-800"
                    : "border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-slate-100"
                }`}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold px-4 py-2 rounded-xl transition"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
