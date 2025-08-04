'use client';
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

const DarkModeBtn = () => {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // On mount, check localStorage or system preference
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme === "dark" || (!storedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    if (newTheme) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="w-16 h-8 bg-gray-200 rounded-full animate-pulse" />
    );
  }

  return (
    <div className="flex items-center gap-3">
      {/* Custom Toggle Button */}
      <button
        onClick={toggleTheme}
        className={`
          relative inline-flex h-8 w-16 items-center justify-center
          rounded-full border-2 transition-all duration-500 ease-in-out
          hover:scale-105 active:scale-95 focus:outline-none focus:ring-4
          ${isDark 
            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 border-indigo-500 focus:ring-indigo-500/30' 
            : 'bg-gradient-to-r from-amber-400 to-orange-500 border-amber-400 focus:ring-amber-400/30'
          }
        `}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        {/* Background glow effect */}
        <div className={`
          absolute inset-0 rounded-full blur-md transition-opacity duration-500
          ${isDark 
            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 opacity-50' 
            : 'bg-gradient-to-r from-amber-400 to-orange-500 opacity-50'
          }
        `} />
        
        {/* Toggle circle */}
        <div className={`
          relative flex h-6 w-6 items-center justify-center
          transform rounded-full bg-white shadow-lg
          transition-all duration-500 ease-in-out
          ${isDark ? 'translate-x-4' : '-translate-x-4'}
        `}>
          {/* Icon container with rotation animation */}
          <div className={`
            transform transition-all duration-500 ease-in-out
            ${isDark ? 'rotate-0 scale-100' : 'rotate-180 scale-0'}
          `}>
            <Moon className="h-3.5 w-3.5 text-indigo-600" />
          </div>
          
          <div className={`
            absolute transform transition-all duration-500 ease-in-out
            ${isDark ? 'rotate-180 scale-0' : 'rotate-0 scale-100'}
          `}>
            <Sun className="h-3.5 w-3.5 text-amber-600" />
          </div>
        </div>

        {/* Floating particles effect */}
        <div className={`
          absolute inset-0 rounded-full transition-opacity duration-500
          ${isDark ? 'opacity-100' : 'opacity-0'}
        `}>
          <div className="absolute top-1 left-2 w-1 h-1 bg-white rounded-full animate-pulse" />
          <div className="absolute top-2 right-3 w-0.5 h-0.5 bg-white rounded-full animate-pulse delay-300" />
          <div className="absolute bottom-1.5 left-3 w-0.5 h-0.5 bg-white rounded-full animate-pulse delay-700" />
        </div>
      </button>

      {/* Text label with smooth transition */}
      <div className="relative overflow-hidden">
        <span className={`
          block text-sm font-medium transition-all duration-500 ease-in-out
          ${isDark 
            ? 'text-slate-300 translate-y-0 opacity-100' 
            : 'text-slate-600 translate-y-0 opacity-100'
          }
        `}>
          <span className={`
            inline-flex items-center gap-1 transition-all duration-300
            ${isDark ? 'text-indigo-400' : 'text-amber-600'}
          `}>
            {isDark ? (
              <>
                {/* <Moon className="h-3.5 w-3.5" /> */}
                Dark
              </>
            ) : (
              <>
                {/* <Sun className="h-3.5 w-3.5" /> */}
                Light
              </>
            )}
          </span>
        </span>
      </div>
    </div>
  );
};

export default DarkModeBtn;