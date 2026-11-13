'use client';

import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  IndianRupee,
  TrendingUp,
  Check,
  Edit3,
  Receipt,
  Download,
  CheckCircle2,
  X,
  AlertCircle,
  Users,
  Activity
} from 'lucide-react';
import { PlanConfig, Transaction, BillingCycle, PLAN_PRICING } from '@/lib/types';
import { StatsCard } from '@/components/StatsCard';

const OFFICIAL_PLANS: PlanConfig[] = [
  {
    id: 'plan-pro',
    planNumber: 'PLAN 1',
    bonusBadge: '300 monthly + 50 signup bonus',
    name: 'Pro',
    price: 799,
    period: '/month',
    description: 'AI creation, marketing, publishing and business tools.',
    features: [
      '300 monthly credits',
      '50 signup bonus credits (one time)',
      'AI creation, marketing and publishing tools'
    ],
    highlighted: false,
    activeSubscribers: 840
  },
  {
    id: 'plan-pro-plus',
    planNumber: 'PLAN 2',
    bonusBadge: '1,500 monthly + 50 signup bonus',
    name: 'Pro Plus',
    price: 2999,
    period: '/month',
    description: 'Everything in Pro, plus advanced intelligence and business tools.',
    features: [
      '1,500 monthly credits',
      '50 signup bonus credits (one time)',
      'Business analytics, CRM and AI intelligence'
    ],
    highlighted: true,
    activeSubscribers: 612
  },
  {
    id: 'plan-business',
    planNumber: 'PLAN 3',
    bonusBadge: '2,500 monthly + 50 signup bonus',
    name: 'Business',
    price: 4999,
    period: '/month',
    description: 'Everything in Pro Plus, with the complete business service suite.',
    features: [
      '2,500 monthly credits',
      '50 signup bonus credits (one time)',
      'Complete AI creation and business intelligence suite'
    ],
    highlighted: false,
    activeSubscribers: 236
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
      'Premium services and company brand kit'
    ],
    highlighted: false,
    activeSubscribers: 154
  }
];

