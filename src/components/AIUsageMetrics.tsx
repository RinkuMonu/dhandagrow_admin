'use client';

import React from 'react';
import { Sparkles, MessageSquare, Video, PenTool, Image as ImageIcon, Zap, Activity } from 'lucide-react';

export function AIUsageMetrics() {
  const tools = [
    {
      name: 'WhatsApp Automated Sales & Chat Bot',
      category: 'Automation',
      icon: MessageSquare,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      barColor: 'bg-emerald-500',
      requests: '34,120',
      tokens: '11.2M',
      latency: '190ms',
      percentage: 84
    },
    {
      name: 'Hinglish AI Copywriter & Caption Pro',
      category: 'Text & Copy',
      icon: PenTool,
      color: 'text-purple-300 bg-purple-500/10 border-purple-500/30',
      barColor: 'bg-purple-500',
      requests: '12,480',
      tokens: '4.8M',
      latency: '380ms',
      percentage: 62
    },
    {
      name: 'Instagram Reels & Viral Hook AI',
      category: 'Video Script',
      icon: Video,
      color: 'text-[#f0449b] bg-[#f0449b]/10 border-[#f0449b]/30',
      barColor: 'bg-[#f0449b]',
      requests: '8,930',
      tokens: '3.1M',
      latency: '520ms',
      percentage: 45
    },
    {
      name: 'Meta & Google Ad Creatives AI',
      category: 'Marketing',
      icon: Zap,
      color: 'text-[#be32ff] bg-[#be32ff]/10 border-[#be32ff]/30',
      barColor: 'bg-[#be32ff]',
      requests: '6,410',
      tokens: '5.9M',
      latency: '640ms',
      percentage: 38
    },
    {
      name: 'Product Photo Background & Enhancer',
      category: 'Vision AI',
      icon: ImageIcon,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
      barColor: 'bg-blue-500',
      requests: '4,120',
      tokens: '2.2M',
      latency: '890ms',
      percentage: 28
    }
  ];

  return (
    <div className="bg-[#081226] p-4 sm:p-5 rounded-2xl border border-white/10 relative overflow-hidden shadow-lg shadow-black/20 h-full flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
            <h2 className="text-base font-semibold text-white tracking-tight">AI Engine Workload & Tools</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5 truncate">
            Real-time inference tokens, latency & daily quotas
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium shrink-0 self-start sm:self-auto">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span>All Nodes Healthy</span>
        </div>
      </div>

      {/* Tool Cards List */}
      <div className="space-y-2 flex-1 flex flex-col justify-between my-1">
        {tools.map((tool, index) => {
          const Icon = tool.icon;
          return (
            <div
              key={index}
              className="p-2.5 sm:p-3 rounded-xl bg-[#0b162c] border border-white/5 hover:border-purple-500/30 hover:bg-[#0c1830] transition group flex-1 flex flex-col justify-center"
            >
              {/* Row 1: Tool icon, Name, Category & Calls Today */}
              <div className="flex items-start justify-between gap-2.5 mb-1.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`p-1.5 rounded-lg border shrink-0 ${tool.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-white block group-hover:text-purple-200 transition-colors truncate">
                      {tool.name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium block">
                      {tool.category}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs sm:text-sm font-bold font-mono text-white block">
                    {tool.requests}
                  </span>
                  <span className="text-[9px] text-slate-400 block font-sans">calls today</span>
                </div>
              </div>

              {/* Row 2: Workload Progress Bar */}
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mb-1.5">
                <div
                  className={`h-full rounded-full ${tool.barColor} transition-all duration-500`}
                  style={{ width: `${tool.percentage}%` }}
                />
              </div>

              {/* Row 3: Sub-metrics (Tokens, Latency, Quota) */}
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-slate-400 pt-1 border-t border-white/[0.04]">
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 text-[9px] font-sans">Tokens:</span>
                  <span className="text-purple-300 font-medium">{tool.tokens}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 text-[9px] font-sans">Latency:</span>
                  <span className="text-emerald-400 font-medium">{tool.latency}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 text-[9px] font-sans">Capacity:</span>
                  <span className="text-slate-300 font-medium">{tool.percentage}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
