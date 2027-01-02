'use client';

import React from 'react';
import Link from 'next/link';
import { Megaphone, Sparkles, Clock, ArrowLeft } from 'lucide-react';

export default function CampaignsComingSoonPage() {
  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center p-2 sm:p-6 font-sans">
      <div className="w-full max-w-xl rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-[#0B101D]/95 border border-purple-500/25 dark:border-[#1b253b] p-5 sm:p-10 text-center shadow-xl dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)] relative overflow-hidden">
        {/* Subtle ambient glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-40 rounded-full bg-purple-500/15 dark:bg-purple-600/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center space-y-5">
          {/* Icon */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] border border-purple-400/40 flex items-center justify-center text-white shadow-lg shadow-purple-500/25 dark:shadow-purple-950/60">
            <Megaphone className="w-7 h-7" />
          </div>

          {/* Pill Badge */}
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
            <Clock className="w-3.5 h-3.5" />
            <span>Coming Soon</span>
          </span>

          {/* Heading & Description */}
          <div className="space-y-2 max-w-md">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Marketing Campaigns
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Multi-channel WhatsApp, Instagram, Facebook &amp; Google Ads campaign management is currently under development and will be available soon.
            </p>
          </div>

          {/* Action */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-md shadow-purple-500/30 transition active:scale-[0.98]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>
            <div className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Launching in upcoming update</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