export default function BillingManagementPage() {
  const [plans, setPlans] = useState<PlanConfig[]>(OFFICIAL_PLANS);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('Monthly');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [metrics, setMetrics] = useState<{
    monthlyRecurringRevenue: number;
    totalRevenue: number;
    activePaidSubscribers: number;
    averageRevenuePerUser: number;
    churnRate: string;
  } | null>(null);

  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [priceInput, setPriceInput] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchBillingData = async () => {
    try {
      const res = await fetch('/api/admin/billing');
      if (res.ok) {
        const data = await res.json();
        const incoming = (data.plans || []).filter(
          (p: PlanConfig) => p.name.toLowerCase() !== 'free' && p.id !== 'plan-free'
        );
        if (incoming.length >= 4) {
          setPlans(incoming);
        } else {
          setPlans(OFFICIAL_PLANS);
        }
        setTransactions(data.transactions || []);
        setMetrics(data.metrics || null);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchBillingData();
  }, []);

  const handleUpdatePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    try {
      const res = await fetch('/api/admin/billing', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingPlan.id,
          price: priceInput
        })
      });

      if (res.ok) {
        setEditingPlan(null);
        setToastMessage(`Updated ${editingPlan.name} price to ₹${priceInput}`);
        fetchBillingData();
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch {
      // ignore
    }
  };

  const getCyclePrice = (planName: string, fallbackPrice: number) => {
    if (PLAN_PRICING[planName] && PLAN_PRICING[planName][selectedCycle] !== undefined) {
      return PLAN_PRICING[planName][selectedCycle];
    }
    return fallbackPrice;
  };

  const getCyclePeriod = () => {
    if (selectedCycle === 'Quarterly') return '/quarter';
    if (selectedCycle === 'Yearly') return '/year';
    return '/month';
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/40 flex items-center justify-center shrink-0 text-purple-400 shadow-sm shadow-purple-950/20">
            <CreditCard className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Plans, Subscriptions & Revenue
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Indian merchant subscription tiers, payment gateways & automated GST invoicing
            </p>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Monthly MRR"
          value={`₹${(metrics?.monthlyRecurringRevenue || 184500).toLocaleString('en-IN')}`}
          icon={IndianRupee}
          description="+19.4% MoM growth"
        />
        <StatsCard
          title="Paid Subscribers"
          value={String(metrics?.activePaidSubscribers || 1842)}
          icon={Users}
          description="Active Indian Shops"
        />
        <StatsCard
          title="Average Order / ARPU"
          value={`₹${metrics?.averageRevenuePerUser ? metrics.averageRevenuePerUser.toFixed(2) : '100.16'}`}
          icon={TrendingUp}
          description="Per merchant per month"
        />
        <StatsCard
          title="Platform Churn"
          value={metrics?.churnRate || '1.2%'}
          icon={Activity}
          description="Industry Benchmark <3%"
        />
      </div>

      {/* Pricing Plans Overview */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Subscription Tiers</h2>
            <p className="text-xs text-slate-400">Fixed business scale. Instant activation via UPI &amp; Cards.</p>
          </div>

          {/* Cycle Toggles - Fully Clickable */}
          <div className="flex items-center gap-1.5 p-1 bg-white/[0.04] rounded-full border border-white/10 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setSelectedCycle('Monthly')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                selectedCycle === 'Monthly'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setSelectedCycle('Quarterly')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                selectedCycle === 'Quarterly'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Quarterly</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                selectedCycle === 'Quarterly' ? 'bg-white/20 text-emerald-300' : 'bg-emerald-500/20 text-emerald-400'
              }`}>
                10% OFF
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedCycle('Yearly')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                selectedCycle === 'Yearly'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Yearly</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                selectedCycle === 'Yearly' ? 'bg-white/20 text-emerald-300' : 'bg-emerald-500/20 text-emerald-400'
              }`}>
                20% OFF
              </span>
            </button>
          </div>
        </div>

        {/* 4 Cards in One Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-5 relative flex flex-col justify-between transition-all duration-300 ${
                plan.highlighted
                  ? 'border-2 border-purple-500 shadow-xl shadow-purple-950/40 bg-gradient-to-b from-[#140b2b] to-[#081226]'
                  : 'border border-purple-500/20 hover:border-purple-500/40 bg-[#081226] shadow-lg shadow-black/30'
              }`}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-600 text-white shadow-md">
                  Most Popular
                </span>
              )}

              <div>
                {/* Plan Number & Bonus Badge */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest pt-0.5">
                    {plan.planNumber || 'PLAN'}
                  </span>
                  {plan.bonusBadge && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-300 border border-white/10 font-medium text-right leading-tight max-w-[140px]">
                      {plan.bonusBadge}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xl font-bold text-white tracking-tight">{plan.name}</h3>
                  <button
                    onClick={() => {
                      setEditingPlan(plan);
                      setPriceInput(plan.price);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                    title="Change Plan Price"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-slate-400 min-h-[34px] leading-relaxed mb-3">{plan.description}</p>

                <div className="flex items-baseline gap-1 my-3">
                  <span className="text-3xl font-extrabold text-white font-mono">
                    ₹{getCyclePrice(plan.name, plan.price).toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{getCyclePeriod()}</span>
                </div>

                <div className="space-y-2 mb-5 border-t border-white/10 pt-3.5">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Key Highlights
                  </div>
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="leading-snug">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <button
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition mb-3 ${
                    plan.highlighted
                      ? 'text-white bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-950/40 cursor-pointer'
                      : 'text-slate-200 bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 cursor-pointer'
                  }`}
                >
                  Upgrade
                </button>

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Subscribers:</span>
                  <span className="font-mono font-bold text-white">{plan.activeSubscribers} merchants</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Invoices & Payments */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-purple-400" />
            <h2 className="text-sm font-medium text-white">Recent Transactions & Invoices</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">Razorpay Gateway Synced</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.02] border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4 font-normal">Invoice No</th>
                <th className="py-3 px-4 font-normal">Merchant / Business</th>
                <th className="py-3 px-4 font-normal">Plan</th>
                <th className="py-3 px-4 font-normal">Method</th>
                <th className="py-3 px-4 font-normal">Amount (₹)</th>
                <th className="py-3 px-4 font-normal">Status</th>
                <th className="py-3 px-4 font-normal">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-normal">
              {transactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-white/[0.02] transition">
                  <td className="py-3.5 px-4 font-mono text-purple-400 font-normal">{txn.invoiceNumber}</td>
                  <td className="py-3.5 px-4">
                    <div className="text-white font-normal">{txn.userName}</div>
                    <div className="text-[11px] text-slate-400">{txn.userEmail}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 font-normal">{txn.planName}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono">
                      {txn.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-normal text-white">₹{txn.amount}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-normal bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      {txn.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                    {new Date(txn.date).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Price Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card max-w-sm w-full p-6 border-white/20 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-purple-400" />
                Update {editingPlan.name} Price
              </h2>
              <button onClick={() => setEditingPlan(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePrice} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Price in INR (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    value={priceInput}
                    onChange={(e) => setPriceInput(Number(e.target.value))}
                    required
                    min={1}
                    className="glass-input w-full pl-9 pr-3 py-2 rounded-xl text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/5 border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 shadow-md shadow-purple-950/40 cursor-pointer"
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

