'use client';

import React, { useState } from 'react';
import { Calendar, ArrowUpRight } from 'lucide-react';

interface MonthlyData {
  month: string;
  revenue: number; // in INR
  users: number;
  aiTokensMillions: number;
}

export function RevenueChart() {
  const [activeRange, setActiveRange] = useState<'6m' | '12m'>('6m');
  const [hoveredPoint, setHoveredPoint] = useState<MonthlyData | null>(null);

  const data6m: MonthlyData[] = [
    { month: 'Jun', revenue: 680000, users: 920, aiTokensMillions: 12.4 },
    { month: 'Jul', revenue: 840000, users: 1140, aiTokensMillions: 16.8 },
    { month: 'Aug', revenue: 990000, users: 1320, aiTokensMillions: 19.5 },
    { month: 'Sep', revenue: 1150000, users: 1540, aiTokensMillions: 22.1 },
    { month: 'Oct', revenue: 1320000, users: 1710, aiTokensMillions: 26.4 },
    { month: 'Nov', revenue: 1482500, users: 1842, aiTokensMillions: 31.8 }
  ];

  const data12m: MonthlyData[] = [
    { month: 'Dec', revenue: 320000, users: 410, aiTokensMillions: 5.2 },
    { month: 'Jan', revenue: 410000, users: 560, aiTokensMillions: 7.1 },
    { month: 'Feb', revenue: 520000, users: 700, aiTokensMillions: 9.3 },
    { month: 'Mar', revenue: 610000, users: 810, aiTokensMillions: 10.9 },
    { month: 'Apr', revenue: 650000, users: 880, aiTokensMillions: 11.5 },
    { month: 'May', revenue: 660000, users: 900, aiTokensMillions: 11.9 },
    ...data6m
  ];

  const currentData = activeRange === '6m' ? data6m : data12m;
  const maxRevenue = Math.max(...currentData.map((d) => d.revenue));

  // Compute SVG polyline / path coordinates
  const width = 640;
  const height = 220;
  const paddingX = 40;
  const paddingY = 30;

  const points = currentData.map((d, index) => {
    const x = paddingX + (index / (currentData.length - 1)) * (width - 2 * paddingX);
    const y = height - paddingY - (d.revenue / maxRevenue) * (height - 2 * paddingY);
    return { x, y, data: d };
  });

  const pathD = points.reduce((acc, p, index) => {
    return `${acc} ${index === 0 ? 'M' : 'L'} ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

  return (
    <div className="bg-[#081226] p-5 sm:p-6 rounded-2xl border border-white/10 relative overflow-hidden shadow-lg shadow-black/20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">

            <h2 className="text-base font-medium text-white tracking-tight">Revenue & Business Growth</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" /> +24.8% MoM

            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Sample trend for layout preview. Connect billing data to show actual revenue.
          </p>
        </div>

        {/* Range Selector */}
        <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/10 self-start sm:self-auto">
          <button
            onClick={() => setActiveRange('6m')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
              activeRange === '6m'
                ? 'bg-[#7d36fa] text-white border border-purple-500/50 shadow-md shadow-purple-900/30'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Last 6 Months
          </button>
          <button
            onClick={() => setActiveRange('12m')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
              activeRange === '12m'
                ? 'bg-[#7d36fa] text-white border border-purple-500/50 shadow-md shadow-purple-900/30'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Annual (12M)
          </button>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="relative w-full overflow-hidden">
        {/* Hover details badge */}
        <div className="h-10 mb-2 flex items-center justify-between text-xs">
          {hoveredPoint ? (
            <div className="flex items-center gap-4 bg-white/[0.06] px-3 py-1.5 rounded-xl border border-white/15 animate-in fade-in">
              <span className="font-bold text-white">{hoveredPoint.month} 2026:</span>
              <span className="text-[#c084fc] font-mono font-bold">
                ₹{hoveredPoint.revenue.toLocaleString('en-IN')}
              </span>
              <span className="text-slate-400">
                Active Users: <strong className="text-white">{hoveredPoint.users}</strong>
              </span>
              <span className="text-slate-400 hidden sm:inline">
                AI Tokens: <strong className="text-purple-300">{hoveredPoint.aiTokensMillions}M</strong>
              </span>
            </div>
          ) : (
            <div className="text-slate-500 italic text-[11px] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Hover over any data point to inspect month-end metrics
            </div>
          )}
          <div className="text-right font-mono text-[11px] text-slate-400">
            Peak: ₹{(maxRevenue / 100000).toFixed(2)} Lakhs
          </div>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 sm:h-56 select-none overflow-visible">
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c084fc" stopOpacity="0.3" />
              <stop offset="60%" stopColor="#7d36fa" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#081226" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#e879f9" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="rgba(255,255,255,0.1)" />

          {/* Shaded Area */}
          <path d={areaD} fill="url(#revenueGradient)" />

          {/* Main Trend Line */}
          <path
            d={pathD}
            fill="none"
            stroke="url(#lineStroke)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Data Points */}
          {points.map((p, i) => (
            <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredPoint(p.data)} onMouseLeave={() => setHoveredPoint(null)}>
              <circle
                cx={p.x}
                cy={p.y}
                r="6"
                className="fill-[#081226] stroke-[#c084fc] stroke-[2.5px] hover:r-8 hover:stroke-white transition-all"
              />
              <text
                x={p.x}
                y={height - 10}
                textAnchor="middle"
                fontSize="11"
                fill="#94a3b8"
                className="font-medium"
              >
                {p.data.month}
              </text>
            </g>
          ))}
        </svg>
      </div>


      {/* Footer Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/[0.08] mt-4">
        <div>
          <span className="text-[11px] text-slate-400 block">Total GMV</span>
          <span className="text-sm font-bold text-white font-mono">₹64.6 Lakhs</span>
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block">Avg Subscription</span>
          <span className="text-sm font-bold text-emerald-400 font-mono">₹118 / mo</span>
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block">Active Subscriptions</span>
          <span className="text-sm font-bold text-purple-300 font-mono">1,842 Shops</span>
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block">Payment Success Rate</span>
          <span className="text-sm font-bold text-white font-mono">99.4% (Razorpay)</span>
        </div>

      </div>
    </div>
  );
}

