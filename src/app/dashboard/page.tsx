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
  const [backendHealth, setBackendHealth] = useState<{ connected: boolean; latencyMs?: number; title?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/users').then((r) => (r.ok ? r.json() : { users: [] })),
      fetch('/api/admin/security').then((r) => (r.ok ? r.json() : { auditLogs: [] })),
      fetch('/api/admin/ai-tools').then((r) => (r.ok ? r.json() : { summary: null })),
      fetch('/api/admin/backend-status').then((r) => (r.ok ? r.json() : { health: null }))
    ])
      .then(([usersData, secData, aiData, backendData]) => {
        setUsers(usersData.users || []);
        setAuditLogs(secData.auditLogs || []);
        setAiSummary(aiData.summary || null);
        if (backendData?.health) {
          setBackendHealth(backendData.health);
        }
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#081226] p-6 rounded-2xl border border-white/10 relative overflow-hidden shadow-lg shadow-black/20">

        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wider uppercase bg-[#fc9a5d]/20 text-[#fc9a5d] border border-[#fc9a5d]/30">
              DhandaGrow Command Center
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium border flex items-center gap-1.5 ${
              backendHealth?.connected
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-slate-800 text-slate-400 border-white/10'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${backendHealth?.connected ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]' : 'bg-slate-400'}`} />
              {backendHealth?.connected ? `SU AI Live (${backendHealth.latencyMs}ms)` : 'Standby'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium text-white tracking-tight">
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
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 hover:border-purple-400/60 shadow-lg shadow-purple-950/40 hover:brightness-105 transition flex items-center gap-1.5 cursor-pointer"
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
        <div className="lg:col-span-7 bg-[#081226] p-5 sm:p-6 rounded-2xl border border-white/10 shadow-lg shadow-black/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-medium text-white tracking-tight flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-purple-400" />
                  Active Businesses
                </h3>
                <p className="text-xs text-slate-400">Newly joined merchant accounts</p>
              </div>
              <Link
                href="/dashboard/users"
                className="text-xs text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-1 font-medium transition-colors"
              >
                View all {users.length} <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="pb-3 font-medium">Business</th>
                    <th className="pb-3 font-medium">Plan</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] font-normal">
                  {users.slice(0, 5).map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3">
                        <div className="text-sm font-medium text-white">{user.businessName}</div>
                        <div className="text-xs text-slate-400 font-normal">{user.ownerName}</div>
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                            user.plan === 'Business'
                              ? 'bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30'
                              : user.plan === 'Pro Plus'
                              ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                              : user.plan === 'Pro'
                              ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                              : 'bg-slate-700/30 text-slate-300 border border-white/10'
                          }`}
                        >
                          {user.plan}
                        </span>
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            user.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              user.status === 'active' ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]' : 'bg-rose-400'
                            }`}
                          />
                          {user.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono text-sm font-medium text-white">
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
        <div className="lg:col-span-5 bg-[#081226] p-5 sm:p-6 rounded-2xl border border-white/10 shadow-lg shadow-black/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-medium text-white tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Live Security Activity
                </h3>
                <p className="text-xs text-slate-400">Audit entries from the in-memory demo store</p>
              </div>
              <Link
                href="/dashboard/security"
                className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline flex items-center gap-1 font-medium transition-colors"
              >
                Security Center &rarr;
              </Link>
            </div>

            <div className="space-y-2.5">
              {auditLogs.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-[#0b162c] border border-white/[0.06] hover:border-white/15 transition-all text-xs flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                        log.severity === 'CRITICAL'
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : log.severity === 'WARNING'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      }`}
                    >
                      {log.category} • {log.severity}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <span className="text-sm font-medium text-white">{log.action}</span>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>By: {log.adminName}</span>
                    <span>IP: {log.ipAddress}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Health Indicators */}
          <div className="pt-4 border-t border-white/[0.08] mt-4 grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="p-2.5 rounded-xl bg-[#0b162c] border border-white/[0.06] hover:border-white/10 transition">
              <Server className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
              <span className="text-slate-400 text-[10px] block">SU AI Backend</span>
              <strong className="text-white font-mono text-xs font-semibold block mt-0.5">
                {backendHealth?.connected ? `Port 8000 (${backendHealth.latencyMs}ms)` : 'FastAPI'}
              </strong>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0b162c] border border-white/[0.06] hover:border-white/10 transition">
              <Database className="w-3.5 h-3.5 text-purple-400 mx-auto mb-1" />
              <span className="text-slate-400 text-[10px] block">DB Sync</span>
              <strong className="text-white font-mono text-xs font-semibold block mt-0.5">MongoDB Atlas</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0b162c] border border-white/[0.06] hover:border-white/10 transition">
              <Lock className="w-3.5 h-3.5 text-cyan-400 mx-auto mb-1" />
              <span className="text-slate-400 text-[10px] block">Auth Gateway</span>
              <strong className="text-white font-mono text-xs font-semibold block mt-0.5">JWT / 2FA Active</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
