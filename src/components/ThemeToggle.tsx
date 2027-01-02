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
      className={`relative inline-flex items-center p-[3px] rounded-full bg-slate-100 dark:bg-[#0e1a33] border border-slate-300/80 dark:border-white/15 shadow-xs select-none cursor-pointer touch-manipulation ${className}`.trim()}
    >
      {/* Smooth GPU-accelerated sliding active thumb (exempt from .theme-switching reset) */}
      <span
        aria-hidden="true"
        className={`theme-toggle-thumb pointer-events-none absolute top-[3px] left-[3px] w-7 h-7 rounded-full border-[1.5px] shadow-xs will-change-transform transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark
            ? 'translate-x-7 bg-[#16203a] border-purple-400/80'
            : 'translate-x-0 bg-white border-amber-400'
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
        <Sun className="w-3.5 h-3.5 stroke-[2.1]" />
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
            ? 'text-purple-300'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Moon className="w-3.5 h-3.5 stroke-[2]" />
      </button>
    </div>
  );
}
