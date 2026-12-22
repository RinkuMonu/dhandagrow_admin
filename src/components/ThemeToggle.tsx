'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { theme, setTheme, mounted } = useTheme();
  const isDark = mounted && theme === 'dark';

  return (
    <div
      role="group"
      aria-label="Theme mode selector"
      className={`inline-flex items-center gap-0.5 p-[2px] rounded-full bg-slate-100/90 dark:bg-[#0e1a33]/90 border border-slate-300/80 dark:border-white/15 shadow-xs backdrop-blur-md transition-colors ${className}`.trim()}
    >
      <button
        type="button"
        suppressHydrationWarning
        onClick={() => setTheme('light')}
        title="Light Mode"
        aria-label="Light Mode"
        aria-pressed={!isDark}
        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer border-[1.5px] ${
          !isDark
            ? 'bg-white text-amber-500 border-amber-400 shadow-xs'
            : 'bg-transparent text-slate-400 hover:text-amber-300 border-transparent'
        }`}
      >
        <Sun className="w-3.5 h-3.5 stroke-[2.1]" />
      </button>

      <button
        type="button"
        suppressHydrationWarning
        onClick={() => setTheme('dark')}
        title="Dark Mode"
        aria-label="Dark Mode"
        aria-pressed={isDark}
        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer border-[1.5px] ${
          isDark
            ? 'bg-[#16203a] text-purple-300 border-purple-400/80 shadow-xs'
            : 'bg-transparent text-slate-500 hover:text-slate-800 border-transparent'
        }`}
      >
        <Moon className="w-3.5 h-3.5 stroke-[2]" />
      </button>
    </div>
  );
}
