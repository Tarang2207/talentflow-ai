import React from "react";
import { Sun, Moon } from "lucide-react";
import { useThemeStore } from "../store/useThemeStore";

export default function ThemeToggle({ forceDarkSurface = false }) {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === "dark";

  const darkLook = isDark || forceDarkSurface;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all duration-200 cursor-pointer shrink-0 ${
        darkLook
          ? "bg-slate-800/90 hover:bg-slate-700 border-slate-700 text-slate-100"
          : "bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-800"
      }`}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-400" />
          <span>Light Mode</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-indigo-600" />
          <span>Dark Mode</span>
        </>
      )}
    </button>
  );
}
