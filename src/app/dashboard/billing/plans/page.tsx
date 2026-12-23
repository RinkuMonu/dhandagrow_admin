'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  IndianRupee,
  Check,
  Edit3,
  CheckCircle2,
  X,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { PlanConfig, BillingCycle, PLAN_PRICING } from '@/lib/types';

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
  {
    id: 'plan-business-premium',
    planNumber: 'PLAN 4',
    bonusBadge: '5,000 monthly + 50 signup bonus',
    name: 'Business Premium',
    price: 9999,
    period: '/month',
    description: 'Everything in Business, plus premium services and company brand kit.',
    features: [
      '5,000 monthly credits',
      '50 signup bonus credits (one time)',
      'Enterprise Custom SLA & Direct Cashfree Account',
      'Full Company Brand Kit & Dedicated Advisor',
    ],
    highlighted: false,
    activeSubscribers: 154,
  }
];

export default function PlansPage() {
  const [plans, setPlans] = useState<PlanConfig[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('Monthly');
  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [priceInput, setPriceInput] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const { cachedAdminFetch } = await import('@/lib/adminFetch');
        const data = await cachedAdminFetch<any>('/api/admin/billing?range=This%20Month', 5000);
        if (!active || !data) return;
        if (Array.isArray(data.plans) && data.plans.length > 0) {
          setPlans(data.plans);
        }
      } catch {
        // ignore network error
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getCyclePrice = (planName: string, monthlyPrice: number) => {
    if (selectedCycle === 'Quarterly') return Math.round(monthlyPrice * 3 * 0.9);
    if (selectedCycle === 'Yearly') return Math.round(monthlyPrice * 12 * 0.8);
    return monthlyPrice || (PLAN_PRICING[planName]?.Monthly ?? 0);
  };

  const getCyclePeriod = () => {
    if (selectedCycle === 'Quarterly') return '/quarter';
    if (selectedCycle === 'Yearly') return '/year';
    return '/month';
  };

  const handleUpdatePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    try {
      const res = await fetch('/api/admin/billing', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingPlan.id, price: priceInput }),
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

  const sortedPlans = React.useMemo(() => {
    const extractOrder = (p: PlanConfig) => {
      const m = String(p.planNumber || '').match(/\d+/);
      return m ? Number(m[0]) : Number(p.price || 0);
    };
    return [...plans].sort((a, b) => extractOrder(a) - extractOrder(b) || a.price - b.price);
  }, [plans]);

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100 pt-2 sm:pt-3 lg:pt-3 px-2 sm:px-4 lg:px-5 pb-14 font-normal space-y-5 overflow-x-hidden">
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl bg-white dark:bg-[#081226] border border-purple-500/80 shadow-[0_0_25px_rgba(125,54,250,0.4)] text-slate-900 dark:text-white text-xs font-normal animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-normal">
        <Link href="/dashboard/billing" className="hover:text-purple-700 dark:hover:text-purple-300 transition">Payment &amp; Billing</Link>
        <span>›</span>
        <span className="text-slate-900 dark:text-white font-medium">Subscription Plans</span>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 
              className="text-xl sm:text-3xl text-slate-900 dark:text-white font-bold tracking-wide"
          >
            Subscription Plans &amp; Tiers
          </h1>
          <p  className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1 font-normal">
            Configure subscription pricing tiers, credit quotas, and payment periods.
          </p>
        </div>

        {/* Cycle Toggles */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1.5 sm:p-1 bg-white dark:bg-white/[0.04] rounded-2xl sm:rounded-full border border-slate-200 dark:border-white/10 shadow-xs w-full sm:w-auto font-normal shrink-0">
          <button
            type="button"
            onClick={() => setSelectedCycle('Monthly')}
              className={`flex-1 sm:flex-initial justify-center px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-full text-xs font-semibold transition cursor-pointer flex items-center whitespace-nowrap ${
              selectedCycle === 'Monthly'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25 dark:shadow-purple-950/40'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setSelectedCycle('Quarterly')}
              className={`flex-1 sm:flex-initial justify-center px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              selectedCycle === 'Quarterly'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25 dark:shadow-purple-950/40'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Quarterly</span>
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
              selectedCycle === 'Quarterly' ? 'bg-white/20 text-white' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
            }`}>
              10% OFF
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedCycle('Yearly')}
              className={`flex-1 sm:flex-initial justify-center px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              selectedCycle === 'Yearly'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25 dark:shadow-purple-950/40'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Yearly</span>
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
              selectedCycle === 'Yearly' ? 'bg-white/20 text-white' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
            }`}>
              20% OFF
            </span>
          </button>
        </div>
      </div>

      {/* Plan Cards Grid */}
      <div className={`grid grid-cols-1 md:grid-cols-2 ${sortedPlans.length <= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-5 pt-2`}>
        {sortedPlans.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-2xl p-5 pt-6 relative flex flex-col justify-between transition-all duration-300 ${
              plan.highlighted
                ? 'border-2 border-purple-500 shadow-[0_12px_32px_rgba(125,54,250,0.16)] dark:shadow-xl dark:shadow-purple-950/40 bg-gradient-to-b from-purple-50/60 via-white to-white dark:from-[#140b2b] dark:via-[#0b1528] dark:to-[#081226]'
                : 'border border-slate-200 dark:border-purple-500/20 hover:border-purple-500/40 bg-white dark:bg-[#081226] shadow-[0_6px_22px_rgba(15,23,42,0.07)] dark:shadow-lg dark:shadow-black/30 hover:-translate-y-0.5'
            }`}
          >
            {plan.highlighted && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-600 text-white shadow-md whitespace-nowrap">
                Most Popular
              </span>
            )}

            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest whitespace-nowrap shrink-0">
                  {plan.planNumber || 'PLAN'}
                </span>
                {plan.bonusBadge && (
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 font-medium whitespace-nowrap truncate">
                    {plan.bonusBadge}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-xl text-slate-900 dark:text-white font-bold tracking-tight">{plan.name}</h3>
                <button
                  onClick={() => {
                    setEditingPlan(plan);
                    setPriceInput(plan.price);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer"
                  title="Change Plan Price"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 min-h-[42px] leading-relaxed mb-3 font-normal">{plan.description}</p>

              <div className="flex items-baseline gap-1 my-3">
                <span  className="text-3xl text-slate-900 dark:text-white font-mono font-bold">
                  ₹{getCyclePrice(plan.name, plan.price).toLocaleString('en-IN')}
                </span>
                <span  className="text-xs text-slate-500 dark:text-slate-400 font-mono font-normal">{getCyclePeriod()}</span>
              </div>

              <div className="space-y-2 mb-5 border-t border-slate-200/80 dark:border-white/10 pt-3.5">
                <div  className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Key Highlights
                </div>
                {plan.features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 font-normal">
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-snug font-normal">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="pt-2.5 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                <span  className="font-normal">Subscribers:</span>
                <span  className="font-mono text-slate-900 dark:text-white font-normal">{plan.activeSubscribers} merchants</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Price Modal */}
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
