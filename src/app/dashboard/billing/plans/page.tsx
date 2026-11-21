'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  IndianRupee,
  Check,
  Edit3,
  CheckCircle2,
  X,
  Sparkles,
  ArrowUpRight,
  Users,
  ShieldCheck,
  Layers,
  Crown,
  ChevronRight,
  TrendingUp,
  Zap,
  Repeat
} from 'lucide-react';
import { PlanConfig, BillingCycle, PLAN_PRICING } from '@/lib/types';

interface ExtendedPlanConfig extends PlanConfig {
  creditsQuota: string;
  bonusCredits: string;
}

const OFFICIAL_PLANS: ExtendedPlanConfig[] = [
  {
    id: 'plan-basic',
    planNumber: 'PLAN 1',
    creditsQuota: '300 Credits/mo',
    bonusCredits: '+50 Bonus',
    bonusBadge: '300 monthly + 50 signup bonus',
    name: 'Basic Plan',
    price: 799,
    period: '/month',
    description: 'AI creation, marketing, publishing and business tools.',
    features: [
      '300 monthly AI credits',
      '50 signup bonus credits (one-time)',
      'AI creation, marketing and publishing tools',
      'Automated GST compliant billing',
    ],
    highlighted: false,
    activeSubscribers: 840,
  },
  {
    id: 'plan-pro',
    planNumber: 'PLAN 2',
    creditsQuota: '1,500 Credits/mo',
    bonusCredits: '+50 Bonus',
    bonusBadge: '1,500 monthly + 50 signup bonus',
    name: 'Pro Plan',
    price: 2999,
    period: '/month',
    description: 'Everything in Basic, plus advanced intelligence and business tools.',
    features: [
      '1,500 monthly AI credits',
      '50 signup bonus credits (one-time)',
      'Business analytics, CRM and AI intelligence',
      'Priority Cashfree UPI AutoPay',
    ],
    highlighted: true,
    activeSubscribers: 612,
  },
  {
    id: 'plan-business',
    planNumber: 'PLAN 3',
    creditsQuota: '2,500 Credits/mo',
    bonusCredits: '+50 Bonus',
    bonusBadge: '2,500 monthly + 50 signup bonus',
    name: 'Business Plan',
    price: 4999,
    period: '/month',
    description: 'Everything in Pro, with the complete business service suite.',
    features: [
      '2,500 monthly AI credits',
      '50 signup bonus credits (one-time)',
      'Complete AI creation & business intelligence',
      'Dedicated Tax & B2B GST Invoicing',
    ],
    highlighted: false,
    activeSubscribers: 236,
  },
  {
    id: 'plan-business-premium',
    planNumber: 'PLAN 4',
    creditsQuota: '5,000 Credits/mo',
    bonusCredits: '+50 Bonus',
    bonusBadge: '5,000 monthly + 50 signup bonus',
    name: 'Business Premium',
    price: 9999,
    period: '/month',
    description: 'Everything in Business, plus premium services and company brand kit.',
    features: [
      '5,000 monthly AI credits',
      '50 signup bonus credits (one-time)',
      'Enterprise Custom SLA & Direct Cashfree Account',
      'Full Company Brand Kit & Dedicated Advisor',
    ],
    highlighted: false,
    activeSubscribers: 154,
  }
];

const PLAN_NAME_MAP: Record<string, string> = {
  'Basic Plan': 'Pro',
  'Pro Plan': 'Pro Plus',
  'Business Plan': 'Business',
  'Business Premium': 'Business Premium',
};

