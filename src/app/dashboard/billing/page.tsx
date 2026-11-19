'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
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
import { PlanConfig, BillingCycle, PLAN_PRICING } from '@/lib/types';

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

const OFFICIAL_PLANS: PlanConfig[] = [
  {
    id: 'plan-basic',
    planNumber: 'PLAN 1',
    bonusBadge: '300 monthly + 50 signup bonus',
    name: 'Basic Plan',
    price: 799,
    period: '/month',
    description: 'AI creation, marketing, publishing and business tools.',
    features: [
      '300 monthly credits',
      '50 signup bonus credits (one time)',
      'AI creation, marketing and publishing tools',
      'Automated GST compliant billing',
    ],
    highlighted: false,
    activeSubscribers: 840,
  },
  {
    id: 'plan-pro',
    planNumber: 'PLAN 2',
    bonusBadge: '1,500 monthly + 50 signup bonus',
    name: 'Pro Plan',
    price: 2999,
    period: '/month',
    description: 'Everything in Basic, plus advanced intelligence and business tools.',
    features: [
      '1,500 monthly credits',
      '50 signup bonus credits (one time)',
      'Business analytics, CRM and AI intelligence',
      'Priority Cashfree UPI AutoPay',
    ],
    highlighted: true,
    activeSubscribers: 612,
  },
  {
    id: 'plan-business',
    planNumber: 'PLAN 3',
    bonusBadge: '2,500 monthly + 50 signup bonus',
    name: 'Business Plan',
    price: 4999,
    period: '/month',
    description: 'Everything in Pro, with the complete business service suite.',
    features: [
      '2,500 monthly credits',
      '50 signup bonus credits (one time)',
      'Complete AI creation and business intelligence suite',
      'Dedicated Tax & B2B GST Invoicing',
    ],
    highlighted: false,
    activeSubscribers: 236,
  },
];

