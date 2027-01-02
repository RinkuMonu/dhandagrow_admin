'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Calendar, ArrowUpRight, TrendingUp, Workflow, Sparkles, Layers } from 'lucide-react';
import type { RevenueFlowData, RevenueFlowStats } from './RevenueFlow';
import { useTheme } from './ThemeProvider';

const RevenueFlow = dynamic(() => import('./RevenueFlow'), {
  ssr: false,
  loading: () => (
    <div className="h-64 flex items-center justify-center text-slate-400 text-xs font-light">
      Loading revenue flow analysis...
    </div>
  ),
});

export interface MonthlyData {
  monthKey?: string;
  month: string;
  revenue: number;
  baseRevenue?: number;
  gst?: number;
  transactions?: number;
  payingUsers?: number;
  users: number;
  aiJobs?: number;
}

export interface RevenueChartStats extends RevenueFlowStats {
  total_revenue?: number;
  total_base_revenue?: number;
  total_gst_collected?: number;
  paid_subscriptions?: number;
}

interface RevenueChartProps {
  trendData?: MonthlyData[];
  flowData?: RevenueFlowData | null;
  stats?: RevenueChartStats | null;
  loading?: boolean;
}

export function RevenueChart({
  trendData = [],
  flowData = null,
  stats = null,
  loading = false,
}: RevenueChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [activeTab, setActiveTab] = useState<'flow' | 'trend' | 'both'>('flow');
  const [activeRange, setActiveRange] = useState<'6m' | '12m'>('6m');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const currentData = activeRange === '6m' ? trendData.slice(-6) : trendData.slice(-12);
  const maxRevenue = Math.max(1, ...currentData.map((d) => Number(d.revenue) || 0));

  const totalRevenue = Number(stats?.total_revenue ?? flowData?.totalRevenue ?? 0);
  const netRevenue = Number(stats?.total_base_revenue ?? flowData?.netRevenue ?? 0);
  const netSharePct = totalRevenue > 0 ? ((netRevenue / totalRevenue) * 100).toFixed(0) : '0';

  const formatCompactINR = (val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
    return `₹${Math.round(val)}`;
  };

  // Compute SVG polyline coordinates safely for 0, 1, or N points
  const width = 640;
  const height = 220;
  const paddingX = 48;
  const paddingY = 30;

  const points = currentData.map((d, index) => {
    const denom = Math.max(1, currentData.length - 1);
    const x =
      currentData.length === 1
        ? width / 2
        : paddingX + (index / denom) * (width - 2 * paddingX);
    const y =
      height - paddingY - ((Number(d.revenue) || 0) / maxRevenue) * (height - 2 * paddingY);
    return { x, y, data: d };
  });

  const activePoint = hoveredIndex !== null ? points[hoveredIndex] ?? null : null;
  const hoveredPoint = activePoint?.data ?? null;

  const pathD = points.reduce((acc, p, index) => {
    return `${acc} ${index === 0 ? 'M' : 'L'} ${p.x} ${p.y}`;
  }, '');

  const areaD =
    points.length > 0
      ? `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
      : '';

  const activeLeftPct = activePoint ? (activePoint.x / width) * 100 : 50;
  const activeTopPct = activePoint ? (activePoint.y / height) * 100 : 50;
  const showBelowPoint = activeTopPct < 42;
  const translateX =
    activeLeftPct < 18 ? '-15%' : activeLeftPct > 82 ? '-85%' : '-50%';

  return (
    <div className="bg-white dark:bg-[#081226] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 relative shadow-sm dark:shadow-lg shadow-slate-200/60 dark:shadow-black/20 h-full flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
              {activeTab === 'flow'
                ? 'Revenue & Cash Distribution'
                : activeTab === 'both'
                ? 'Revenue & Flow Analytics'
                : 'Monthly Revenue & Growth'}
            </h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1 border shrink-0 ${
                activeTab === 'flow'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                  : 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
              }`}
            >
              {activeTab === 'flow' ? (
                <>
                  <Sparkles className="w-3 h-3" />{' '}
                  {loading ? 'Syncing...' : `${formatCompactINR(netRevenue)} Base (${netSharePct}%)`}
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-3 h-3" />{' '}
                  {loading ? 'Syncing...' : `${stats?.successful_transactions || 0} Paid Txns`}
                </>
              )}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
            {activeTab === 'flow'
              ? 'Live MongoDB Sankey mapping across plan tiers, gateways, base revenue & GST'
              : 'Verified monthly collections, user signups and AI activity from SU AI Backend'}
          </p>
        </div>

        {/* View Switcher & Range Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.04] p-1 rounded-xl border border-slate-200 dark:border-white/10">
            <button
              onClick={() => setActiveTab('flow')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'flow'
                  ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-500/20 dark:shadow-purple-900/40 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Workflow className={`w-3.5 h-3.5 ${activeTab === 'flow' ? 'text-purple-100' : 'text-purple-600 dark:text-purple-300'}`} />
              <span>Flow</span>
            </button>

            <button
              onClick={() => setActiveTab('trend')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'trend'
                  ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-500/20 dark:shadow-purple-900/40 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <TrendingUp className={`w-3.5 h-3.5 ${activeTab === 'trend' ? 'text-emerald-200' : 'text-emerald-600 dark:text-emerald-400'}`} />
              <span>Trend</span>
            </button>

            <button
              onClick={() => setActiveTab('both')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1 hidden sm:flex ${
                activeTab === 'both'
                  ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-500/20 dark:shadow-purple-900/40 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="View both trend curve and cash flow"
            >
              <Layers className={`w-3.5 h-3.5 ${activeTab === 'both' ? 'text-cyan-200' : 'text-cyan-600 dark:text-cyan-400'}`} />
              <span>Both</span>
            </button>
          </div>

          {(activeTab === 'trend' || activeTab === 'both') && (
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.04] p-1 rounded-xl border border-slate-200 dark:border-white/10 animate-in fade-in duration-150">
              <button
                onClick={() => {
                  setActiveRange('6m');
                  setHoveredIndex(null);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                  activeRange === '6m'
                    ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white border border-slate-300 dark:border-white/20 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                6M
              </button>
              <button
                onClick={() => {
                  setActiveRange('12m');
                  setHoveredIndex(null);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                  activeRange === '12m'
                    ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white border border-slate-300 dark:border-white/20 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                12M
              </button>
            </div>
          )}
        </div>
      </div>

      {/* VIEW 1: REVENUE FLOW (SANKEY) */}
      {(activeTab === 'flow' || activeTab === 'both') && (
        <div className="w-full flex-1 flex flex-col justify-between">
          <RevenueFlow
            standalone={false}
            flowData={flowData}
            stats={stats}
            loading={loading}
          />
        </div>
      )}

      {/* DIVIDER WHEN BOTH ARE ACTIVE */}
      {activeTab === 'both' && (
        <div className="my-7 border-t border-slate-200 dark:border-white/10 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-[#081226] px-3 py-1 rounded-full border border-slate-200 dark:border-white/10 text-[10px] text-slate-500 dark:text-slate-400 font-mono uppercase tracking-wider">
            Monthly Performance Trend
          </div>
        </div>
      )}

      {/* VIEW 2: MONTHLY GROWTH TREND (LINE CHART) */}
      {(activeTab === 'trend' || activeTab === 'both') && (
        <div className="relative w-full flex-1 flex flex-col justify-between overflow-visible animate-in fade-in duration-150">
          <div className="min-h-10 mb-2 flex flex-wrap items-center justify-between text-xs gap-2">
            {hoveredPoint ? (
              <div className="flex items-center gap-3 sm:gap-4 bg-slate-100 dark:bg-white/[0.06] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 animate-in fade-in overflow-hidden">
                <span className="font-bold text-slate-900 dark:text-white shrink-0">{hoveredPoint.month}:</span>
                <span className="text-purple-700 dark:text-[#c084fc] font-mono font-bold shrink-0">
                  ₹{Math.round(hoveredPoint.revenue).toLocaleString('en-IN')}
                </span>
                <span className="text-slate-500 dark:text-slate-400 shrink-0">
                  Txns: <strong className="text-slate-900 dark:text-white">{hoveredPoint.transactions || 0}</strong>
                </span>
                <span className="text-slate-500 dark:text-slate-400 hidden sm:inline shrink-0">
                  Signups: <strong className="text-emerald-600 dark:text-emerald-300">{hoveredPoint.users || 0}</strong>
                </span>
                <span className="text-slate-500 dark:text-slate-400 hidden md:inline shrink-0">
                  AI Jobs: <strong className="text-purple-700 dark:text-purple-300">{hoveredPoint.aiJobs || 0}</strong>
                </span>
              </div>
            ) : (
              <div className="text-slate-500 italic text-[11px] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Hover over any line point to inspect live monthly metrics
              </div>
            )}
            <div className="text-right font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
              Peak: {formatCompactINR(maxRevenue)}
            </div>
          </div>

          {points.length === 0 ? (
            <div className="h-48 sm:h-56 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              No monthly revenue history recorded yet.
            </div>
          ) : (
            <div className="relative w-full h-48 sm:h-56 select-none">
              {/* Floating Tooltip Popup (Reports style) */}
              {activePoint && (
                <div
                  className="absolute pointer-events-none z-30 flex flex-col items-center transition-all duration-150"
                  style={{
                    left: `${activeLeftPct}%`,
                    top: `${activeTopPct}%`,
                    transform: showBelowPoint
                      ? `translate(${translateX}, 16px)`
                      : `translate(${translateX}, calc(-100% - 16px))`,
                  }}
                >
                  {showBelowPoint && (
                    <div className="w-2.5 h-2.5 bg-white dark:bg-[#0b1426] border-l border-t border-purple-400 dark:border-purple-500/60 transform rotate-45 -mb-1.5 z-10" />
                  )}
                  <div className="bg-white/95 dark:bg-[#0b1426]/95 border border-purple-300 dark:border-purple-500/60 rounded-xl px-3.5 py-2 shadow-xl dark:shadow-2xl dark:shadow-purple-950/90 backdrop-blur-md min-w-[145px]">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium text-center">
                      {activePoint.data.month}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-purple-500 dark:bg-purple-400 shadow-[0_0_8px_#a855f7]" />
                      <span>₹{Math.round(activePoint.data.revenue).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 flex items-center justify-center gap-1.5 mt-1 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400" />
                      <span>
                        Txns: {activePoint.data.transactions || 0} • Users: {activePoint.data.users || 0}
                      </span>
                    </div>
                    {typeof activePoint.data.aiJobs === 'number' && (
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400 text-center mt-0.5 font-medium">
                        AI Jobs: {activePoint.data.aiJobs}
                      </div>
                    )}
                  </div>
                  {!showBelowPoint && (
                    <div className="w-2.5 h-2.5 bg-white dark:bg-[#0b1426] border-r border-b border-purple-400 dark:border-purple-500/60 transform rotate-45 -mt-1.5" />
                  )}
                </div>
              )}

              <svg
                viewBox={`0 0 ${width} ${height}`}
                preserveAspectRatio="none"
                className="w-full h-full select-none overflow-visible"
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <defs>
                  <filter id="dash-neon-glow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#a855f7" floodOpacity={isDark ? '0.85' : '0.35'} />
                  </filter>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isDark ? '#c084fc' : '#8b5cf6'} stopOpacity={isDark ? '0.3' : '0.24'} />
                    <stop offset="60%" stopColor="#7d36fa" stopOpacity="0.08" />
                    <stop offset="100%" stopColor={isDark ? '#081226' : '#ffffff'} stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7d36fa" />
                    <stop offset="50%" stopColor={isDark ? '#c084fc' : '#a855f7'} />
                    <stop offset="100%" stopColor={isDark ? '#e879f9' : '#ec4899'} />
                  </linearGradient>
                </defs>

                <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)'} strokeDasharray="3 3" />
                <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)'} strokeDasharray="3 3" />
                <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.12)'} />

                {areaD && <path d={areaD} fill="url(#revenueGradient)" />}
                {pathD && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="url(#lineStroke)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#dash-neon-glow)"
                  />
                )}

                {/* Vertical Dashed Guideline on Hover */}
                {activePoint && (
                  <line
                    x1={activePoint.x}
                    y1={activePoint.y}
                    x2={activePoint.x}
                    y2={height - paddingY}
                    stroke="#a855f7"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    opacity="0.85"
                  />
                )}

                {/* Data Points & X-Axis Labels */}
                {points.map((p, i) => {
                  const isActive = i === hoveredIndex;
                  return (
                    <g key={i}>
                      {isActive && (
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="12"
                          fill="rgba(168, 85, 247, 0.2)"
                          stroke={isDark ? '#c084fc' : '#7d36fa'}
                          strokeWidth="1.5"
                          className="animate-pulse"
                        />
                      )}
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isActive ? 6.5 : 5.5}
                        fill={isActive ? (isDark ? '#ffffff' : '#7d36fa') : (isDark ? '#081226' : '#ffffff')}
                        stroke={isActive ? (isDark ? '#a855f7' : '#ffffff') : (isDark ? '#c084fc' : '#7d36fa')}
                        strokeWidth={isActive ? 3.5 : 2.5}
                        filter={isActive ? 'url(#dash-neon-glow)' : undefined}
                        className="transition-all duration-150"
                      />
                      <text
                        x={p.x}
                        y={height - 10}
                        textAnchor="middle"
                        fontSize="11"
                        fill={isActive ? (isDark ? '#d8b4fe' : '#6d28d9') : (isDark ? '#94a3b8' : '#64748b')}
                        className={isActive ? 'font-bold transition-colors' : 'font-medium transition-colors'}
                      >
                        {p.data.month}
                      </text>
                    </g>
                  );
                })}

                {/* Full-Width Hover Columns */}
                {points.map((p, i) => {
                  const leftEdge = i === 0 ? 0 : (points[i - 1].x + p.x) / 2;
                  const rightEdge = i === points.length - 1 ? width : (p.x + points[i + 1].x) / 2;
                  return (
                    <rect
                      key={`hover-${i}`}
                      x={leftEdge}
                      y={0}
                      width={Math.max(1, rightEdge - leftEdge)}
                      height={height}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIndex(i)}
                      onClick={() => setHoveredIndex(i)}
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {/* Footer Summary stats for Trend View */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3 pt-3.5 border-t border-slate-200 dark:border-white/[0.08] mt-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/30 transition shadow-sm">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">Total Gross Revenue</span>
              <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-mono mt-1 block">
                {formatCompactINR(totalRevenue)}
              </span>
              <span className="text-[10px] text-purple-600 dark:text-purple-400 block mt-0.5">
                Verified paid ledger
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-emerald-500/30 transition shadow-sm">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">Avg Order Value</span>
              <span className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-1 block">
                ₹{Math.round(stats?.avg_order_value || 0).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 block mt-0.5">Per paid transaction</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/30 transition shadow-sm">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">Paid Subscriptions</span>
              <span className="text-base sm:text-lg font-bold text-purple-700 dark:text-purple-300 font-mono mt-1 block">
                {(stats?.paid_subscriptions || 0).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-purple-600/80 dark:text-purple-400/80 block mt-0.5">Active non-free plans</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-sky-500/30 transition shadow-sm">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">Payment Success Rate</span>
              <span className="text-base sm:text-lg font-bold text-sky-600 dark:text-sky-400 font-mono mt-1 block">
                {stats?.payment_success_rate ?? 0}%
              </span>
              <span className="text-[10px] text-sky-600/80 dark:text-sky-400/80 block mt-0.5">
                {stats?.successful_transactions || 0} settled txns
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}