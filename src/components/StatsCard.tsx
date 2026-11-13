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

export function StatsCard({
  title,
  value,
  icon: Icon,
  description,
}: StatsCardProps) {
  return (
    <div className="rounded-2xl p-4 sm:p-4.5 flex flex-col justify-between transition-all duration-300 group border border-purple-500/20 hover:border-purple-500/60 bg-[#081226] shadow-lg shadow-black/30 hover:shadow-[0_0_25px_rgba(168,85,247,0.2)] min-h-[120px] cursor-pointer">
      {/* Top Row: Big Purple Metric on Left, Icon on Right (Circle appears on Hover like Image 2) */}
      <div className="flex items-start justify-between gap-3">
        <div className="text-2xl sm:text-3xl font-light text-[#c084fc] tracking-tight">
          {value}
        </div>
        <div className="w-8 h-8 rounded-full border border-transparent group-hover:border-purple-400/60 group-hover:bg-purple-500/20 flex items-center justify-center text-[#a855f7] group-hover:text-purple-300 transition-all duration-200">
          <Icon className="w-4 h-4 shrink-0 stroke-[1.75]" />
        </div>
      </div>

      {/* Bottom Area: Title & Description */}
      <div className="mt-2.5">
        <div className="text-xs sm:text-sm font-medium text-white tracking-normal">
          {title}
        </div>
        {description && (
          <div className="text-[11px] text-slate-400 mt-0.5 font-normal">
            {description}
          </div>
        )}
      </div>
    </div>
  );
}
