'use client';

import React from 'react';

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  variant?: 'card' | 'inline';
  className?: string;
  alwaysShow?: boolean;
}

export function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = 'items',
  variant = 'card',
  className = '',
  alwaysShow = false,
}: PaginationBarProps) {
  if (totalItems <= 0 && !alwaysShow) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);

  const baseClass =
    variant === 'inline'
      ? 'flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3.5 border-t border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-[#0B101D]/60'
      : 'flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b]';

  return (
    <div className={`${baseClass} ${className}`.trim()}>
      <span className="text-xs text-slate-500 dark:text-slate-400">
        Showing{' '}
        <span className="text-slate-900 dark:text-white font-semibold">
          {totalItems === 0 ? '0' : `${start}–${end}`}
        </span>{' '}
        of <span className="text-slate-900 dark:text-white font-semibold">{totalItems}</span> {itemLabel}
      </span>

      {(totalPages > 1 || alwaysShow) && (
        <div className="flex items-center gap-1.5 flex-wrap justify-center">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
            .map((p, idx, arr) => {
              const prev = arr[idx - 1];
              const showEllipsis = prev !== undefined && p - prev > 1;
              return (
                <React.Fragment key={p}>
                  {showEllipsis && (
                    <span className="px-1.5 text-xs text-slate-400 dark:text-slate-500">...</span>
                  )}
                  <button
                    type="button"
                    onClick={() => onPageChange(p)}
                    className={`min-w-[30px] px-2 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      p === safePage
                        ? 'bg-purple-600 text-white border-purple-600 dark:bg-purple-600/30 dark:border-purple-500/60 dark:text-white'
                        : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                </React.Fragment>
              );
            })}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
