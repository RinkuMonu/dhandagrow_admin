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
    <div className="rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 group border border-purple-500/20 hover:border-purple-500/40 bg-[#081226] shadow-lg shadow-black/30 min-h-[140px]">
      {/* Top Row: Big Purple Metric on Left, Bare Purple Icon on Right */}
      <div className="flex items-start justify-between gap-3">
        <div className="text-3xl sm:text-4xl font-light text-[#c084fc] tracking-tight">
          {value}
        </div>
        <div className="text-[#a855f7] pt-1 transition-transform duration-200 group-hover:scale-110">
          <Icon className="w-5 h-5 shrink-0 stroke-[1.75]" />
        </div>
      </div>

      {/* Bottom Area: Title & Description */}
      <div className="mt-4">
        <div className="text-sm sm:text-[15px] font-medium text-white tracking-normal">
          {title}
        </div>
        {description && (
          <div className="text-xs text-slate-400 mt-1 font-normal">
            {description}
          </div>
        )}
      </div>
    </div>
  );
}