export default function PlansPage() {
  const [plans, setPlans] = useState<ExtendedPlanConfig[]>(OFFICIAL_PLANS);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('Monthly');
  const [editingPlan, setEditingPlan] = useState<ExtendedPlanConfig | null>(null);
  const [priceInput, setPriceInput] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getCyclePrice = (planName: string, fallbackPrice: number) => {
    const mappedKey = PLAN_NAME_MAP[planName] || planName;
    if (PLAN_PRICING[mappedKey] && PLAN_PRICING[mappedKey][selectedCycle] !== undefined) {
      return PLAN_PRICING[mappedKey][selectedCycle];
    }
    if (PLAN_PRICING[planName] && PLAN_PRICING[planName][selectedCycle] !== undefined) {
      return PLAN_PRICING[planName][selectedCycle];
    }
    if (selectedCycle === 'Quarterly') return Math.round(fallbackPrice * 3 * 0.9);
    if (selectedCycle === 'Yearly') return Math.round(fallbackPrice * 12 * 0.8);
    return fallbackPrice;
  };

  const getCyclePeriod = () => {
    if (selectedCycle === 'Quarterly') return '/quarter';
    if (selectedCycle === 'Yearly') return '/year';
    return '/month';
  };

  const handleUpdatePrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    setPlans(prev => prev.map(p => p.id === editingPlan.id ? { ...p, price: priceInput } : p));
    setEditingPlan(null);
    showToast(`Updated ${editingPlan.name} price to ₹${priceInput.toLocaleString('en-IN')}`);
  };

  const totalSubscribers = plans.reduce((acc, p) => acc + p.activeSubscribers, 0);

  return (
    <div className="relative min-h-screen bg-[#081226] text-slate-100 pt-2 sm:pt-3 px-3 sm:px-5 lg:px-6 pb-14 font-normal space-y-5 overflow-x-hidden">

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

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/dashboard" className="hover:text-purple-300 transition">Dashboard</Link>
        <span>›</span>
        <Link href="/dashboard/billing" className="hover:text-purple-300 transition">Payment &amp; Billing</Link>
        <span>›</span>
        <span className="text-purple-300 font-medium">Subscription Plans</span>
      </div>

      {/* Header & Billing Cycle Toggles */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <h1 className="text-2xl sm:text-3xl text-white font-bold tracking-tight">
              Subscription Plans &amp; Tiers
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Configure subscription pricing tiers, credit quotas, and payment periods.
          </p>
        </div>

        {/* Cycle Switcher Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#0a1329] rounded-full border border-purple-500/30 self-start md:self-auto shadow-inner max-w-full overflow-x-auto purple-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCycle('Monthly')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCycle === 'Monthly'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-900/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setSelectedCycle('Quarterly')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              selectedCycle === 'Quarterly'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-900/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Quarterly</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              selectedCycle === 'Quarterly' ? 'bg-white/20 text-emerald-200' : 'bg-emerald-500/20 text-emerald-400'
            }`}>
              10% OFF
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedCycle('Yearly')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              selectedCycle === 'Yearly'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-900/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Yearly</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              selectedCycle === 'Yearly' ? 'bg-white/20 text-emerald-200' : 'bg-emerald-500/20 text-emerald-400'
            }`}>
              20% OFF
            </span>
          </button>
        </div>
      </div>

      {/* Quick Stats Overview Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl bg-[#0a1329] border border-purple-500/25 p-3.5 flex items-center justify-between gap-3 overflow-hidden min-w-0">
          <div className="min-w-0 flex-1">
            <span className="text-[11px] text-slate-400 block font-light truncate">Total Subscribers</span>
            <span className="text-base sm:text-lg font-bold text-white font-mono mt-0.5 block truncate">
              {totalSubscribers.toLocaleString('en-IN')} <span className="text-xs text-slate-400 font-normal">merchants</span>
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-xl bg-[#0a1329] border border-purple-500/25 p-3.5 flex items-center justify-between gap-3 overflow-hidden min-w-0">
          <div className="min-w-0 flex-1">
            <span className="text-[11px] text-slate-400 block font-light truncate">Monthly Revenue (MRR)</span>
            <span className="text-base sm:text-lg font-bold text-white font-mono mt-0.5 block truncate">
              ₹4,85,000
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-xl bg-[#0a1329] border border-purple-500/25 p-3.5 flex items-center justify-between gap-3 overflow-hidden min-w-0">
          <div className="min-w-0 flex-1">
            <span className="text-[11px] text-slate-400 block font-light truncate">Most Popular Plan</span>
            <span className="text-base sm:text-lg font-bold text-purple-300 mt-0.5 block truncate">
              Pro Plan (₹2,999)
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
            <Crown className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-xl bg-[#0a1329] border border-purple-500/25 p-3.5 flex items-center justify-between gap-3 overflow-hidden min-w-0">
          <div className="min-w-0 flex-1">
            <span className="text-[11px] text-slate-400 block font-light truncate">AutoPay Debit Rate</span>
            <span className="text-base sm:text-lg font-bold text-cyan-300 font-mono mt-0.5 block truncate">
              98.2% <span className="text-[11px] text-slate-400 font-normal">UPI Live</span>
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* 4 Plan Cards in Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5 items-stretch pt-2">
        {plans.map((plan, idx) => {
          const currentPrice = getCyclePrice(plan.name, plan.price);

          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-4 sm:p-5 relative flex flex-col justify-between transition-all duration-300 ${
                plan.highlighted
                  ? 'border-2 border-purple-500 shadow-[0_0_35px_rgba(147,51,234,0.25)] bg-gradient-to-b from-[#180e38] via-[#0d1633] to-[#0a1329]'
                  : 'border border-purple-500/25 hover:border-purple-500/50 bg-[#0a142c]/90 hover:bg-[#0c1836] shadow-[0_4px_25px_rgba(0,0,0,0.35)]'
              }`}
            >
              {/* Most Popular Floating Pill on Top */}
              {plan.highlighted && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/40 border border-purple-300/40 flex items-center gap-1.5 whitespace-nowrap z-10">
                  <Crown className="w-3 h-3 text-amber-300" />
                  <span>Most Popular</span>
                </div>
              )}

              {/* Card Top Section */}
              <div>
                {/* Header Row: Tier Badge + Compact Credit Tag */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-500/30 text-purple-300 font-mono text-[10px] font-bold tracking-wider whitespace-nowrap">
                    {plan.planNumber || `PLAN ${idx + 1}`}
                  </span>

                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-medium whitespace-nowrap">
                    <Sparkles className="w-2.5 h-2.5 text-cyan-400" />
                    <span>{plan.creditsQuota}</span>
                  </span>
                </div>

                {/* Plan Name & Quick Edit Trigger */}
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h3 className="text-lg sm:text-xl text-white font-bold tracking-tight whitespace-nowrap truncate" title={plan.name}>
                    {plan.name}
                  </h3>
                  <button
                    onClick={() => {
                      setEditingPlan(plan);
                      setPriceInput(plan.price);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
                    title="Change Plan Price"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-purple-400" />
                  </button>
                </div>

                {/* Plan Description (Fixed Height for Alignment) */}
                <p className="text-xs text-slate-400 h-9 leading-relaxed font-light line-clamp-2 mb-3">
                  {plan.description}
                </p>

                {/* Price Display */}
                <div className="flex items-baseline gap-1.5 py-3 border-y border-white/[0.08] my-3">
                  <span className="text-2xl sm:text-3xl text-white font-mono font-bold tracking-tight whitespace-nowrap">
                    ₹{currentPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-slate-400 font-mono whitespace-nowrap font-light">
                    {getCyclePeriod()}
                  </span>
                  {selectedCycle !== 'Monthly' && (
                    <span className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 whitespace-nowrap">
                      {selectedCycle === 'Quarterly' ? 'Save 10%' : 'Save 20%'}
                    </span>
                  )}
                </div>

                {/* Key Highlights */}
                <div className="space-y-2.5 my-4">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>Key Highlights</span>
                    <span className="text-slate-500 text-[10px] font-normal">{plan.features.length} Features</span>
                  </div>
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <div className="w-4 h-4 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5 text-emerald-400" />
                      </div>
                      <span className="leading-snug font-light">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer: Subscribers & Action Button */}
              <div className="pt-3.5 border-t border-white/[0.08] space-y-3 mt-auto">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-light flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-purple-400" />
                    Subscribers
                  </span>
                  <span className="font-mono text-white font-semibold">
                    {plan.activeSubscribers.toLocaleString('en-IN')} <span className="text-[11px] font-normal text-slate-400">merchants</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingPlan(plan);
                    setPriceInput(plan.price);
                  }}
                  className={`w-full py-2 sm:py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    plan.highlighted
                      ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/30 hover:scale-[1.02]'
                      : 'bg-white/5 hover:bg-purple-600/20 text-slate-200 hover:text-white border border-white/10 hover:border-purple-500/40'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Configure Pricing</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Edit Price Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#0b1528] border border-purple-500/40 rounded-3xl max-w-md w-full p-6 shadow-2xl relative shadow-purple-950/50">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
              <h2 className="text-base text-white font-semibold flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-purple-400" />
                Configure {editingPlan.name}
              </h2>
              <button
                onClick={() => setEditingPlan(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePrice} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5 font-medium">
                  Monthly Price in INR (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                  <input
                    type="number"
                    value={priceInput}
                    onChange={(e) => setPriceInput(Math.max(0, Number(e.target.value)))}
                    required
                    min={1}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#081226] border border-purple-500/30 text-white text-sm font-mono font-bold focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              {/* Quick Adjust Price Presets */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPriceInput(p => p + 100)}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-slate-300 border border-white/10 transition cursor-pointer"
                >
                  +₹100
                </button>
                <button
                  type="button"
                  onClick={() => setPriceInput(p => p + 500)}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-slate-300 border border-white/10 transition cursor-pointer"
                >
                  +₹500
                </button>
                <button
                  type="button"
                  onClick={() => setPriceInput(editingPlan.price)}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-slate-400 border border-white/10 transition cursor-pointer ml-auto"
                >
                  Reset
                </button>
              </div>

              {/* Real-time Billing Cycle Previews */}
              <div className="p-3.5 rounded-xl bg-[#081024] border border-purple-500/20 space-y-2 text-xs">
                <div className="text-[11px] font-semibold text-purple-300">Auto-calculated Cycle Rates:</div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Monthly Rate:</span>
                  <span className="font-mono font-bold text-white">₹{priceInput.toLocaleString('en-IN')} /mo</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Quarterly (10% OFF):</span>
                  <span className="font-mono font-bold text-emerald-400">₹{Math.round(priceInput * 3 * 0.9).toLocaleString('en-IN')} /qtr</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Yearly (20% OFF):</span>
                  <span className="font-mono font-bold text-emerald-400">₹{Math.round(priceInput * 12 * 0.8).toLocaleString('en-IN')} /yr</span>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-white/5 border border-white/10 cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 font-semibold shadow-lg shadow-purple-600/35 cursor-pointer transition"
                >
                  Save Tier Price
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
