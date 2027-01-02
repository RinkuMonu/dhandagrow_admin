'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  IndianRupee,
  Check,
  Edit3,
  CheckCircle2,
  X,
  ChevronDown,
  Zap
} from 'lucide-react';
import { PlanConfig, BillingCycle, PLAN_PRICING } from '@/lib/types';
import { BUSINESS_DASHBOARD_PLANS } from '@/lib/plans';
import { cachedAdminFetch, clearAdminFetchCache } from '@/lib/adminFetch';

const OFFICIAL_PLANS: PlanConfig[] = BUSINESS_DASHBOARD_PLANS;

function mergeWithBusinessDashboardPlans(incoming: PlanConfig[]): PlanConfig[] {
  const byId = new Map(incoming.map((p) => [p.id, p]));
  const byName = new Map(incoming.map((p) => [p.name.trim().toLowerCase(), p]));

  const merged = OFFICIAL_PLANS.map((base) => {
    const live = byId.get(base.id) || byName.get(base.name.trim().toLowerCase());
    if (!live) return base;
    return {
      ...base,
      ...live,
      planNumber: live.planNumber || base.planNumber,
      bonusBadge: live.bonusBadge || base.bonusBadge,
      allFeatures: live.allFeatures?.length ? live.allFeatures : base.allFeatures,
    };
  });

  const knownIds = new Set(merged.map((p) => p.id));
  const extraPlans = incoming.filter((p) => !knownIds.has(p.id));
  return [...merged, ...extraPlans];
}

