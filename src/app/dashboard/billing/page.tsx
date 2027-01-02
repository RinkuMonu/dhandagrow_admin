'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cachedAdminFetch, peekAdminSnapshot } from '@/lib/adminFetch';
import {
  CreditCard,
  IndianRupee,
  TrendingUp,
  RotateCcw,
  Calendar,
  Layers,
  Receipt,
  Download,
  Check,
  CheckCircle2,
  X,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Crown,
  FileText,
  Settings,
  ShieldCheck,
  Search,
  Filter,
  BarChart2,
  ChevronRight,
  Zap,
  Edit3
} from 'lucide-react';
import { PlanConfig, BillingCycle, PLAN_PRICING, Transaction } from '@/lib/types';
import { BUSINESS_DASHBOARD_PLANS } from '@/lib/plans';
import { getSafeAvatarUrl } from '@/lib/userMapper';

export interface RecentTxn {
  id: string;
  user: string;
  email: string;
  avatar: string;
  plan: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Failed';
  date: string;
}

const RECENT_TRANSACTIONS: RecentTxn[] = [
  {
    id: 'TX-101',
    user: 'Rahul Sharma',
    email: 'rahul.s@sharmasarees.in',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    plan: 'Pro',
    amount: 2999,
    status: 'Paid',
    date: '17 Nov 2026, 10:30 AM',
  },
  {
    id: 'TX-102',
    user: 'Priya Verma',
    email: 'priya@vermacrafts.com',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    plan: 'Basic',
    amount: 799,
    status: 'Paid',
    date: '17 Nov 2026, 09:15 AM',
  },
  {
    id: 'TX-103',
    user: 'Aman Singh',
    email: 'aman@singhorganics.in',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
    plan: 'Business',
    amount: 4999,
    status: 'Pending',
    date: '17 Nov 2026, 08:45 AM',
  },
  {
    id: 'TX-104',
    user: 'Sneha Patel',
    email: 'sneha@pateljewels.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    plan: 'Pro',
    amount: 2999,
    status: 'Paid',
    date: '16 Nov 2026, 06:20 PM',
  },
  {
    id: 'TX-105',
    user: 'Vikram Roy',
    email: 'vikram@roysilks.in',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    plan: 'Enterprise',
    amount: 9999,
    status: 'Paid',
    date: '16 Nov 2026, 03:10 PM',
  },
];

const OFFICIAL_PLANS: PlanConfig[] = BUSINESS_DASHBOARD_PLANS;

interface RevenuePoint {
  label: string;
  value: number;
  displayValue: string;
}

const REVENUE_DATASETS: Record<
  'Weekly' | 'Monthly' | 'Yearly',
  {
    yMax: number;
    yLabels: string[];
    defaultActiveIndex: number;
    points: RevenuePoint[];
  }
> = {
  Weekly: {
    yMax: 250000,
    yLabels: ['₹2.5L', '₹1.8L', '₹1.0L', '₹0'],
    defaultActiveIndex: 4,
    points: [
      { label: 'W1', value: 95000, displayValue: '₹95,000' },
      { label: 'W2', value: 140000, displayValue: '₹1,40,000' },
      { label: 'W3', value: 115000, displayValue: '₹1,15,000' },
      { label: 'W4', value: 185000, displayValue: '₹1,85,000' },
      { label: 'W5', value: 210000, displayValue: '₹2,10,000' },
      { label: 'W6', value: 195000, displayValue: '₹1,95,000' },
    ],
  },
  Monthly: {
    yMax: 600000,
    yLabels: ['₹6L', '₹4L', '₹2L', '₹0'],
    defaultActiveIndex: 4, // May
    points: [
      { label: 'Jan', value: 120000, displayValue: '₹1,20,000' },
      { label: 'Feb', value: 210000, displayValue: '₹2,10,000' },
      { label: 'Mar', value: 190000, displayValue: '₹1,90,000' },
      { label: 'Apr', value: 280000, displayValue: '₹2,80,000' },
      { label: 'May', value: 485000, displayValue: '₹4,85,000' },
      { label: 'Jun', value: 420000, displayValue: '₹4,20,000' },
    ],
  },
  Yearly: {
    yMax: 8000000,
    yLabels: ['₹80L', '₹55L', '₹25L', '₹0'],
    defaultActiveIndex: 5, // 2026
    points: [
      { label: '2021', value: 1250000, displayValue: '₹12,50,000' },
      { label: '2022', value: 2400000, displayValue: '₹24,00,000' },
      { label: '2023', value: 3820000, displayValue: '₹38,20,000' },
      { label: '2024', value: 4580000, displayValue: '₹45,80,000' },
      { label: '2025', value: 5840000, displayValue: '₹58,40,000' },
      { label: '2026', value: 7250000, displayValue: '₹72,50,000' },
    ],
  },
};

