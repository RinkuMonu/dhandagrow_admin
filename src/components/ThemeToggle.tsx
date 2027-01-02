'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { theme, setTheme, toggleTheme, mounted } = useTheme();
  const isDark = mounted && theme === 'dark';

  return (
    <div
      role="group"
      aria-label="Theme mode selector"
      onClick={() => toggleTheme()}
      className={`relative inline-flex items-center p-[3px] rounded-full bg-slate-100/90 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 select-none cursor-pointer touch-manipulation transition-colors ${className}`.trim()}
    >
      {/* Smooth GPU-accelerated sliding active thumb (exempt from .theme-switching reset) */}
      <span
        aria-hidden="true"
        className={`theme-toggle-thumb pointer-events-none absolute top-[3px] left-[3px] w-7 h-7 rounded-full will-change-transform transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark
            ? 'translate-x-7 bg-[#1b2744] shadow-sm ring-1 ring-white/15'
            : 'translate-x-0 bg-white shadow-sm ring-1 ring-slate-200/80'
        }`}
      />

      <button
        type="button"
        suppressHydrationWarning
        onClick={(e) => {
          e.stopPropagation();
          if (theme !== 'light') setTheme('light');
          else toggleTheme();
        }}
        aria-label="Light Mode"
        aria-pressed={!isDark}
        className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center transition-colors duration-150 active:scale-90 cursor-pointer touch-manipulation ${
          !isDark
            ? 'text-amber-500'
            : 'text-slate-400 hover:text-amber-300'
        }`}
      >
        <Sun className={`w-3.5 h-3.5 stroke-[2.1] transition-transform duration-200 ${!isDark ? 'fill-amber-400/20' : ''}`} />
      </button>

      <button
        type="button"
        suppressHydrationWarning
        onClick={(e) => {
          e.stopPropagation();
          if (theme !== 'dark') setTheme('dark');
          else toggleTheme();
        }}
        aria-label="Dark Mode"
        aria-pressed={isDark}
        className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center transition-colors duration-150 active:scale-90 cursor-pointer touch-manipulation ${
          isDark
            ? 'text-indigo-300'
            : 'text-slate-400 hover:text-slate-700'
        }`}
      >
        <Moon className={`w-3.5 h-3.5 stroke-[2] transition-transform duration-200 ${isDark ? 'fill-indigo-400/20' : ''}`} />
      </button>
    </div>
  );
}
