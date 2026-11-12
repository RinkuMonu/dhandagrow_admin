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
  AlertCircle
} from 'lucide-react';
import { PlanConfig, Transaction } from '@/lib/types';

export default function BillingManagementPage() {
  const [plans, setPlans] = useState<PlanConfig[]>([]);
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
        setPlans(data.plans || []);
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
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-[#fc9a5d]" />
            Plans, Subscriptions & Revenue
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Indian merchant subscription tiers, payment gateways & automated GST invoicing
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5">
          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Monthly MRR</span>
          <div className="text-2xl font-bold text-white font-mono">
            ₹{metrics?.monthlyRecurringRevenue.toLocaleString('en-IN') || '1,84,500'}
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold mt-1 inline-block">+19.4% MoM</span>
        </div>
        <div className="glass-card p-5">
          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Paid Subscribers</span>
          <div className="text-2xl font-bold text-[#fc9a5d] font-mono">
            {metrics?.activePaidSubscribers || 1842}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 inline-block">Active Indian Shops</span>
        </div>
        <div className="glass-card p-5">
          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Average Order / ARPU</span>
          <div className="text-2xl font-bold text-emerald-400 font-mono">
            ₹{metrics?.averageRevenuePerUser || 100.16}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 inline-block">Per merchant per month</span>
        </div>
        <div className="glass-card p-5">
          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Platform Churn</span>
          <div className="text-2xl font-bold text-purple-400 font-mono">
            {metrics?.churnRate || '1.2%'}
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold mt-1 inline-block">Industry Benchmark &lt;3%</span>
        </div>
      </div>

      {/* Pricing Plans Overview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white tracking-tight">Active Subscription Plans</h2>
          <span className="text-xs text-slate-400">Click &quot;Edit Tier&quot; to change live price</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`glass-card p-6 relative flex flex-col justify-between ${
                plan.highlighted ? 'border-[#fc9a5d]/50 shadow-lg shadow-[#fc9a5d]/10' : ''
              }`}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-[#fc9a5d] to-[#f0449b] text-black">
                  Most Popular
                </span>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                  <button
                    onClick={() => {
                      setEditingPlan(plan);
                      setPriceInput(plan.price);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                    title="Change Plan Price"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-slate-400 mb-4">{plan.description}</p>

                <div className="flex items-baseline gap-1 mb-5">
                  <span className="text-3xl font-extrabold text-white font-mono">₹{plan.price}</span>
                  <span className="text-xs text-slate-400 font-mono">{plan.period}</span>
                </div>

                <div className="space-y-2 mb-6 border-t border-white/10 pt-4">
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-[#fc9a5d] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400">Subscribers:</span>
                <span className="font-mono font-bold text-white">{plan.activeSubscribers} merchants</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Invoices & Payments */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#fc9a5d]" />
            <h2 className="text-sm font-bold text-white">Recent Transactions & Invoices</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">Razorpay Gateway Synced</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.02] border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4 font-semibold">Invoice No</th>
                <th className="py-3 px-4 font-semibold">Merchant / Business</th>
                <th className="py-3 px-4 font-semibold">Plan</th>
                <th className="py-3 px-4 font-semibold">Method</th>
                <th className="py-3 px-4 font-semibold">Amount (₹)</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {transactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-white/[0.02] transition">
                  <td className="py-3.5 px-4 font-mono text-[#fc9a5d] font-semibold">{txn.invoiceNumber}</td>
                  <td className="py-3.5 px-4">
                    <div className="text-white font-semibold">{txn.userName}</div>
                    <div className="text-[11px] text-slate-400">{txn.userEmail}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300">{txn.planName}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono">
                      {txn.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-white">₹{txn.amount}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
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
                <Edit3 className="w-4 h-4 text-[#fc9a5d]" />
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
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-black bg-[#fc9a5d] hover:bg-[#fc9a5d]/90 shadow-md"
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

