'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  IndianRupee,
  Sparkles,
  ShieldCheck,
  PlusCircle,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Server,
  Database,
  Lock,
  ArrowUpRight,
  UserCheck
} from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';
import { RevenueChart } from '@/components/RevenueChart';
import { AIUsageMetrics } from '@/components/AIUsageMetrics';

interface UserRecord {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  plan: string;
  status: string;
  revenueGenerated: number;
}

interface AuditRecord {
  id: string;
  timestamp: string;
  adminName: string;
  action: string;
  category: string;
  severity: string;
  ipAddress: string;
}

interface AIToolsSummary {
  totalRequestsToday: number;
}

export default function DashboardOverviewPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);
  const [aiSummary, setAiSummary] = useState<AIToolsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/users').then((r) => (r.ok ? r.json() : { users: [] })),
      fetch('/api/admin/security').then((r) => (r.ok ? r.json() : { auditLogs: [] })),
      fetch('/api/admin/ai-tools').then((r) => (r.ok ? r.json() : { summary: null }))
    ])
      .then(([usersData, secData, aiData]) => {
        setUsers(usersData.users || []);
        setAuditLogs(secData.auditLogs || []);
        setAiSummary(aiData.summary || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const recordedRevenue = users.reduce((total, user) => total + (Number(user.revenueGenerated) || 0), 0);
  const activeBusinesses = users.filter((user) => user.status === 'active').length;
  const flaggedEvents = auditLogs.filter((log) => log.severity === 'WARNING' || log.severity === 'CRITICAL').length;
  const formatINR = (amount: number) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner / Welcome Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 border-white/10 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-[#fc9a5d]/20 to-[#f0449b]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#fc9a5d]/20 text-[#fc9a5d] border border-[#fc9a5d]/30">
              DhandaGrow Command Center
            </span>
            <span className="text-xs text-slate-400 font-mono">• Seed workspace data</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Admin Overview & Security
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Review business accounts, revenue records, AI usage and security activity in one place.
          </p>
        </div>

        {/* Quick Actions CTA */}
        <div className="flex flex-wrap items-center gap-2.5 relative z-10">
          <Link
            href="/dashboard/users"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#fc9a5d] to-[#f0449b] hover:opacity-95 transition shadow-lg shadow-[#fc9a5d]/20 flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Business</span>
          </Link>
          <Link
            href="/dashboard/security"
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>Audit Center</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Recorded Business Revenue"
          value={loading ? '—' : formatINR(recordedRevenue)}
          change={loading ? 'Loading' : 'Live total'}
          isPositive={true}
          icon={IndianRupee}
          description="Cumulative directory records"
          accentColor="brand"
          comparisonLabel="seeded account data"
        />
        <StatsCard
          title="Businesses in Directory"
          value={loading ? '—' : users.length.toLocaleString('en-IN')}
          change={loading ? 'Loading' : `${activeBusinesses} active`}
          isPositive={true}
          icon={Users}
          description="Accounts in the admin directory"
          accentColor="purple"
          comparisonLabel="current records"
        />
        <StatsCard
          title="AI Requests Today"
          value={loading ? '—' : (aiSummary?.totalRequestsToday || 0).toLocaleString('en-IN')}
          change={loading ? 'Loading' : 'Live total'}
          isPositive={true}
          icon={Sparkles}
          description="Across configured AI tools"
          accentColor="blue"
          comparisonLabel="today's seed metrics"
        />
        <StatsCard
          title="Flagged Security Events"
          value={loading ? '—' : flaggedEvents.toLocaleString('en-IN')}
          change={loading ? 'Loading' : `${auditLogs.length} audit entries`}
          isPositive={true}
          icon={ShieldCheck}
          description="Warnings and critical events in the feed"
          accentColor="green"
          comparisonLabel="current audit feed"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <RevenueChart />
        </div>
        <div className="lg:col-span-5">
          <AIUsageMetrics />
        </div>
      </div>

      {/* Bottom Grid: Recent Signups & Live Security Audit Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Businesses Table */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#fc9a5d]" />
                  Active Businesses
                </h3>
                <p className="text-xs text-slate-400">Newly joined merchant accounts</p>
              </div>
              <Link
                href="/dashboard/users"
                className="text-xs text-[#fc9a5d] hover:underline flex items-center gap-1 font-medium"
              >
                View all {users.length} <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="pb-2.5 font-semibold">Business</th>
                    <th className="pb-2.5 font-semibold">Plan</th>
                    <th className="pb-2.5 font-semibold">Status</th>
                    <th className="pb-2.5 font-semibold text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-medium">
                  {users.slice(0, 5).map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition">
                      <td className="py-3">
                        <div className="text-white font-semibold">{user.businessName}</div>
                        <div className="text-[11px] text-slate-400 font-normal">{user.ownerName}</div>
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            user.plan === 'Business'
                              ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                              : user.plan === 'Growth'
                              ? 'bg-[#fc9a5d]/15 text-[#fc9a5d] border border-[#fc9a5d]/30'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {user.plan}
                        </span>
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                            user.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              user.status === 'active' ? 'bg-emerald-400' : 'bg-rose-400'
                            }`}
                          />
                          {user.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono text-white">
                        ₹{user.revenueGenerated.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Live Security Audit Log Stream */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Live Security Activity
                </h3>
                <p className="text-xs text-slate-400">Audit entries from the in-memory demo store</p>
              </div>
              <Link
                href="/dashboard/security"
                className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-medium"
              >
                Security Center &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {auditLogs.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-xs flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        log.severity === 'CRITICAL'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : log.severity === 'WARNING'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {log.category} • {log.severity}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <span className="text-white font-medium">{log.action}</span>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>By: {log.adminName}</span>
                    <span>IP: {log.ipAddress}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Health Indicators */}
          <div className="pt-4 border-t border-white/10 mt-4 grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="p-2 rounded-lg bg-white/[0.02] border border-white/5">
              <Server className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
              <span className="text-slate-400 block">Admin UI</span>
              <strong className="text-white font-mono">Ready</strong>
            </div>
            <div className="p-2 rounded-lg bg-white/[0.02] border border-white/5">
              <Database className="w-3.5 h-3.5 text-[#fc9a5d] mx-auto mb-1" />
              <span className="text-slate-400 block">Data store</span>
              <strong className="text-white font-mono">In-memory</strong>
            </div>
            <div className="p-2 rounded-lg bg-white/[0.02] border border-white/5">
              <Lock className="w-3.5 h-3.5 text-blue-400 mx-auto mb-1" />
              <span className="text-slate-400 block">Auth cookie</span>
              <strong className="text-white font-mono">HttpOnly</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
