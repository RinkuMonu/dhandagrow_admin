'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  Activity,
  Cpu,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Send,
  MessageSquare,
  Bot
} from 'lucide-react';
import { AIToolMetric } from '@/lib/types';

export default function AIEnginePage() {
  const [tools, setTools] = useState<AIToolMetric[]>([]);
  const [loading, setLoading] = useState(true);

  // Playground state
  const [promptCategory, setPromptCategory] = useState<'whatsapp' | 'instagram' | 'ad_copy'>('whatsapp');
  const [businessType, setBusinessType] = useState('Saree & Ethnic Wear Shop, Surat');
  const [festivalOrOffer, setFestivalOrOffer] = useState('Diwali Flat 30% Off on Pure Silk Sarees');
  const [generatedOutput, setGeneratedOutput] = useState<string>('');
  const [generating, setGenerating] = useState(false);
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

  const handleRunPlayground = () => {
    setGenerating(true);
    setGeneratedOutput('');

    setTimeout(() => {
      if (promptCategory === 'whatsapp') {
        setGeneratedOutput(
          `✨ *Namaste Ji! 🙏 Special Festive Offer from ${businessType}* ✨\n\n` +
          `Aapke aur aapke parivaar ke liye hum laye hain sabse shandar offer:\n` +
          `🎉 *${festivalOrOffer}* 🎉\n\n` +
          `👗 *Exclusive Pure Silk & Banarasi Sarees* sirf is hafte ke liye!\n` +
          `🚚 Free Home Delivery across India\n` +
          `💳 Cash on Delivery & Instant UPI Available\n\n` +
          `👉 *Kripya "HAAN" reply karein catalog dekhne ke liye* ya call karein hamare number par.`
        );
      } else if (promptCategory === 'instagram') {
        setGeneratedOutput(
          `🔥 *VIRAL REEL HOOK (3 SECONDS)*:\n` +
          `"Surat ki sabse viral silk saree jo market mein 8,000 ki milti hai, hum de rahe hain sirf... wait for it!" 😱\n\n` +
          `🎬 *Visual:* Fast close-up of real zari weave shine.\n` +
          `💬 *Voiceover / Audio:* Trending Rajasthani/Gujarati folk fusion beat.\n` +
          `🏷️ *Caption:* ${festivalOrOffer}. DM us "SAREE" to order instantly! 📦\n` +
          `#DhandaGrow #VocalForLocal #IndianEthnic #SuratTextile #FestiveSale`
        );
      } else {
        setGeneratedOutput(
          `📢 *HIGH-CONVERTING META / GOOGLE AD COPY*:\n\n` +
          `Headline: "Pure Silk Sarees Flat 30% Off | Direct From Surat Weaver"\n` +
          `Primary Text: Why pay middlemen margins? Get authentic handwoven silk sarees delivered straight to your doorstep. Over 10,000+ happy Indian families trust us.\n` +
          `CTA Button: Shop Now / Claim 30% Off\n` +
          `Targeting: Females 24-55, Interested in Indian weddings, Ethnic fashion, Festive shopping.`
        );
      }
      setGenerating(false);
    }, 900);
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
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#fc9a5d]" />
            AI Engine & Tool Infrastructure
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Seeded model cards and a local prompt preview. Connect an AI provider for live inference and usage.
          </p>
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

      {/* Interactive AI Prompt Playground */}
      <div className="glass-card p-6 border-white/15">
        <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-[#fc9a5d]" />
            <div>
              <h2 className="text-base font-bold text-white">Interactive DhandaAI Prompt Tester</h2>
              <p className="text-xs text-slate-400">Test live Hinglish generation for Indian merchants</p>
            </div>
          </div>
          <span className="text-xs text-purple-400 font-mono font-semibold">Model: Dhanda-Hinglish-v2.6</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Output Category</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPromptCategory('whatsapp')}
                  className={`p-2 rounded-xl text-xs font-medium border text-center transition ${
                    promptCategory === 'whatsapp'
                      ? 'bg-[#fc9a5d]/20 border-[#fc9a5d] text-[#fc9a5d]'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  WhatsApp Bot
                </button>
                <button
                  type="button"
                  onClick={() => setPromptCategory('instagram')}
                  className={`p-2 rounded-xl text-xs font-medium border text-center transition ${
                    promptCategory === 'instagram'
                      ? 'bg-[#fc9a5d]/20 border-[#fc9a5d] text-[#fc9a5d]'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  Instagram Reel
                </button>
                <button
                  type="button"
                  onClick={() => setPromptCategory('ad_copy')}
                  className={`p-2 rounded-xl text-xs font-medium border text-center transition ${
                    promptCategory === 'ad_copy'
                      ? 'bg-[#fc9a5d]/20 border-[#fc9a5d] text-[#fc9a5d]'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  Ad Creatives
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Merchant Business & City
              </label>
              <input
                type="text"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Offer / Promotion Campaign Details
              </label>
              <textarea
                rows={3}
                value={festivalOrOffer}
                onChange={(e) => setFestivalOrOffer(e.target.value)}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs resize-none"
              />
            </div>

            <button
              onClick={handleRunPlayground}
              disabled={generating}
              className="w-full py-2.5 rounded-xl font-semibold text-xs text-black bg-gradient-to-r from-[#fc9a5d] to-[#f0449b] hover:opacity-95 transition shadow-lg shadow-[#fc9a5d]/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {generating ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-black" />
                  <span>Preview Sample Response</span>
                </>
              )}
            </button>
          </div>

          {/* Generated Result Output */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span>Model Generation Stream:</span>
              <span className="font-mono text-emerald-400 text-[11px]">Tokens: ~180 • Temp: 0.7</span>
            </div>

            <div className="flex-1 min-h-[220px] p-4 rounded-xl bg-black/60 border border-white/10 text-xs font-mono whitespace-pre-wrap text-slate-200 overflow-y-auto">
              {generatedOutput ? (
                generatedOutput
              ) : (
                <div className="h-full flex items-center justify-center text-slate-600 italic">
                  Click &quot;Preview Sample Response&quot; to view a generated example. No AI provider is connected.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

