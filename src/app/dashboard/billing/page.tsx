'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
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
    <div className="relative min-h-screen bg-[#081226] text-slate-100 pt-2 sm:pt-3 lg:pt-3 px-3 sm:px-5 lg:px-6 pb-14 font-normal space-y-5 overflow-hidden">
      
      {/* Background Ambient Glow Accents */}
      <div className="absolute top-0 left-1/4 w-[550px] h-[380px] bg-purple-600/[0.08] rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-52 right-1/4 w-[500px] h-[380px] bg-blue-600/[0.07] rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#081226] border border-purple-500/80 shadow-[0_0_25px_rgba(125,54,250,0.4)] text-white text-xs font-light animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner Hero (Exact 1:1 Match to Image 3) */}
      <div className="rounded-3xl bg-gradient-to-r from-[#200f49] via-[#1a0f3d] to-[#120a2e] border border-purple-500/35 p-5 sm:p-7 relative overflow-hidden shadow-[0_0_40px_rgba(125,54,250,0.22)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* Left Side: 3D Artwork + Headings */}
          <div className="flex items-center gap-5 sm:gap-7">
            
            {/* 3D Illustration Graphic (Card + Coins + Invoice with Shield) */}
            <div className="relative w-28 h-24 sm:w-36 sm:h-28 shrink-0 select-none">
              <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-[0_10px_25px_rgba(125,54,250,0.5)]">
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

            {/* Banner Titles */}
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-900/60 border border-purple-600/40 text-purple-200 text-xs font-medium">
                <CreditCard className="w-3.5 h-3.5 text-purple-300" />
                <span>Payment &amp; Billing</span>
              </div>

              <h1 className="text-2xl sm:text-3xl text-white font-bold tracking-tight leading-tight">
                Payment &amp; Billing{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300">
                  Management
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 max-w-xl font-light">
                Manage payments, subscriptions and billing information effortlessly.
              </p>
            </div>
          </div>

          {/* Right Side: Date Range Filter Bar (Exact Match to Image 3) */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-[#0a061c]/80 border border-purple-500/30 self-start lg:self-auto shrink-0 shadow-inner">
            {(['Today', 'This Week', 'This Month', 'This Year', 'Custom'] as const).map((period) => {
              const isSelected = timeRange === period;
              return (
                <button
                  key={period}
                  onClick={() => {
                    setTimeRange(period);
                    showToast(`Showing billing data for ${period}`);
                  }}
                  className={`px-3 sm:px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-medium shadow-[0_0_15px_rgba(147,51,234,0.45)]'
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

      {/* 4 KPI Cards with Realtime Sparkline Waves (Exact 1:1 Match to Image 3) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        
        {/* Card 1: Total Revenue */}
        <div className="rounded-2xl bg-[#0c152b] border border-emerald-500/30 p-5 relative overflow-hidden shadow-[0_0_20px_rgba(16,185,129,0.12)] flex flex-col justify-between group hover:border-emerald-400/80 transition-all">
          <div className="relative z-10">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-lg mb-3">
              ₹
            </div>
            <span className="text-xs uppercase tracking-wider text-slate-400 font-light block mb-1">
              Total Revenue
            </span>
            <div className="text-2xl sm:text-3xl text-white font-bold font-mono tracking-tight">
              ₹4,85,000
            </div>
          </div>

          <div className="relative z-10 mt-3 pt-2 flex items-center gap-1.5 text-xs text-emerald-400">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span className="font-light">+12.5% from last month</span>
          </div>

          {/* SVG Sparkline Neon Wave on Right */}
          <div className="absolute right-0 bottom-0 w-36 h-20 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
            <svg viewBox="0 0 140 70" className="w-full h-full">
              <defs>
                <linearGradient id="emeraldSpark" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d="M 0,55 Q 30,58 50,42 T 95,30 T 140,8 L 140,70 L 0,70 Z" fill="url(#emeraldSpark)" />
              <path d="M 0,55 Q 30,58 50,42 T 95,30 T 140,8" fill="none" stroke="#10b981" strokeWidth="2.5" />
            </svg>
          </div>
        </div>

        {/* Card 2: Successful Payments */}
        <div className="rounded-2xl bg-[#0c152b] border border-cyan-500/30 p-5 relative overflow-hidden shadow-[0_0_20px_rgba(6,182,212,0.12)] flex flex-col justify-between group hover:border-cyan-400/80 transition-all">
          <div className="relative z-10">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 flex items-center justify-center mb-3">
              <CreditCard className="w-5 h-5" />
            </div>
            <span className="text-xs uppercase tracking-wider text-slate-400 font-light block mb-1">
              Successful Payments
            </span>
            <div className="text-2xl sm:text-3xl text-white font-bold font-mono tracking-tight">
              1,248
            </div>
          </div>

          <div className="relative z-10 mt-3 pt-2 flex items-center gap-1.5 text-xs text-cyan-400">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span className="font-light">+8.2% from last month</span>
          </div>

          {/* SVG Sparkline Neon Wave on Right */}
          <div className="absolute right-0 bottom-0 w-36 h-20 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
            <svg viewBox="0 0 140 70" className="w-full h-full">
              <defs>
                <linearGradient id="cyanSpark" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d="M 0,60 Q 35,50 60,45 T 100,22 T 140,12 L 140,70 L 0,70 Z" fill="url(#cyanSpark)" />
              <path d="M 0,60 Q 35,50 60,45 T 100,22 T 140,12" fill="none" stroke="#06b6d4" strokeWidth="2.5" />
            </svg>
          </div>
        </div>

        {/* Card 3: Failed Payments */}
        <div className="rounded-2xl bg-[#0c152b] border border-purple-500/30 p-5 relative overflow-hidden shadow-[0_0_20px_rgba(168,85,247,0.12)] flex flex-col justify-between group hover:border-purple-400/80 transition-all">
          <div className="relative z-10">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-400 flex items-center justify-center mb-3">
              <RotateCcw className="w-5 h-5" />
            </div>
            <span className="text-xs uppercase tracking-wider text-slate-400 font-light block mb-1">
              Failed Payments
            </span>
            <div className="text-2xl sm:text-3xl text-white font-bold font-mono tracking-tight">
              42
            </div>
          </div>

          <div className="relative z-10 mt-3 pt-2 flex items-center gap-1.5 text-xs text-rose-400">
            <ArrowDownRight className="w-3.5 h-3.5" />
            <span className="font-light">-5.1% from last month</span>
          </div>

          {/* SVG Sparkline Neon Wave on Right */}
          <div className="absolute right-0 bottom-0 w-36 h-20 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
            <svg viewBox="0 0 140 70" className="w-full h-full">
              <defs>
                <linearGradient id="purpleSpark" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d="M 0,25 Q 35,40 70,30 T 110,48 T 140,55 L 140,70 L 0,70 Z" fill="url(#purpleSpark)" />
              <path d="M 0,25 Q 35,40 70,30 T 110,48 T 140,55" fill="none" stroke="#c084fc" strokeWidth="2.5" />
            </svg>
          </div>
        </div>

        {/* Card 4: Pending Payments */}
        <div className="rounded-2xl bg-[#0c152b] border border-amber-500/30 p-5 relative overflow-hidden shadow-[0_0_20px_rgba(245,158,11,0.12)] flex flex-col justify-between group hover:border-amber-400/80 transition-all">
          <div className="relative z-10">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mb-3">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="text-xs uppercase tracking-wider text-slate-400 font-light block mb-1">
              Pending Payments
            </span>
            <div className="text-2xl sm:text-3xl text-white font-bold font-mono tracking-tight">
              18
            </div>
          </div>

          <div className="relative z-10 mt-3 pt-2 flex items-center gap-1.5 text-xs text-emerald-400">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span className="font-light">+2.3% from last month</span>
          </div>

          {/* SVG Sparkline Neon Wave on Right */}
          <div className="absolute right-0 bottom-0 w-36 h-20 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
            <svg viewBox="0 0 140 70" className="w-full h-full">
              <defs>
                <linearGradient id="amberSpark" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d="M 0,55 Q 30,50 65,35 T 105,25 T 140,15 L 140,70 L 0,70 Z" fill="url(#amberSpark)" />
              <path d="M 0,55 Q 30,50 65,35 T 105,25 T 140,15" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
            </svg>
          </div>
        </div>

      </div>

      {/* Middle Row: Revenue Overview Area Chart (Left) & Plan Distribution Donut Chart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
        
        {/* Left Card (approx 65% width = 8 cols): Revenue Overview */}
        <div className="lg:col-span-8 rounded-2xl bg-[#0a1329] border border-purple-500/30 p-5 sm:p-6 relative shadow-[0_0_25px_rgba(125,54,250,0.12)] flex flex-col justify-between">
          
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <BarChart2 className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold text-white tracking-tight">Revenue Overview</h2>
            </div>

            {/* Cycle Switchers */}
            <div className="flex items-center gap-1 p-1 rounded-full bg-[#060a17] border border-white/10 self-start sm:self-auto">
              {(['Weekly', 'Monthly', 'Yearly'] as const).map((cycle) => (
                <button
                  key={cycle}
                  onClick={() => setRevenueCycle(cycle)}
                  className={`px-3 py-1 rounded-full text-xs transition cursor-pointer ${
                    revenueCycle === cycle
                      ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-600/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cycle}
                </button>
              ))}
            </div>
          </div>

          {/* Area Chart with Custom SVG Wave, Dotted Grid & Active Point Tooltip */}
          <div className="relative w-full h-64 sm:h-72">
            
            {/* Y-Axis Labels */}
            <div className="absolute left-0 top-0 bottom-6 w-10 flex flex-col justify-between text-[11px] text-slate-500 font-mono">
              <span>₹6L</span>
              <span>₹4L</span>
              <span>₹2L</span>
              <span>₹0</span>
            </div>

            {/* SVG Chart Canvas */}
            <div className="ml-11 mr-2 h-full flex flex-col justify-between relative">
              
              {/* Horizontal Grid Lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                <div className="border-b border-white/[0.06] w-full" />
                <div className="border-b border-white/[0.06] w-full" />
                <div className="border-b border-white/[0.06] w-full" />
                <div className="border-b border-white/[0.06] w-full" />
              </div>

              {/* Area SVG */}
              <svg viewBox="0 0 600 220" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="revenueAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity="0.45" />
                    <stop offset="80%" stopColor="#a855f7" stopOpacity="0.05" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Shaded Area */}
                <path
                  d="M 20,180 Q 75,175 130,145 T 250,140 T 370,130 T 490,65 T 580,75 L 580,210 L 20,210 Z"
                  fill="url(#revenueAreaGrad)"
                />

                {/* Glowing Stroke Curve */}
                <path
                  d="M 20,180 Q 75,175 130,145 T 250,140 T 370,130 T 490,65 T 580,75"
                  fill="none"
                  stroke="#c084fc"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="drop-shadow-[0_0_12px_rgba(192,132,252,0.8)]"
                />

                {/* Dotted Vertical Guide Line on May (X ~ 490) */}
                <line x1="490" y1="65" x2="490" y2="210" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.8" />

                {/* Normal Data Dots */}
                <circle cx="20" cy="180" r="4.5" fill="#ffffff" stroke="#a855f7" strokeWidth="2.5" />
                <circle cx="130" cy="145" r="4.5" fill="#ffffff" stroke="#a855f7" strokeWidth="2.5" />
                <circle cx="250" cy="140" r="4.5" fill="#ffffff" stroke="#a855f7" strokeWidth="2.5" />
                <circle cx="370" cy="130" r="4.5" fill="#ffffff" stroke="#a855f7" strokeWidth="2.5" />
                <circle cx="580" cy="75" r="4.5" fill="#ffffff" stroke="#a855f7" strokeWidth="2.5" />

                {/* Highlight Point on May */}
                <circle cx="490" cy="65" r="8" fill="#a855f7" opacity="0.4" className="animate-ping" />
                <circle cx="490" cy="65" r="6" fill="#ffffff" stroke="#7e22ce" strokeWidth="3" />
              </svg>

              {/* Tooltip Badge on May */}
              <div 
                className="absolute text-center -translate-x-1/2 pointer-events-none"
                style={{ left: '81.6%', top: '10%' }}
              >
                <div className="px-3 py-1 rounded-full bg-[#12072b] border border-purple-400 text-white font-mono font-bold text-xs shadow-[0_0_15px_rgba(168,85,247,0.6)]">
                  ₹4,85,000
                </div>
              </div>

              {/* X-Axis Labels */}
              <div className="flex items-center justify-between text-xs text-slate-400 font-light pt-2">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span className="text-white font-medium">May</span>
                <span>Jun</span>
              </div>

            </div>
          </div>
        </div>

        {/* Right Card (approx 35% width = 4 cols): Plan Distribution Donut Chart */}
        <div className="lg:col-span-4 rounded-2xl bg-[#0a1329] border border-purple-500/30 p-5 sm:p-6 relative shadow-[0_0_25px_rgba(125,54,250,0.12)] flex flex-col justify-between">
          
          {/* Card Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold text-white tracking-tight">Plan Distribution</h2>
            </div>
            
            <button
              onClick={() => showToast('Exporting Plan Breakdown PDF...')}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
              title="Download Plan Distribution"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Donut Chart & Legend Side by Side */}
          <div className="flex items-center justify-around gap-4 my-auto py-2">
            
            {/* SVG Donut Chart */}
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#17223b" strokeWidth="12" />

                {/* Basic Plan Segment (68%) -> circumference ~ 238.76 -> 68% = 162.35 */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#9333ea"
                  strokeWidth="12"
                  strokeDasharray="162.3 238.8"
                  strokeDashoffset="0"
                  strokeLinecap="round"
                />

                {/* Pro Plan Segment (22%) -> 52.5 */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#06b6d4"
                  strokeWidth="12"
                  strokeDasharray="52.5 238.8"
                  strokeDashoffset="-164"
                  strokeLinecap="round"
                />

                {/* Business Plan Segment (10%) -> 23.8 */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#f97316"
                  strokeWidth="12"
                  strokeDasharray="23.8 238.8"
                  strokeDashoffset="-218"
                  strokeLinecap="round"
                />
              </svg>

              {/* Center Donut Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-bold text-white font-mono leading-none">68%</span>
                <span className="text-[10px] text-slate-400 font-light mt-0.5">Total Users</span>
              </div>
            </div>

            {/* Legend Labels */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9333ea]" />
                  <span className="text-slate-300 font-light">Basic Plan</span>
                </div>
                <span className="font-mono text-white font-semibold">68%</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#06b6d4]" />
                  <span className="text-slate-300 font-light">Pro Plan</span>
                </div>
                <span className="font-mono text-white font-semibold">22%</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f97316]" />
                  <span className="text-slate-300 font-light">Business Plan</span>
                </div>
                <span className="font-mono text-white font-semibold">10%</span>
              </div>
            </div>

          </div>

          {/* Bottom Banner Strip (Image 3) */}
          <div className="mt-4 p-2.5 rounded-xl bg-[#081024] border border-amber-500/30 flex items-center justify-center gap-2 text-xs">
            <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-amber-300 font-medium">Pro Plan is the most popular plan!</span>
          </div>

        </div>

      </div>

      {/* Bottom Row: Recent Transactions Table (Left) & Grow Your Business Banner (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
        
        {/* Left Card (8 cols): Recent Transactions */}
        <div className="lg:col-span-8 rounded-2xl bg-[#0a1329] border border-purple-500/30 p-5 sm:p-6 relative shadow-[0_0_25px_rgba(125,54,250,0.12)]">
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold text-white tracking-tight">Recent Transactions</h2>
            </div>

            <button
              onClick={() => showToast('Navigating to full transactions ledger...')}
              className="text-xs text-purple-400 hover:text-purple-300 transition flex items-center gap-1 font-light cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Transactions Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-purple-500/20 text-slate-400 text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3 font-normal">User</th>
                  <th className="py-2.5 px-3 font-normal">Plan</th>
                  <th className="py-2.5 px-3 font-normal">Amount</th>
                  <th className="py-2.5 px-3 font-normal">Status</th>
                  <th className="py-2.5 px-3 font-normal text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10">
                {RECENT_TRANSACTIONS.map((txn) => {
                  const isPaid = txn.status === 'Paid';
                  return (
                    <tr key={txn.id} className="hover:bg-purple-500/[0.04] transition-colors">
                      {/* User with Avatar */}
                      <td className="py-3 px-3">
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
                      <td className="py-3 px-3 text-slate-300 font-light">
                        {txn.plan}
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-3 font-mono text-white font-semibold">
                        ₹{txn.amount.toLocaleString('en-IN')}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium ${
                          isPaid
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

        {/* Right Card (4 cols): Grow Your Business with DhandaGrow Banner (Image 3) */}
        <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#120a2e] via-[#0d1633] to-[#081226] border border-purple-500/40 p-6 relative shadow-[0_0_30px_rgba(125,54,250,0.18)] flex items-center justify-between overflow-hidden">
          
          {/* Left Text & CTA Button */}
          <div className="space-y-2 relative z-10 max-w-[200px]">
            <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
              Grow Your Business with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                DhandaGrow
              </span>
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed font-light">
              Track payments, manage subscriptions and focus on what matters.
            </p>

            <button
              onClick={() => showToast('Opening comprehensive financial analytics...')}
              className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-purple-600/35 flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105"
            >
              <span>View Reports</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right Visual 3D Graphic: Bar Chart + Golden Arrow + Rupee Coin */}
          <div className="relative w-32 h-32 shrink-0 select-none">
            <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_8px_20px_rgba(147,51,234,0.45)]">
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
