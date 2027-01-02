'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { sankey, sankeyLinkHorizontal } from 'd3-sankey';
import { Sparkles, ArrowRight, IndianRupee, TrendingUp, Zap, ShieldCheck, Receipt } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export interface RevenueFlowNode {
  id: string;
  label: string;
  sub?: string;
  color: string;
}

export interface RevenueFlowLink {
  source: string;
  target: string;
  value: number;
}

export interface RevenueFlowData {
  totalRevenue: number;
  netRevenue: number;
  gstCollected?: number;
  nodes: RevenueFlowNode[];
  links: RevenueFlowLink[];
}

export interface RevenueFlowStats {
  successful_transactions?: number;
  total_transactions?: number;
  payment_success_rate?: number;
  avg_order_value?: number;
}

interface RevenueFlowProps {
  standalone?: boolean;
  flowData?: RevenueFlowData | null;
  stats?: RevenueFlowStats | null;
  loading?: boolean;
}

export function RevenueFlow({
  standalone = false,
  flowData: propFlowData,
  stats: propStats,
  loading: propLoading = false,
}: RevenueFlowProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [fetchedFlow, setFetchedFlow] = useState<RevenueFlowData | null>(null);
  const [fetchedStats, setFetchedStats] = useState<RevenueFlowStats | null>(null);
  const [internalLoading, setInternalLoading] = useState(false);
  const [hoveredLinkIndex, setHoveredLinkIndex] = useState<number | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  useEffect(() => {
    if (propFlowData !== undefined) return;
    setInternalLoading(true);
    fetch('/api/admin/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.revenueFlow) setFetchedFlow(data.revenueFlow);
        if (data?.stats) setFetchedStats(data.stats);
      })
      .catch(() => {})
      .finally(() => setInternalLoading(false));
  }, [propFlowData]);

  const activeFlow = propFlowData ?? fetchedFlow;
  const activeStats = propStats ?? fetchedStats;
  const isLoading = propLoading || internalLoading;

  const totalRevenue = Number(activeFlow?.totalRevenue || 0);
  const netRevenue = Number(activeFlow?.netRevenue || 0);
  const gstCollected = Number(activeFlow?.gstCollected || 0);
  const safeTotal = totalRevenue > 0 ? totalRevenue : 1;

  const basePct = ((netRevenue / safeTotal) * 100).toFixed(1);
  const gstPct = ((gstCollected / safeTotal) * 100).toFixed(1);

  const graph = useMemo(() => {
    if (!activeFlow || !activeFlow.nodes?.length || !activeFlow.links?.length) {
      return { nodes: [], links: [] };
    }

    const validNodeIds = new Set(activeFlow.nodes.map((n) => n.id));
    const safeLinks = activeFlow.links
      .filter((l) => l.value > 0 && validNodeIds.has(l.source) && validNodeIds.has(l.target))
      .map((link) => ({ ...link }));

    if (safeLinks.length === 0) {
      return { nodes: [], links: [] };
    }

    const referencedIds = new Set<string>();
    for (const l of safeLinks) {
      referencedIds.add(l.source);
      referencedIds.add(l.target);
    }

    const data = {
      nodes: activeFlow.nodes.filter((n) => referencedIds.has(n.id)).map((node) => ({ ...node })),
      links: safeLinks,
    };

    return sankey<any, any>()
      .nodeId((node: any) => node.id)
      .nodeWidth(12)
      .nodePadding(24)
      .extent([[152, 28], [588, 304]])(data);
  }, [activeFlow]);

  const linkPath = sankeyLinkHorizontal();

  const formatCurrency = (value: number) =>
    `₹${Math.round(value).toLocaleString('en-IN')}`;

  const formatCompactINR = (value: number) => {
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
    return `₹${Math.round(value)}`;
  };

  const hoveredLink = hoveredLinkIndex !== null ? graph.links[hoveredLinkIndex] : null;
  const hoveredNode = hoveredNodeId !== null ? graph.nodes.find((n: any) => n.id === hoveredNodeId) : null;
  const maxDepth = graph.nodes.reduce((m: number, n: any) => Math.max(m, n.depth || 0), 0);

  const content = (
    <div className="w-full flex-1 flex flex-col justify-between">
      <style>{`
        @keyframes flowDashAnim {
          from {
            stroke-dashoffset: 36;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
        .flow-dash-particle {
          animation: flowDashAnim 2s linear infinite;
        }
      `}</style>

      {/* Top Interactive Tooltip & Live Legend Banner */}
      <div className="flex items-center justify-between gap-2 mb-3 h-[38px] min-h-[38px] max-h-[38px] flex-nowrap overflow-hidden">
        <div className="min-w-0 max-w-[62%] sm:max-w-[70%] flex items-center">
          {hoveredLink ? (
            <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-100 dark:bg-[#0b162c] border border-purple-400/60 dark:border-purple-500/40 px-2.5 sm:px-3 py-1 rounded-lg text-xs text-slate-900 dark:text-white shadow-md whitespace-nowrap overflow-hidden">
              <span className="font-semibold text-purple-700 dark:text-purple-300 truncate max-w-[85px] sm:max-w-none">
                {hoveredLink.source.label || hoveredLink.source.id}
              </span>
              <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="font-semibold text-emerald-700 dark:text-emerald-300 truncate max-w-[110px] sm:max-w-none">
                {hoveredLink.target.label || hoveredLink.target.id}:
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white shrink-0">
                {formatCurrency(hoveredLink.value)}
              </span>
              <span className="text-[10px] text-purple-800 dark:text-purple-200 bg-purple-100 dark:bg-purple-900/60 px-1.5 py-0.5 rounded font-mono font-medium shrink-0 hidden md:inline-block">
                {((hoveredLink.value / safeTotal) * 100).toFixed(1)}% of total
              </span>
            </div>
          ) : hoveredNode ? (
            <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-100 dark:bg-[#0b162c] border border-slate-300 dark:border-white/20 px-2.5 sm:px-3 py-1 rounded-lg text-xs text-slate-900 dark:text-white shadow-md whitespace-nowrap overflow-hidden">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                style={{ backgroundColor: hoveredNode.color }}
              />
              <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[120px] sm:max-w-none">
                {hoveredNode.label || hoveredNode.id}:
              </span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                {formatCurrency(hoveredNode.value)}
              </span>
              <span className="text-[10px] text-slate-600 dark:text-slate-300 font-mono shrink-0 hidden md:inline-block">
                ({((hoveredNode.value / safeTotal) * 100).toFixed(1)}% share)
              </span>
            </div>
          ) : (
            <div className="text-slate-500 dark:text-slate-400 text-xs flex items-center gap-2 bg-slate-100/80 dark:bg-[#0b162c]/60 border border-slate-200/80 dark:border-white/5 px-2.5 py-1 rounded-lg whitespace-nowrap overflow-hidden">
              <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span className="truncate">Hover any stream or node for live breakdown</span>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-medium shrink-0 ml-auto">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#8B5CF6] shrink-0" /> Plans
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#60A5FA] shrink-0" /> Gateways
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" /> Base / Tax
          </span>
        </div>
      </div>

      {/* SVG SANKEY CANVAS */}
      <div className="w-full flex-1 flex items-center justify-start sm:justify-center overflow-x-auto sm:overflow-hidden purple-scrollbar py-1 min-h-[220px] sm:min-h-[240px]">
        {isLoading ? (
          <div className="w-full text-center text-xs text-slate-500 dark:text-slate-400 animate-pulse">Loading live MongoDB payment flow...</div>
        ) : graph.nodes.length === 0 ? (
          <div className="w-full text-center text-xs text-slate-500 dark:text-slate-400">No verified payment transactions recorded yet.</div>
        ) : (
          <svg
            viewBox="0 0 760 328"
            className="w-full min-w-[520px] sm:min-w-0 h-auto select-none"
            role="img"
            aria-label="Live backend business revenue distribution flow"
          >
            <defs>
              <filter id="flowGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {graph.links.map((link: any, index: number) => (
                <linearGradient
                  key={`grad-${index}`}
                  id={`linkGrad-${index}`}
                  gradientUnits="userSpaceOnUse"
                  x1={link.source.x1}
                  y1="0"
                  x2={link.target.x0}
                  y2="0"
                >
                  <stop offset="0%" stopColor={link.source.color} stopOpacity="0.75" />
                  <stop offset="100%" stopColor={link.target.color} stopOpacity="0.85" />
                </linearGradient>
              ))}
            </defs>

            {/* SANKEY FLOW LINKS */}
            {graph.links.map((link: any, index: number) => {
              const path = linkPath(link) || '';
              const isHovered = hoveredLinkIndex === index;
              const isConnectedToHoveredNode =
                hoveredNodeId !== null &&
                (link.source.id === hoveredNodeId || link.target.id === hoveredNodeId);
              const isDimmed =
                (hoveredLinkIndex !== null && !isHovered) ||
                (hoveredNodeId !== null && !isConnectedToHoveredNode);

              return (
                <g
                  key={`link-${index}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredLinkIndex(index)}
                  onMouseLeave={() => setHoveredLinkIndex(null)}
                >
                  <path
                    d={path}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={Math.max(16, link.width + 8)}
                    strokeLinecap="butt"
                  />
                  <path
                    d={path}
                    fill="none"
                    stroke={`url(#linkGrad-${index})`}
                    strokeWidth={Math.max(2.5, link.width)}
                    strokeLinecap="butt"
                    opacity={isHovered || isConnectedToHoveredNode ? 0.95 : isDimmed ? 0.12 : 0.65}
                    className="transition-opacity duration-150 pointer-events-none"
                  />
                  <path
                    d={path}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={Math.max(1, Math.min(2.8, link.width * 0.14))}
                    strokeDasharray="4 16"
                    strokeLinecap="round"
                    filter="url(#flowGlow)"
                    opacity={isHovered || isConnectedToHoveredNode ? 0.9 : isDimmed ? 0.05 : 0.4}
                    className="flow-dash-particle pointer-events-none"
                  />
                </g>
              );
            })}

            {/* SANKEY NODES */}
            {graph.nodes.map((node: any) => {
              const isSource = node.depth === 0;
              const isMiddle = node.depth > 0 && node.depth < maxDepth;
              const isHovered = hoveredNodeId === node.id;
              const isConnectedToHoveredLink =
                hoveredLink !== null &&
                (hoveredLink.source.id === node.id || hoveredLink.target.id === node.id);
              const isDimmed =
                (hoveredNodeId !== null && !isHovered) ||
                (hoveredLink !== null && !isConnectedToHoveredLink);

              const nodeHeight = Math.max(6, node.y1 - node.y0);
              const nodeCenterX = (node.x0 + node.x1) / 2;
              const nodeCenterY = (node.y0 + node.y1) / 2;

              return (
                <g
                  key={node.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                >
                  <rect
                    x={node.x0}
                    y={node.y0}
                    width={node.x1 - node.x0}
                    height={nodeHeight}
                    rx="3"
                    fill={node.color}
                    stroke={isHovered ? (isDark ? '#FFFFFF' : '#0F172A') : (isDark ? 'rgba(255,255,255,0.25)' : 'rgba(15,23,42,0.18)')}
                    strokeWidth={1.5}
                    opacity={isDimmed ? 0.25 : 1}
                    className="transition-opacity duration-150 shadow-md"
                  />

                  {isSource ? (
                    <g opacity={isDimmed ? 0.3 : 1} className="transition-opacity duration-150">
                      <text
                        x={node.x0 - 10}
                        y={nodeCenterY - 9}
                        fill={isHovered ? (isDark ? '#FFFFFF' : '#0F172A') : (isDark ? '#F1F5F9' : '#1E293B')}
                        fontSize="11.5"
                        fontWeight="600"
                        textAnchor="end"
                        dominantBaseline="middle"
                      >
                        {node.label || node.id}
                      </text>
                      <text
                        x={node.x0 - 10}
                        y={nodeCenterY + 6}
                        fill={isHovered ? (isDark ? '#E2E8F0' : '#0F172A') : (isDark ? '#CBD5E1' : '#334155')}
                        fontSize="10.5"
                        fontFamily="monospace"
                        fontWeight="600"
                        textAnchor="end"
                        dominantBaseline="middle"
                      >
                        {formatCompactINR(node.value)}{' '}
                        <tspan fill={isDark ? '#A78BFA' : '#7C3AED'} fontWeight="500">
                          ({((node.value / safeTotal) * 100).toFixed(0)}%)
                        </tspan>
                      </text>
                      {node.sub && (
                        <text
                          x={node.x0 - 10}
                          y={nodeCenterY + 20}
                          fill={isDark ? '#64748B' : '#64748B'}
                          fontSize="9"
                          textAnchor="end"
                          dominantBaseline="middle"
                        >
                          {node.sub}
                        </text>
                      )}
                    </g>
                  ) : isMiddle ? (
                    <g opacity={isDimmed ? 0.3 : 1} className="transition-opacity duration-150 pointer-events-none">
                      <rect
                        x={nodeCenterX - 66}
                        y={node.y0 - 20}
                        width={132}
                        height={16}
                        rx={8}
                        fill={isDark ? '#081226' : '#FFFFFF'}
                        fillOpacity="0.95"
                        stroke={isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.15)'}
                        strokeWidth={1}
                      />
                      <text
                        x={nodeCenterX}
                        y={node.y0 - 12}
                        fill={isDark ? '#E2E8F0' : '#1E293B'}
                        fontSize="9.5"
                        fontWeight="600"
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {node.label} · {formatCompactINR(node.value)}
                      </text>
                    </g>
                  ) : (
                    <g opacity={isDimmed ? 0.3 : 1} className="transition-opacity duration-150">
                      <text
                        x={node.x1 + 10}
                        y={nodeCenterY - 7}
                        fill={
                          node.id === 'Net Base Revenue'
                            ? (isDark ? '#34D399' : '#059669')
                            : isHovered
                            ? (isDark ? '#FFFFFF' : '#0F172A')
                            : (isDark ? '#F1F5F9' : '#1E293B')
                        }
                        fontSize={node.id === 'Net Base Revenue' ? '12.5' : '11.5'}
                        fontWeight={node.id === 'Net Base Revenue' ? '700' : '600'}
                        textAnchor="start"
                        dominantBaseline="middle"
                      >
                        {node.label || node.id}
                      </text>
                      <text
                        x={node.x1 + 10}
                        y={nodeCenterY + 8}
                        fill={
                          node.id === 'Net Base Revenue'
                            ? (isDark ? '#10B981' : '#047857')
                            : isHovered
                            ? (isDark ? '#E2E8F0' : '#0F172A')
                            : (isDark ? '#94A3B8' : '#475569')
                        }
                        fontSize="10.5"
                        fontFamily="monospace"
                        fontWeight="600"
                        textAnchor="start"
                        dominantBaseline="middle"
                      >
                        {formatCompactINR(node.value)}{' '}
                        <tspan fill="#64748B" fontWeight="500">
                          ({((node.value / safeTotal) * 100).toFixed(1)}%)
                        </tspan>
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Summary KPI Cards Grid (100% live from SU_AI_Backend) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-3 border-t border-slate-200 dark:border-white/[0.08] mt-3">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/30 transition shadow-sm">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Gross Collected</span>
            <div className="p-1 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-600 dark:text-purple-300">
              <IndianRupee className="w-3 h-3" />
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-mono block">
            {isLoading ? '—' : formatCurrency(totalRevenue)}
          </span>
          <span className="text-[10px] text-purple-600 dark:text-purple-400 block mt-0.5">
            {(activeStats?.successful_transactions || 0).toLocaleString('en-IN')} paid transactions
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-emerald-500/30 transition shadow-sm">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Base Revenue</span>
            <div className="p-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3 h-3" />
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono block">
            {isLoading ? '—' : formatCurrency(netRevenue)}
          </span>
          <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 block mt-0.5">
            {totalRevenue > 0 ? `${basePct}% excl. GST` : 'Real ledger base'}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-amber-500/30 transition shadow-sm">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">GST Collected</span>
            <div className="p-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400">
              <Receipt className="w-3 h-3" />
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-amber-600 dark:text-amber-300 font-mono block">
            {isLoading ? '—' : formatCurrency(gstCollected)}
          </span>
          <span className="text-[10px] text-amber-600/80 dark:text-amber-400/80 block mt-0.5">
            {totalRevenue > 0 ? `${gstPct}% statutory tax` : '18% GST ledger'}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-sky-500/30 transition shadow-sm">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Success Rate</span>
            <div className="p-1 rounded-md bg-sky-500/10 border border-sky-500/30 text-sky-600 dark:text-sky-400">
              <ShieldCheck className="w-3 h-3" />
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-sky-600 dark:text-sky-400 font-mono block">
            {isLoading ? '—' : `${activeStats?.payment_success_rate ?? 0}%`}
          </span>
          <span className="text-[10px] text-sky-600/80 dark:text-sky-400/80 block mt-0.5">
            Avg {formatCurrency(activeStats?.avg_order_value || 0)} / txn
          </span>
        </div>
      </div>
    </div>
  );

  if (!standalone) {
    return content;
  }

  return (
    <div className="w-full rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#081226] p-4 sm:p-5 shadow-sm dark:shadow-lg shadow-slate-200/60 dark:shadow-black/20 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Revenue Distribution & Flow
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Live MongoDB inflows across plan tiers, payment gateways, base revenue & GST
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
          Live Backend Sankey
        </span>
      </div>
      {content}
    </div>
  );
}

export default RevenueFlow;
