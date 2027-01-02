'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  UserCheck,
  RefreshCw
} from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';
import { RevenueChart, MonthlyData, RevenueChartStats } from '@/components/RevenueChart';
import { AIUsageMetrics } from '@/components/AIUsageMetrics';
import type { RevenueFlowData } from '@/components/RevenueFlow';
import type { AIToolMetric } from '@/lib/types';
import { cachedAdminFetch, createHoverPrefetch, peekAdminSnapshot, prefetchAdminFetch } from '@/lib/adminFetch';

interface OverviewStats extends RevenueChartStats {
  total_users: number;
  active_users: number;
  total_businesses: number;
  active_businesses: number;
  active_subscriptions?: number;
  paid_subscriptions: number;
  credits_used?: number;
  total_revenue: number;
  total_base_revenue: number;
  total_gst_collected: number;
  successful_transactions: number;
  total_transactions: number;
  payment_success_rate: number;
  avg_order_value: number;
  active_sessions: number;
  flagged_events_count: number;
}

interface RecentBusinessRecord {
  id: string;
  name: string;
  owner_id: string;
  owner_name?: string;
  category: string;
  location: string;
  plan?: string;
  status?: string;
  revenue: number;
  created_at?: string | null;
}

interface SecurityEventRecord {
  id: string;
  timestamp: string;
  adminName: string;
  action: string;
  category: string;
  severity: string;
  ipAddress: string;
  details?: string;
}

interface AIUsageSummary {
  total_executions?: number;
  requests_today?: number;
  requests_24h?: number;
  credits_consumed?: number;
}

