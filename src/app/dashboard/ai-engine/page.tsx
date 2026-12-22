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
  const [summary, setSummary] = useState<{
    totalTokens: number;
    totalRequestsToday: number;
    activeModelsCount: number;
    averageLatencyMs: number;
    status: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [testingAi, setTestingAi] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchAITools = async () => {
    try {
      const { cachedAdminFetch } = await import('@/lib/adminFetch');
      const data = await cachedAdminFetch<any>('/api/admin/ai-tools', 5000);
      if (data) {
        setTools(data.aiTools || []);
        if (data.summary) setSummary(data.summary);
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

  const handleTestConnectivity = async () => {
    try {
      setTestingAi(true);
      const res = await fetch('/api/admin/ai-tools', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.testResult?.success) {
        setToastMessage(`AI Connectivity OK (${data.testResult.latency_ms || 0}ms)`);
      } else {
        setToastMessage(data.testResult?.error || 'AI Connectivity check completed');
      }
      setTimeout(() => setToastMessage(null), 3000);
    } catch {
      setToastMessage('Failed to test AI connectivity');
      setTimeout(() => setToastMessage(null), 3000);
    } finally {
      setTestingAi(false);
    }
  };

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
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/40 flex items-center justify-center shrink-0 text-purple-600 dark:text-purple-400 shadow-sm shadow-purple-950/20">
            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              AI Engine & Tool Infrastructure
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Monitor real-time token inference, Hinglish fine-tuned models & latency
            </p>
          </div>
        </div>
        <button
          onClick={handleTestConnectivity}
          disabled={testingAi}
          className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-700 dark:text-purple-200 text-xs font-medium flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Zap className="w-3.5 h-3.5 text-purple-700 dark:text-purple-300" />
          <span>{testingAi ? 'Testing...' : 'Test AI Connectivity'}</span>
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Active Nodes</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{summary.activeModelsCount} / {tools.length}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Requests</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{summary.totalRequestsToday.toLocaleString()}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Tokens Inferred</p>
            <p className="text-xl font-bold text-[#d96821] dark:text-[#fc9a5d] mt-1">{(summary.totalTokens / 1000000).toFixed(2)}M</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Avg Latency</p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{summary.averageLatencyMs}ms</p>
          </div>
        </div>
      )}

      {loading && tools.length === 0 && (
        <div className="glass-card p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Loading AI Engine metrics from SU_AI_Backend...
        </div>
      )}

      {/* Models Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <div key={tool.id} className="glass-card p-6 sm:p-7 flex flex-col justify-between min-h-[270px] transition-all duration-200 hover:border-purple-500/40">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] uppercase font-normal tracking-wider px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300">
                  {tool.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-normal ${
                    tool.status === 'operational'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      tool.status === 'operational' ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  {tool.status}
                </span>
              </div>

              <h3 className="text-base font-normal text-slate-900 dark:text-white mb-4">{tool.toolName}</h3>

              <div className="space-y-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-mono mb-6">
                <div className="flex justify-between items-center py-1 border-b border-slate-200/80 dark:border-white/[0.04]">
                  <span>Daily API Requests:</span>
                  <span className="text-slate-900 dark:text-white font-normal">{tool.requestsToday.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200/80 dark:border-white/[0.04]">
                  <span>Tokens Inferred:</span>
                  <span className="text-[#d96821] dark:text-[#fc9a5d] font-normal">{(tool.tokensUsed / 1000000).toFixed(2)}M</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span>Response Latency:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-normal">{tool.latencyMs}ms</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">Node Status</span>
              <button
                onClick={() => handleToggleStatus(tool.id, tool.status)}
                className={`text-xs font-normal px-3.5 py-1.5 rounded-xl border transition cursor-pointer ${
                  tool.status === 'operational'
                    ? 'border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10'
                    : 'border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10'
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

