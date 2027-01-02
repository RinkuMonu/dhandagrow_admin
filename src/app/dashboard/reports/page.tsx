'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cachedAdminFetch, createHoverPrefetch, peekAdminSnapshot, prefetchAdminFetch } from '@/lib/adminFetch';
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
  RefreshCw,
  X,
  Trash2,
  Mail,
  Copy,
  Check,
  Pause,
  Play,
  Loader2,
  RotateCcw
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

// Dynamic Report & Schedule Types
interface ReportScheduleItem {
  id: string;
  category: string;
  range: string;
  frequency: string;
  dayOfWeek: string;
  time: string;
  format: string;
  recipientEmail: string;
  active: boolean;
  nextRunAt: string;
  createdAt: string;
}

interface AiSummaryData {
  source: string;
  generatedAt: string;
  headline: string;
  healthStatus: string;
  highlights: string[];
  recommendations: string[];
}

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

interface RangeKpis {
  totalUsers: string;
  usersTrend: string;
  totalRevenue: string;
  revenueTrend: string;
  activeSubscriptions: string;
  subsTrend: string;
  monthlyRevenue: string;
  mrrTrend: string;
}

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
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [selectedCategory, setSelectedCategory] = useState<string>('Overview');
  const [dateRange, setDateRange] = useState<string>('Last 30 Days');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activePointIndex, setActivePointIndex] = useState<number>(4); // Default to 'Nov 23' as in screenshot
  const [showMRR, setShowMRR] = useState<boolean>(true);
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [customFocus, setCustomFocus] = useState<'revenue' | 'users' | 'subscriptions'>('revenue');
  const [customRole, setCustomRole] = useState<'all' | 'businessman' | 'influencer'>('all');
  const [customPlan, setCustomPlan] = useState<string>('all');
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [schedules, setSchedules] = useState<ReportScheduleItem[]>([]);
  const [schedulesLoading, setSchedulesLoading] = useState<boolean>(false);
  const [savingSchedule, setSavingSchedule] = useState<boolean>(false);
  const [schedCategory, setSchedCategory] = useState<string>('Overview');
  const [schedFrequency, setSchedFrequency] = useState<string>('Weekly');
  const [schedDay, setSchedDay] = useState<string>('Monday');
  const [schedTime, setSchedTime] = useState<string>('09:00');
  const [schedEmail, setSchedEmail] = useState<string>('admin@dhandagrow.com');
  const [showAiModal, setShowAiModal] = useState<boolean>(false);
  const [showAllPlansModal, setShowAllPlansModal] = useState<boolean>(false);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiSummary, setAiSummary] = useState<AiSummaryData | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copiedAi, setCopiedAi] = useState<boolean>(false);
  const [apiData, setApiData] = useState<{
    kpis: RangeKpis;
    maxRevenueVal: number;
    chartMeta?: {
      title: string;
      primaryLabel: string;
      secondaryLabel: string;
      isCurrency: boolean;
    };
    chartData: ChartPoint[];
    topPlans?: Array<{ title: string; price?: number; revenue: string; growth: string; users: string }>;
    allPlans?: Array<{ title: string; price?: number; revenue: string; growth: string; users: string }>;
    categoryReports?: Array<{
      id: string;
      title: string;
      description: string;
      category: string;
      period: string;
      format: string;
      metricValue: string;
    }>;
    availablePlans?: string[];
    metaStats?: {
      paidCount: number;
      failedCount: number;
      pendingCount: number;
      newUsers: number;
    };
  } | null>(null);

  const hoverPrefetchRef = useRef(createHoverPrefetch(120));
  useEffect(() => () => hoverPrefetchRef.current.cancel(), []);

  const buildReportsQueryFor = (cat: string, extra?: Record<string, string>) => {
    const params = new URLSearchParams();
    params.set('range', dateRange);
    params.set('category', cat);
    if (cat === 'Custom Reports') {
      if (customStartDate) params.set('startDate', customStartDate);
      if (customEndDate) params.set('endDate', customEndDate);
      params.set('focus', customFocus);
      params.set('role', customRole);
      params.set('plan', customPlan);
    }
    if (extra) {
      for (const [k, v] of Object.entries(extra)) params.set(k, v);
    }
    return params.toString();
  };

  const buildReportsQuery = (extra?: Record<string, string>) =>
    buildReportsQueryFor(selectedCategory, extra);

  const REPORTS_CACHE_TTL = 120_000;
  const categoryCacheRef = useRef<Record<string, any>>({});

  const makeCacheKey = (cat: string) => buildReportsQueryFor(cat);

  const normalizeReportPayload = (data: any) => ({
    kpis: data.kpis,
    maxRevenueVal: Number(data.maxRevenueVal) || 200000,
    chartMeta: data.chartMeta || undefined,
    chartData: data.chartData,
    topPlans: Array.isArray(data.topPlans) ? data.topPlans : undefined,
    allPlans: Array.isArray(data.allPlans) ? data.allPlans : undefined,
    categoryReports: Array.isArray(data.categoryReports) ? data.categoryReports : undefined,
    availablePlans: Array.isArray(data.availablePlans) ? data.availablePlans : undefined,
    metaStats: data.metaStats || undefined
  });

  const storeCategoryViews = (data: any, activeCat: string) => {
    if (data?.kpis && Array.isArray(data?.chartData) && data.chartData.length > 0) {
      categoryCacheRef.current[makeCacheKey(activeCat)] = normalizeReportPayload(data);
    }
    if (data?.categoryViews && typeof data.categoryViews === 'object') {
      for (const [catName, view] of Object.entries<any>(data.categoryViews)) {
        if (view && Array.isArray(view.chartData) && view.chartData.length > 0) {
          categoryCacheRef.current[makeCacheKey(catName)] = {
            kpis: data.kpis,
            maxRevenueVal: Number(view.maxRevenueVal) || 200000,
            chartMeta: view.chartMeta || undefined,
            chartData: view.chartData,
            topPlans: Array.isArray(data.topPlans) ? data.topPlans : undefined,
            allPlans: Array.isArray(data.allPlans) ? data.allPlans : undefined,
            categoryReports: Array.isArray(view.categoryReports)
              ? view.categoryReports
              : Array.isArray(data.categoryReports)
              ? data.categoryReports
              : undefined,
            availablePlans: Array.isArray(data.availablePlans) ? data.availablePlans : undefined,
            metaStats: data.metaStats || undefined
          };
        }
      }
    }
  };

  const loadSchedules = async () => {
    setSchedulesLoading(true);
    try {
      const res = await fetch('/api/admin/reports/schedules');
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.schedules)) setSchedules(json.schedules);
      }
    } catch {
      // Ignore network errors
    } finally {
      setSchedulesLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const applyReportsData = (data: any, activeCat: string) => {
      if (data?.kpis && Array.isArray(data?.chartData) && data.chartData.length > 0) {
        storeCategoryViews(data, activeCat);
        const target = categoryCacheRef.current[makeCacheKey(activeCat)] || normalizeReportPayload(data);
        setApiData(target);
      }
    };
    const loadReports = async () => {
      const key = makeCacheKey(selectedCategory);
      const cached = categoryCacheRef.current[key];
      if (cached) {
        setApiData(cached);
        return;
      }

      try {
        const url = `/api/admin/reports?${key}`;
        const snap = peekAdminSnapshot<any>(url, REPORTS_CACHE_TTL);
        if (!cancelled && snap) {
          applyReportsData(snap, selectedCategory);
        }
        const data = await cachedAdminFetch<any>(url, REPORTS_CACHE_TTL);
        if (!cancelled && data) {
          applyReportsData(data, selectedCategory);
          if (!data.categoryViews) {
            const cats = ['Overview', 'Revenue Reports', 'User Reports', 'Subscription Reports'];
            cats
              .filter((c) => c !== selectedCategory)
              .forEach((c) => {
                const catKey = makeCacheKey(c);
                if (!categoryCacheRef.current[catKey]) {
                  prefetchAdminFetch(`/api/admin/reports?${catKey}`, REPORTS_CACHE_TTL);
                }
              });
          }
        }
      } catch {
        // Fallback to RANGE_DATA_MAP
      }
    };
    loadReports();
    return () => {
      cancelled = true;
    };
  }, [dateRange, selectedCategory, customStartDate, customEndDate, customFocus, customRole, customPlan]);

  const currentRangeData = apiData || {
    kpis: {
      totalUsers: '0',
      usersTrend: '0%',
      totalRevenue: '₹0',
      revenueTrend: '0%',
      activeSubscriptions: '0',
      subsTrend: '0%',
      monthlyRevenue: '₹0',
      mrrTrend: '0%',
    },
    maxRevenueVal: 1000,
    chartData: [
      { date: 'Start', revenue: 0, mrr: 0, revenueFormatted: '₹0', mrrFormatted: '₹0' },
      { date: 'Now', revenue: 0, mrr: 0, revenueFormatted: '₹0', mrrFormatted: '₹0' },
    ],
  };
  const chartData = currentRangeData.chartData;
  const kpis = currentRangeData.kpis;
  const chartMeta = apiData?.chartMeta || {
    title: 'Revenue Overview',
    primaryLabel: 'Revenue',
    secondaryLabel: 'Monthly Revenue',
    isCurrency: true
  };

  const formatYAxisTick = (val: number) => {
    if (val === 0) return '0';
    if (val >= 100000) return `${(val / 100000).toFixed(val % 100000 === 0 ? 0 : 1)}L`;
    if (val >= 1000) return `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}K`;
    return String(val);
  };

  // SVG Chart Geometry
  const svgWidth = 740;
  const svgHeight = 270;
  const paddingLeft = 45;
  const paddingRight = 25;
  const paddingTop = 30;
  const paddingBottom = 40;
  const maxRevenueVal = currentRangeData.maxRevenueVal;

  const chartPoints = chartData.map((d, index) => {
    const usableWidth = svgWidth - paddingLeft - paddingRight;
    const x =
      chartData.length <= 1
        ? paddingLeft + usableWidth / 2
        : paddingLeft + (index / (chartData.length - 1)) * usableWidth;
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

  const safeActiveIdx = Math.min(activePointIndex, chartPoints.length - 1);
  const activeCoord = chartPoints[safeActiveIdx] || chartPoints[0];

  const handleExportAll = () => {
    const liveCategoryReports = apiData?.categoryReports || [];
    const liveTopPlans = apiData?.topPlans || [];
    const csvRows: string[] = [
      'Section,Metric / Title,Value / Detail,Trend / Format,Extra',
      `"Summary","Date Range","${dateRange}","${selectedCategory}","Generated ${new Date().toISOString()}"`,
      `"KPI","Total Users","${kpis.totalUsers}","${kpis.usersTrend}",""`,
      `"KPI","Total Revenue","${kpis.totalRevenue}","${kpis.revenueTrend}",""`,
      `"KPI","Active Subscriptions","${kpis.activeSubscriptions}","${kpis.subsTrend}",""`,
      `"KPI","Monthly Revenue","${kpis.monthlyRevenue}","${kpis.mrrTrend}",""`,
      '',
      `Timeline Date,${chartMeta.primaryLabel},${chartMeta.secondaryLabel}`,
      ...chartData.map((pt) => `"${pt.date}",${pt.revenue},${pt.mrr}`),
      '',
      'Plan Tier,Subscribers,Revenue,Share',
      ...liveTopPlans.map((p) => `"${p.title}","${p.users}","${p.revenue}","${p.growth}"`),
      '',
      'Report ID,Title,Category,Period,Format,Metric,Description',
      ...liveCategoryReports.map(
        (r) =>
          `"${r.id}","${r.title}","${r.category}","${r.period}","${r.format}","${r.metricValue}","${r.description}"`
      )
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeRange = dateRange.toLowerCase().replace(/\s+/g, '_');
    link.href = url;
    link.setAttribute('download', `DhandaGrow_Summary_${safeRange}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setToastMessage(`Exported live ${selectedCategory} summary (${dateRange}) as CSV.`);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleOpenAiSummary = async () => {
    setShowAiModal(true);
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/admin/reports/ai-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          range: dateRange,
          category: selectedCategory,
          kpis,
          topPlans: apiData?.topPlans || [],
          metaStats: apiData?.metaStats || {},
          chartData
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Failed to generate AI summary');
      setAiSummary(json);
    } catch (err: any) {
      setAiError(err?.message || 'Unable to generate summary right now.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSchedule(true);
    try {
      const res = await fetch('/api/admin/reports/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: schedCategory,
          range: dateRange,
          frequency: schedFrequency,
          dayOfWeek: schedDay,
          time: schedTime,
          format: 'CSV',
          recipientEmail: schedEmail
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Failed to save schedule');
      if (json.schedule) setSchedules((prev) => [json.schedule, ...prev]);
      setToastMessage(`Saved ${schedFrequency.toLowerCase()} schedule for ${schedCategory}`);
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: any) {
      setToastMessage(err?.message || 'Could not save schedule');
      setTimeout(() => setToastMessage(null), 3000);
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleToggleSchedule = async (item: ReportScheduleItem) => {
    const nextActive = !item.active;
    setSchedules((prev) => prev.map((s) => (s.id === item.id ? { ...s, active: nextActive } : s)));
    await fetch('/api/admin/reports/schedules', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, active: nextActive })
    }).catch(() => {});
  };

  const handleDeleteSchedule = async (id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
    await fetch(`/api/admin/reports/schedules?id=${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }).catch(() => {});
    setToastMessage('Deleted report schedule');
    setTimeout(() => setToastMessage(null), 2500);
  };

  const activeFiltersCount =
    (customStartDate ? 1 : 0) +
    (customEndDate ? 1 : 0) +
    (customRole !== 'all' ? 1 : 0) +
    (customPlan !== 'all' ? 1 : 0);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-white/95 dark:bg-purple-950/90 border border-purple-300 dark:border-purple-500/40 text-purple-900 dark:text-purple-100 text-xs font-semibold shadow-xl shadow-purple-500/15 dark:shadow-2xl backdrop-blur-xl flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[#a855f7]" />
            Reports
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track performance, analyze data and generate detailed reports.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <div className="flex-1 sm:flex-initial flex items-center gap-2 bg-white/95 dark:bg-[#0e1a33]/90 border border-slate-200/80 dark:border-white/10 px-3 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 min-w-[140px]">
            <Calendar className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <select
              value={dateRange}
              onChange={(e) => {
                const next = e.target.value;
                setDateRange(next);
                setToastMessage(`Showing reports & analytics for ${next}`);
                setTimeout(() => setToastMessage(null), 2500);
              }}
              className="w-full bg-transparent focus:outline-none text-slate-900 dark:text-white cursor-pointer"
            >
              <option value="Last 7 Days" className="bg-white dark:bg-[#081226]">Last 7 Days</option>
              <option value="Last 30 Days" className="bg-white dark:bg-[#081226]">Last 30 Days</option>
              <option value="Last 90 Days" className="bg-white dark:bg-[#081226]">Last 90 Days</option>
              <option value="This Financial Year" className="bg-white dark:bg-[#081226]">This Financial Year</option>
            </select>
          </div>

          <button
            onClick={handleExportAll}
            className="flex-1 sm:flex-initial justify-center flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#2D115F] to-[#7d36fa] hover:from-[#371675] hover:to-[#8c48ff] text-white text-xs font-semibold shadow-lg shadow-purple-900/30 border border-purple-500/30 transition-all cursor-pointer hover:scale-102 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            Export Summary
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. TOP KPI STATS CARDS WITH NEON WAVES                                    */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 xl:gap-4">
        {/* Card 1: Total Users (Purple Wave) */}
        <div className="bg-white/95 dark:bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-3.5 sm:p-4 xl:p-5 relative overflow-hidden shadow-xl shadow-slate-200/60 dark:shadow-black/30 backdrop-blur-md group hover:border-purple-500/40 transition-all flex flex-col justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 xl:gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0 shadow-inner">
              <Users className="w-4 h-4 sm:w-[18px] sm:h-[18px] xl:w-5 xl:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg sm:text-xl lg:text-[19px] xl:text-[22px] 2xl:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                {kpis.totalUsers}
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] xl:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="truncate">Total Users</span>
                <span
                  className={`font-semibold shrink-0 text-[10px] sm:text-[11px] xl:text-xs flex items-center gap-0.5 ${
                    String(kpis.usersTrend || '').startsWith('↓')
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {kpis.usersTrend}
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
        <div className="bg-white/95 dark:bg-[#0c162d]/90 border border-emerald-500/20 rounded-2xl p-3.5 sm:p-4 xl:p-5 relative overflow-hidden shadow-xl shadow-slate-200/60 dark:shadow-black/30 backdrop-blur-md group hover:border-emerald-500/40 transition-all flex flex-col justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 xl:gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 shadow-inner">
              <Briefcase className="w-4 h-4 sm:w-[18px] sm:h-[18px] xl:w-5 xl:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg sm:text-xl lg:text-[19px] xl:text-[22px] 2xl:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                {kpis.totalRevenue}
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] xl:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="truncate">Total Revenue</span>
                <span
                  className={`font-semibold shrink-0 text-[10px] sm:text-[11px] xl:text-xs flex items-center gap-0.5 ${
                    String(kpis.revenueTrend || '').startsWith('↓')
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {kpis.revenueTrend}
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
        <div className="bg-white/95 dark:bg-[#0c162d]/90 border border-sky-500/20 rounded-2xl p-3.5 sm:p-4 xl:p-5 relative overflow-hidden shadow-xl shadow-slate-200/60 dark:shadow-black/30 backdrop-blur-md group hover:border-sky-500/40 transition-all flex flex-col justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 xl:gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0 shadow-inner">
              <Crown className="w-4 h-4 sm:w-[18px] sm:h-[18px] xl:w-5 xl:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg sm:text-xl lg:text-[19px] xl:text-[22px] 2xl:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                {kpis.activeSubscriptions}
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] xl:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="truncate">Active Subscriptions</span>
                <span
                  className={`font-semibold shrink-0 text-[10px] sm:text-[11px] xl:text-xs flex items-center gap-0.5 ${
                    String(kpis.subsTrend || '').startsWith('↓')
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {kpis.subsTrend}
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
        <div className="bg-white/95 dark:bg-[#0c162d]/90 border border-amber-500/20 rounded-2xl p-3.5 sm:p-4 xl:p-5 relative overflow-hidden shadow-xl shadow-slate-200/60 dark:shadow-black/30 backdrop-blur-md group hover:border-amber-500/40 transition-all flex flex-col justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 xl:gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[#d96821] dark:text-[#fc9a5d] shrink-0 shadow-inner">
              <TrendingUp className="w-4 h-4 sm:w-[18px] sm:h-[18px] xl:w-5 xl:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg sm:text-xl lg:text-[19px] xl:text-[22px] 2xl:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                {kpis.monthlyRevenue}
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] xl:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="truncate">
                  Monthly Revenue
                </span>
                <span
                  className={`font-semibold shrink-0 text-[10px] sm:text-[11px] xl:text-xs flex items-center gap-0.5 ${
                    String(kpis.mrrTrend || '').startsWith('↓')
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {kpis.mrrTrend}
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
        <div className="lg:col-span-8 bg-white/95 dark:bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-4 sm:p-5 shadow-xl shadow-slate-200/60 dark:shadow-black/40 backdrop-blur-md flex flex-col justify-between">
          {/* Chart Header & Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-2 shrink-0">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                {chartMeta.title}
              </h2>
            </div>

            {/* Legend Toggles */}
            <div className="flex items-center gap-3 sm:gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-sm shadow-purple-500" />
                <span>{chartMeta.primaryLabel}</span>
              </div>
              <button
                onClick={() => setShowMRR(!showMRR)}
                className={`flex items-center gap-1.5 transition-colors cursor-pointer ${showMRR ? 'text-slate-700 dark:text-slate-300' : 'text-slate-500 line-through'
                  }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-sm shadow-sky-400" />
                <span>{chartMeta.secondaryLabel}</span>
              </button>
            </div>
          </div>

          {/* Interactive Chart Container */}
          <div className="w-full overflow-x-auto sm:overflow-visible purple-scrollbar">
          <div className="relative w-full min-w-[520px] sm:min-w-0 flex-1 min-h-[250px] sm:min-h-[290px] select-none flex items-center justify-center">
            {/* Floating Tooltip matching ChatGPT UI screenshot */}
            {activeCoord && (() => {
              const leftPct = (activeCoord.x / svgWidth) * 100;
              const topPct = (activeCoord.yRevenue / svgHeight) * 100;
              const showBelow = topPct < 36;
              const isNearLeft = leftPct < 20;
              const isNearRight = leftPct > 80;
              const translateX = isNearLeft ? '-8%' : isNearRight ? '-92%' : '-50%';
              const translateY = showBelow ? '14px' : 'calc(-100% - 14px)';
              const notchAlign = isNearLeft ? 'self-start ml-2' : isNearRight ? 'self-end mr-2' : 'self-center';

              return (
                <div
                  className="absolute pointer-events-none z-30"
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: `translate(${translateX}, ${translateY})`,
                  }}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`tooltip-${safeActiveIdx}`}
                      initial={{ opacity: 0, y: showBelow ? -4 : 4, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="flex flex-col"
                    >
                      {showBelow && (
                        <div className={`w-2.5 h-2.5 bg-white dark:bg-[#0b1426] border-l border-t border-purple-400 dark:border-purple-500/60 transform rotate-45 -mb-1.5 z-10 ${notchAlign}`} />
                      )}
                      <div className="bg-white/95 dark:bg-[#0b1426]/95 border border-purple-300 dark:border-purple-500/60 rounded-xl px-3.5 py-2 shadow-lg shadow-purple-500/15 dark:shadow-2xl dark:shadow-purple-950/90 backdrop-blur-md whitespace-nowrap">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium text-center">
                          {activeCoord.data.date}
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1.5 mt-0.5">
                          <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0" />
                          <span>{activeCoord.data.revenueFormatted}</span>
                        </div>
                        {showMRR && (
                          <div className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 flex items-center justify-center gap-1.5 mt-0.5 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                            <span>{chartMeta.secondaryLabel}: {activeCoord.data.mrrFormatted}</span>
                          </div>
                        )}
                      </div>
                      {!showBelow && (
                        <div className={`w-2.5 h-2.5 bg-white dark:bg-[#0b1426] border-r border-b border-purple-400 dark:border-purple-500/60 transform rotate-45 -mt-1.5 ${notchAlign}`} />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              );
            })()}

            {/* SVG Plot */}
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible"
            >
              <defs>
                {/* Purple Neon Glow Filter */}
                <filter id="revenue-neon-glow" x="-20%" y="-40%" width="140%" height="180%">
                  <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#a855f7" floodOpacity={isDark ? '0.85' : '0.35'} />
                </filter>
                <filter id="mrr-neon-glow" x="-20%" y="-40%" width="140%" height="180%">
                  <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#38bdf8" floodOpacity={isDark ? '0.75' : '0.35'} />
                </filter>

                {/* Shaded Area Under Curve */}
                <linearGradient id="revenue-area-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity={isDark ? '0.38' : '0.24'} />
                  <stop offset="70%" stopColor="#6320d4" stopOpacity="0.08" />
                  <stop offset="100%" stopColor={isDark ? '#081226' : '#ffffff'} stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid lines & Y-Axis values */}
              {[1, 0.75, 0.5, 0.25, 0]
                .map((factor) => Math.round(maxRevenueVal * factor))
                .map((val, idx) => {
                  const usableHeight = svgHeight - paddingTop - paddingBottom;
                  const y = svgHeight - paddingBottom - (val / maxRevenueVal) * usableHeight;
                  return (
                    <g key={idx}>
                      <text
                        x={paddingLeft - 10}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-500 text-[11px] font-mono select-none"
                      >
                        {formatYAxisTick(val)}
                      </text>
                      <line
                        x1={paddingLeft}
                        y1={y}
                        x2={svgWidth - paddingRight}
                        y2={y}
                        stroke={isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.08)'}
                        strokeDasharray="4 4"
                      />
                    </g>
                  );
                })}

              {/* Area Under Revenue Curve */}
              <motion.path
                initial={false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                d={revenueAreaD}
                fill="url(#revenue-area-grad)"
              />

              {/* Optional MRR Curve */}
              {showMRR && (
                <motion.path
                  initial={false}
                  animate={{ pathLength: 1, opacity: 0.8 }}
                  transition={{ duration: 0.2 }}
                  d={mrrSpline}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                  filter="url(#mrr-neon-glow)"
                />
              )}

              {/* Main Glowing Revenue Spline Curve */}
              <motion.path
                initial={false}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.2 }}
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
                    ? 'fill-purple-700 dark:fill-purple-300 font-bold'
                    : 'fill-slate-500'
                    }`}
                >
                  {pt.data.date}
                </text>
              ))}
            </svg>
          </div>
          </div>
        </div>

        {/* Right: Report Categories Panel (4 cols) */}
        <div className="lg:col-span-4 bg-white/95 dark:bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-4 sm:p-5 shadow-xl shadow-slate-200/60 dark:shadow-black/40 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <LayoutGrid className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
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
                    onMouseEnter={() => {
                      if (cat.name === selectedCategory || cat.name === 'Custom Reports') return;
                      const catKey = makeCacheKey(cat.name);
                      if (!categoryCacheRef.current[catKey]) {
                        hoverPrefetchRef.current.schedule(() => {
                          prefetchAdminFetch(`/api/admin/reports?${catKey}`, REPORTS_CACHE_TTL);
                        });
                      }
                    }}
                    onMouseLeave={() => hoverPrefetchRef.current.cancel()}
                    onClick={() => {
                      const catKey = makeCacheKey(cat.name);
                      const cached = categoryCacheRef.current[catKey];
                      if (cached) {
                        setApiData(cached);
                      } else {
                        const snap = peekAdminSnapshot<any>(`/api/admin/reports?${catKey}`, REPORTS_CACHE_TTL);
                        if (snap?.kpis && Array.isArray(snap?.chartData) && snap.chartData.length > 0) {
                          storeCategoryViews(snap, cat.name);
                          setApiData(categoryCacheRef.current[catKey] || normalizeReportPayload(snap));
                        }
                      }
                      setSelectedCategory(cat.name);
                      if (cat.name === 'Custom Reports') {
                        setShowCustomModal(true);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer ${isActive
                      ? 'bg-gradient-to-r from-[#2D115F] via-[#6320d4] to-[#8c48ff] text-white shadow-lg shadow-purple-900/40 border border-purple-400/50 scale-[1.01]'
                      : 'bg-slate-100/80 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.07] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-white/5'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-1.5 rounded-lg ${isActive
                          ? 'bg-slate-100/80 dark:bg-white/20 text-slate-900 dark:text-white'
                          : 'bg-slate-100/80 dark:bg-white/[0.05] text-purple-600 dark:text-purple-400'
                          }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold tracking-tight">
                        {cat.name}
                      </span>
                    </div>

                    <ChevronRight
                      className={`w-4 h-4 transition-transform ${isActive ? 'text-slate-900 dark:text-white translate-x-0.5' : 'text-slate-500'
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
        <div className="lg:col-span-8 bg-white/95 dark:bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-4 sm:p-5 shadow-xl shadow-slate-200/60 dark:shadow-black/40 backdrop-blur-md">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Top Performing Plans
              </h2>
            </div>
            <button
              onClick={() => setShowAllPlansModal(true)}
              className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {(!apiData?.topPlans || apiData.topPlans.length === 0) ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {!apiData ? 'Loading top performing plans...' : 'No plan data available.'}
              </div>
            ) : apiData.topPlans.map((p, idx) => ({
                  ...p,
                  icon: idx === 0 ? Crown : idx === 1 ? Briefcase : Sparkles,
                  color:
                    idx === 0
                      ? 'text-purple-600 dark:text-purple-400 bg-purple-500/15 border-purple-500/30'
                      : idx === 1
                      ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/30'
                      : 'text-sky-600 dark:text-sky-400 bg-sky-500/15 border-sky-500/30'
                })).map((plan, idx) => {
              const IconC = plan.icon;
              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] border border-slate-200/80 dark:border-white/5 transition-all flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl border ${plan.color}`}>
                      <IconC className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">{plan.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{plan.users}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-900 dark:text-white font-mono">{plan.revenue}</div>
                    <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">{plan.growth}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actiobns cols) */}
        <div className="lg:col-span-4 bg-white/95 dark:bg-[#0c162d]/90 border border-purple-500/20 rounded-2xl p-4 sm:p-5 shadow-xl shadow-slate-200/60 dark:shadow-black/40 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <Zap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Quick Actions
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleExportAll}
                className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer group hover:border-purple-500/40"
              >
                <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                  <Download className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Download</span>
              </button>

              <button
                onClick={() => {
                  setShowScheduleModal(true);
                  loadSchedules();
                }}
                className="relative p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer group hover:border-purple-500/40"
              >
                {schedules.filter((s) => s.active).length > 0 && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
                    {schedules.filter((s) => s.active).length}
                  </span>
                )}
                <div className="p-2 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 group-hover:scale-110 transition-transform">
                  <Calendar className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Schedule</span>
              </button>

              <button
                onClick={() => setShowCustomModal(true)}
                className="relative p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer group hover:border-purple-500/40"
              >
                {activeFiltersCount > 0 && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
                    {activeFiltersCount}
                  </span>
                )}
                <div className="p-2 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                  <Filter className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Filter</span>
              </button>

              <button
                onClick={handleOpenAiSummary}
                className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer group hover:border-purple-500/40"
              >
                <div className="p-2 rounded-lg bg-[#fc9a5d]/15 text-[#fc9a5d] group-hover:scale-110 transition-transform">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">AI Summary</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Report Builder Modal */}
      {showCustomModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md"
          onClick={() => setShowCustomModal(false)}
        >
          <div
            className="bg-white dark:bg-[#0B101D] max-w-md w-full max-h-[90vh] overflow-y-auto purple-scrollbar p-5 sm:p-6 rounded-3xl border border-purple-500/30 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Custom Report Builder</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSelectedCategory('Custom Reports');
                setShowCustomModal(false);
                setToastMessage('Generated custom report from live database');
                setTimeout(() => setToastMessage(null), 2500);
              }}
              className="space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1.5">Start Date</label>
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1.5">End Date</label>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1.5">Report Focus</label>
                <select
                  value={customFocus}
                  onChange={(e) =>
                    setCustomFocus(e.target.value as 'revenue' | 'users' | 'subscriptions')
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="revenue">Revenue &amp; Payments</option>
                  <option value="users">Users &amp; Signups</option>
                  <option value="subscriptions">Subscriptions</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1.5">Account Role</label>
                  <select
                    value={customRole}
                    onChange={(e) =>
                      setCustomRole(e.target.value as 'all' | 'businessman' | 'influencer')
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Roles</option>
                    <option value="businessman">Businessmen Only</option>
                    <option value="influencer">Influencers Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1.5">Plan Tier</label>
                  <select
                    value={customPlan}
                    onChange={(e) => setCustomPlan(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Plans</option>
                    {(apiData?.availablePlans && apiData.availablePlans.length > 0
                      ? apiData.availablePlans
                      : ['Free', 'Pro', 'Pro Plus', 'Business', 'Business Premium']
                    ).map((planName) => (
                      <option key={planName} value={planName}>
                        {planName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setCustomStartDate('');
                    setCustomEndDate('');
                    setCustomFocus('revenue');
                    setCustomRole('all');
                    setCustomPlan('all');
                    setSelectedCategory('Overview');
                    setShowCustomModal(false);
                    setToastMessage('Filters reset to live Overview');
                    setTimeout(() => setToastMessage(null), 2500);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.06] hover:bg-slate-200/70 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#2D115F] to-[#7d36fa] hover:from-[#371675] hover:to-[#8c48ff] text-white font-semibold shadow-lg shadow-purple-600/30 cursor-pointer"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Automated Exports Modal */}
      {showScheduleModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md"
          onClick={() => setShowScheduleModal(false)}
        >
          <div
            className="bg-white dark:bg-[#0B101D] max-w-lg w-full p-6 rounded-3xl border border-purple-500/30 shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Schedule Recurring Reports
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowScheduleModal(false)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSchedule} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1">Report Category</label>
                  <select
                    value={schedCategory}
                    onChange={(e) => setSchedCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="Overview">Overview</option>
                    <option value="Revenue Reports">Revenue Reports</option>
                    <option value="User Reports">User Reports</option>
                    <option value="Subscription Reports">Subscription Reports</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1">Frequency</label>
                  <select
                    value={schedFrequency}
                    onChange={(e) => setSchedFrequency(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {schedFrequency === 'Weekly' && (
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 mb-1">Day of Week</label>
                    <select
                      value={schedDay}
                      onChange={(e) => setSchedDay(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                    >
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className={schedFrequency === 'Weekly' ? '' : 'col-span-2'}>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1">Send Time</label>
                  <input
                    type="time"
                    value={schedTime}
                    onChange={(e) => setSchedTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1">Recipient Email</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={schedEmail}
                      onChange={(e) => setSchedEmail(e.target.value)}
                      placeholder="admin@dhandagrow.com"
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingSchedule}
                    className="w-full sm:w-auto justify-center px-4 py-2 rounded-xl bg-gradient-to-r from-[#2D115F] to-[#7d36fa] hover:from-[#371675] hover:to-[#8c48ff] text-white font-semibold shadow-md disabled:opacity-60 cursor-pointer flex items-center gap-1.5"
                  >
                    {savingSchedule && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Save Schedule
                  </button>
                </div>
              </div>
            </form>

            <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Active &amp; Saved Schedules ({schedules.length})
              </div>
              {schedulesLoading ? (
                <div className="py-4 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading schedules...
                </div>
              ) : schedules.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  No automated report schedules saved yet. Create one above.
                </div>
              ) : (
                <div className="space-y-2">
                  {schedules.map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {s.category} • {s.frequency}{s.frequency === 'Weekly' ? ` (${s.dayOfWeek})` : ''} at {s.time}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {s.recipientEmail} • Next: {new Date(s.nextRunAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleSchedule(s)}
                          title={s.active ? 'Pause schedule' : 'Resume schedule'}
                          className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                            s.active
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                              : 'bg-slate-200/70 dark:bg-white/5 border-slate-300 dark:border-white/10 text-slate-500'
                          }`}
                        >
                          {s.active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSchedule(s.id)}
                          title="Delete schedule"
                          className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* All Plans Breakdown Modal */}
      {showAllPlansModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md"
          onClick={() => setShowAllPlansModal(false)}
        >
          <div
            className="bg-white dark:bg-[#0B101D] max-w-lg w-full p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-purple-500/30 shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <Crown className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white break-words">
                    All Subscription Plans ({(apiData?.allPlans || apiData?.topPlans || []).length})
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Live subscriber count &amp; revenue breakdown across every plan tier
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAllPlansModal(false)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {(apiData?.allPlans || apiData?.topPlans || []).length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No plans found.
                </div>
              ) : (
                (apiData?.allPlans || apiData?.topPlans || []).map((plan, idx) => {
                  const IconC = idx === 0 ? Crown : idx === 1 ? Briefcase : Sparkles;
                  const iconColor =
                    idx === 0
                      ? 'text-purple-600 dark:text-purple-400 bg-purple-500/15 border-purple-500/30'
                      : idx === 1
                      ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/30'
                      : idx === 2
                      ? 'text-sky-600 dark:text-sky-400 bg-sky-500/15 border-sky-500/30'
                      : idx === 3
                      ? 'text-amber-600 dark:text-amber-400 bg-amber-500/15 border-amber-500/30'
                      : 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-500/15 border-fuchsia-500/30';

                  return (
                    <div
                      key={plan.title}
                      className="p-3 sm:p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2 rounded-xl border shrink-0 ${iconColor}`}>
                          <IconC className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {plan.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                            <span>{plan.users}</span>
                            {typeof plan.price === 'number' && (
                              <>
                                <span>•</span>
                                <span className="font-mono text-purple-600 dark:text-purple-300">
                                  {plan.price === 0 ? 'Free' : `₹${plan.price.toLocaleString('en-IN')}/mo`}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono">
                          {plan.revenue}
                        </div>
                        <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {plan.growth}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <a
                href="/dashboard/billing/plans"
                className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-semibold flex items-center gap-1"
              >
                <span>Manage Subscription Plans</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setShowAllPlansModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.06] hover:bg-slate-200/70 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Executive Summary Modal */}
      {showAiModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md"
          onClick={() => setShowAiModal(false)}
        >
          <div
            className="bg-white dark:bg-[#0B101D] max-w-lg w-full p-6 rounded-3xl border border-purple-500/30 shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#fc9a5d]" />
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    AI Executive Summary
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {selectedCategory} • {dateRange}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAiModal(false)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {aiLoading ? (
              <div className="py-10 flex flex-col items-center justify-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                <Loader2 className="w-6 h-6 animate-spin text-purple-600 dark:text-purple-400" />
                <span>Analyzing live database metrics and generating executive report...</span>
              </div>
            ) : aiError ? (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400">
                {aiError}
              </div>
            ) : aiSummary ? (
              <div className="space-y-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 mb-0.5">
                      {aiSummary.source}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {aiSummary.headline}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shrink-0">
                    {aiSummary.healthStatus}
                  </span>
                </div>

                <div>
                  <div className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-2">
                    Key Highlights
                  </div>
                  <ul className="space-y-2">
                    {aiSummary.highlights.map((h, i) => (
                      <li
                        key={i}
                        className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/5 text-slate-700 dark:text-slate-200 leading-relaxed"
                      >
                        • {h}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-2">
                    Recommended Actions
                  </div>
                  <ul className="space-y-2">
                    {aiSummary.recommendations.map((r, i) => (
                      <li
                        key={i}
                        className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-slate-800 dark:text-slate-200 leading-relaxed"
                      >
                        → {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleOpenAiSummary}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.06] hover:bg-slate-200/70 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const text = `${aiSummary.headline}\n\nHighlights:\n${aiSummary.highlights.map((h) => `- ${h}`).join('\n')}\n\nRecommendations:\n${aiSummary.recommendations.map((r) => `- ${r}`).join('\n')}`;
                      navigator.clipboard?.writeText(text);
                      setCopiedAi(true);
                      setTimeout(() => setCopiedAi(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2D115F] to-[#7d36fa] text-white font-semibold shadow-md cursor-pointer"
                  >
                    {copiedAi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedAi ? 'Copied!' : 'Copy Summary'}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
