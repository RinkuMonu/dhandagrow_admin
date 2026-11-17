'use client';

import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Plus,
  TrendingUp,
  MessageSquare,
  Instagram,
  Facebook,
  Search,
  CheckCircle2,
  Calendar,
  X
} from 'lucide-react';
import { Campaign } from '@/lib/types';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [summary, setSummary] = useState<{
    totalReach: number;
    totalClicks: number;
    totalConversions: number;
    totalSpend: number;
    averageConversionRate: string;
  } | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    title: '',
    platform: 'WhatsApp' as Campaign['platform'],
    status: 'active' as Campaign['status'],
    spend: 2500,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0]
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    try {
      const res = await fetch('/api/admin/campaigns');
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.campaigns || []);
        setSummary(data.summary || null);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowAddModal(false);
        setToastMessage('New marketing campaign deployed');
        fetchCampaigns();
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch {
      // ignore
    }
  };

  const getPlatformIcon = (platform: Campaign['platform']) => {
    switch (platform) {
      case 'WhatsApp':
        return <MessageSquare className="w-4 h-4 text-emerald-400" />;
      case 'Instagram':
        return <Instagram className="w-4 h-4 text-[#f0449b]" />;
      case 'Facebook':
        return <Facebook className="w-4 h-4 text-blue-400" />;
      default:
        return <Megaphone className="w-4 h-4 text-[#fc9a5d]" />;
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
            <Megaphone className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-normal text-white tracking-tight">
              Multi-Channel Marketing Campaigns
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated WhatsApp blasts, Instagram local promotions & Meta ad performance
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl text-xs font-normal text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 hover:border-purple-400/60 shadow-lg shadow-purple-950/40 hover:brightness-105 transition flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Campaign</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5">
          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Total Reach</span>
          <div className="text-2xl font-normal text-white font-mono">
            {summary?.totalReach.toLocaleString() || '93,800'}
          </div>
          <span className="text-[11px] text-emerald-400 font-normal mt-1 inline-block">Unique Indian Consumers</span>
        </div>
        <div className="glass-card p-5">
          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Total Clicks</span>
          <div className="text-2xl font-normal text-[#fc9a5d] font-mono">
            {summary?.totalClicks.toLocaleString() || '9,970'}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 inline-block">High Intent Visitors</span>
        </div>
        <div className="glass-card p-5">
          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Total Conversions</span>
          <div className="text-2xl font-normal text-emerald-400 font-mono">
            {summary?.totalConversions.toLocaleString() || '749'}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 inline-block">Avg CR: {summary?.averageConversionRate || '7.5%'}</span>
        </div>
        <div className="glass-card p-5">
          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Total Ad Spend</span>
          <div className="text-2xl font-normal text-purple-400 font-mono">
            ₹{summary?.totalSpend.toLocaleString('en-IN') || '13,100'}
          </div>
          <span className="text-[11px] text-emerald-400 font-normal mt-1 inline-block">Estimated ROI: 6.8x</span>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.02] border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4 font-normal">Campaign Title & Business</th>
                <th className="py-3 px-4 font-normal">Channel</th>
                <th className="py-3 px-4 font-normal">Reach</th>
                <th className="py-3 px-4 font-normal">Clicks</th>
                <th className="py-3 px-4 font-normal">Conversions</th>
                <th className="py-3 px-4 font-normal">Spend</th>
                <th className="py-3 px-4 font-normal">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-normal">
              {campaigns.map((camp) => (
                <tr key={camp.id} className="hover:bg-white/[0.02] transition">
                  <td className="py-3.5 px-4">
                    <div className="text-white font-normal">{camp.title}</div>
                    <div className="text-[11px] text-slate-400">{camp.businessName}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5 font-normal text-slate-300">
                      {getPlatformIcon(camp.platform)}
                      <span>{camp.platform}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-white">{camp.reach.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-mono text-[#fc9a5d]">{camp.clicks.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-mono text-emerald-400 font-normal">{camp.conversions}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-300">₹{camp.spend.toLocaleString('en-IN')}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-normal ${
                        camp.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {camp.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Campaign Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card max-w-md w-full p-6 border-white/20 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
              <h2 className="text-base font-normal text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-purple-400" />
                Launch Multi-Channel Campaign
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="block text-xs font-normal text-slate-300 mb-1">Business Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajdhani Saree Mandir"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-normal text-slate-300 mb-1">Campaign Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Diwali Dhamaka Flat 40% Off"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="glass-input w-full px-3 py-2 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-normal text-slate-300 mb-1">Platform</label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value as Campaign['platform'] })}
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs text-slate-200"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Google Ads">Google Ads</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-normal text-slate-300 mb-1">Budget (₹)</label>
                  <input
                    type="number"
                    value={formData.spend}
                    onChange={(e) => setFormData({ ...formData, spend: Number(e.target.value) })}
                    className="glass-input w-full px-3 py-2 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-normal text-slate-300 hover:bg-white/5 border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-normal text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 shadow-lg shadow-purple-950/40 cursor-pointer"
                >
                  Schedule & Launch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

