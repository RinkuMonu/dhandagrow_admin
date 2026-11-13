'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  Activity,
  Cpu,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Sliders
} from 'lucide-react';
import { AIToolMetric } from '@/lib/types';

export default function AIEnginePage() {
  const [tools, setTools] = useState<AIToolMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchAITools = async () => {
    try {
      const res = await fetch('/api/admin/ai-tools');
      if (res.ok) {
        const data = await res.json();
        setTools(data.aiTools || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAITools();
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: AIToolMetric['status']) => {
    const nextStatus = currentStatus === 'operational' ? 'maintenance' : 'operational';
    try {
      const res = await fetch('/api/admin/ai-tools', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: nextStatus })
      });
      if (res.ok) {
        setToastMessage(`AI Model status set to ${nextStatus}`);
        fetchAITools();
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
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/40 flex items-center justify-center shrink-0 text-purple-400 shadow-sm shadow-purple-950/20">
            <Sparkles className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              AI Engine & Tool Infrastructure
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Monitor real-time token inference, Hinglish fine-tuned models & latency
            </p>
          </div>
        </div>
      </div>

      {/* Models Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => (
          <div key={tool.id} className="glass-card p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300">
                  {tool.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    tool.status === 'operational'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      tool.status === 'operational' ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  {tool.status}
                </span>
              </div>

              <h3 className="text-sm font-bold text-white mb-2">{tool.toolName}</h3>

              <div className="space-y-1.5 text-xs text-slate-400 font-mono mb-4">
                <div className="flex justify-between">
                  <span>Daily API Requests:</span>
                  <strong className="text-white">{tool.requestsToday.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Tokens Inferred:</span>
                  <strong className="text-[#fc9a5d]">{(tool.tokensUsed / 1000000).toFixed(2)}M</strong>
                </div>
                <div className="flex justify-between">
                  <span>Response Latency:</span>
                  <strong className="text-emerald-400">{tool.latencyMs}ms</strong>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Node Status</span>
              <button
                onClick={() => handleToggleStatus(tool.id, tool.status)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition ${
                  tool.status === 'operational'
                    ? 'border-amber-500/30 text-amber-300 hover:bg-amber-500/10'
                    : 'border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10'
                }`}
              >
                {tool.status === 'operational' ? 'Set Maintenance' : 'Set Operational'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

