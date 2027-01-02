'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  MessageSquare,
  Video,
  PenTool,
  Image as ImageIcon,
  Zap,
  Activity,
  Globe
} from 'lucide-react';
import { AIToolMetric } from '@/lib/types';

interface AIUsageMetricsProps {
  tools?: AIToolMetric[];
  latencyMs?: number;
  backendConnected?: boolean;
  loading?: boolean;
}

function getToolAppearance(id: string, category: string) {
  const catLower = (category || '').toLowerCase();
  if (id === 'ai-website' || catLower.includes('web')) {
    return {
      icon: Globe,
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      barColor: 'bg-emerald-500',
    };
  }
  if (id === 'ai-content' || catLower.includes('text') || catLower.includes('copy')) {
    return {
      icon: PenTool,
      color: 'text-purple-600 dark:text-purple-300 bg-purple-500/10 border-purple-500/30',
      barColor: 'bg-purple-500',
    };
  }
  if (id === 'ai-photoshoot' || catLower.includes('vision')) {
    return {
      icon: ImageIcon,
      color: 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30',
      barColor: 'bg-blue-500',
    };
  }
  if (id === 'ai-reels' || catLower.includes('video')) {
    return {
      icon: Video,
      color: 'text-[#e03289] dark:text-[#f0449b] bg-[#f0449b]/10 border-[#f0449b]/30',
      barColor: 'bg-[#f0449b]',
    };
  }
  return {
    icon: Zap,
    color: 'text-[#9d1ce0] dark:text-[#be32ff] bg-[#be32ff]/10 border-[#be32ff]/30',
    barColor: 'bg-[#be32ff]',
  };
}

export function AIUsageMetrics({
  tools: propTools,
  latencyMs: propLatencyMs,
  backendConnected: propConnected,
  loading: propLoading = false,
}: AIUsageMetricsProps) {
  const [fetchedTools, setFetchedTools] = useState<AIToolMetric[]>([]);
  const [fetchedLatency, setFetchedLatency] = useState<number | undefined>(undefined);
  const [fetchedConnected, setFetchedConnected] = useState<boolean>(true);
  const [internalLoading, setInternalLoading] = useState<boolean>(false);

  useEffect(() => {
    if (propTools !== undefined) return;
    setInternalLoading(true);
    fetch('/api/admin/ai-tools')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.aiTools) setFetchedTools(data.aiTools);
        if (typeof data?.summary?.averageLatencyMs === 'number') {
          setFetchedLatency(data.summary.averageLatencyMs);
        }
        if (typeof data?.backendConnected === 'boolean') {
          setFetchedConnected(data.backendConnected);
        }
      })
      .catch(() => {})
      .finally(() => setInternalLoading(false));
  }, [propTools]);

  const tools = propTools ?? fetchedTools;
  const latencyMs = propLatencyMs ?? fetchedLatency;
  const backendConnected = propConnected ?? fetchedConnected;
  const isLoading = propLoading || internalLoading;

  return (
    <div className="bg-white dark:bg-[#081226] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 relative overflow-hidden shadow-sm dark:shadow-lg shadow-slate-200/60 dark:shadow-black/20 h-full flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">AI Engine Workload & Tools</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            Live MongoDB execution counts, models & credit usage
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium shrink-0 self-start sm:self-auto">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span>{backendConnected ? 'OpenAI Live' : 'DB Telemetry'}</span>
        </div>
      </div>

      {/* Tool Cards List */}
      <div className="space-y-2 flex-1 flex flex-col justify-between my-1">
        {isLoading && tools.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 animate-pulse py-12">
            Loading live AI telemetry...
          </div>
        ) : tools.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 py-12">
            No AI jobs recorded yet.
          </div>
        ) : (
          tools.map((tool, index) => {
            const { icon: Icon, color, barColor } = getToolAppearance(tool.id, tool.category);
            const totalCalls = Number(tool.requestsToday || 0);
            const sharePct = Math.min(100, Math.max(5, Number(tool.percentage || 0)));

            return (
              <div
                key={tool.id || index}
                className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/30 hover:bg-slate-100/70 dark:hover:bg-[#0c1830] transition group flex-1 flex flex-col justify-center"
              >
                {/* Row 1: Tool icon, Name, Category & Real Calls */}
                <div className="flex items-start justify-between gap-2.5 mb-1.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`p-1.5 rounded-lg border shrink-0 ${color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white block group-hover:text-purple-700 dark:group-hover:text-purple-200 transition-colors truncate">
                        {tool.toolName}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block truncate">
                        {tool.category}
                        {tool.subMetricLabel ? ` • ${tool.subMetricLabel}` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-white block">
                      {totalCalls.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[9px] text-slate-500 dark:text-slate-400 block font-sans">total jobs</span>
                  </div>
                </div>

                {/* Row 2: Workload Progress Bar */}
                <div className="w-full bg-slate-200 dark:bg-white/5 h-1.5 rounded-full overflow-hidden mb-1.5">
                  <div
                    className={`h-full rounded-full ${barColor} transition-all duration-500`}
                    style={{ width: `${sharePct}%` }}
                  />
                </div>

                {/* Row 3: Live Sub-metrics (Model, Credits, Latency/Share) */}
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-white/[0.04]">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="text-slate-400 dark:text-slate-500 text-[9px] font-sans">Model:</span>
                    <span className="text-purple-700 dark:text-purple-300 font-medium truncate">
                      {tool.model || 'gpt-4.1-mini'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-slate-400 dark:text-slate-500 text-[9px] font-sans">Credits:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      {(tool.creditsUsed ?? tool.tokensUsed ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-slate-400 dark:text-slate-500 text-[9px] font-sans">
                      {latencyMs ? 'Ping:' : 'Share:'}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {latencyMs ? `${latencyMs}ms` : `${sharePct}%`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
