'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  Download,
  Calendar,
  FileSpreadsheet,
  TrendingUp,
  Users,
  Briefcase,
  Crown,
  Sparkles,
  Filter,
  CheckCircle2,
  FileText,
  Clock,
  ArrowDownToLine,
  LayoutGrid,
  SlidersHorizontal,
  IndianRupee,
  Star,
  Zap,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

interface ReportItem {
  id: string;
  title: string;
  description: string;
  category: 'Revenue' | 'Users' | 'AI' | 'Marketing';
  period: string;
  format: 'CSV' | 'PDF' | 'XLSX';
  fileSize: string;
  generatedDate: string;
  status: 'Ready' | 'Processing';
}

const mockReports: ReportItem[] = [
  {
    id: 'rep-01',
    title: 'Monthly Revenue & GST Billing Statement',
    description: 'Detailed breakdown of merchant subscriptions, Razorpay/Stripe transactions, and GST calculations.',
    category: 'Revenue',
    period: 'November 2026',
    format: 'CSV',
    fileSize: '2.4 MB',
    generatedDate: 'Nov 15, 2026',
    status: 'Ready',
  },
  {
    id: 'rep-02',
    title: 'Merchant Onboarding & Growth Analytics',
    description: 'User registration velocity, active store metrics, and regional merchant distribution across India.',
    category: 'Users',
    period: 'Last 30 Days',
    format: 'PDF',
    fileSize: '4.1 MB',
    generatedDate: 'Nov 16, 2026',
    status: 'Ready',
  },
  {
    id: 'rep-03',
    title: 'AI Engine Token Usage & Prompt Consumption',
    description: 'Deep-dive audit of Gemini 2.0 API calls, WhatsApp marketing bot queries, and copy generation quotas.',
    category: 'AI',
    period: 'Q3 - Q4 2026',
    format: 'XLSX',
    fileSize: '1.8 MB',
    generatedDate: 'Nov 17, 2026',
    status: 'Ready',
  },
  {
    id: 'rep-04',
    title: 'Marketing Campaign ROI & Conversion Funnel',
    description: 'Meta Ads, Google Search campaigns, lead acquisition costs (CAC), and customer lifetime value (LTV).',
    category: 'Marketing',
    period: 'Oct - Nov 2026',
    format: 'PDF',
    fileSize: '3.6 MB',
    generatedDate: 'Nov 14, 2026',
    status: 'Ready',
  },
  {
    id: 'rep-05',
    title: 'Platform Churn & Retention Cohort Analysis',
    description: '90-day retention curves, subscription renewal rates, and churn reason categorisation.',
    category: 'Revenue',
    period: 'Quarterly',
    format: 'CSV',
    fileSize: '1.2 MB',
    generatedDate: 'Nov 10, 2026',
    status: 'Ready',
  },
];