export default function BillingManagementPage() {
  const [timeRange, setTimeRange] = useState<'Today' | 'This Week' | 'This Month' | 'This Year' | 'Custom'>('This Month');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [showCustomPicker, setShowCustomPicker] = useState<boolean>(false);
  const [loadingBilling, setLoadingBilling] = useState<boolean>(true);
  const [transactions, setTransactions] = useState<RecentTxn[]>([]);
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    successfulPayments: 0,
    failedPayments: 0,
    pendingPayments: 0,
    successRate: 0,
    comparisonLabel: 'from last month',
    revenueChangePct: null as string | null,
    revenuePositive: true,
    successChangePct: null as string | null,
    successPositive: true,
    failedChangePct: null as string | null,
    failedPositive: false,
    pendingChangePct: null as string | null,
    pendingPositive: true
  });
  const [revenueCycle, setRevenueCycle] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Monthly');
  const [activePointIndex, setActivePointIndex] = useState<number>(4);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [plans, setPlans] = useState<PlanConfig[]>(OFFICIAL_PLANS);
  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [priceInput, setPriceInput] = useState<number>(0);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [apiRevenueDatasets, setApiRevenueDatasets] = useState<typeof REVENUE_DATASETS>(REVENUE_DATASETS);
  const [planDistribution, setPlanDistribution] = useState<{
    totalUsers: number;
    items: { name: string; count: number; percentage: number; color: string }[];
  }>({
    totalUsers: 0,
    items: [
      { name: 'Basic Plan', count: 848, percentage: 68, color: '#9333ea' },
      { name: 'Pro Plan', count: 274, percentage: 22, color: '#06b6d4' },
      { name: 'Business Plan', count: 126, percentage: 10, color: '#f97316' }
    ]
  });

  const fetchBillingData = useCallback(
    async (
      range: 'Today' | 'This Week' | 'This Month' | 'This Year' | 'Custom',
      startDate?: string,
      endDate?: string
    ) => {
      try {
        const params = new URLSearchParams();
        params.set('range', range);
        if (range === 'Custom') {
          if (startDate) params.set('startDate', startDate);
          if (endDate) params.set('endDate', endDate);
        }

        const url = `/api/admin/billing?${params.toString()}`;
        const applyBillingData = (data: any) => {
          const rawTx: Transaction[] = Array.isArray(data.transactions) ? data.transactions : [];
          const mappedTx: RecentTxn[] = rawTx.map((t) => {
            const parsedDate = new Date(t.date);
            const formattedDate = Number.isNaN(parsedDate.getTime())
              ? t.date
              : parsedDate.toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                });
            const statusLabel: RecentTxn['status'] =
              t.status === 'failed'
                ? 'Failed'
                : t.status === 'pending'
                ? 'Pending'
                : 'Paid';

            return {
              id: t.id,
              user: t.userName || 'Active Merchant',
              email: t.userEmail || 'billing@dhandagrow.com',
              avatar: getSafeAvatarUrl(undefined, t.userName || 'User'),
              plan: t.planName || 'Pro',
              amount: Number(t.amount) || 0,
              status: statusLabel,
              date: formattedDate
            };
          });

          setTransactions(mappedTx);
          if (Array.isArray(data.plans) && data.plans.length > 0) {
            setPlans(data.plans);
          }
          if (data.revenueDatasets) {
            setApiRevenueDatasets(data.revenueDatasets);
          }
          if (data.planDistribution && Array.isArray(data.planDistribution.items)) {
            setPlanDistribution(data.planDistribution);
          }
          if (data.metrics) {
            setMetrics({
              totalRevenue: Number(data.metrics.totalRevenue) || 0,
              successfulPayments: Number(data.metrics.successfulPayments) || 0,
              failedPayments: Number(data.metrics.failedPayments) || 0,
              pendingPayments: Number(data.metrics.pendingPayments) || 0,
              successRate: Number(data.metrics.successRate) || 0,
              comparisonLabel: String(data.metrics.comparisonLabel || 'overall'),
              revenueChangePct: data.metrics.revenueChangePct ?? null,
              revenuePositive: Boolean(data.metrics.revenuePositive ?? true),
              successChangePct: data.metrics.successChangePct ?? null,
              successPositive: Boolean(data.metrics.successPositive ?? true),
              failedChangePct: data.metrics.failedChangePct ?? null,
              failedPositive: Boolean(data.metrics.failedPositive ?? false),
              pendingChangePct: data.metrics.pendingChangePct ?? null,
              pendingPositive: Boolean(data.metrics.pendingPositive ?? true)
            });
          }
        };

        const snap = peekAdminSnapshot<any>(url, 30000);
        if (snap) {
          applyBillingData(snap);
          setLoadingBilling(false);
        } else {
          setLoadingBilling(true);
        }

        const data = await cachedAdminFetch<any>(url, 30000);
        if (!data) return;
        applyBillingData(data);
      } catch {
        // ignore network errors
      } finally {
        setLoadingBilling(false);
      }
    },
    []
  );

  useEffect(() => {
    if (timeRange !== 'Custom') {
      fetchBillingData(timeRange);
    }
  }, [timeRange, fetchBillingData]);

  // Dynamic Revenue Chart Datasets for Weekly, Monthly, Yearly
  const REVENUE_CHART_DATA = useMemo(() => {
    switch (revenueCycle) {
      case 'Weekly':
        return {
          yLabels: ['₹2.5L', '₹1.8L', '₹90K', '₹0'],
          points: [
            { label: 'Mon', val: '₹52,000', x: 30, y: 155.6 },
            { label: 'Tue', val: '₹68,000', x: 120, y: 145.0 },
            { label: 'Wed', val: '₹74,000', x: 210, y: 141.0 },
            { label: 'Thu', val: '₹95,000', x: 300, y: 127.2 },
            { label: 'Fri', val: '₹1,42,000', x: 390, y: 96.2 },
            { label: 'Sat', val: '₹1,85,000', x: 480, y: 67.8, defaultActive: true },
            { label: 'Sun', val: '₹1,60,000', x: 570, y: 84.3 },
          ],
          curve: 'M 30,155.6 C 55.2,152.6 69.6,149.1 120,145.0 C 170.4,140.9 159.6,146.0 210,141.0 C 260.4,136.0 249.6,139.7 300,127.2 C 350.4,114.7 339.6,112.8 390,96.2 C 440.4,79.6 429.6,71.1 480,67.8 C 530.4,64.5 544.8,79.7 570,84.3',
          area: 'M 30,155.6 C 55.2,152.6 69.6,149.1 120,145.0 C 170.4,140.9 159.6,146.0 210,141.0 C 260.4,136.0 249.6,139.7 300,127.2 C 350.4,114.7 339.6,112.8 390,96.2 C 440.4,79.6 429.6,71.1 480,67.8 C 530.4,64.5 544.8,79.7 570,84.3 L 570,190 L 30,190 Z',
          growth: '+14.2% vs last week',
        };
      case 'Yearly':
        return {
          yLabels: ['₹75L', '₹50L', '₹25L', '₹0'],
          points: [
            { label: '2021', val: '₹12.5L', x: 30, y: 162.5 },
            { label: '2022', val: '₹21.8L', x: 138, y: 142.0 },
            { label: '2023', val: '₹34.2L', x: 246, y: 114.7 },
            { label: '2024', val: '₹48.5L', x: 354, y: 83.3 },
            { label: '2025', val: '₹58.0L', x: 462, y: 62.4, defaultActive: true },
            { label: '2026', val: '₹64.5L', x: 570, y: 48.1 },
          ],
          curve: 'M 30,162.5 C 60.2,156.8 77.5,155.4 138,142.0 C 198.5,128.6 185.5,131.1 246,114.7 C 306.5,98.3 293.5,97.9 354,83.3 C 414.5,68.7 401.5,72.3 462,62.4 C 522.5,52.5 539.8,52.1 570,48.1',
          area: 'M 30,162.5 C 60.2,156.8 77.5,155.4 138,142.0 C 198.5,128.6 185.5,131.1 246,114.7 C 306.5,98.3 293.5,97.9 354,83.3 C 414.5,68.7 401.5,72.3 462,62.4 C 522.5,52.5 539.8,52.1 570,48.1 L 570,190 L 30,190 Z',
          growth: '+28.6% Annual Growth',
        };
      case 'Monthly':
      default:
        return {
          yLabels: ['₹6L', '₹4L', '₹2L', '₹0'],
          points: [
            { label: 'Jan', val: '₹1,25,000', x: 30, y: 155.6 },
            { label: 'Feb', val: '₹2,10,000', x: 138, y: 132.3 },
            { label: 'Mar', val: '₹2,45,000', x: 246, y: 122.6 },
            { label: 'Apr', val: '₹3,20,000', x: 354, y: 102.0 },
            { label: 'May', val: '₹4,85,000', x: 462, y: 56.6, defaultActive: true },
            { label: 'Jun', val: '₹4,30,000', x: 570, y: 71.8 },
          ],
          curve: 'M 30,155.6 C 60.2,149.1 77.5,141.5 138,132.3 C 198.5,123.1 185.5,131.1 246,122.6 C 306.5,114.1 293.5,120.5 354,102.0 C 414.5,83.5 401.5,65.1 462,56.6 C 522.5,48.1 539.8,67.5 570,71.8',
          area: 'M 30,155.6 C 60.2,149.1 77.5,141.5 138,132.3 C 198.5,123.1 185.5,131.1 246,122.6 C 306.5,114.1 293.5,120.5 354,102.0 C 414.5,83.5 401.5,65.1 462,56.6 C 522.5,48.1 539.8,67.5 570,71.8 L 570,190 L 30,190 Z',
          growth: '+18.4% vs last period',
        };
    }
  }, [revenueCycle]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUpdatePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    try {
      const res = await fetch('/api/admin/billing', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingPlan.id, price: priceInput })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to update plan price');
        return;
      }
      setPlans(prev => prev.map(p => p.id === editingPlan.id ? { ...p, price: priceInput } : p));
      setEditingPlan(null);
      showToast(`Updated ${editingPlan.name} price to ₹${priceInput}`);
    } catch {
      showToast('Failed to update plan price');
    }
  };

  const handleExportPlanDistributionCSV = () => {
    const csvContent = [
      'Plan Name,Share Percentage,Active Subscribers',
      ...planDistribution.items.map(item => `${item.name},${item.percentage}%,${item.count}`)
    ].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DhandaGrow_Plan_Distribution_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Plan distribution data downloaded as CSV');
  };

  // Dynamic Chart calculations based on cycle & active hover
  const currentRevenueData = apiRevenueDatasets[revenueCycle] || REVENUE_DATASETS[revenueCycle];
  const safeActiveIndex = Math.min(activePointIndex, currentRevenueData.points.length - 1);

  const chartCoords = useMemo(() => {
    const xStart = 30;
    const xEnd = 570;
    const yTop = 45;
    const yBottom = 195;
    const ySpan = yBottom - yTop;
    const pts = currentRevenueData.points;

    return pts.map((p, i) => {
      const x = xStart + (i * (xEnd - xStart)) / (pts.length - 1);
      const ratio = Math.min(1, Math.max(0, p.value / currentRevenueData.yMax));
      const y = yBottom - ratio * ySpan;
      return { ...p, x, y };
    });
  }, [currentRevenueData]);

  const { strokePath, areaPath } = useMemo(() => {
    if (chartCoords.length === 0) return { strokePath: '', areaPath: '' };
    let path = `M ${chartCoords[0].x},${chartCoords[0].y}`;
    for (let i = 0; i < chartCoords.length - 1; i++) {
      const curr = chartCoords[i];
      const next = chartCoords[i + 1];
      const cpX1 = curr.x + (next.x - curr.x) / 2;
      const cpY1 = curr.y;
      const cpX2 = curr.x + (next.x - curr.x) / 2;
      const cpY2 = next.y;
      path += ` C ${cpX1},${cpY1} ${cpX2},${cpY2} ${next.x},${next.y}`;
    }
    const last = chartCoords[chartCoords.length - 1];
    const first = chartCoords[0];
    const area = `${path} L ${last.x},210 L ${first.x},210 Z`;
    return { strokePath: path, areaPath: area };
  }, [chartCoords]);

  const activePoint = chartCoords[safeActiveIndex] || chartCoords[0];

  return (
    <div className="relative min-h-screen bg-white dark:bg-[#081226] text-slate-900 dark:text-slate-100 pt-2 sm:pt-3 px-3 sm:px-4 lg:px-6 pb-12 font-normal space-y-3.5 sm:space-y-4 lg:space-y-5 overflow-x-hidden">

      {/* Background Ambient Glow Accents */}
      <div className="absolute top-0 left-1/4 w-[550px] h-[380px] bg-purple-600/[0.08] rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-52 right-1/4 w-[500px] h-[380px] bg-blue-600/[0.07] rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl bg-white dark:bg-[#081226] border border-purple-500/80 shadow-[0_0_25px_rgba(125,54,250,0.4)] text-slate-900 dark:text-white text-xs font-normal animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner Hero (Logo Removed, Text Shifted to Left) */}
      <div className="rounded-3xl bg-gradient-to-r from-white dark:from-[#200f49] via-slate-50 dark:via-[#1a0f3d] to-slate-100 dark:to-[#120a2e] border border-purple-500/35 p-4 sm:p-7 relative overflow-hidden shadow-[0_0_40px_rgba(125,54,250,0.22)]">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 sm:gap-6">
          
          {/* Left Side: Headings Flush to Left */}
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-500/15 dark:bg-purple-900/60 border border-purple-600/40 text-purple-700 dark:text-purple-200 text-xs font-normal">
              <CreditCard className="w-3.5 h-3.5 text-purple-700 dark:text-purple-300" />
              <span className="font-normal">Payment &amp; Billing</span>
            </div>

            <h1
              className="text-xl sm:text-3xl text-slate-900 dark:text-white font-bold tracking-wide"
            >
              Payment &amp; Billing Management
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-normal">
              Manage payments, subscriptions and billing information effortlessly.
            </p>
          </div>

          {/* Right Side: Date Range Filter Bar (Color: #081226 matching Image 2) */}
          <div className="flex flex-col items-stretch sm:items-start lg:items-end gap-2 w-full lg:w-auto lg:-mt-3 lg:shrink-0">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1.5 sm:p-1 rounded-2xl sm:rounded-full bg-white dark:bg-[#081226] border border-purple-500/40 shadow-inner w-full sm:w-auto">
              {(['Today', 'This Week', 'This Month', 'This Year', 'Custom'] as const).map((period) => {
                const isSelected = timeRange === period;
                return (
                  <button
                    key={period}
                    onClick={() => {
                      setTimeRange(period);
                      if (period === 'Custom') {
                        setShowCustomPicker((prev) => !prev || timeRange !== 'Custom');
                      } else {
                        setShowCustomPicker(false);
                        showToast(`Showing billing data for ${period}`);
                      }
                    }}
                    className={`flex-1 sm:flex-initial justify-center px-2.5 sm:px-4 py-2 sm:py-1.5 rounded-xl sm:rounded-full text-xs whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 font-normal ${
                      isSelected
                        ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-normal shadow-[0_0_15px_rgba(147,51,234,0.45)]'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
                      }`}
                  >
                    <span className="font-normal">{period}</span>
                    {period === 'Custom' && (
                      <Calendar className={`w-3 h-3 ml-0.5 ${isSelected ? 'text-white' : 'text-purple-700 dark:text-purple-300'}`} />
                    )}
                  </button>
                );
              })}
            </div>

            {timeRange === 'Custom' && showCustomPicker && (
              <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-white dark:bg-[#081226] border border-purple-500/40 shadow-xl w-full sm:w-auto">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="flex-1 min-w-[120px] sm:flex-initial bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">to</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="flex-1 min-w-[120px] sm:flex-initial bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!customStartDate && !customEndDate) {
                      showToast('Please select a start or end date');
                      return;
                    }
                    fetchBillingData('Custom', customStartDate, customEndDate);
                    setShowCustomPicker(false);
                    showToast('Showing billing data for Custom range');
                  }}
                  className="w-full sm:w-auto px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 transition cursor-pointer"
                >
                  Apply
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* 4 KPI Cards: Responsive Grid with Zero Icon Clipping or Text Collision */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 w-full">
        
        {/* Card 1: Total Revenue */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#0c2438]/90 via-slate-50 dark:via-[#0a172e] to-slate-100 dark:to-[#081226] border border-emerald-500/40 border-t-2 border-t-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.12)] p-4 flex flex-col justify-between relative overflow-hidden transition-all hover:border-emerald-400/90 hover:shadow-[0_0_30px_rgba(16,185,129,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-slate-700 dark:text-slate-300 font-semibold truncate min-w-0">
              TOTAL REVENUE
            </span>
            <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:scale-110 transition-transform font-bold text-sm">
              ₹
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between gap-2 min-w-0">
            <span className="text-2xl xl:text-[26px] 2xl:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight truncate">
              {loadingBilling ? '...' : `₹${metrics.totalRevenue.toLocaleString('en-IN')}`}
            </span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-200 bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-normal shrink-0">
              {timeRange}
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-emerald-500/15 dark:bg-emerald-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 w-[88%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] min-w-0">
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1 min-w-0 truncate">
              {metrics.revenuePositive ? (
                <ArrowUpRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <ArrowDownRight className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <span
                className={`${metrics.revenuePositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'} font-medium truncate`}
              >
                {metrics.revenueChangePct
                  ? `${metrics.revenueChangePct} ${metrics.comparisonLabel}`
                  : `${metrics.comparisonLabel}`}
              </span>
            </p>
            <span className="text-slate-500 font-normal text-[10px] shrink-0 whitespace-nowrap">Verified</span>
          </div>
        </div>

        {/* Card 2: Successful Payments */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#0c2438]/90 via-slate-50 dark:via-[#0a172e] to-slate-100 dark:to-[#081226] border border-cyan-500/40 border-t-2 border-t-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.12)] p-4 flex flex-col justify-between relative overflow-hidden transition-all hover:border-cyan-400/90 hover:shadow-[0_0_30px_rgba(6,182,212,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-slate-700 dark:text-slate-300 font-semibold truncate min-w-0">
              SUCCESSFUL PAYMENTS
            </span>
            <div className="w-7 h-7 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0 group-hover:scale-110 transition-transform">
              <CreditCard className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between gap-2 min-w-0">
            <span className="text-2xl xl:text-[26px] 2xl:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight truncate">
              {loadingBilling ? '...' : metrics.successfulPayments.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-cyan-700 dark:text-cyan-200 bg-cyan-500/20 border border-cyan-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-normal shrink-0">
              {metrics.successRate}% Rate
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-cyan-500/15 dark:bg-cyan-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 w-[94%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] min-w-0">
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1 min-w-0 truncate">
              {metrics.successPositive ? (
                <ArrowUpRight className="w-3 h-3 text-cyan-600 dark:text-cyan-400 shrink-0" />
              ) : (
                <ArrowDownRight className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <span
                className={`${metrics.successPositive ? 'text-cyan-600 dark:text-cyan-400' : 'text-rose-600 dark:text-rose-400'} font-medium truncate`}
              >
                {metrics.successChangePct
                  ? `${metrics.successChangePct} ${metrics.comparisonLabel}`
                  : `${metrics.comparisonLabel}`}
              </span>
            </p>
            <span className="text-slate-500 font-normal text-[10px] shrink-0 whitespace-nowrap">Instant Settled</span>
          </div>
        </div>

        {/* Card 3: Failed Payments */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#251325]/90 via-slate-50 dark:via-[#0d142b] to-slate-100 dark:to-[#081226] border border-purple-500/40 border-t-2 border-t-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.12)] p-4 flex flex-col justify-between relative overflow-hidden transition-all hover:border-purple-400/90 hover:shadow-[0_0_30px_rgba(168,85,247,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-slate-700 dark:text-slate-300 font-semibold truncate min-w-0">
              FAILED PAYMENTS
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0 group-hover:scale-110 transition-transform">
              <RotateCcw className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between gap-2 min-w-0">
            <span className="text-2xl xl:text-[26px] 2xl:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight truncate">
              {loadingBilling ? '...' : metrics.failedPayments.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-purple-700 dark:text-purple-200 bg-purple-500/20 border border-purple-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-normal shrink-0">
              {timeRange}
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-purple-500/15 dark:bg-purple-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-rose-400 w-[12%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] min-w-0">
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1 min-w-0 truncate">
              {metrics.failedPositive ? (
                <ArrowUpRight className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
              ) : (
                <ArrowDownRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <span
                className={`${metrics.failedPositive ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'} font-medium truncate`}
              >
                {metrics.failedChangePct
                  ? `${metrics.failedChangePct} ${metrics.comparisonLabel}`
                  : `${metrics.comparisonLabel}`}
              </span>
            </p>
            <span className="text-purple-600 dark:text-purple-400/80 font-normal text-[10px] shrink-0 whitespace-nowrap">Auto-Retry OK</span>
          </div>
        </div>

        {/* Card 4: Pending Payments */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#241c2e]/90 via-slate-50 dark:via-[#0d162e] to-slate-100 dark:to-[#081226] border border-amber-500/40 border-t-2 border-t-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.12)] p-4 flex flex-col justify-between relative overflow-hidden transition-all hover:border-amber-400/90 hover:shadow-[0_0_30px_rgba(245,158,11,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-slate-700 dark:text-slate-300 font-semibold truncate min-w-0">
              PENDING PAYMENTS
            </span>
            <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 group-hover:scale-110 transition-transform">
              <Calendar className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between gap-2 min-w-0">
            <span className="text-2xl xl:text-[26px] 2xl:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight truncate">
              {loadingBilling ? '...' : metrics.pendingPayments.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-amber-700 dark:text-amber-200 bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-normal shrink-0">
              Queue Active
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-amber-500/15 dark:bg-amber-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 w-[6%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] min-w-0">
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1 min-w-0 truncate">
              {metrics.pendingPositive ? (
                <ArrowUpRight className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
              ) : (
                <ArrowDownRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <span
                className={`${metrics.pendingPositive ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'} font-medium truncate`}
              >
                {metrics.pendingChangePct
                  ? `${metrics.pendingChangePct} ${metrics.comparisonLabel}`
                  : `${metrics.comparisonLabel}`}
              </span>
            </p>
            <span className="text-amber-600 dark:text-amber-400/80 font-normal text-[10px] shrink-0 whitespace-nowrap">Under Review</span>
          </div>
        </div>

      </div>

      {/* Middle Row: Dynamic Revenue Overview Area Chart (Left) & Plan Distribution Donut Chart (Right, Expanded) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
        
        {/* Left Card (7 cols): Dynamic Revenue Overview */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0a1329] border border-purple-500/30 p-5 sm:p-6 relative shadow-[0_0_25px_rgba(125,54,250,0.12)] flex flex-col justify-between">
          
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-700 dark:text-purple-300 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.3)]">
                <BarChart2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">Revenue Overview</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">Interactive trends &amp; inflow timeline</p>
              </div>
            </div>

            {/* Cycle Switchers: Weekly | Monthly | Yearly */}
            <div className="flex items-center gap-1 p-1 rounded-full bg-white dark:bg-[#060a17] border border-slate-200/80 dark:border-white/10 self-start sm:self-auto shadow-inner">
              {(['Weekly', 'Monthly', 'Yearly'] as const).map((cycle) => (
                <button
                  key={cycle}
                  onClick={() => {
                    setRevenueCycle(cycle);
                    setActivePointIndex((apiRevenueDatasets[cycle] || REVENUE_DATASETS[cycle]).defaultActiveIndex);
                    showToast(`Updated revenue chart to ${cycle} view`);
                  }}
                  className={`px-3 py-1 rounded-full text-xs transition cursor-pointer font-medium ${
                    revenueCycle === cycle
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/50'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  {cycle}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Area Chart with Smooth Bezier Spline & Interactive Hover */}
          <div className="relative w-full h-64 sm:h-72">
            
            {/* Dynamic Y-Axis Labels */}
            <div className="absolute left-0 top-0 bottom-6 w-11 flex flex-col justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              {currentRevenueData.yLabels.map((lbl, idx) => (
                <span key={idx}>{lbl}</span>
              ))}
            </div>

            {/* SVG Chart Canvas */}
            <div className="ml-12 mr-2 h-full flex flex-col justify-between relative">
              
              {/* Horizontal Grid Lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-7">
                <div className="border-b border-slate-200/80 dark:border-white/[0.06] w-full" />
                <div className="border-b border-slate-200/80 dark:border-white/[0.06] w-full" />
                <div className="border-b border-slate-200/80 dark:border-white/[0.06] w-full" />
                <div className="border-b border-slate-200/80 dark:border-white/[0.06] w-full" />
              </div>

              {/* Area SVG */}
              <svg
                viewBox="0 0 600 215"
                className="w-full h-[88%]"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="revenueAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity="0.45" />
                    <stop offset="75%" stopColor="#a855f7" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Dynamic Shaded Area */}
                {areaPath && (
                  <path
                    d={areaPath}
                    fill="url(#revenueAreaGrad)"
                    className="transition-all duration-500 ease-out"
                  />
                )}

                {/* Dynamic Glowing Stroke Curve */}
                {strokePath && (
                  <path
                    d={strokePath}
                    fill="none"
                    stroke="#c084fc"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="drop-shadow-[0_0_12px_rgba(192,132,252,0.85)] transition-all duration-500 ease-out"
                  />
                )}

                {/* Dynamic Dotted Vertical Guide Line on Active Point */}
                {activePoint && (
                  <line
                    x1={activePoint.x}
                    y1={activePoint.y}
                    x2={activePoint.x}
                    y2={210}
                    stroke="#a855f7"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.85"
                    className="transition-all duration-300"
                  />
                )}

                {/* Normal Data Dots */}
                {chartCoords.map((coord, idx) => {
                  if (idx === safeActiveIndex) return null;
                  return (
                    <circle
                      key={`dot-${idx}`}
                      cx={coord.x}
                      cy={coord.y}
                      r="4.5"
                      fill="#ffffff"
                      stroke="#a855f7"
                      strokeWidth="2.5"
                      className="cursor-pointer hover:scale-125 transition-transform"
                      onClick={() => setActivePointIndex(idx)}
                      onMouseEnter={() => setActivePointIndex(idx)}
                    />
                  );
                })}

                {/* Highlight Point on Active Selection */}
                {activePoint && (
                  <g className="transition-all duration-300 pointer-events-none">
                    <circle cx={activePoint.x} cy={activePoint.y} r="8" fill="#a855f7" opacity="0.4" className="animate-ping" />
                    <circle cx={activePoint.x} cy={activePoint.y} r="6" fill="#ffffff" stroke="#7e22ce" strokeWidth="3" />
                  </g>
                )}

                {/* Full-height Hit Targets for effortless hover and touch */}
                {chartCoords.map((coord, idx) => (
                  <rect
                    key={`hit-${idx}`}
                    x={coord.x - 30}
                    y={0}
                    width={60}
                    height={220}
                    fill="transparent"
                    className="cursor-pointer"
                    onClick={() => setActivePointIndex(idx)}
                    onMouseEnter={() => setActivePointIndex(idx)}
                  />
                ))}
              </svg>

              {/* Dynamic Tooltip Badge on Active Point */}
              {activePoint && (
                <div 
                  className="absolute text-center -translate-x-1/2 pointer-events-none transition-all duration-300 z-10"
                  style={{
                    left: `${(activePoint.x / 600) * 100}%`,
                    top: `${Math.max(0, ((activePoint.y - 42) / 220) * 100)}%`
                  }}
                >
                  <div className="px-3.5 py-1 rounded-full bg-slate-50 dark:bg-[#12072b] border border-purple-400 text-slate-900 dark:text-white font-mono font-bold text-xs shadow-[0_0_18px_rgba(168,85,247,0.7)] whitespace-nowrap">
                    {activePoint.displayValue}
                  </div>
                </div>
              )}

              {/* Dynamic X-Axis Labels */}
              <div className="flex items-center justify-between text-xs pt-2">
                {chartCoords.map((coord, idx) => {
                  const isActive = idx === safeActiveIndex;
                  return (
                    <button
                      key={coord.label}
                      type="button"
                      onClick={() => setActivePointIndex(idx)}
                      onMouseEnter={() => setActivePointIndex(idx)}
                      className={`cursor-pointer transition-all ${
                        isActive
                          ? 'text-slate-900 dark:text-white font-medium drop-shadow-[0_0_8px_rgba(168,85,247,0.9)] underline underline-offset-4 decoration-purple-400'
                          : 'text-slate-500 dark:text-slate-400 font-normal hover:text-purple-700 dark:hover:text-purple-700 dark:text-purple-300'
                      }`}
                    >
                      {coord.label}
                    </button>
                  );
                })}
              </div>

            </div>
          </div>
        </div>

        {/* Right Card (Expanded to 5 cols): Plan Distribution Donut Chart */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0a1329] border border-purple-500/30 p-4 sm:p-5.5 relative shadow-[0_0_25px_rgba(125,54,250,0.12)] flex flex-col justify-between overflow-hidden">
          
          {/* Card Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">Plan Distribution</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">Active subscriber volume breakdown</p>
              </div>
            </div>

            <button
              onClick={handleExportPlanDistributionCSV}
              className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
              title="Download Plan Distribution CSV"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Donut Chart & Legend Side by Side on Larger Screens, Stacked on Narrow Mobile */}
          <div className="flex flex-col min-[420px]:flex-row items-center gap-4 xl:gap-5 justify-between w-full my-auto py-2">
            
            {/* SVG Donut Chart */}
            <div className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#131e36" strokeWidth="10" />

                {(() => {
                  const circumference = 238.8;
                  let accumulatedOffset = 0;
                  const visibleItems = planDistribution.items.filter(item => item.percentage > 0);
                  return visibleItems.map((item) => {
                    const rawLen = (item.percentage / 100) * circumference;
                    const gap = visibleItems.length > 1 ? 6 : 0;
                    const dashLen = Math.max(4, rawLen - gap);
                    const offset = accumulatedOffset;
                    accumulatedOffset += rawLen;
                    return (
                      <circle
                        key={item.name}
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke={item.color}
                        strokeWidth="10"
                        strokeDasharray={`${dashLen.toFixed(1)} ${circumference}`}
                        strokeDashoffset={-offset}
                        strokeLinecap="round"
                        className="transition-all duration-700 hover:opacity-90"
                      />
                    );
                  });
                })()}
              </svg>

              {/* Center Donut Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-mono leading-none">
                  {planDistribution.items[0]?.percentage ?? 0}%
                </span>
                <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-normal mt-1">
                  {planDistribution.totalUsers > 0
                    ? `${planDistribution.totalUsers.toLocaleString()} Users`
                    : 'Total Users'}
                </span>
              </div>
            </div>

            {/* Legend Labels: w-full on stacked mobile, flex-1 min-w-0 when side-by-side */}
            <div className="w-full min-[420px]:w-auto flex-1 min-w-0 space-y-2 sm:space-y-2.5">
              {planDistribution.items.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/40 transition"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color, boxShadow: `0 0 6px ${item.color}99` }}
                    />
                    <span className="text-slate-800 dark:text-slate-200 text-xs font-normal truncate">{item.name}</span>
                  </div>
                  <span className="font-mono text-slate-900 dark:text-white font-semibold text-xs shrink-0 pl-1">
                    {item.percentage}% <span className="text-slate-500 dark:text-slate-400 font-normal">({item.count})</span>
                  </span>
                </div>
              ))}
            </div>

          </div>

          {/* Bottom Banner Strip */}
          <div className="mt-3 p-2.5 rounded-xl bg-gradient-to-r from-amber-500/10 via-slate-50 dark:via-[#081024] to-purple-500/10 border border-amber-500/30 flex items-center justify-center gap-2 text-xs shadow-inner">
            <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 animate-pulse" />
            <span className="text-amber-700 dark:text-amber-300 font-medium">
              {planDistribution.items[0]?.name || 'Pro Plan'} is the most popular plan!
            </span>
          </div>

        </div>

      </div>

      {/* Bottom Row: Recent Transactions Table (Left) & Grow Your Business Banner (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:gap-5 w-full">

        {/* Left Card (8 cols): Recent Transactions */}
        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#0a1329] border border-purple-500/30 p-4 sm:p-5 lg:p-6 relative shadow-[0_0_25px_rgba(125,54,250,0.12)]">

          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white tracking-tight">Recent Transactions</h2>
            </div>

            <Link
              href="/dashboard/billing/transactions"
              className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition flex items-center gap-1 font-medium cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Transactions Table (Desktop/Tablet) + Stacked Cards (Mobile) */}
          <div className="hidden sm:block overflow-x-auto md:overflow-x-visible purple-scrollbar">
            <table className="w-full min-w-[560px] md:min-w-0 md:table-fixed text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-purple-500/20 text-slate-600 dark:text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-2.5 pl-1 pr-2 w-[34%] font-semibold whitespace-nowrap">User</th>
                  <th className="py-2.5 px-2 w-[14%] font-semibold whitespace-nowrap">Plan</th>
                  <th className="py-2.5 px-2 w-[14%] font-semibold whitespace-nowrap">Amount</th>
                  <th className="py-2.5 px-2 w-[14%] font-semibold whitespace-nowrap">Status</th>
                  <th className="py-2.5 pl-2 pr-1 w-[24%] font-semibold text-right whitespace-nowrap">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-purple-500/10">
                {loadingBilling ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                      Loading billing transactions...
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                      No transactions found for {timeRange}.
                    </td>
                  </tr>
                ) : (
                  transactions.slice(0, 6).map((txn) => {
                    const isPaid = txn.status === 'Paid';
                    const isFailed = txn.status === 'Failed';
                    return (
                      <tr key={txn.id} className="hover:bg-purple-500/[0.04] transition-colors">
                        {/* User with Avatar */}
                        <td className="py-3 pl-1 pr-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-full overflow-hidden bg-purple-500/15 dark:bg-purple-900/40 relative shrink-0 border border-purple-500/30">
                              <Image src={txn.avatar} alt={txn.user} fill sizes="28px" unoptimized className="object-cover" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span title={txn.user} className="text-slate-900 dark:text-white font-semibold block leading-tight truncate">{txn.user}</span>
                              <span title={txn.email} className="text-[10px] text-slate-500 dark:text-slate-400 font-normal block truncate">{txn.email}</span>
                            </div>
                          </div>
                        </td>

                        {/* Plan */}
                        <td className="py-3 px-2 text-slate-700 dark:text-slate-300 font-medium">
                          <span title={txn.plan} className="block truncate">{txn.plan}</span>
                        </td>

                        {/* Amount */}
                        <td className="py-3 px-2 font-mono text-slate-900 dark:text-white font-semibold whitespace-nowrap">
                          ₹{txn.amount.toLocaleString('en-IN')}
                        </td>

                        {/* Status */}
                        <td className="py-3 px-2 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold inline-block ${
                              isPaid
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                                : isFailed
                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {txn.status}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="py-3 pl-2 pr-1 text-right font-normal text-slate-500 dark:text-slate-400 text-[10.5px] whitespace-nowrap">
                          <span title={txn.date} className="block truncate">{txn.date}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked List (< sm) */}
          <div className="sm:hidden divide-y divide-slate-200/70 dark:divide-purple-500/10">
            {loadingBilling ? (
              <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                Loading billing transactions...
              </div>
            ) : transactions.length === 0 ? (
              <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                No transactions found for {timeRange}.
              </div>
            ) : (
              transactions.slice(0, 6).map((txn) => {
                const isPaid = txn.status === 'Paid';
                const isFailed = txn.status === 'Failed';
                return (
                  <div key={txn.id} className="py-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <div className="w-7 h-7 rounded-full overflow-hidden bg-purple-500/15 relative shrink-0 border border-purple-500/30">
                          <Image src={txn.avatar} alt={txn.user} fill sizes="28px" unoptimized className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{txn.user}</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{txn.email}</div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                          ₹{txn.amount.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-slate-500">{txn.plan}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          isPaid
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                            : isFailed
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {txn.status}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{txn.date}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* Right Card (4 cols): Grow Your Business with DhandaGrow Banner */}
        <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-white dark:from-[#120a2e] via-slate-50 dark:via-[#0d1633] to-slate-100 dark:to-[#081226] border border-purple-500/40 p-4 sm:p-5 lg:p-6 relative shadow-[0_0_30px_rgba(125,54,250,0.18)] flex flex-col justify-between overflow-hidden group">

          {/* Ambient Glow in Background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-purple-600/15 rounded-full blur-2xl pointer-events-none" />

          {/* Top: Header & Text */}
          <div className="relative z-10 space-y-1.5 sm:space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-[11px] font-medium w-fit">
              <Sparkles className="w-3 h-3 text-purple-600 dark:text-purple-400" />
              <span>Growth Suite</span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              Grow Your Business with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300">
                DhandaGrow
              </span>
            </h3>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
              Track payments, manage subscriptions and scale your business effortlessly.
            </p>
          </div>

          {/* Center: 3D Visual Artwork */}
          <div className="relative my-auto py-3 flex items-center justify-center select-none z-10">
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 group-hover:scale-105 transition-transform duration-300">
              <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_10px_25px_rgba(147,51,234,0.5)]">
                <defs>
                  <linearGradient id="barGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0284c7" />
                  </linearGradient>
                  <linearGradient id="barGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>
                  <linearGradient id="barGrad3" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#c084fc" />
                    <stop offset="100%" stopColor="#7e22ce" />
                  </linearGradient>
                  <linearGradient id="goldCoinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="50%" stopColor="#eab308" />
                    <stop offset="100%" stopColor="#a16207" />
                  </linearGradient>
                </defs>

                {/* Bar 1 (Short) */}
                <rect x="20" y="70" width="14" height="35" rx="3" fill="url(#barGrad1)" />
                {/* Bar 2 (Medium) */}
                <rect x="40" y="50" width="14" height="55" rx="3" fill="url(#barGrad2)" />
                {/* Bar 3 (Tall) */}
                <rect x="60" y="30" width="14" height="75" rx="3" fill="url(#barGrad3)" />

                {/* Upward Golden Arrow */}
                <path
                  d="M 22,78 Q 45,55 85,22"
                  fill="none"
                  stroke="#facc15"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <polygon points="92,16 80,24 88,32" fill="#facc15" />

                {/* Sparkles */}
                <path d="M 85,8 L 87,14 L 93,16 L 87,18 L 85,24 L 83,18 L 77,16 L 83,14 Z" fill="#ffffff" opacity="0.9" />
                <path d="M 18,48 L 19,52 L 23,53 L 19,54 L 18,58 L 17,54 L 13,53 L 17,52 Z" fill="#ffffff" opacity="0.8" />

                {/* Big Golden Rupee Coin in Foreground */}
                <g transform="translate(68, 70)">
                  <circle cx="18" cy="18" r="16" fill="#78350f" />
                  <circle cx="18" cy="16" r="16" fill="url(#goldCoinGrad)" stroke="#fef08a" strokeWidth="1.2" />
                  <circle cx="18" cy="16" r="12" fill="none" stroke="#ca8a04" strokeWidth="1" strokeDasharray="3 2" />
                  <text x="18" y="21" fontSize="13" fontWeight="bold" fill="#78350f" textAnchor="middle">₹</text>
                </g>
              </svg>
            </div>
          </div>

          {/* Bottom: Clean CTA Button */}
          <div className="relative z-10 pt-2">
            <Link
              href="/dashboard/billing/invoices"
              className="w-full py-2 sm:py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-purple-600/35 flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.02]"
            >
              <span className="whitespace-nowrap">View Financial Reports</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

        </div>

      </div>

      {/* Edit Plan Price Modal (When needed) */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-slate-50 dark:bg-[#0b1528] border border-purple-500/35 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200/80 dark:border-white/10">
              <h2 className="text-base text-slate-900 dark:text-white font-medium flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Update {editingPlan.name} Price
              </h2>
              <button onClick={() => setEditingPlan(null)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePrice} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-700 dark:text-slate-300 mb-1">Price in INR (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                  <input
                    type="number"
                    value={priceInput}
                    onChange={(e) => setPriceInput(Number(e.target.value))}
                    required
                    min={1}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/5 border border-slate-200/80 dark:border-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs text-white bg-purple-600 hover:bg-purple-500 shadow-md shadow-purple-950/40 cursor-pointer"
                >
                  Save New Price
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