export default function PlansPage() {
  const [plans, setPlans] = useState<PlanConfig[]>(OFFICIAL_PLANS);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('Monthly');
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);
  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [priceInput, setPriceInput] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await cachedAdminFetch<any>('/api/admin/billing?range=This%20Month', 5000);
        if (!active || !data) return;
        if (Array.isArray(data.plans) && data.plans.length > 0) {
          setPlans(mergeWithBusinessDashboardPlans(data.plans));
        }
      } catch {
        // ignore network error and keep official plans fallback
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
    if (monthlyPrice === 0) return 0;
    if (selectedCycle === 'Quarterly') return Math.round(monthlyPrice * 3 * 0.9);
    if (selectedCycle === 'Yearly') return Math.round(monthlyPrice * 12 * 0.8);
    return monthlyPrice || (PLAN_PRICING[planName]?.Monthly ?? 0);
  };

  const getCyclePeriod = (monthlyPrice: number) => {
    if (monthlyPrice === 0) return '/ forever';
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
      clearAdminFetchCache('/api/admin/billing');
      setPlans(prev => prev.map(p => p.id === editingPlan.id ? { ...p, price: priceInput } : p));
      setEditingPlan(null);
      showToast(`Updated ${editingPlan.name} price to ₹${priceInput}`);
    } catch {
      showToast('Failed to update plan price');
    }
  };

  const sortedPlans = React.useMemo(() => {
    const extractOrder = (p: PlanConfig) => {
      const label = String(p.planNumber || '').trim().toUpperCase();
      if (label === 'FREE' || p.id === 'plan-free' || p.price === 0) return 0;
      const m = label.match(/\d+/);
      return m ? Number(m[0]) : Number(p.price || 0);
    };
    return [...plans].sort((a, b) => extractOrder(a) - extractOrder(b) || a.price - b.price);
  }, [plans]);

  return (
    <div className="max-w-[1800px] mx-auto text-slate-900 dark:text-slate-100 pt-2 sm:pt-3 px-1 sm:px-3 pb-14 font-normal space-y-5 overflow-x-clip min-w-0">
      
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

      {/* Plan Cards Grid (strictly 1 card expanded at a time + responsive breakpoints with zero clipping) */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          sortedPlans.length >= 5
            ? 'lg:grid-cols-3 2xl:grid-cols-5'
            : sortedPlans.length <= 3
            ? 'lg:grid-cols-3'
            : 'lg:grid-cols-4'
        } items-start gap-4 sm:gap-5 pt-4`}
      >
        {sortedPlans.map((plan) => {
          const isFree = plan.price === 0;
          const isExpanded = expandedPlanId === plan.id;
          const hasAllFeatures = Array.isArray(plan.allFeatures) && plan.allFeatures.length > 0;
          return (
          <div
            key={plan.id}
            className={`rounded-2xl p-4 sm:p-5 pt-6 relative flex flex-col justify-between transition-all duration-300 min-w-0 ${
              plan.highlighted
                ? 'border-2 border-purple-500 shadow-[0_12px_32px_rgba(125,54,250,0.16)] dark:shadow-xl dark:shadow-purple-950/40 bg-gradient-to-b from-purple-50/60 via-white to-white dark:from-[#140b2b] dark:via-[#0b1528] dark:to-[#081226]'
                : 'border border-slate-200 dark:border-purple-500/20 hover:border-purple-500/40 bg-white dark:bg-[#081226] shadow-[0_6px_22px_rgba(15,23,42,0.07)] dark:shadow-lg dark:shadow-black/30 hover:-translate-y-0.5'
            }`}
          >
            {plan.highlighted && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-600 text-white shadow-md whitespace-nowrap z-10">
                Most Popular
              </span>
            )}

            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest whitespace-nowrap shrink-0">
                  {plan.planNumber || 'PLAN'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingPlan(plan);
                    setPriceInput(plan.price);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer shrink-0"
                  title="Change Plan Price"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>

              <h3 className="text-lg xl:text-xl text-slate-900 dark:text-white font-bold tracking-tight mb-2 break-words">
                {plan.name}
              </h3>

              {plan.bonusBadge && (
                <div className="mb-3">
                  <span className="inline-flex items-start gap-1.5 text-[10.5px] px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 font-medium leading-snug max-w-full">
                    <Zap className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                    <span className="break-words">{plan.bonusBadge}</span>
                  </span>
                </div>
              )}

              <p className="text-xs text-slate-500 dark:text-slate-400 min-h-[40px] leading-relaxed mb-3 font-normal">{plan.description}</p>

              <div className="my-3 min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span className="text-2xl xl:text-[26px] text-slate-900 dark:text-white font-mono font-bold tracking-tight">
                    ₹{getCyclePrice(plan.name, plan.price).toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono font-normal whitespace-nowrap">
                    {getCyclePeriod(plan.price)}
                  </span>
                </div>
                {isFree ? (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    No payment or card required.
                  </p>
                ) : selectedCycle !== 'Monthly' ? (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                    Base: ₹{plan.price.toLocaleString('en-IN')}/mo ({selectedCycle === 'Quarterly' ? '10% off' : '20% off'})
                  </p>
                ) : (
                  <p className="text-[11px] text-transparent select-none mt-1 hidden sm:block" aria-hidden="true">
                    &nbsp;
                  </p>
                )}
              </div>

              <div className="space-y-2 mb-4 border-t border-slate-200/80 dark:border-white/10 pt-3.5">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Key Highlights
                </div>
                {plan.features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 font-normal">
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-snug font-normal break-words">{feat}</span>
                  </div>
                ))}
              </div>

              {hasAllFeatures && (
                <div className="mb-4">
                  {isExpanded && (
                    <div className="space-y-1.5 mb-2.5 pt-2.5 border-t border-slate-200/70 dark:border-white/10 animate-in fade-in duration-150">
                      <div className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-1.5">
                        All Features Included
                      </div>
                      {plan.allFeatures!.map((feat, i) => (
                        <div key={i} className="flex items-start gap-2 text-[11.5px] text-slate-600 dark:text-slate-300 font-normal">
                          <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                          <span className="leading-snug font-normal break-words">{feat}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPlanId((prev) => (prev === plan.id ? null : plan.id))
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition cursor-pointer"
                  >
                    <span>{isExpanded ? 'Show less' : 'View all features'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              )}
            </div>

            <div>
              <div className="pt-2.5 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                <span className="font-normal">Subscribers:</span>
                <span className="font-mono text-slate-900 dark:text-white font-medium">
                  {loading && plan.activeSubscribers === 0 ? '...' : `${plan.activeSubscribers} merchants`}
                </span>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* Edit Price Modal */}
      {editingPlan && (
        <div
          onClick={() => setEditingPlan(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card bg-white dark:bg-[#0b1528] border border-purple-500/35 rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl relative"
          >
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
                    min={0}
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
