'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Activity
} from 'lucide-react';
import { AIToolMetric } from '@/lib/types';

export default function AIEnginePage() {
  const [tools, setTools] = useState<AIToolMetric[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [backendConfig, setBackendConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [testingAi, setTestingAi] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchAITools = async () => {
    try {
      const res = await fetch('/api/admin/ai-tools', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setTools(data.aiTools || []);
        setSummary(data.summary || null);
        setBackendConfig(data.backendAiConfig || null);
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
    setTestingAi(true);
    try {
      const res = await fetch('/api/admin/ai-tools', { method: 'POST' });
      const data = await res.json();
      if (data?.testResult?.success) {
        setToastMessage(`OpenAI (${data.testResult.model}) responded in ${data.testResult.latency_ms}ms`);
      } else {
        setToastMessage(data?.testResult?.error || 'AI connectivity test failed');
      }
      setTimeout(() => setToastMessage(null), 4000);
    } catch {
      setToastMessage('Unable to ping AI provider');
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
              Live MongoDB execution telemetry across OpenAI {backendConfig?.text_model || 'gpt-4.1-mini'} & {backendConfig?.image_model || 'gpt-image-1-mini'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {summary && (
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              {Number(summary.totalRequestsToday || 0).toLocaleString('en-IN')} total jobs
            </span>
          )}
          <button
            onClick={handleTestConnectivity}
            disabled={testingAi}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testingAi ? 'animate-spin' : ''}`} />
            <span>{testingAi ? 'Testing OpenAI...' : 'Test Live AI'}</span>
          </button>
        </div>
      </div>

      {/* Models Status Cards */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400 animate-pulse">
          Loading live AI tool metrics from SU AI Backend...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <div key={tool.id} className="glass-card p-6 sm:p-7 flex flex-col justify-between min-h-[270px] transition-all duration-200 hover:border-purple-500/40">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] uppercase font-normal tracking-wider px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300">
                    {tool.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-normal ${
                      tool.status === 'operational'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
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

                <h3 className="text-base font-medium text-white mb-1">{tool.toolName}</h3>
                {tool.subMetricLabel && (
                  <p className="text-xs text-slate-400 mb-4">{tool.subMetricLabel}</p>
                )}

                <div className="space-y-3 text-xs sm:text-sm text-slate-400 font-mono mb-6">
                  <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
                    <span>Total Executions:</span>
                    <span className="text-white font-normal">{tool.requestsToday.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
                    <span>Credits Consumed:</span>
                    <span className="text-[#fc9a5d] font-normal">
                      {(tool.creditsUsed ?? tool.tokensUsed ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-white/[0.04]">
                    <span>Active Model:</span>
                    <span className="text-purple-300 font-normal">{tool.model || 'gpt-4.1-mini'}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span>Backend Ping:</span>
                    <span className="text-emerald-400 font-normal">
                      {tool.latencyMs > 0 ? `${tool.latencyMs}ms` : 'Online'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-400">Last 24h: {tool.requests24h || 0}</span>
                <button
                  onClick={() => handleToggleStatus(tool.id, tool.status)}
                  className={`text-xs font-normal px-3.5 py-1.5 rounded-xl border transition cursor-pointer ${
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
      )}
    </div>
  );
}
