'use client';

import React, { useMemo, useState } from 'react';
import { sankey, sankeyLinkHorizontal } from 'd3-sankey';
import { Sparkles, ArrowRight, IndianRupee, TrendingUp, Zap, ShieldCheck } from 'lucide-react';

interface RevenueFlowProps {
  standalone?: boolean;
}

const revenueFlowData = {
  nodes: [
    { id: 'Subscription', label: 'Subscription', sub: '1,842 Shops', color: '#8B5CF6' },
    { id: 'AI Add-ons', label: 'AI Add-ons', sub: 'Token packs', color: '#C084FC' },
    { id: 'Gateway Fees', label: 'Payment Gateway', sub: 'Razorpay', color: '#38BDF8' },
    { id: 'Operations', label: 'Operations & Infra', sub: 'Cloud servers', color: '#A78BFA' },
    { id: 'Marketing', label: 'Marketing & Ads', sub: 'Acquisition', color: '#FBBF24' },
    { id: 'Refunds', label: 'Refunds & Disputes', sub: 'Chargebacks', color: '#F472B6' },
    { id: 'Net Revenue', label: 'Net Retained Profit', sub: 'Net margin', color: '#10B981' },
  ],
  links: [
    { source: 'Subscription', target: 'Gateway Fees', value: 30000 },
    { source: 'Subscription', target: 'Marketing', value: 70000 },
    { source: 'Subscription', target: 'Operations', value: 120000 },
    { source: 'Subscription', target: 'Refunds', value: 30000 },
    { source: 'Subscription', target: 'Net Revenue', value: 550000 },
    { source: 'AI Add-ons', target: 'Gateway Fees', value: 10000 },
    { source: 'AI Add-ons', target: 'Marketing', value: 50000 },
    { source: 'AI Add-ons', target: 'Operations', value: 40000 },
    { source: 'AI Add-ons', target: 'Net Revenue', value: 100000 },
  ],
};