export default function BillingManagementPage() {
  const [timeRange, setTimeRange] = useState<'Today' | 'This Week' | 'This Month' | 'This Year' | 'Custom'>('This Month');
  const [revenueCycle, setRevenueCycle] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Monthly');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [plans, setPlans] = useState<PlanConfig[]>(OFFICIAL_PLANS);
  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [priceInput, setPriceInput] = useState<number>(0);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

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

  const activePoint = hoveredPointIdx !== null
    ? REVENUE_CHART_DATA.points[hoveredPointIdx]
    : (REVENUE_CHART_DATA.points.find(p => p.defaultActive) || REVENUE_CHART_DATA.points[REVENUE_CHART_DATA.points.length - 2]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUpdatePrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    setPlans(prev => prev.map(p => p.id === editingPlan.id ? { ...p, price: priceInput } : p));
    setEditingPlan(null);
    showToast(`Updated ${editingPlan.name} price to ₹${priceInput}`);
  };

  return (
    <div className="relative min-h-screen bg-[#081226] text-slate-100 pt-2 sm:pt-3 px-3 sm:px-4 lg:px-6 pb-12 font-normal space-y-3.5 sm:space-y-4 lg:space-y-5 overflow-x-hidden">

      {/* Background Ambient Glow Accents */}
      <div className="absolute top-0 left-1/4 w-[550px] h-[380px] bg-purple-600/[0.08] rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-52 right-1/4 w-[500px] h-[380px] bg-blue-600/[0.07] rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl bg-[#081226] border border-purple-500/80 shadow-[0_0_25px_rgba(125,54,250,0.4)] text-white text-xs font-light animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner Hero: Sleek, Compact & Fully Responsive */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#200f49] via-[#1a0f3d] to-[#120a2e] border border-purple-500/35 p-3.5 sm:p-4.5 lg:p-5 relative overflow-hidden shadow-[0_0_35px_rgba(125,54,250,0.18)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4">

          {/* Left Side: 3D Artwork + Headings */}
          <div className="flex items-center gap-3.5 sm:gap-5 flex-1 min-w-0">

            {/* 3D Illustration Graphic (Card + Coins + Invoice with Shield) */}
            <div className="relative w-16 h-14 sm:w-20 sm:h-18 lg:w-24 lg:h-20 shrink-0 select-none">
              <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-[0_8px_18px_rgba(125,54,250,0.4)]">
                <defs>
                  {/* Card Gradients */}
                  <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="50%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                  {/* Coin Gradients */}
                  <linearGradient id="goldCoin" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="40%" stopColor="#eab308" />
                    <stop offset="100%" stopColor="#ca8a04" />
                  </linearGradient>
                  {/* Shield Gradient */}
                  <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#2563eb" />
                  </linearGradient>
                </defs>

                {/* Credit Card (Tilted 3D style) */}
                <g transform="translate(10, 15) rotate(-10)">
                  <rect x="0" y="0" width="80" height="48" rx="8" fill="url(#cardGrad)" stroke="#60a5fa" strokeWidth="1.5" />
                  <rect x="0" y="10" width="80" height="8" fill="#1e1b4b" opacity="0.6" />
                  <rect x="10" y="24" width="14" height="10" rx="2" fill="#facc15" />
                  <circle cx="65" cy="38" r="4" fill="#ef4444" opacity="0.8" />
                  <circle cx="59" cy="38" r="4" fill="#f59e0b" opacity="0.8" />
                </g>

                {/* Stack of Golden Coins */}
                <g transform="translate(18, 62)">
                  <ellipse cx="22" cy="22" rx="16" ry="6" fill="#a16207" />
                  <ellipse cx="22" cy="20" rx="16" ry="6" fill="url(#goldCoin)" stroke="#fef08a" strokeWidth="0.8" />
                  <ellipse cx="22" cy="14" rx="16" ry="6" fill="#a16207" />
                  <ellipse cx="22" cy="12" rx="16" ry="6" fill="url(#goldCoin)" stroke="#fef08a" strokeWidth="0.8" />
                  <ellipse cx="22" cy="6" rx="16" ry="6" fill="#a16207" />
                  <ellipse cx="22" cy="4" rx="16" ry="6" fill="url(#goldCoin)" stroke="#fef08a" strokeWidth="0.8" />
                  <text x="22" y="7" fontSize="7" fontWeight="bold" fill="#78350f" textAnchor="middle" dominantBaseline="middle">₹</text>
                </g>

                {/* Floating Invoice Document */}
                <g transform="translate(68, 22) rotate(6)">
                  <path d="M 0,0 L 44,0 L 44,60 Q 33,56 22,60 Q 11,56 0,60 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" filter="drop-shadow(0 6px 12px rgba(0,0,0,0.25))" />
                  <rect x="8" y="10" width="28" height="3" rx="1.5" fill="#3b82f6" />
                  <rect x="8" y="18" width="22" height="2" rx="1" fill="#cbd5e1" />
                  <rect x="8" y="24" width="26" height="2" rx="1" fill="#cbd5e1" />
                  <rect x="8" y="30" width="18" height="2" rx="1" fill="#cbd5e1" />

                  {/* Blue Security Shield on Invoice */}
                  <g transform="translate(24, 38)">
                    <path d="M 10,0 C 18,3 20,8 20,16 C 20,24 10,30 10,30 C 10,30 0,24 0,16 C 0,8 2,3 10,0 Z" fill="url(#shieldGrad)" />
                    <path d="M 6,15 L 9,18 L 14,12" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                </g>
              </svg>
            </div>

            {/* Banner Titles: Compact & Elegant */}
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-purple-900/50 border border-purple-600/30 text-purple-300 text-[10px] sm:text-[11px] font-medium tracking-wide">
                <CreditCard className="w-3 h-3 text-purple-300" />
                <span>Payment &amp; Billing</span>
              </div>

              <h1 className="text-lg sm:text-xl lg:text-2xl text-white font-bold tracking-tight leading-tight">
                <span className="whitespace-nowrap">Payment &amp; Billing</span>{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300">
                  Management
                </span>
              </h1>

              <p className="text-[11px] sm:text-xs text-slate-300/90 font-light truncate max-w-lg">
                Manage payments, subscriptions and billing information effortlessly.
              </p>
            </div>
          </div>

          {/* Right Side: Date Range Filter Bar (Responsive Pills) */}
          <div className="flex items-center gap-1 p-1 rounded-xl sm:rounded-full bg-[#0a061c]/80 border border-purple-500/25 self-start md:self-auto shrink-0 shadow-inner overflow-x-auto max-w-full scrollbar-none">
            {(['Today', 'This Week', 'This Month', 'This Year', 'Custom'] as const).map((period) => {
              const isSelected = timeRange === period;
              return (
                <button
                  key={period}
                  onClick={() => {
                    setTimeRange(period);
                    showToast(`Showing billing data for ${period}`);
                  }}
                  className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-full text-[11px] sm:text-xs transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap ${isSelected
                      ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-medium shadow-[0_0_12px_rgba(147,51,234,0.45)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                >
                  <span>{period}</span>
                  {period === 'Custom' && <Calendar className="w-3 h-3 ml-0.5 text-purple-300" />}
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* 4 KPI Cards: Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full">

        {/* Card 1: Total Revenue */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0c2438]/90 via-[#0a172e] to-[#081226] border border-emerald-500/40 border-t-2 border-t-emerald-400 p-4 sm:p-4.5 relative overflow-hidden shadow-[0_0_20px_rgba(16,185,129,0.14)] flex flex-col justify-between group hover:border-emerald-400 transition-all">
          <div>
            {/* Top Row: Category Title + Growth Badge */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold truncate">
                Total Revenue
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 font-medium">
                <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                +12.5%
              </span>
            </div>

            {/* Metric Value Row: Big Number + Glowing Icon */}
            <div className="my-2.5 flex items-center justify-between gap-2">
              <span className="text-2xl sm:text-3xl text-white font-mono font-bold tracking-tight">
                ₹4,85,000
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                <IndianRupee className="w-4 h-4" />
              </div>
            </div>

            {/* Micro Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-emerald-950/60 overflow-hidden mb-2.5">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 w-[84%]" />
            </div>
          </div>

          {/* Audit / Telemetry Footer */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-light pt-1 border-t border-white/[0.04] relative z-10">
            <span className="text-[11px] text-slate-400 truncate">vs. last month (₹4.31L)</span>
            <span className="text-[11px] text-emerald-400 font-medium shrink-0 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
              Live Volume
            </span>
          </div>

          {/* Ambient Corner Sparkline Watermark (Non-colliding) */}
          <div className="absolute -right-2 -bottom-2 w-24 h-14 pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity -z-0">
            <svg viewBox="0 0 140 70" className="w-full h-full">
              <path d="M 0,55 Q 30,58 50,42 T 95,30 T 140,8" fill="none" stroke="#10b981" strokeWidth="3" />
            </svg>
          </div>
        </div>

        {/* Card 2: Successful Payments */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0c233c]/90 via-[#0a182c] to-[#081226] border border-cyan-500/40 border-t-2 border-t-cyan-400 p-4 sm:p-4.5 relative overflow-hidden shadow-[0_0_20px_rgba(6,182,212,0.14)] flex flex-col justify-between group hover:border-cyan-400 transition-all">
          <div>
            {/* Top Row: Category Title + Growth Badge */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold truncate">
                Successful Payments
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-cyan-300 bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 font-medium">
                <ArrowUpRight className="w-3 h-3 text-cyan-400" />
                +8.2%
              </span>
            </div>

            {/* Metric Value Row: Big Number + Glowing Icon */}
            <div className="my-2.5 flex items-center justify-between gap-2">
              <span className="text-2xl sm:text-3xl text-white font-mono font-bold tracking-tight">
                1,248
              </span>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(6,182,212,0.3)]">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>

            {/* Micro Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-cyan-950/60 overflow-hidden mb-2.5">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 w-[96.8%]" />
            </div>
          </div>

          {/* Audit / Telemetry Footer */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-light pt-1 border-t border-white/[0.04] relative z-10">
            <span className="text-[11px] text-slate-400 truncate">96.8% Success Rate</span>
            <span className="text-[11px] text-cyan-400 font-medium shrink-0 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-cyan-400" />
              Automated
            </span>
          </div>

          {/* Ambient Corner Sparkline Watermark (Non-colliding) */}
          <div className="absolute -right-2 -bottom-2 w-24 h-14 pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity -z-0">
            <svg viewBox="0 0 140 70" className="w-full h-full">
              <path d="M 0,60 Q 35,50 60,45 T 100,22 T 140,12" fill="none" stroke="#06b6d4" strokeWidth="3" />
            </svg>
          </div>
        </div>

        {/* Card 3: Failed Payments */}
        <div className="rounded-2xl bg-gradient-to-br from-[#2a0e28]/90 via-[#180a22] to-[#081226] border border-rose-500/40 border-t-2 border-t-rose-400 p-4 sm:p-4.5 relative overflow-hidden shadow-[0_0_20px_rgba(244,63,94,0.14)] flex flex-col justify-between group hover:border-rose-400 transition-all">
          <div>
            {/* Top Row: Category Title + Growth Badge */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold truncate">
                Failed Payments
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-rose-300 bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 font-medium">
                <ArrowDownRight className="w-3 h-3 text-rose-400" />
                -5.1%
              </span>
            </div>

            {/* Metric Value Row: Big Number + Glowing Icon */}
            <div className="my-2.5 flex items-center justify-between gap-2">
              <span className="text-2xl sm:text-3xl text-white font-mono font-bold tracking-tight">
                42
              </span>
              <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-300 shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(244,63,94,0.3)]">
                <RotateCcw className="w-4 h-4" />
              </div>
            </div>

            {/* Micro Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-rose-950/60 overflow-hidden mb-2.5">
              <div className="h-full rounded-full bg-gradient-to-r from-rose-500 to-purple-500 w-[3.2%]" />
            </div>
          </div>

          {/* Audit / Telemetry Footer */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-light pt-1 border-t border-white/[0.04] relative z-10">
            <span className="text-[11px] text-slate-400 truncate">Auto-retry queue</span>
            <span className="text-[11px] text-rose-400 font-medium shrink-0">
              38 Recovered
            </span>
          </div>

          {/* Ambient Corner Sparkline Watermark (Non-colliding) */}
          <div className="absolute -right-2 -bottom-2 w-24 h-14 pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity -z-0">
            <svg viewBox="0 0 140 70" className="w-full h-full">
              <path d="M 0,52 C 25,50 35,24 60,24 C 85,24 95,46 115,46 C 125,46 135,54 140,58" fill="none" stroke="#f43f5e" strokeWidth="3" />
            </svg>
          </div>
        </div>

        {/* Card 4: Pending Payments */}
        <div className="rounded-2xl bg-gradient-to-br from-[#2b1e0c]/90 via-[#1c150a] to-[#081226] border border-amber-500/40 border-t-2 border-t-amber-400 p-4 sm:p-4.5 relative overflow-hidden shadow-[0_0_20px_rgba(245,158,11,0.14)] flex flex-col justify-between group hover:border-amber-400 transition-all">
          <div>
            {/* Top Row: Category Title + Growth Badge */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold truncate">
                Pending Payments
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 font-medium">
                <ArrowUpRight className="w-3 h-3 text-amber-400" />
                +2.3%
              </span>
            </div>

            {/* Metric Value Row: Big Number + Glowing Icon */}
            <div className="my-2.5 flex items-center justify-between gap-2">
              <span className="text-2xl sm:text-3xl text-white font-mono font-bold tracking-tight">
                18
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(245,158,11,0.3)]">
                <Calendar className="w-4 h-4" />
              </div>
            </div>

            {/* Micro Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-amber-950/60 overflow-hidden mb-2.5">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 w-[1.4%]" />
            </div>
          </div>

          {/* Audit / Telemetry Footer */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-light pt-1 border-t border-white/[0.04] relative z-10">
            <span className="text-[11px] text-slate-400 truncate">UPI & Gateway Queue</span>
            <span className="text-[11px] text-amber-400 font-medium shrink-0">
              Awaiting Auth
            </span>
          </div>

          {/* Ambient Corner Sparkline Watermark (Non-colliding) */}
          <div className="absolute -right-2 -bottom-2 w-24 h-14 pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity -z-0">
            <svg viewBox="0 0 140 70" className="w-full h-full">
              <path d="M 0,55 Q 30,50 65,35 T 105,25 T 140,15" fill="none" stroke="#f59e0b" strokeWidth="3" />
            </svg>
          </div>
        </div>

      </div>
      {/* Middle Row: Revenue Overview Area Chart (Left) & Plan Distribution Donut Chart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:gap-5 w-full">

        {/* Left Card (8 cols): Revenue Overview */}
        <div className="lg:col-span-8 rounded-2xl bg-gradient-to-br from-[#0c1838]/90 via-[#0a1329] to-[#081226] border border-purple-500/40 border-t-2 border-t-purple-400 p-4 sm:p-5 lg:p-6 relative shadow-[0_0_25px_rgba(125,54,250,0.14)] flex flex-col justify-between group overflow-hidden">

          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.3)]">
                <BarChart2 className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-semibold text-white tracking-tight">Revenue Overview</h2>
                  <span className="text-[10px] text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full font-medium">
                    {REVENUE_CHART_DATA.growth}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-light">Gross platform earnings & transaction cashflow</p>
              </div>
            </div>

            {/* Cycle Switchers */}
            <div className="flex items-center gap-1 p-1 rounded-full bg-[#060a17]/90 border border-white/10 self-start sm:self-auto shadow-inner">
              {(['Weekly', 'Monthly', 'Yearly'] as const).map((cycle) => (
                <button
                  key={cycle}
                  onClick={() => {
                    setRevenueCycle(cycle);
                    setHoveredPointIdx(null);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] sm:text-xs transition cursor-pointer font-medium ${
                    revenueCycle === cycle
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cycle}
                </button>
              ))}
            </div>
          </div>

          {/* Area Chart Canvas with SVG */}
          <div className="relative w-full h-60 sm:h-64 lg:h-72">

            {/* Y-Axis Labels Column */}
            <div
              className="absolute left-0 w-9 sm:w-10 flex flex-col justify-between text-[10px] sm:text-[11px] text-slate-400 font-mono select-none pointer-events-none"
              style={{ top: '11.6%', height: '76.8%' }}
            >
              {REVENUE_CHART_DATA.yLabels.map((lbl, idx) => (
                <span key={idx} className="leading-none">{lbl}</span>
              ))}
            </div>

            {/* SVG Canvas Container */}
            <div className="ml-10 sm:ml-12 mr-2 sm:mr-3 h-full relative">

              {/* Tooltip Badge on Active Point */}
              {activePoint && (
                <div
                  className="absolute pointer-events-none transition-all duration-150 z-30 flex flex-col items-center"
                  style={{
                    left: `${(activePoint.x / 600) * 100}%`,
                    top: `${(activePoint.y / 215) * 100}%`,
                    transform: 'translate(-50%, -100%)',
                    marginTop: '-12px',
                  }}
                >
                  <div className="px-3 py-1 rounded-full bg-[#12072b]/95 border border-purple-400 text-white font-mono font-bold text-[11px] sm:text-xs shadow-[0_0_20px_rgba(168,85,247,0.7)] whitespace-nowrap flex items-center gap-1.5 backdrop-blur-md">
                    <span>{activePoint.val}</span>
                  </div>
                  {/* Micro downward caret */}
                  <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-purple-400 -mt-[1px]" />
                </div>
              )}

              {/* Area SVG */}
              <svg
                viewBox="0 0 600 215"
                className="w-full h-[88%]"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="revenueAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#c084fc" stopOpacity="0.40" />
                    <stop offset="50%" stopColor="#a855f7" stopOpacity="0.18" />
                    <stop offset="85%" stopColor="#7e22ce" stopOpacity="0.04" />
                    <stop offset="100%" stopColor="#081226" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines */}
                <line x1="20" y1="25" x2="580" y2="25" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                <line x1="20" y1="80" x2="580" y2="80" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                <line x1="20" y1="135" x2="580" y2="135" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                <line x1="20" y1="190" x2="580" y2="190" stroke="rgba(255,255,255,0.12)" />

                {/* Shaded Area Fill */}
                <path
                  d={REVENUE_CHART_DATA.area}
                  fill="url(#revenueAreaGrad)"
                />

                {/* Glowing Stroke Curve */}
                <path
                  d={REVENUE_CHART_DATA.curve}
                  fill="none"
                  stroke="#c084fc"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="drop-shadow-[0_0_8px_rgba(192,132,252,0.7)]"
                />

                {/* Dotted Vertical Guide Line on Active Point */}
                {activePoint && (
                  <line
                    x1={activePoint.x}
                    y1={activePoint.y}
                    x2={activePoint.x}
                    y2="190"
                    stroke="#c084fc"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.8"
                  />
                )}

                {/* Data Points */}
                {REVENUE_CHART_DATA.points.map((pt, idx) => {
                  const isActive = activePoint && activePoint.label === pt.label;
                  return (
                    <g
                      key={pt.label}
                      className="cursor-pointer"
                      onClick={() => setHoveredPointIdx(idx)}
                      onMouseEnter={() => setHoveredPointIdx(idx)}
                      onMouseLeave={() => setHoveredPointIdx(null)}
                    >
                      {/* Transparent hit target */}
                      <circle cx={pt.x} cy={pt.y} r="14" fill="none" pointerEvents="all" />

                      {/* Visible Circle Dot */}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 5.5 : 4}
                        fill="#0c152b"
                        stroke="#c084fc"
                        strokeWidth={isActive ? 3 : 2}
                        className={`transition-all duration-150 ${
                          isActive ? 'drop-shadow-[0_0_8px_rgba(192,132,252,0.95)]' : ''
                        }`}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* X-Axis Labels (Exact alignment beneath points) */}
              <div className="absolute bottom-0 left-0 right-0 h-6">
                {REVENUE_CHART_DATA.points.map((pt, idx) => {
                  const isActive = activePoint && activePoint.label === pt.label;
                  return (
                    <button
                      key={pt.label}
                      type="button"
                      onClick={() => setHoveredPointIdx(idx)}
                      onMouseEnter={() => setHoveredPointIdx(idx)}
                      onMouseLeave={() => setHoveredPointIdx(null)}
                      className={`absolute -translate-x-1/2 text-[11px] sm:text-xs transition-colors cursor-pointer select-none ${
                        isActive ? 'text-white font-bold' : 'text-slate-400 font-light hover:text-slate-200'
                      }`}
                      style={{ left: `${(pt.x / 600) * 100}%` }}
                    >
                      {pt.label}
                    </button>
                  );
                })}
              </div>

            </div>
          </div>
        </div>

        {/* Right Card (4 cols): Plan Distribution Donut Chart */}
        <div className="lg:col-span-4 rounded-2xl bg-[#0a1329] border border-purple-500/30 p-4 sm:p-5 lg:p-6 relative shadow-[0_0_25px_rgba(125,54,250,0.12)] flex flex-col justify-between overflow-hidden">

          {/* Card Header */}
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-semibold text-white tracking-tight">Plan Distribution</h2>
            </div>

            <button
              onClick={() => showToast('Exporting Plan Breakdown PDF...')}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
              title="Download Plan Distribution"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Donut Chart & Legend: Responsive flex layout with zero overlap & clean gaps */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-around gap-4 my-auto py-2">

            {/* SVG Donut Chart with Floating Rounded Segments */}
            <div className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#131e36" strokeWidth="10" />

                {/* Basic Plan Segment (68% with clean gap & rounded caps) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#9333ea"
                  strokeWidth="10"
                  strokeDasharray="138 238.8"
                  strokeDashoffset="-5"
                  strokeLinecap="round"
                />

                {/* Pro Plan Segment (22% with clean gap & rounded caps) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#06b6d4"
                  strokeWidth="10"
                  strokeDasharray="38 238.8"
                  strokeDashoffset="-160"
                  strokeLinecap="round"
                />

                {/* Business Plan Segment (10% with clean gap & rounded caps, no overlap) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#f97316"
                  strokeWidth="10"
                  strokeDasharray="12 238.8"
                  strokeDashoffset="-215"
                  strokeLinecap="round"
                />
              </svg>

              {/* Center Donut Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
                <span className="text-xl sm:text-2xl font-bold text-white font-mono leading-none tracking-tight">68%</span>
                <span className="text-[10px] text-purple-300 font-medium mt-1 uppercase tracking-wider">Basic Plan</span>
              </div>
            </div>

            {/* Legend Labels: whitespace-nowrap prevents broken multi-line words */}
            <div className="space-y-3 text-xs w-full min-w-[130px] max-w-[210px] shrink-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9333ea] shrink-0 shadow-[0_0_6px_rgba(147,51,234,0.6)]" />
                  <span className="text-slate-300 font-light whitespace-nowrap">Basic Plan</span>
                </div>
                <span className="font-mono text-white font-semibold text-xs sm:text-sm shrink-0">68%</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#06b6d4] shrink-0 shadow-[0_0_6px_rgba(6,182,212,0.6)]" />
                  <span className="text-slate-300 font-light whitespace-nowrap">Pro Plan</span>
                </div>
                <span className="font-mono text-white font-semibold text-xs sm:text-sm shrink-0">22%</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f97316] shrink-0 shadow-[0_0_6px_rgba(249,115,22,0.6)]" />
                  <span className="text-slate-300 font-light whitespace-nowrap">Business Plan</span>
                </div>
                <span className="font-mono text-white font-semibold text-xs sm:text-sm shrink-0">10%</span>
              </div>
            </div>

          </div>

          {/* Bottom Banner Strip: Matches 68% Basic Plan data */}
          <div className="mt-3 sm:mt-4 p-2 sm:p-2.5 rounded-xl bg-[#081024] border border-amber-500/30 flex items-center justify-center gap-2 text-[11px] sm:text-xs">
            <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-amber-300 font-medium">Basic Plan is the most popular plan!</span>
          </div>

        </div>

      </div>

      {/* Bottom Row: Recent Transactions Table (Left) & Grow Your Business Banner (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:gap-5 w-full">

        {/* Left Card (8 cols): Recent Transactions */}
        <div className="lg:col-span-8 rounded-2xl bg-[#0a1329] border border-purple-500/30 p-4 sm:p-5 lg:p-6 relative shadow-[0_0_25px_rgba(125,54,250,0.12)]">

          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-semibold text-white tracking-tight">Recent Transactions</h2>
            </div>

            <Link
              href="/dashboard/billing/transactions"
              className="text-xs text-purple-400 hover:text-purple-300 transition flex items-center gap-1 font-light cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Transactions Table with Responsive Horizontal Scroll */}
          <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-purple-500/20 text-slate-400 text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3 font-normal whitespace-nowrap">User</th>
                  <th className="py-2.5 px-3 font-normal whitespace-nowrap">Plan</th>
                  <th className="py-2.5 px-3 font-normal whitespace-nowrap">Amount</th>
                  <th className="py-2.5 px-3 font-normal whitespace-nowrap">Status</th>
                  <th className="py-2.5 px-3 font-normal text-right whitespace-nowrap">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10">
                {RECENT_TRANSACTIONS.map((txn) => {
                  const isPaid = txn.status === 'Paid';
                  return (
                    <tr key={txn.id} className="hover:bg-purple-500/[0.04] transition-colors">
                      {/* User with Avatar */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full overflow-hidden bg-purple-900/40 relative shrink-0 border border-purple-500/30">
                            <Image src={txn.avatar} alt={txn.user} fill sizes="28px" className="object-cover" />
                          </div>
                          <div>
                            <span className="text-white font-medium block leading-tight">{txn.user}</span>
                            <span className="text-[10px] text-slate-400 font-light">{txn.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* Plan */}
                      <td className="py-3 px-3 text-slate-300 font-light whitespace-nowrap">
                        {txn.plan}
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-3 font-mono text-white font-semibold whitespace-nowrap">
                        ₹{txn.amount.toLocaleString('en-IN')}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium ${isPaid
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          }`}>
                          {txn.status}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-3 px-3 text-right font-light text-slate-400 text-[11px] whitespace-nowrap">
                        {txn.date}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>

        {/* Right Card (4 cols): Grow Your Business with DhandaGrow Banner */}
        <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#120a2e] via-[#0d1633] to-[#081226] border border-purple-500/40 p-4 sm:p-5 lg:p-6 relative shadow-[0_0_30px_rgba(125,54,250,0.18)] flex flex-col justify-between overflow-hidden group">

          {/* Ambient Glow in Background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-purple-600/15 rounded-full blur-2xl pointer-events-none" />

          {/* Top: Header & Text */}
          <div className="relative z-10 space-y-1.5 sm:space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[11px] font-medium w-fit">
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span>Growth Suite</span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
              Grow Your Business with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300">
                DhandaGrow
              </span>
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed font-light">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
              <h2 className="text-base text-white font-medium flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-purple-400" />
                Update {editingPlan.name} Price
              </h2>
              <button onClick={() => setEditingPlan(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePrice} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Price in INR (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    value={priceInput}
                    onChange={(e) => setPriceInput(Number(e.target.value))}
                    required
                    min={1}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-white/5 border border-white/10 cursor-pointer"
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
