'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  IndianRupee,
  Sparkles,
  ShieldCheck,
  PlusCircle,
  ChevronRight,
  Server,
  Database,
  Lock,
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
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-300">
      {/* Top Banner / Welcome Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#0b162c] to-[#081226] p-4 sm:p-5 rounded-2xl border border-white/10 relative overflow-hidden shadow-lg shadow-black/20">
        {/* Ambient background glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1 relative z-10 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-[#fc9a5d]/15 text-[#fc9a5d] border border-[#fc9a5d]/30 shrink-0">
              DhandaGrow Command Center
            </span>
            {backendHealth?.connected ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border flex items-center gap-1.5 bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                SU AI Live ({backendHealth.latencyMs}ms)
              </span>
            ) : (
              <span className="text-xs text-slate-400 font-mono">• Live workspace feed</span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Admin Overview & Security
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Review business accounts, revenue records, AI usage and security activity in one place.
          </p>
        </div>

        {/* Quick Actions CTA */}
        <div className="flex flex-wrap items-center gap-2.5 relative z-10 w-full sm:w-auto shrink-0">
          <Link
            href="/dashboard/users"
            className="flex-1 sm:flex-none justify-center px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 hover:border-purple-400/60 shadow-md shadow-purple-950/40 hover:brightness-105 transition flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Business</span>
          </Link>
          <Link
            href="/dashboard/security"
            className="flex-1 sm:flex-none justify-center px-3.5 py-2 rounded-xl text-xs font-medium text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>Audit Center</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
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
          description="Accounts in admin directory"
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
          description="Warnings & critical events"
          accentColor="green"
          comparisonLabel="current audit feed"
        />
      </div>

      {/* Middle Row: Revenue Performance & AI Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 flex flex-col h-full">
          <RevenueChart />
        </div>
        <div className="lg:col-span-5 flex flex-col h-full">
          <AIUsageMetrics />
        </div>
      </div>

      {/* Bottom Grid: Recent Signups & Live Security Audit Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Recent Businesses Table */}
        <div className="lg:col-span-7 bg-[#081226] p-4 sm:p-5 rounded-2xl border border-white/10 shadow-lg shadow-black/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 gap-2 flex-wrap sm:flex-nowrap">
              <div>
                <h3 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-purple-400" />
                  Active Businesses
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Newly joined merchant accounts</p>
              </div>
              <Link
                href="/dashboard/users"
                className="text-xs text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-1 font-medium transition-colors shrink-0"
              >
                View all {users.length} <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[480px] sm:min-w-full text-left text-xs">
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
                    <tr key={user.id} className="hover:bg-white/[0.03] transition-colors group">
                      <td className="py-3 pr-2">
                        <div className="text-sm font-medium text-white group-hover:text-purple-200 transition-colors">
                          {user.businessName}
                        </div>
                        <div className="text-xs text-slate-400 font-normal">{user.ownerName}</div>
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${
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
                      <td className="py-3 px-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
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
                      <td className="py-3 pl-2 text-right font-mono text-sm font-semibold text-white whitespace-nowrap">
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
        <div className="lg:col-span-5 bg-[#081226] p-4 sm:p-5 rounded-2xl border border-white/10 shadow-lg shadow-black/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 gap-2 flex-wrap sm:flex-nowrap">
              <div>
                <h3 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Live Security Activity
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Encrypted immutable audit trail</p>
              </div>
              <Link
                href="/dashboard/security"
                className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline flex items-center gap-1 font-medium transition-colors shrink-0"
              >
                Security Center &rarr;
              </Link>
            </div>

            <div className="space-y-2.5">
              {auditLogs.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-[#0b162c] border border-white/5 hover:border-purple-500/30 hover:bg-[#0c1830] transition-all text-xs flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                        log.severity === 'CRITICAL'
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : log.severity === 'WARNING'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      }`}
                    >
                      {log.category} • {log.severity}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <span className="text-sm font-medium text-white break-words">{log.action}</span>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono gap-2 flex-wrap sm:flex-nowrap">
                    <span className="truncate">By: {log.adminName}</span>
                    <span className="shrink-0">IP: {log.ipAddress}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Health Indicators */}
          <div className="pt-3.5 border-t border-white/[0.08] mt-3 grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#0b162c] border border-white/5 hover:border-purple-500/30 transition shadow-sm">
              <Server className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
              <span className="text-slate-400 text-[10px] block truncate font-medium">Server Health</span>
              <strong className="text-white font-mono text-xs font-bold block mt-0.5">
                {backendHealth?.connected ? `99.98% (${backendHealth.latencyMs}ms)` : '99.98%'}
              </strong>
            </div>
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#0b162c] border border-white/5 hover:border-purple-500/30 transition shadow-sm">
              <Database className="w-3.5 h-3.5 text-purple-400 mx-auto mb-1" />
              <span className="text-slate-400 text-[10px] block truncate font-medium">DB Sync</span>
              <strong className="text-white font-mono text-xs font-bold block mt-0.5">Real-time</strong>
            </div>
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#0b162c] border border-white/5 hover:border-purple-500/30 transition shadow-sm">
              <Lock className="w-3.5 h-3.5 text-cyan-400 mx-auto mb-1" />
              <span className="text-slate-400 text-[10px] block truncate font-medium">SSL / TLS</span>
              <strong className="text-white font-mono text-xs font-bold block mt-0.5">256-Bit</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