export default function DashboardOverviewPage() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [aiUsage, setAiUsage] = useState<AIUsageSummary>({});
  const [aiTools, setAiTools] = useState<AIToolMetric[]>([]);
  const [revenueTrend, setRevenueTrend] = useState<MonthlyData[]>([]);
  const [revenueFlow, setRevenueFlow] = useState<RevenueFlowData | null>(null);
  const [recentBusinesses, setRecentBusinesses] = useState<RecentBusinessRecord[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEventRecord[]>([]);
  const [backendHealth, setBackendHealth] = useState<{ connected: boolean; latencyMs?: number; title?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const hoverPrefetchRef = useRef(createHoverPrefetch(120));
  useEffect(() => () => hoverPrefetchRef.current.cancel(), []);

  const applyOverviewData = useCallback((data: any) => {
    if (!data) return;
    if (data.stats) setStats(data.stats);
    if (data.aiUsage) setAiUsage(data.aiUsage);
    if (Array.isArray(data.aiToolsBreakdown)) {
      const latency = data.health?.connected ? data.health.latencyMs : 0;
      setAiTools(
        data.aiToolsBreakdown.map((t: any) => ({
          id: String(t.id),
          toolName: String(t.toolName),
          category: String(t.category),
          model: t.model || 'gpt-4.1-mini',
          requestsToday: Number(t.requestsTotal ?? 0),
          requests24h: Number(t.requests24h ?? 0),
          tokensUsed: Number(t.creditsUsed ?? 0),
          creditsUsed: Number(t.creditsUsed ?? 0),
          subMetricLabel: t.subMetricLabel || '',
          percentage: Number(t.percentage ?? 0),
          latencyMs: latency,
          status: t.status || 'operational',
        }))
      );
    }
    if (Array.isArray(data.revenueTrend)) setRevenueTrend(data.revenueTrend);
    if (data.revenueFlow) setRevenueFlow(data.revenueFlow);
    if (Array.isArray(data.recentBusinesses)) setRecentBusinesses(data.recentBusinesses);
    if (Array.isArray(data.securityEvents)) setSecurityEvents(data.securityEvents);
    if (data.health) setBackendHealth(data.health);
  }, []);

  const loadOverview = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const data = await cachedAdminFetch<any>('/api/admin/overview', 15000, {
        forceRefresh: isRefresh,
      });
      if (data) {
        applyOverviewData(data);
      }
    } catch {
      // keep existing state cleanly
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [applyOverviewData]);

  useEffect(() => {
    const snapshot = peekAdminSnapshot<any>('/api/admin/overview', 10 * 60 * 1000);
    if (snapshot) {
      applyOverviewData(snapshot);
      setLoading(false);
    }
    loadOverview(false);
  }, [applyOverviewData, loadOverview]);

  const formatINR = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  const recordedRevenue = Number(stats?.total_revenue || 0);
  const totalUsers = Number(stats?.total_users || 0);
  const activeUsers = Number(stats?.active_users || 0);
  const totalBusinesses = Number(stats?.total_businesses || 0);
  const totalAiExecutions = Number(aiUsage?.total_executions || 0);
  const aiRequests24h = Number(aiUsage?.requests_24h || 0);
  const creditsConsumed = Number(aiUsage?.credits_consumed || stats?.credits_used || 0);
  const flaggedEvents = Number(stats?.flagged_events_count || 0);
  const activeSessions = Number(stats?.active_sessions || 0);

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-300">
      {/* Top Banner / Welcome Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-white dark:from-[#0b162c] to-slate-100 dark:to-[#081226] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 relative overflow-hidden shadow-lg shadow-slate-200/60 dark:shadow-black/20">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1 relative z-10 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-[#fc9a5d]/15 text-[#fc9a5d] border border-[#fc9a5d]/30 shrink-0">
              DhandaGrow Command Center
            </span>
            {backendHealth?.connected ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border flex items-center gap-1.5 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                SU AI Live ({backendHealth.latencyMs}ms)
              </span>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">• MongoDB Direct Feed</span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Admin Overview & Security
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Real-time metrics synced directly from SU AI Backend & MongoDB production collections.
          </p>
        </div>

        {/* Quick Actions CTA */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 relative z-10 w-full lg:w-auto shrink-0">
          <button
            onClick={() => loadOverview(true)}
            disabled={refreshing}
            className="px-3 py-2 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 transition inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
            title="Refresh live backend data"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-purple-700 dark:text-purple-300 shrink-0 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing' : 'Sync'}</span>
          </button>
          <Link
            href="/dashboard/users"
            className="flex-1 sm:flex-none justify-center px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 hover:border-purple-400/60 shadow-md shadow-purple-950/40 hover:brightness-105 transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span>Users Directory</span>
          </Link>
          <Link
            href="/dashboard/security"
            className="flex-1 sm:flex-none justify-center px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Audit Center</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid (100% Live Backend Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatsCard
          title="Verified Payment Revenue"
          value={loading ? '—' : formatINR(recordedRevenue)}
          change={loading ? 'Loading' : `${stats?.successful_transactions || 0} paid txns`}
          isPositive={true}
          icon={IndianRupee}
          description={
            loading
              ? 'Loading ledger totals...'
              : `Base ${formatINR(stats?.total_base_revenue || 0)} + GST ${formatINR(stats?.total_gst_collected || 0)}`
          }
          accentColor="brand"
        />
        <StatsCard
          title="Users & Businesses"
          value={loading ? '—' : totalUsers.toLocaleString('en-IN')}
          change={loading ? 'Loading' : `${activeUsers} active accounts`}
          isPositive={true}
          icon={Users}
          description={
            loading
              ? 'Loading MongoDB directory...'
              : `${totalBusinesses.toLocaleString('en-IN')} business profiles in MongoDB`
          }
          accentColor="purple"
        />
        <StatsCard
          title="AI Engine Executions"
          value={loading ? '—' : totalAiExecutions.toLocaleString('en-IN')}
          change={loading ? 'Loading' : `${aiRequests24h} in last 24h`}
          isPositive={true}
          icon={Sparkles}
          description={
            loading
              ? 'Loading AI pipeline stats...'
              : `${creditsConsumed.toLocaleString('en-IN')} credits deducted across AI tools`
          }
          accentColor="blue"
        />
        <StatsCard
          title="Flagged Security Events"
          value={loading ? '—' : flaggedEvents.toLocaleString('en-IN')}
          change={loading ? 'Loading' : `${activeSessions} active sessions`}
          isPositive={flaggedEvents === 0}
          icon={ShieldCheck}
          description={
            loading
              ? 'Loading session telemetry...'
              : `${securityEvents.length} recent audit & gateway events`
          }
          accentColor="green"
        />
      </div>

      {/* Middle Row: Live Revenue Performance & AI Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 flex flex-col h-full">
          <RevenueChart
            trendData={revenueTrend}
            flowData={revenueFlow}
            stats={stats}
            loading={loading}
          />
        </div>
        <div className="lg:col-span-5 flex flex-col h-full">
          <AIUsageMetrics
            tools={aiTools}
            latencyMs={backendHealth?.latencyMs}
            backendConnected={backendHealth?.connected}
            loading={loading}
          />
        </div>
      </div>

      {/* Bottom Grid: Active Businesses & Live Security Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Recent Businesses Table */}
        <div className="lg:col-span-7 min-w-0 overflow-hidden bg-white dark:bg-[#081226] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-lg shadow-slate-200/60 dark:shadow-black/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 gap-2 flex-wrap sm:flex-nowrap">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  Active Businesses
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Latest MongoDB business profiles & verified plan status
                </p>
              </div>
              <Link
                href="/dashboard/users"
                className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:underline flex items-center gap-1 font-medium transition-colors shrink-0"
              >
                View all {totalUsers} accounts <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Mobile Stacked Cards (< sm) */}
            <div className="sm:hidden divide-y divide-slate-200 dark:divide-white/[0.06]">
              {recentBusinesses.slice(0, 10).map((biz) => {
                const planName = biz.plan || 'Free';
                const targetHref = biz.owner_id ? `/dashboard/users/${biz.owner_id}` : '/dashboard/users';
                return (
                  <Link
                    key={biz.id}
                    href={targetHref}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-100/60 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {biz.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {biz.owner_name || biz.category}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            planName.includes('Business')
                              ? 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-500/30'
                              : planName.includes('Pro Plus')
                              ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                              : planName === 'Pro'
                              ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30'
                              : 'bg-slate-100 dark:bg-slate-700/30 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10'
                          }`}
                        >
                          {planName}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            biz.status === 'suspended' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              biz.status === 'suspended' ? 'bg-rose-400' : 'bg-emerald-400'
                            }`}
                          />
                          {biz.status || 'active'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right font-mono text-sm font-semibold text-slate-900 dark:text-white shrink-0">
                      ₹{Math.round(Number(biz.revenue || 0)).toLocaleString('en-IN')}
                    </div>
                  </Link>
                );
              })}
              {!loading && recentBusinesses.length === 0 && (
                <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                  No business records found in MongoDB.
                </div>
              )}
            </div>

            {/* Desktop/Tablet Table (>= sm) */}
            <div className="hidden sm:block overflow-x-auto purple-scrollbar">
              <table className="w-full min-w-[480px] sm:min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="pb-3 font-medium">Business</th>
                    <th className="pb-3 font-medium">Plan</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Paid Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/[0.05] font-normal">
                  {recentBusinesses.slice(0, 10).map((biz) => {
                    const planName = biz.plan || 'Free';
                    const targetHref = biz.owner_id ? `/dashboard/users/${biz.owner_id}` : '/dashboard/users';
                    return (
                      <tr key={biz.id} className="hover:bg-slate-100/80 dark:hover:bg-white/[0.03] transition-colors group">
                        <td className="py-3 pr-2">
                          <Link
                            href={targetHref}
                            onMouseEnter={() => {
                              if (!biz.owner_id) return;
                              hoverPrefetchRef.current.schedule(() => {
                                router.prefetch(targetHref);
                                prefetchAdminFetch(`/api/admin/users/${biz.owner_id}`, 30000);
                              });
                            }}
                            onMouseLeave={() => hoverPrefetchRef.current.cancel()}
                            className="block"
                          >
                            <div className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-200 transition-colors">
                              {biz.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                              {biz.owner_name || biz.category}
                            </div>
                          </Link>
                        </td>
                        <td className="py-3 px-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${
                              planName.includes('Business')
                                ? 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-500/30'
                                : planName.includes('Pro Plus')
                                ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                                : planName === 'Pro'
                                ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30'
                                : 'bg-slate-100 dark:bg-slate-700/30 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10'
                            }`}
                          >
                            {planName}
                          </span>
                        </td>
                        <td className="py-3 px-2">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
                              biz.status === 'suspended' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                biz.status === 'suspended'
                                  ? 'bg-rose-400'
                                  : 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'
                              }`}
                            />
                            {biz.status || 'active'}
                          </span>
                        </td>
                        <td className="py-3 pl-2 text-right font-mono text-sm font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                          ₹{Math.round(Number(biz.revenue || 0)).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    );
                  })}
                  {!loading && recentBusinesses.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                        No business records found in MongoDB.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Live Security & Session Activity Stream */}
        <div className="lg:col-span-5 min-w-0 overflow-hidden bg-white dark:bg-[#081226] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-lg shadow-slate-200/60 dark:shadow-black/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 gap-2 flex-wrap sm:flex-nowrap">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Live Security Activity
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Real auth sessions, gateway alerts & admin audit feed
                </p>
              </div>
              <Link
                href="/dashboard/security"
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline flex items-center gap-1 font-medium transition-colors shrink-0"
              >
                Security Center &rarr;
              </Link>
            </div>

            <div className="space-y-2.5">
              {securityEvents.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/30 hover:bg-slate-50 dark:hover:bg-[#0c1830] transition-all text-xs flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                        log.severity === 'CRITICAL'
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                          : log.severity === 'WARNING'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                      }`}
                    >
                      {log.category} • {log.severity}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono shrink-0">
                      {log.timestamp
                        ? new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'Recent'}
                    </span>
                  </div>

                  <span className="text-sm font-medium text-slate-900 dark:text-white break-words">{log.action}</span>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono gap-2 flex-wrap sm:flex-nowrap">
                    <span className="truncate">Actor: {log.adminName}</span>
                    <span className="shrink-0">{log.ipAddress}</span>
                  </div>
                </div>
              ))}
              {!loading && securityEvents.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5">
                  No security events recorded yet.
                </div>
              )}
            </div>
          </div>

          {/* System Health Indicators */}
          <div className="pt-3.5 border-t border-slate-200/80 dark:border-white/[0.08] mt-3 grid grid-cols-1 min-[420px]:grid-cols-3 gap-2 text-center text-[10px]">
            <div className="p-2 sm:p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/30 transition shadow-sm min-w-0">
              <Server className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mx-auto mb-1" />
              <span className="text-slate-500 dark:text-slate-400 text-[10px] block truncate font-medium">Backend API</span>
              <strong className="text-slate-900 dark:text-white font-mono text-[11px] sm:text-xs font-bold block mt-0.5 truncate">
                {backendHealth?.connected ? `Live (${backendHealth.latencyMs}ms)` : 'Offline'}
              </strong>
            </div>
            <div className="p-2 sm:p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/30 transition shadow-sm min-w-0">
              <Database className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 mx-auto mb-1" />
              <span className="text-slate-500 dark:text-slate-400 text-[10px] block truncate font-medium">MongoDB Atlas</span>
              <strong className="text-slate-900 dark:text-white font-mono text-[11px] sm:text-xs font-bold block mt-0.5 truncate">
                {stats ? 'Live Synced' : 'Connecting'}
              </strong>
            </div>
            <div className="p-2 sm:p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/30 transition shadow-sm min-w-0">
              <Lock className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 mx-auto mb-1" />
              <span className="text-slate-500 dark:text-slate-400 text-[10px] block truncate font-medium">Active Sessions</span>
              <strong className="text-slate-900 dark:text-white font-mono text-[11px] sm:text-xs font-bold block mt-0.5 truncate">
                {loading ? '—' : `${activeSessions} Live`}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
