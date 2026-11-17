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
    iconBg: 'bg-[#fc9a5d]/10 border-[#fc9a5d]/30 text-[#fc9a5d]',
    hoverBorder: 'hover:border-[#fc9a5d]/40',
    pill: 'bg-[#fc9a5d]/10 text-[#fc9a5d] border-[#fc9a5d]/20',
  },
  purple: {
    iconBg: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
    hoverBorder: 'hover:border-purple-500/40',
    pill: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
  },
  blue: {
    iconBg: 'bg-sky-500/10 border-sky-500/30 text-sky-400',
    hoverBorder: 'hover:border-sky-500/40',
    pill: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  },
  green: {
    iconBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    hoverBorder: 'hover:border-emerald-500/40',
    pill: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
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
      className={`rounded-2xl p-4 flex flex-col justify-between transition-all duration-200 group border border-white/10 ${accent.hoverBorder} bg-[#081226] shadow-lg shadow-black/20 min-h-[124px]`}
    >
      {/* Top Row: Metric Value & Accent Icon Badge */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight truncate">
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
      <div className="mt-3 pt-2 border-t border-white/[0.04]">
        <div className="text-xs sm:text-[13px] font-semibold text-slate-200 tracking-normal truncate">
          {title}
        </div>
        {description && (
          <div className="text-[11px] text-slate-400 mt-0.5 font-normal truncate">
            {description}
          </div>
        )}
      </div>
    </div>
  );
}
