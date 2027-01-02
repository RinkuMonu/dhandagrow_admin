import React from 'react';

export default function DashboardLoading() {
  return (
    <div className="space-y-4 sm:space-y-5 animate-pulse min-w-0">
      <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0c162b] border border-slate-200/80 dark:border-white/10 p-4 sm:p-6 space-y-3">
        <div className="h-4 w-32 max-w-full rounded-full bg-purple-500/15" />
        <div className="h-7 w-64 max-w-full rounded-xl bg-slate-200/80 dark:bg-white/10" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-slate-100 dark:bg-white/5" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200/80 dark:border-white/10 p-5 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-slate-200/80 dark:bg-white/10" />
            <div className="h-7 w-20 rounded-lg bg-slate-200 dark:bg-white/15" />
            <div className="h-3 w-32 rounded bg-slate-100 dark:bg-white/5" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200/80 dark:border-white/10 p-5 space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-12 rounded-xl bg-slate-100/80 dark:bg-white/[0.04]"
          />
        ))}
      </div>
    </div>
  );
}
