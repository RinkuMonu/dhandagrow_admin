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
    <div className="bg-[#081226] p-5 sm:p-6 rounded-2xl border border-white/10 relative overflow-hidden shadow-lg shadow-black/20">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <h2 className="text-base font-medium text-white tracking-tight">AI Engine Workload & Tools</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time inference tokens, latency & daily API quotas across models
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span>All Nodes Healthy</span>
        </div>
      </div>

      <div className="space-y-4 mt-2">
        {tools.map((tool, index) => {
          const Icon = tool.icon;
          return (
            <div
              key={index}
              className="p-3.5 rounded-xl bg-[#0b162c] border border-white/5 hover:border-purple-500/30 transition"
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`p-2 rounded-lg border ${tool.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <span className="text-xs font-medium text-white block truncate">{tool.name}</span>
                    <span className="text-[10px] text-slate-400">{tool.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-right font-mono text-xs">
                  <div>
                    <span className="text-white font-bold">{tool.requests}</span>
                    <span className="text-[10px] text-slate-400 block font-sans">calls today</span>
                  </div>
                  <div className="hidden sm:block">
                    <span className="text-purple-300 font-bold">{tool.tokens}</span>
                    <span className="text-[10px] text-slate-400 block font-sans">tokens</span>
                  </div>
                  <div className="hidden md:block">
                    <span className="text-emerald-400 font-bold">{tool.latency}</span>
                    <span className="text-[10px] text-slate-400 block font-sans">latency</span>
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${tool.barColor} transition-all duration-500`}
                  style={{ width: `${tool.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

