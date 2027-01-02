'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  icon: LucideIcon;
  description?: string;
  accentColor?: 'brand' | 'purple' | 'green' | 'blue';
  comparisonLabel?: string;
}

const accentMap = {
  brand: {
    iconBg: 'bg-[#fc9a5d]/15 dark:bg-[#fc9a5d]/10 border-[#fc9a5d]/30 text-[#d97706] dark:text-[#fc9a5d]',
    hoverBorder: 'hover:border-[#fc9a5d]/50 dark:hover:border-[#fc9a5d]/40',
    pill: 'bg-[#fc9a5d]/15 dark:bg-[#fc9a5d]/10 text-[#c2410c] dark:text-[#fc9a5d] border-[#fc9a5d]/30 dark:border-[#fc9a5d]/20',
  },
  purple: {
    iconBg: 'bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-300',
    hoverBorder: 'hover:border-purple-500/40',
    pill: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25 dark:border-purple-500/20',
  },
  blue: {
    iconBg: 'bg-sky-500/10 border-sky-500/30 text-sky-600 dark:text-sky-400',
    hoverBorder: 'hover:border-sky-500/40',
    pill: 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25 dark:border-sky-500/20',
  },
  green: {
    iconBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400',
    hoverBorder: 'hover:border-emerald-500/40',
    pill: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25 dark:border-emerald-500/20',
  },
};

export function StatsCard({
  title,
  value,
  change,
  icon: Icon,
  description,
  accentColor = 'purple',
}: StatsCardProps) {
  const accent = accentMap[accentColor] || accentMap.purple;

  return (
    <div
      className={`rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between transition-all duration-200 group border border-slate-200/80 dark:border-white/10 ${accent.hoverBorder} bg-white dark:bg-[#081226] shadow-sm dark:shadow-lg shadow-slate-200/60 dark:shadow-black/20 min-h-[116px] sm:min-h-[124px] min-w-0`}
    >
      {/* Top Row: Metric Value & Accent Icon Badge */}
      <div className="flex items-start justify-between gap-2.5 min-w-0">
        <div className="min-w-0 flex-1">
          <div className="text-lg sm:text-xl lg:text-2xl font-bold font-mono text-slate-900 dark:text-white tracking-tight truncate">
            {value}
          </div>
          {change && (
            <div className="mt-1 flex items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border font-mono ${accent.pill}`}>
                {change}
              </span>
            </div>
          )}
        </div>

        {/* Compact styled icon badge */}
        <div className={`p-2 rounded-xl border shrink-0 transition-transform duration-200 group-hover:scale-105 ${accent.iconBg}`}>
          <Icon className="w-4 h-4 stroke-[1.8]" />
        </div>
      </div>

      {/* Bottom Row: Title & Sub-description */}
      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-white/[0.04]">
        <div className="text-xs sm:text-[13px] font-semibold text-slate-700 dark:text-slate-200 tracking-normal truncate">
          {title}
        </div>
        {description && (
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-normal truncate">
            {description}
          </div>
        )}
      </div>
    </div>
  );
}