// High-fidelity animated neon wavy sparkline matching the ChatGPT UI mockup
function WaveSparkline({
  color,
  gradientId,
  variantA,
  variantB,
}: {
  color: string;
  gradientId: string;
  variantA: string;
  variantB: string;
}) {
  return (
    <div className="relative w-full h-14 overflow-hidden mt-3 pointer-events-none">
      <svg
        viewBox="0 0 280 56"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`${gradientId}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="65%" stopColor={color} stopOpacity="0.08" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
          <filter id={`${gradientId}-glow`} x="-20%" y="-40%" width="140%" height="180%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={color} floodOpacity="0.9" />
          </filter>
        </defs>

        {/* Ambient Area Gradient Under Wave */}
        <motion.path
          animate={{
            d: [
              `${variantA} L 280 56 L 0 56 Z`,
              `${variantB} L 280 56 L 0 56 Z`,
              `${variantA} L 280 56 L 0 56 Z`,
            ],
          }}
          transition={{
            duration: 3.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          fill={`url(#${gradientId}-fill)`}
        />

        {/* Primary Glowing Neon Wave Stroke */}
        <motion.path
          animate={{
            d: [variantA, variantB, variantA],
          }}
          transition={{
            duration: 3.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          fill="none"
          stroke={color}
          strokeWidth="2.8"
          strokeLinecap="round"
          filter={`url(#${gradientId}-glow)`}
        />
      </svg>
    </div>
  );
}

// Chart Data Points matching the screenshot 
interface ChartPoint {
  date: string;
  revenue: number;
  mrr: number;
  revenueFormatted: string;
  mrrFormatted: string;
}

const chartData: ChartPoint[] = [
  { date: 'Nov 11', revenue: 65000, mrr: 22000, revenueFormatted: '₹65,000', mrrFormatted: '₹22,000' },
  { date: 'Nov 14', revenue: 98000, mrr: 29000, revenueFormatted: '₹98,000', mrrFormatted: '₹29,000' },
  { date: 'Nov 17', revenue: 124000, mrr: 34000, revenueFormatted: '₹1,24,000', mrrFormatted: '₹34,000' },
  { date: 'Nov 20', revenue: 104000, mrr: 31000, revenueFormatted: '₹1,04,000', mrrFormatted: '₹31,000' },
  { date: 'Nov 23', revenue: 154320, mrr: 45210, revenueFormatted: '₹1,54,320', mrrFormatted: '₹45,210' },
  { date: 'Nov 26', revenue: 118000, mrr: 36000, revenueFormatted: '₹1,18,000', mrrFormatted: '₹36,000' },
  { date: 'Nov 29', revenue: 168000, mrr: 48000, revenueFormatted: '₹1,68,000', mrrFormatted: '₹48,000' },
  { date: 'Dec 02', revenue: 152000, mrr: 44000, revenueFormatted: '₹1,52,000', mrrFormatted: '₹44,000' },
];

// Smooth Catmull-Rom spline curve calculation
function calculateSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 >= points.length ? points.length - 1 : i + 2];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;

    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  return d;
}

export default function ReportsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('Overview');
  const [dateRange, setDateRange] = useState<string>('Last 30 Days');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activePointIndex, setActivePointIndex] = useState<number>(4); // Default to 'Nov 23' as in screenshot
  const [showMRR, setShowMRR] = useState<boolean>(true);

  // SVG Chart Geometry
  const svgWidth = 740;
  const svgHeight = 270;
  const paddingLeft = 45;
  const paddingRight = 25;
  const paddingTop = 30;
  const paddingBottom = 40;
  const maxRevenueVal = 200000;

  const chartPoints = chartData.map((d, index) => {
    const usableWidth = svgWidth - paddingLeft - paddingRight;
    const x = paddingLeft + (index / (chartData.length - 1)) * usableWidth;
    const usableHeight = svgHeight - paddingTop - paddingBottom;
    const yRevenue = svgHeight - paddingBottom - (d.revenue / maxRevenueVal) * usableHeight;
    const yMrr = svgHeight - paddingBottom - (d.mrr / maxRevenueVal) * usableHeight;
    return { x, yRevenue, yMrr, data: d };
  });

  const revenueSpline = calculateSmoothPath(chartPoints.map((p) => ({ x: p.x, y: p.yRevenue })));
  const mrrSpline = calculateSmoothPath(chartPoints.map((p) => ({ x: p.x, y: p.yMrr })));

  const lastPoint = chartPoints[chartPoints.length - 1];
  const firstPoint = chartPoints[0];
  const revenueAreaD = `${revenueSpline} L ${lastPoint.x} ${svgHeight - paddingBottom} L ${firstPoint.x} ${svgHeight - paddingBottom} Z`;

  const activeCoord = chartPoints[activePointIndex] || chartPoints[4];

  const handleDownload = (report: ReportItem) => {
    setToastMessage(`Downloading ${report.title} (${report.format})...`);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleExportAll = () => {
    setToastMessage(`Exporting comprehensive ${selectedCategory} analytics package...`);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const filteredReports =
    selectedCategory === 'Overview' || selectedCategory === 'All'
      ? mockReports
      : mockReports.filter(
        (r) =>
          r.category.toLowerCase() === selectedCategory.replace(' Reports', '').toLowerCase()
      );

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-purple-950/90 border border-purple-500/40 text-purple-200 text-xs font-semibold shadow-2xl backdrop-blur-xl flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[#a855f7]" />
            Reports
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track performance, analyze data and generate detailed reports.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 bg-[#0e1a33]/90 border border-white/10 px-3 py-2 rounded-xl text-xs text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-purple-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent focus:outline-none text-white cursor-pointer"
            >
              <option value="Last 7 Days" className="bg-[#081226]">Last 7 Days</option>
              <option value="Last 30 Days" className="bg-[#081226]">Last 30 Days</option>
              <option value="Last 90 Days" className="bg-[#081226]">Last 90 Days</option>
              <option value="This Financial Year" className="bg-[#081226]">This Financial Year</option>
            </select>
          </div>

          <button
            onClick={handleExportAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#2D115F] to-[#7d36fa] hover:from-[#371675] hover:to-[#8c48ff] text-white text-xs font-semibold shadow-lg shadow-purple-900/30 border border-purple-500/30 transition-all cursor-pointer hover:scale-102"
          >
            <Download className="w-3.5 h-3.5" />
            Export Summary
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. TOP KPI STATS CARDS WITH NEON WAVES                                    */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 xl:gap-4">
        {/* Card 1: Total Users (Purple Wave) */}
        <div className="bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-3.5 sm:p-4 xl:p-5 relative overflow-hidden shadow-xl shadow-black/30 backdrop-blur-md group hover:border-purple-500/40 transition-all flex flex-col justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 xl:gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 shadow-inner">
              <Users className="w-4 h-4 sm:w-[18px] sm:h-[18px] xl:w-5 xl:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg sm:text-xl lg:text-[19px] xl:text-[22px] 2xl:text-2xl font-bold text-white tracking-tight leading-tight truncate">
                12,480
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] xl:text-xs text-slate-400 mt-0.5">
                <span className="truncate">Total Users</span>
                <span className="text-emerald-400 font-semibold shrink-0 text-[10px] sm:text-[11px] xl:text-xs flex items-center gap-0.5">
                  ↑ 12.5%
                </span>
              </div>
            </div>
          </div>

          {/* Animated Glowing Purple Wave */}
          <WaveSparkline
            color="#a855f7"
            gradientId="wave-users"
            variantA="M 0 34 C 40 14, 80 50, 125 24 C 170 0, 205 48, 245 20 C 265 6, 275 34, 280 28"
            variantB="M 0 26 C 45 46, 85 12, 130 36 C 175 54, 210 14, 250 34 C 268 44, 276 22, 280 24"
          />
        </div>

        {/* Card 2: Total Revenue (Cyan/Emerald Wave) */}
        <div className="bg-[#0c162d]/90 border border-emerald-500/20 rounded-2xl p-3.5 sm:p-4 xl:p-5 relative overflow-hidden shadow-xl shadow-black/30 backdrop-blur-md group hover:border-emerald-500/40 transition-all flex flex-col justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 xl:gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
              <Briefcase className="w-4 h-4 sm:w-[18px] sm:h-[18px] xl:w-5 xl:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg sm:text-xl lg:text-[19px] xl:text-[22px] 2xl:text-2xl font-bold text-white tracking-tight leading-tight truncate">
                ₹1,54,320
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] xl:text-xs text-slate-400 mt-0.5">
                <span className="truncate">Total Revenue</span>
                <span className="text-emerald-400 font-semibold shrink-0 text-[10px] sm:text-[11px] xl:text-xs flex items-center gap-0.5">
                  ↑ 18.2%
                </span>
              </div>
            </div>
          </div>

          {/* Animated Glowing Emerald/Cyan Wave */}
          <WaveSparkline
            color="#10b981"
            gradientId="wave-revenue"
            variantA="M 0 28 C 45 44, 90 14, 140 34 C 185 48, 225 16, 255 30 L 280 24"
            variantB="M 0 36 C 40 16, 95 48, 145 22 C 190 6, 230 42, 260 20 L 280 28"
          />
        </div>

        {/* Card 3: Active Subscriptions (Blue Wave) */}
        <div className="bg-[#0c162d]/90 border border-sky-500/20 rounded-2xl p-3.5 sm:p-4 xl:p-5 relative overflow-hidden shadow-xl shadow-black/30 backdrop-blur-md group hover:border-sky-500/40 transition-all flex flex-col justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 xl:gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0 shadow-inner">
              <Crown className="w-4 h-4 sm:w-[18px] sm:h-[18px] xl:w-5 xl:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg sm:text-xl lg:text-[19px] xl:text-[22px] 2xl:text-2xl font-bold text-white tracking-tight leading-tight truncate">
                3,270
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] xl:text-xs text-slate-400 mt-0.5">
                <span className="truncate">Active Subscriptions</span>
                <span className="text-emerald-400 font-semibold shrink-0 text-[10px] sm:text-[11px] xl:text-xs flex items-center gap-0.5">
                  ↑ 10.1%
                </span>
              </div>
            </div>
          </div>

          {/* Animated Glowing Sky/Blue Wave */}
          <WaveSparkline
            color="#38bdf8"
            gradientId="wave-subs"
            variantA="M 0 32 C 40 16, 80 48, 130 24 C 175 8, 215 44, 250 22 L 280 26"
            variantB="M 0 24 C 35 44, 85 14, 135 34 C 180 50, 220 16, 255 34 L 280 20"
          />
        </div>

        {/* Card 4: Monthly revenue (Orange Wave) */}
        <div className="bg-[#0c162d]/90 border border-amber-500/20 rounded-2xl p-3.5 sm:p-4 xl:p-5 relative overflow-hidden shadow-xl shadow-black/30 backdrop-blur-md group hover:border-amber-500/40 transition-all flex flex-col justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 xl:gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[#fc9a5d] shrink-0 shadow-inner">
              <TrendingUp className="w-4 h-4 sm:w-[18px] sm:h-[18px] xl:w-5 xl:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg sm:text-xl lg:text-[19px] xl:text-[22px] 2xl:text-2xl font-bold text-white tracking-tight leading-tight truncate">
                ₹45,210
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] xl:text-xs text-slate-400 mt-0.5">
                <span className="truncate">
                  Monthly Revenue
                </span>
                <span className="text-emerald-400 font-semibold shrink-0 text-[10px] sm:text-[11px] xl:text-xs flex items-center gap-0.5">
                  ↑ 8.4%
                </span>
              </div>
            </div>
          </div>

          {/* Animated Glowing Amber/Orange Wave */}
          <WaveSparkline
            color="#fc9a5d"
            gradientId="wave-mrr"
            variantA="M 0 34 C 45 18, 90 46, 140 22 C 185 8, 225 40, 255 24 L 280 28"
            variantB="M 0 26 C 45 44, 95 14, 145 36 C 190 48, 230 18, 260 32 L 280 22"
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN SECTION: REVENUE OVERVIEW (LEFT) & REPORT CATEGORIES (RIGHT)      */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Revenue Overview Animated Chart (8 cols) */}
        <div className="lg:col-span-8 bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-4 sm:p-5 shadow-xl shadow-black/40 backdrop-blur-md flex flex-col justify-between">
          {/* Chart Header & Legend */}
          <div className="flex items-center justify-between gap-3 mb-2 shrink-0">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Revenue Overview
              </h2>
            </div>

            {/* Legend Toggles */}
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-sm shadow-purple-500" />
                <span>Revenue</span>
              </div>
              <button
                onClick={() => setShowMRR(!showMRR)}
                className={`flex items-center gap-1.5 transition-colors cursor-pointer ${showMRR ? 'text-slate-300' : 'text-slate-500 line-through'
                  }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-sm shadow-sky-400" />
                <span>Monthly Revenue</span>
              </button>
            </div>
          </div>

          {/* Interactive Chart Container */}
          <div className="relative w-full flex-1 min-h-[260px] sm:min-h-[290px] select-none flex items-center justify-center">
            {/* Floating Tooltip matching ChatGPT UI screenshot */}
            <AnimatePresence>
              {activeCoord && (
                <motion.div
                  key={`tooltip-${activePointIndex}`}
                  initial={{ opacity: 0, y: -4, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute pointer-events-none z-30 flex flex-col items-center"
                  style={{
                    left: `${(activeCoord.x / svgWidth) * 100}%`,
                    top: `${(activeCoord.yRevenue / svgHeight) * 100}%`,
                    transform: 'translate(-50%, -125%)',
                  }}
                >
                  <div className="bg-[#0b1426]/95 border border-purple-500/60 rounded-xl px-3.5 py-2 shadow-2xl shadow-purple-950/90 backdrop-blur-md">
                    <div className="text-[11px] text-slate-400 font-medium text-center">
                      {activeCoord.data.date}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-purple-400" />
                      <span>{activeCoord.data.revenueFormatted}</span>
                    </div>
                    {showMRR && (
                      <div className="text-[10px] font-semibold text-sky-400 flex items-center justify-center gap-1.5 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                        <span>MRR: {activeCoord.data.mrrFormatted}</span>
                      </div>
                    )}
                  </div>
                  {/* Tooltip Downward Arrow Notch */}
                  <div className="w-2.5 h-2.5 bg-[#0b1426] border-r border-b border-purple-500/60 transform rotate-45 -mt-1" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* SVG Plot */}
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible"
            >
              <defs>
                {/* Purple Neon Glow Filter */}
                <filter id="revenue-neon-glow" x="-20%" y="-40%" width="140%" height="180%">
                  <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#a855f7" floodOpacity="0.85" />
                </filter>
                <filter id="mrr-neon-glow" x="-20%" y="-40%" width="140%" height="180%">
                  <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#38bdf8" floodOpacity="0.75" />
                </filter>

                {/* Shaded Area Under Curve */}
                <linearGradient id="revenue-area-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.38" />
                  <stop offset="70%" stopColor="#6320d4" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#081226" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid lines & Y-Axis values */}
              {[
                { label: '2L', val: 200000 },
                { label: '1.5L', val: 150000 },
                { label: '1L', val: 100000 },
                { label: '50K', val: 50000 },
                { label: '0', val: 0 },
              ].map((grid, idx) => {
                const usableHeight = svgHeight - paddingTop - paddingBottom;
                const y = svgHeight - paddingBottom - (grid.val / maxRevenueVal) * usableHeight;
                return (
                  <g key={idx}>
                    <text
                      x={paddingLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 text-[11px] font-mono select-none"
                    >
                      {grid.label}
                    </text>
                    <line
                      x1={paddingLeft}
                      y1={y}
                      x2={svgWidth - paddingRight}
                      y2={y}
                      stroke="rgba(255, 255, 255, 0.06)"
                      strokeDasharray="4 4"
                    />
                  </g>
                );
              })}

              {/* Area Under Revenue Curve */}
              <motion.path
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1 }}
                d={revenueAreaD}
                fill="url(#revenue-area-grad)"
              />

              {/* Optional MRR Curve */}
              {showMRR && (
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: 'easeInOut' }}
                  d={mrrSpline}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                  filter="url(#mrr-neon-glow)"
                  opacity="0.8"
                />
              )}

              {/* Main Glowing Revenue Spline Curve */}
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
                d={revenueSpline}
                fill="none"
                stroke="#a855f7"
                strokeWidth="3.5"
                strokeLinecap="round"
                filter="url(#revenue-neon-glow)"
              />

              {/* Vertical Dashed Guideline for Active Data Point */}
              {activeCoord && (
                <line
                  x1={activeCoord.x}
                  y1={activeCoord.yRevenue}
                  x2={activeCoord.x}
                  y2={svgHeight - paddingBottom}
                  stroke="#a855f7"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  opacity="0.85"
                />
              )}

              {/* Glowing Circle Marker on Active Point */}
              {activeCoord && (
                <g>
                  {/* Outer pulse wave */}
                  <motion.circle
                    cx={activeCoord.x}
                    cy={activeCoord.yRevenue}
                    r="8"
                    animate={{ r: [6, 14, 6], opacity: [0.8, 0.2, 0.8] }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                    fill="none"
                    stroke="#c084fc"
                    strokeWidth="2"
                  />
                  {/* Solid core circle */}
                  <circle
                    cx={activeCoord.x}
                    cy={activeCoord.yRevenue}
                    r="5"
                    fill="#ffffff"
                    stroke="#a855f7"
                    strokeWidth="3.5"
                    filter="url(#revenue-neon-glow)"
                  />
                </g>
              )}

              {/* Invisible Hover Rectangles to select points on mouse hover */}
              {chartPoints.map((pt, index) => {
                const colWidth = (svgWidth - paddingLeft - paddingRight) / chartPoints.length;
                return (
                  <rect
                    key={index}
                    x={pt.x - colWidth / 2}
                    y={paddingTop}
                    width={colWidth}
                    height={svgHeight - paddingTop - paddingBottom}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setActivePointIndex(index)}
                    onClick={() => setActivePointIndex(index)}
                  />
                );
              })}

              {/* X-Axis Dates */}
              {chartPoints.map((pt, index) => (
                <text
                  key={index}
                  x={pt.x}
                  y={svgHeight - 12}
                  textAnchor="middle"
                  className={`text-[11px] font-medium transition-colors select-none ${index === activePointIndex
                    ? 'fill-purple-300 font-bold'
                    : 'fill-slate-500'
                    }`}
                >
                  {pt.data.date}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* Right: Report Categories Panel (4 cols) */}
        <div className="lg:col-span-4 bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-4 sm:p-5 shadow-xl shadow-black/40 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <LayoutGrid className="w-5 h-5 text-purple-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Report Categories
              </h2>
            </div>

            {/* Clean Category Buttons matching ChatGPT UI */}
            <div className="space-y-2">
              {[
                { name: 'Overview', icon: BarChart3 },
                { name: 'Revenue Reports', icon: IndianRupee },
                { name: 'User Reports', icon: Users },
                { name: 'Subscription Reports', icon: Crown },
                { name: 'Custom Reports', icon: SlidersHorizontal },
              ].map((cat) => {
                const IconComponent = cat.icon;
                const isActive = selectedCategory === cat.name;

                return (
                  <button
                    key={cat.name}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer ${isActive
                      ? 'bg-gradient-to-r from-[#2D115F] via-[#6320d4] to-[#8c48ff] text-white shadow-lg shadow-purple-900/40 border border-purple-400/50 scale-[1.01]'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] text-slate-300 hover:text-white border border-white/5'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-1.5 rounded-lg ${isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-white/[0.05] text-purple-400'
                          }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold tracking-tight">
                        {cat.name}
                      </span>
                    </div>

                    <ChevronRight
                      className={`w-4 h-4 transition-transform ${isActive ? 'text-white translate-x-0.5' : 'text-slate-500'
                        }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. BOTTOM SECTION: TOP PERFORMING PLANS & QUICK ACTIONS                   */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Performing Plans (8 cols) */}
        <div className="lg:col-span-8 bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-4 sm:p-5 shadow-xl shadow-black/40 backdrop-blur-md">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-purple-400" />
              <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Top Performing Plans
              </h2>
            </div>
            <button
              onClick={() => setSelectedCategory('Subscription Reports')}
              className="text-xs text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {[
              {
                title: 'Pro Plan',
                revenue: '₹40,000',
                growth: '+22.4%',
                users: '1,240 subscribers',
                icon: Crown,
                color: 'text-purple-400 bg-purple-500/15 border-purple-500/30',
              },
              {
                title: 'Business Plan',
                revenue: '₹72,500',
                growth: '+18.2%',
                users: '820 subscribers',
                icon: Briefcase,
                color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
              },
              {
                title: 'Enterprise Plan',
                revenue: '₹41,820',
                growth: '+31.5%',
                users: '180 subscribers',
                icon: Sparkles,
                color: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
              },
            ].map((plan, idx) => {
              const IconC = plan.icon;
              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 transition-all flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl border ${plan.color}`}>
                      <IconC className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{plan.title}</div>
                      <div className="text-xs text-slate-400">{plan.users}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-bold text-white font-mono">{plan.revenue}</div>
                    <div className="text-[11px] font-semibold text-emerald-400">{plan.growth}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions (4 cols) */}
        <div className="lg:col-span-4 bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-4 sm:p-5 shadow-xl shadow-black/40 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <Zap className="w-4 h-4 text-purple-400" />
              <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Quick Actions
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleExportAll}
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer group hover:border-purple-500/40"
              >
                <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 group-hover:scale-110 transition-transform">
                  <Download className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-200">Download</span>
              </button>

              <button
                onClick={() => setToastMessage('Scheduled recurring export for every Monday 9:00 AM')}
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer group hover:border-purple-500/40"
              >
                <div className="p-2 rounded-lg bg-sky-500/15 text-sky-400 group-hover:scale-110 transition-transform">
                  <Calendar className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-200">Schedule</span>
              </button>

              <button
                onClick={() => setToastMessage('Filter modal opened')}
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer group hover:border-purple-500/40"
              >
                <div className="p-2 rounded-lg bg-purple-500/15 text-purple-400 group-hover:scale-110 transition-transform">
                  <Filter className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-200">Filter</span>
              </button>

              <button
                onClick={() => setToastMessage('AI generating executive revenue report...')}
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer group hover:border-purple-500/40"
              >
                <div className="p-2 rounded-lg bg-[#fc9a5d]/15 text-[#fc9a5d] group-hover:scale-110 transition-transform">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-200">AI Summary</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
