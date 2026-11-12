'use client';

import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  isPositive?: boolean;
  icon: LucideIcon;
  description: string;
  accentColor?: 'brand' | 'purple' | 'green' | 'blue';
  comparisonLabel?: string;
}

export function StatsCard({
  title,
  value,
  change,
  isPositive = true,
  icon: Icon,
  description,
  accentColor = 'brand',
  comparisonLabel = 'vs prev month',
}: StatsCardProps) {
  const hasDelta = /^[+-]/.test(change);
  const getGradient = () => {
    switch (accentColor) {
      case 'purple':
        return 'from-purple-500/20 to-indigo-500/5 text-purple-400 border-purple-500/30';
      case 'green':
        return 'from-emerald-500/20 to-teal-500/5 text-emerald-400 border-emerald-500/30';
      case 'blue':
        return 'from-blue-500/20 to-cyan-500/5 text-blue-400 border-blue-500/30';
      default:
        return 'from-[#fc9a5d]/20 to-[#f0449b]/10 text-[#fc9a5d] border-[#fc9a5d]/30';
    }
  };

  return (
    <div className="glass-card p-5 glass-card-interactive relative overflow-hidden group">
      {/* Background corner light */}
      <div className="absolute top-0 right-0 w-28 h-28 bg-white/[0.02] rounded-full blur-2xl group-hover:bg-[#fc9a5d]/10 transition-all pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          {title}
        </span>
        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${getGradient()} border`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2 mb-2">
        <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
          {value}
        </h3>
        <div
          className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
            !hasDelta
              ? 'bg-white/5 text-slate-300 border border-white/10'
              : isPositive
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
          }`}
        >
          {hasDelta && (isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />)}
          <span>{change}</span>
        </div>
      </div>

      <p className="text-xs text-slate-400 flex items-center justify-between">
        <span>{description}</span>
        <span className="text-[10px] text-slate-400 font-mono">{comparisonLabel}</span>
      </p>
    </div>
  );
}