export function RevenueFlow({ standalone = false }: RevenueFlowProps) {
  const [hoveredLinkIndex, setHoveredLinkIndex] = useState<number | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const totalRevenue = 1000000;
  const netRevenue = 650000;

  const graph = useMemo(() => {
    const data = {
      nodes: revenueFlowData.nodes.map((node) => ({ ...node })),
      links: revenueFlowData.links.map((link) => ({ ...link })),
    };

    return sankey<any, any>()
      .nodeId((node: any) => node.id)
      .nodeWidth(12)
      .nodePadding(20)
      .extent([[126, 18], [584, 310]])(data);
  }, []);

  const linkPath = sankeyLinkHorizontal();

  const formatCurrency = (value: number) =>
    `₹${value.toLocaleString('en-IN')}`;

  const hoveredLink = hoveredLinkIndex !== null ? graph.links[hoveredLinkIndex] : null;
  const hoveredNode = hoveredNodeId !== null ? graph.nodes.find((n: any) => n.id === hoveredNodeId) : null;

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

      {/* Top Interactive Tooltip & Live Legend Banner (Fixed height to prevent vertical jitter/layout shift on hover) */}
      <div className="flex items-center justify-between gap-2 mb-3 h-[38px] min-h-[38px] max-h-[38px] flex-nowrap overflow-hidden">
        {/* Live Hover Info Pill */}
        <div className="min-w-0 max-w-[62%] sm:max-w-[70%] flex items-center">
          {hoveredLink ? (
            <div className="flex items-center gap-1.5 sm:gap-2 bg-[#0b162c] border border-purple-500/40 px-2.5 sm:px-3 py-1 rounded-lg text-xs text-white shadow-md whitespace-nowrap overflow-hidden">
              <span className="font-semibold text-purple-300 truncate max-w-[85px] sm:max-w-none">
                {hoveredLink.source.label || hoveredLink.source.id}
              </span>
              <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="font-semibold text-emerald-300 truncate max-w-[110px] sm:max-w-none">
                {hoveredLink.target.label || hoveredLink.target.id}:
              </span>
              <span className="font-mono font-bold text-white shrink-0">
                {formatCurrency(hoveredLink.value)}
              </span>
              <span className="text-[10px] text-purple-200 bg-purple-900/60 px-1.5 py-0.5 rounded font-mono font-medium shrink-0 hidden md:inline-block">
                {((hoveredLink.value / totalRevenue) * 100).toFixed(1)}% of total
              </span>
            </div>
          ) : hoveredNode ? (
            <div className="flex items-center gap-1.5 sm:gap-2 bg-[#0b162c] border border-white/20 px-2.5 sm:px-3 py-1 rounded-lg text-xs text-white shadow-md whitespace-nowrap overflow-hidden">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                style={{ backgroundColor: hoveredNode.color }}
              />
              <span className="font-semibold text-white truncate max-w-[120px] sm:max-w-none">
                {hoveredNode.label || hoveredNode.id}:
              </span>
              <span className="font-mono font-bold text-emerald-400 shrink-0">
                {formatCurrency(hoveredNode.value)}
              </span>
              <span className="text-[10px] text-slate-300 font-mono shrink-0 hidden md:inline-block">
                ({((hoveredNode.value / totalRevenue) * 100).toFixed(1)}% share)
              </span>
            </div>
          ) : (
            <div className="text-slate-400 text-xs flex items-center gap-2 bg-[#0b162c]/60 border border-white/5 px-2.5 py-1 rounded-lg whitespace-nowrap overflow-hidden">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span className="truncate">Hover over any stream or node for breakdown</span>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] text-slate-400 font-medium shrink-0 whitespace-nowrap ml-auto">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#8B5CF6] shrink-0" /> Sources
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" /> Net Margin
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FBBF24] shrink-0" /> Expenses
          </span>
        </div>
      </div>

      {/* SVG SANKEY CANVAS (tight bounds, perfectly balanced from edge to edge) */}
      <div className="w-full flex-1 flex items-center justify-center overflow-hidden py-1">
        <svg
          viewBox="0 0 760 328"
          className="w-full h-auto select-none"
          role="img"
          aria-label="Animated business revenue distribution flow"
        >
          <defs>
            <filter id="flowGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Gradient definition for each link */}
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
                {/* Stable invisible wide hit target to prevent jitter and mouse slipping */}
                <path
                  d={path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={Math.max(16, link.width + 8)}
                  strokeLinecap="butt"
                />

                {/* Main animated color stream */}
                <path
                  d={path}
                  fill="none"
                  stroke={`url(#linkGrad-${index})`}
                  strokeWidth={Math.max(2.5, link.width)}
                  strokeLinecap="butt"
                  opacity={isHovered || isConnectedToHoveredNode ? 0.95 : isDimmed ? 0.12 : 0.65}
                  className="transition-opacity duration-150 pointer-events-none"
                />

                {/* Moving glowing particle stream */}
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
            const isHovered = hoveredNodeId === node.id;
            const isConnectedToHoveredLink =
              hoveredLink !== null &&
              (hoveredLink.source.id === node.id || hoveredLink.target.id === node.id);
            const isDimmed =
              (hoveredNodeId !== null && !isHovered) ||
              (hoveredLink !== null && !isConnectedToHoveredLink);

            const nodeHeight = Math.max(6, node.y1 - node.y0);
            const nodeCenterY = (node.y0 + node.y1) / 2;

            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
              >
                {/* Node Vertical Bar Indicator */}
                <rect
                  x={node.x0}
                  y={node.y0}
                  width={node.x1 - node.x0}
                  height={nodeHeight}
                  rx="3"
                  fill={node.color}
                  stroke={isHovered ? '#FFFFFF' : 'rgba(255,255,255,0.25)'}
                  strokeWidth={1.5}
                  opacity={isDimmed ? 0.25 : 1}
                  className="transition-opacity duration-150 shadow-md"
                />

                {/* Node Label Text (Sources on left, Targets on right) */}
                {isSource ? (
                  <g opacity={isDimmed ? 0.3 : 1} className="transition-opacity duration-150">
                    {/* Primary Name */}
                    <text
                      x={node.x0 - 10}
                      y={nodeCenterY - 9}
                      fill={isHovered ? '#FFFFFF' : '#F1F5F9'}
                      fontSize="12.5"
                      fontWeight="600"
                      textAnchor="end"
                      dominantBaseline="middle"
                    >
                      {node.label || node.id}
                    </text>

                    {/* Currency & Percentage */}
                    <text
                      x={node.x0 - 10}
                      y={nodeCenterY + 6}
                      fill={isHovered ? '#E2E8F0' : '#CBD5E1'}
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="600"
                      textAnchor="end"
                      dominantBaseline="middle"
                    >
                      {formatCurrency(node.value)}{' '}
                      <tspan fill="#A78BFA" fontWeight="500">
                        ({((node.value / totalRevenue) * 100).toFixed(0)}%)
                      </tspan>
                    </text>

                    {/* Subtitle helper */}
                    <text
                      x={node.x0 - 10}
                      y={nodeCenterY + 20}
                      fill="#64748B"
                      fontSize="9.5"
                      textAnchor="end"
                      dominantBaseline="middle"
                    >
                      {node.sub}
                    </text>
                  </g>
                ) : (
                  <g opacity={isDimmed ? 0.3 : 1} className="transition-opacity duration-150">
                    {/* Primary Name */}
                    <text
                      x={node.x1 + 10}
                      y={nodeCenterY - 7}
                      fill={
                        node.id === 'Net Revenue'
                          ? '#34D399'
                          : isHovered
                          ? '#FFFFFF'
                          : '#F1F5F9'
                      }
                      fontSize={node.id === 'Net Revenue' ? '13' : '12'}
                      fontWeight={node.id === 'Net Revenue' ? '700' : '600'}
                      textAnchor="start"
                      dominantBaseline="middle"
                    >
                      {node.label || node.id}
                    </text>

                    {/* Currency & Percentage */}
                    <text
                      x={node.x1 + 10}
                      y={nodeCenterY + 8}
                      fill={
                        node.id === 'Net Revenue'
                          ? '#10B981'
                          : isHovered
                          ? '#E2E8F0'
                          : '#94A3B8'
                      }
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="600"
                      textAnchor="start"
                      dominantBaseline="middle"
                    >
                      {formatCurrency(node.value)}{' '}
                      <tspan fill="#64748B" fontWeight="500">
                        ({((node.value / totalRevenue) * 100).toFixed(0)}%)
                      </tspan>
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Summary KPI Cards Grid (Matches Dashboard AIUsageMetrics design) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-white/[0.08] mt-3">
        <div className="p-3 rounded-xl bg-[#0b162c] border border-white/5 hover:border-purple-500/30 transition shadow-sm">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="text-[11px] text-slate-400 font-medium">Total Inflow</span>
            <div className="p-1 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-300">
              <IndianRupee className="w-3 h-3" />
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-white font-mono block">
            {formatCurrency(totalRevenue)}
          </span>
          <span className="text-[10px] text-purple-400 block mt-0.5">100% merchant billing</span>
        </div>

        <div className="p-3 rounded-xl bg-[#0b162c] border border-white/5 hover:border-emerald-500/30 transition shadow-sm">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="text-[11px] text-slate-400 font-medium">Net Retained Margin</span>
            <div className="p-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <TrendingUp className="w-3 h-3" />
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono block">
            {formatCurrency(netRevenue)}
          </span>
          <span className="text-[10px] text-emerald-400/80 block mt-0.5">65.0% profit margin</span>
        </div>

        <div className="p-3 rounded-xl bg-[#0b162c] border border-white/5 hover:border-amber-500/30 transition shadow-sm">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="text-[11px] text-slate-400 font-medium">Operations & Ads</span>
            <div className="p-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Zap className="w-3 h-3" />
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-amber-300 font-mono block">
            ₹2,80,000
          </span>
          <span className="text-[10px] text-amber-400/80 block mt-0.5">28.0% operational cost</span>
        </div>

        <div className="p-3 rounded-xl bg-[#0b162c] border border-white/5 hover:border-sky-500/30 transition shadow-sm">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="text-[11px] text-slate-400 font-medium">Gateways & Refunds</span>
            <div className="p-1 rounded-md bg-sky-500/10 border border-sky-500/30 text-sky-400">
              <ShieldCheck className="w-3 h-3" />
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-sky-400 font-mono block">
            ₹70,000
          </span>
          <span className="text-[10px] text-sky-400/80 block mt-0.5">7.0% transaction fee</span>
        </div>
      </div>
    </div>
  );

  if (!standalone) {
    return content;
  }

  return (
    <div className="w-full rounded-2xl border border-white/10 bg-[#081226] p-4 sm:p-5 shadow-lg shadow-black/20 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Revenue Distribution & Flow
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Cash inflows from subscriptions & AI tokens mapped to expenses and net profit
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          Live Sankey Stream
        </span>
      </div>
      {content}
    </div>
  );
}

export default RevenueFlow;
