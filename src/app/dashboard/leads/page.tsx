'use client';

import React, { useState, useEffect } from 'react';
import {
  Inbox,
  Phone,
  Mail,
  Building,
  CheckCircle2,
  Clock,
  MessageCircle,
  ExternalLink,
  ChevronRight,
  Filter
} from 'lucide-react';
import { LeadInquiry } from '@/lib/types';

export default function LeadsCRMPage() {
  const [leads, setLeads] = useState<LeadInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/admin/leads');
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: LeadInquiry['status']) => {
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      });
      if (res.ok) {
        setToastMessage(`Lead status updated to ${newStatus}`);
        fetchLeads();
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch {
      // ignore
    }
  };

  const filteredLeads = statusFilter === 'all' ? leads : leads.filter((l) => l.status === statusFilter);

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
            <Inbox className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-normal text-white tracking-tight">
              Leads & Inquiries CRM
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Incoming inquiries from dhandagrow.com landing page, pricing page and WhatsApp triggers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="glass-input px-3 py-2 rounded-xl text-xs text-slate-200"
          >
            <option value="all">All Inquiries ({leads.length})</option>
            <option value="new">New ({leads.filter((l) => l.status === 'new').length})</option>
            <option value="contacted">Contacted</option>
            <option value="demo_scheduled">Demo Scheduled</option>
            <option value="converted">Converted</option>
          </select>
        </div>
      </div>

      {/* Leads Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLeads.map((lead) => {
          const cleanPhone = lead.phone.replace(/[^0-9]/g, '');
          return (
            <div key={lead.id} className="glass-card p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                    Source: {lead.source}
                  </span>
                  <select
                    value={lead.status}
                    onChange={(e) => handleUpdateStatus(lead.id, e.target.value as LeadInquiry['status'])}
                    className={`text-xs font-normal uppercase px-3.5 py-1.5 rounded-xl border outline-none cursor-pointer transition ${
                      lead.status === 'new'
                        ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                        : lead.status === 'converted'
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : lead.status === 'demo_scheduled'
                        ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                        : lead.status === 'contacted'
                        ? 'bg-white/10 text-slate-200 border-white/20'
                        : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                    }`}
                  >
                    <option value="new" className="bg-[#121217]">NEW</option>
                    <option value="contacted" className="bg-[#121217]">CONTACTED</option>
                    <option value="demo_scheduled" className="bg-[#121217]">DEMO SCHEDULED</option>
                    <option value="converted" className="bg-[#121217]">CONVERTED</option>
                    <option value="lost" className="bg-[#121217]">LOST</option>
                  </select>
                </div>

                <div className="mb-2">
                  <h3 className="text-base font-normal text-white">{lead.name}</h3>
                  <div className="text-xs text-[#c084fc] font-normal flex items-center gap-1.5 mt-0.5">
                    <Building className="w-3.5 h-3.5 text-[#c084fc]" />
                    <span>{lead.businessName}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 bg-white/[0.02] p-2.5 rounded-xl border border-white/5 mb-3 italic font-normal">
                  &ldquo;{lead.notes}&rdquo;
                </p>

                <div className="text-xs text-slate-400 space-y-1 font-mono">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-white">{lead.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{lead.email}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: WhatsApp & Email Reachout */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400 font-mono">
                  {new Date(lead.submittedAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>

                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/${cleanPhone}?text=Namaste%20${encodeURIComponent(
                      lead.name
                    )}%20Ji%2C%20thank%20you%20for%20contacting%20DhandaGrow.%20How%20can%20we%20help%20your%20business%20grow%3F`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg text-xs font-normal bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40 flex items-center gap-1.5 transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={`mailto:${lead.email}?subject=DhandaGrow%20Demo%20%26%20Consultation`}
                    className="px-3 py-1.5 rounded-lg text-xs font-normal bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10 flex items-center gap-1.5 transition"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

