'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Inbox,
  Phone,
  Mail,
  Building2,
  CheckCircle2,
  Clock,
  MessageCircle,
  ChevronDown,
  Filter,
  Search,
  X,
  Plus,
  RotateCcw,
  Download,
  Copy,
  Check,
  Globe,
  Tag,
  Share2,
  Sparkles,
  TrendingUp,
  Users,
  Calendar,
  Trash2,
  Edit3,
  PhoneCall,
  ArrowUpRight
} from 'lucide-react';
import { LeadInquiry } from '@/lib/types';
import { cachedAdminFetch } from '@/lib/adminFetch';
import { PaginationBar } from '@/components/PaginationBar';

export default function LeadsCRMPage() {
  const [leads, setLeads] = useState<LeadInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Modal States
  const [selectedLead, setSelectedLead] = useState<LeadInquiry | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingNoteLead, setEditingNoteLead] = useState<LeadInquiry | null>(null);
  const [editNoteText, setEditNoteText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State for Add Lead
  const [newName, setNewName] = useState('');
  const [newBusinessName, setNewBusinessName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newSource, setNewSource] = useState<LeadInquiry['source']>('Website Landing');
  const [newStatus, setNewStatus] = useState<LeadInquiry['status']>('new');
  const [newNotes, setNewNotes] = useState('');

  const [totalItems, setTotalItems] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const PAGE_SIZE = 8;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, sourceFilter, debouncedSearch]);

  // Fetch leads
  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (sourceFilter !== 'all') params.set('source', sourceFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);

      const { prefetchAdminFetch } = await import('@/lib/adminFetch');
      const data = await cachedAdminFetch<{ leads?: LeadInquiry[]; total?: number }>(
        `/api/admin/leads?${params.toString()}`,
        30000
      );
      if (data) {
        setLeads(data.leads || []);
        const tot = typeof data.total === 'number' ? data.total : (data.leads || []).length;
        setTotalItems(tot);
        if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
          const nextParams = new URLSearchParams(params);
          nextParams.set('page', String(currentPage + 1));
          prefetchAdminFetch(`/api/admin/leads?${nextParams.toString()}`, 30000);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [currentPage, statusFilter, sourceFilter, debouncedSearch]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Status update
  const handleUpdateStatus = async (id: string, nextStatus: LeadInquiry['status']) => {
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: nextStatus })
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l))
        );
        setSelectedLead((prev) => (prev?.id === id ? { ...prev, status: nextStatus } : prev));
        showToast(`Lead status updated to ${nextStatus.replace('_', ' ').toUpperCase()}`);
      }
    } catch {
      showToast('Failed to update lead status');
    }
  };

  // Notes update
  const handleSaveNotes = async () => {
    if (!editingNoteLead) return;
    try {
      setIsSubmitting(true);
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingNoteLead.id,
          status: editingNoteLead.status,
          notes: editNoteText
        })
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === editingNoteLead.id ? { ...l, notes: editNoteText } : l
          )
        );
        setSelectedLead((prev) =>
          prev?.id === editingNoteLead.id ? { ...prev, notes: editNoteText } : prev
        );
        showToast('Inquiry notes updated successfully');
        setEditingNoteLead(null);
      }
    } catch {
      showToast('Error updating notes');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add new lead
  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      showToast('Please enter both Lead Name and Phone Number');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/admin/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          businessName: newBusinessName || 'Local Enterprise',
          phone: newPhone,
          email: newEmail || 'lead@example.com',
          source: newSource,
          status: newStatus,
          notes: newNotes || 'Direct inquiry submitted via admin CRM'
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.lead) {
          setLeads((prev) => [data.lead, ...prev]);
        } else {
          fetchLeads();
        }
        showToast(`New lead for ${newName} added successfully!`);
        setIsAddModalOpen(false);
        // Reset form
        setNewName('');
        setNewBusinessName('');
        setNewPhone('');
        setNewEmail('');
        setNewNotes('');
      } else {
        showToast('Failed to create lead');
      }
    } catch {
      showToast('Network error while adding lead');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete lead
  const handleDeleteLead = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete lead for "${name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/leads?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
        setSelectedLead((prev) => (prev?.id === id ? null : prev));
        showToast(`Lead for ${name} removed`);
      }
    } catch {
      showToast('Failed to delete lead');
    }
  };

  // Copy to clipboard helper
  const handleCopy = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`Copied ${label} to clipboard`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Auto-fill sample data
  const handleFillDemoData = () => {
    setNewName('Sunil Agarwal');
    setNewBusinessName('Agarwal Sweets & Namkeen, Jaipur');
    setNewPhone('+91 98290 11223');
    setNewEmail('sunil@agarwalsweets.in');
    setNewSource('Website Landing');
    setNewStatus('new');
    setNewNotes('Looking for AI automated order taking on WhatsApp during Diwali festive rush.');
  };

  // Server-paginated Leads
  const filteredLeads = leads;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLeads = leads;

  // Export to CSV
  const handleExportCSV = async () => {
    let exportRows = filteredLeads;
    try {
      showToast('Preparing full leads CSV export...');
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (sourceFilter !== 'all') params.set('source', sourceFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);
      const qs = params.toString();
      const res = await fetch(`/api/admin/leads${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.leads)) {
          exportRows = data.leads;
        }
      }
    } catch {
      // fallback to currently loaded rows
    }

    if (exportRows.length === 0) {
      showToast('No leads available to export');
      return;
    }
    const headers = ['ID,Name,Business Name,Phone,Email,Source,Status,Notes,Submitted At'];
    const rows = exportRows.map((l) =>
      [
        `"${l.id}"`,
        `"${l.name.replace(/"/g, '""')}"`,
        `"${l.businessName.replace(/"/g, '""')}"`,
        `"${l.phone}"`,
        `"${l.email}"`,
        `"${l.source}"`,
        `"${l.status}"`,
        `"${(l.notes || '').replace(/"/g, '""')}"`,
        `"${l.submittedAt}"`
      ].join(',')
    );
    const csvContent = [headers, ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dhandagrow_leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${exportRows.length} leads to CSV`);
  };

  // KPI Metrics Calculation
  const totalLeads = leads.length;
  const newLeadsCount = leads.filter((l) => l.status === 'new').length;
  const pipelineCount = leads.filter(
    (l) => l.status === 'contacted' || l.status === 'demo_scheduled'
  ).length;
  const convertedCount = leads.filter((l) => l.status === 'converted').length;
  const conversionRate = totalLeads > 0 ? Math.round((convertedCount / totalLeads) * 100) : 0;

  // Source Icon Helper
  const getSourceIcon = (source: LeadInquiry['source']) => {
    switch (source) {
      case 'Website Landing':
        return <Globe className="w-3 h-3 text-sky-600 dark:text-sky-400" />;
      case 'Pricing Inquiry':
        return <Tag className="w-3 h-3 text-amber-600 dark:text-amber-400" />;
      case 'Direct Referral':
        return <Share2 className="w-3 h-3 text-purple-600 dark:text-purple-400" />;
      case 'About Page':
        return <Sparkles className="w-3 h-3 text-pink-600 dark:text-pink-400" />;
      default:
        return <Globe className="w-3 h-3 text-slate-500 dark:text-slate-400" />;
    }
  };

  // Status Styling Helper
  const getStatusBadgeStyle = (status: LeadInquiry['status']) => {
    switch (status) {
      case 'new':
        return {
          pill: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.15)]',
          dot: 'bg-purple-400 animate-pulse',
          label: 'NEW'
        };
      case 'contacted':
        return {
          pill: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40 shadow-[0_0_12px_rgba(14,165,233,0.15)]',
          dot: 'bg-sky-400',
          label: 'CONTACTED'
        };
      case 'demo_scheduled':
        return {
          pill: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/40 shadow-[0_0_12px_rgba(99,102,241,0.15)]',
          dot: 'bg-indigo-400',
          label: 'DEMO SCHEDULED'
        };
      case 'converted':
        return {
          pill: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.15)]',
          dot: 'bg-emerald-400',
          label: 'CONVERTED'
        };
      case 'lost':
        return {
          pill: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40 shadow-[0_0_12px_rgba(244,63,94,0.15)]',
          dot: 'bg-rose-400',
          label: 'LOST'
        };
      default:
        return {
          pill: 'bg-slate-100/80 dark:bg-white/10 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-white/20',
          dot: 'bg-slate-400',
          label: String(status).toUpperCase()
        };
    }
  };

  const hasActiveFilters = searchQuery !== '' || statusFilter !== 'all' || sourceFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setSourceFilter('all');
  };

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-[70] px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#0e172f]/95 border border-purple-500/40 text-purple-700 dark:text-purple-200 text-xs font-medium shadow-xl dark:shadow-[0_10px_30px_rgba(0,0,0,0.5),0_0_20px_rgba(168,85,247,0.25)] flex items-center gap-2.5 backdrop-blur-md animate-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      <div className="space-y-4 sm:space-y-6 max-w-[1800px] mx-auto pb-12 min-w-0">

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
        <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 min-w-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] border border-purple-400/40 flex items-center justify-center shrink-0 text-white shadow-lg shadow-purple-950/40">
            <Inbox className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2 flex-wrap leading-snug">
              <span>Leads &amp; Inquiries CRM</span>
              <span className="text-[11px] sm:text-xs px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 font-semibold font-mono whitespace-nowrap">
                {leads.length} Leads
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-normal leading-relaxed">
              Inbound inquiries from dhandagrow.com landing page, pricing calculator &amp; WhatsApp triggers
            </p>
          </div>
        </div>

        {/* Header Right Action Buttons */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 shrink-0 w-full sm:w-auto">
          <button
            onClick={fetchLeads}
            disabled={loading}
            title="Refresh Leads"
            className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer active:scale-95 disabled:opacity-50 shrink-0"
          >
            <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin text-purple-600 dark:text-purple-400' : ''}`} />
          </button>

          <button
            onClick={handleExportCSV}
            title="Export CSV"
            className="flex-1 sm:flex-initial justify-center inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-white/10 transition cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex-1 sm:flex-initial justify-center inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#7d36fa] to-[#6a25e3] hover:from-[#6c2ee0] hover:to-[#5c1fd0] transition-all border border-purple-400/40 shadow-lg shadow-purple-950/40 hover:shadow-purple-900/60 cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Inbound Lead</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
        {/* Metric 1: Total Leads */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white dark:from-[#0c1838]/85 via-slate-50 dark:via-[#0a1329]/90 to-slate-100 dark:to-[#081226] p-4 sm:p-5 border border-purple-500/25 hover:border-purple-400/50 shadow-sm dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(125,54,250,0.2)] transition-all duration-300 group min-w-0">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Total Inquiries
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-white tracking-tight">
            {totalLeads}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-normal truncate">
            Across all acquisition channels
          </div>
        </div>

        {/* Metric 2: New Leads */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white dark:from-[#0c1838]/85 via-slate-50 dark:via-[#0a1329]/90 to-slate-100 dark:to-[#081226] p-4 sm:p-5 border border-purple-500/25 hover:border-purple-400/50 shadow-sm dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(125,54,250,0.2)] transition-all duration-300 group min-w-0">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/15 rounded-full blur-xl group-hover:bg-purple-500/25 transition-all pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              New Inquiries
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-700 dark:text-purple-300 shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-purple-600 dark:text-purple-400 tracking-tight">
            {newLeadsCount}
          </div>
          <div className="text-[10px] sm:text-xs text-purple-700/90 dark:text-purple-300/80 mt-1.5 font-medium truncate flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse shrink-0" />
            Pending initial reachout
          </div>
        </div>

        {/* Metric 3: Pipeline / Demos */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white dark:from-[#0c1838]/85 via-slate-50 dark:via-[#0a1329]/90 to-slate-100 dark:to-[#081226] p-4 sm:p-5 border border-purple-500/25 hover:border-purple-400/50 shadow-sm dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(125,54,250,0.2)] transition-all duration-300 group min-w-0">
          <div className="absolute top-0 right-0 w-20 h-20 bg-sky-500/10 rounded-full blur-xl group-hover:bg-sky-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              In Discussion
            </span>
            <div className="w-7 h-7 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-sky-600 dark:text-sky-400 tracking-tight">
            {pipelineCount}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-normal truncate">
            Contacted &amp; demo scheduled
          </div>
        </div>

        {/* Metric 4: Converted & Win Rate */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white dark:from-[#0c1838]/85 via-slate-50 dark:via-[#0a1329]/90 to-slate-100 dark:to-[#081226] p-4 sm:p-5 border border-purple-500/25 hover:border-purple-400/50 shadow-sm dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(125,54,250,0.2)] transition-all duration-300 group min-w-0">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Converted / Won
            </span>
            <div className="w-7 h-7 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tracking-tight flex items-baseline gap-2">
            <span>{convertedCount}</span>
            <span className="text-xs font-normal text-emerald-600 dark:text-emerald-400/80 font-sans">
              ({conversionRate}% rate)
            </span>
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-normal truncate">
            Paid subscription merchants
          </div>
        </div>
      </div>

      {/* Filter and Search Bar Section */}
      <div className="rounded-2xl bg-white/95 dark:bg-[#0a1329]/90 border border-purple-500/30 p-3.5 sm:p-4 shadow-sm dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] space-y-3 min-w-0">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search input with Clear Icon */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-purple-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by lead name, business shop, phone number, email or inquiry note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.06] focus:bg-white dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-normal outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Controls: Source Filter + Reset */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            {/* Source Dropdown Filter */}
            <div className="relative flex-1 sm:flex-initial sm:w-44 min-w-0">
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="appearance-none w-full pl-3 pr-8 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 hover:border-purple-500/40 text-xs text-slate-800 dark:text-slate-200 font-normal cursor-pointer outline-none transition-all"
              >
                <option value="all" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">All Sources</option>
                <option value="Website Landing" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Website Landing</option>
                <option value="Pricing Inquiry" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Pricing Inquiry</option>
                <option value="Direct Referral" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Direct Referral</option>
                <option value="About Page" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">About Page</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Reset Filters Button if Active */}
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                title="Reset filters"
                className="px-3 py-2.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs font-medium transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Status Filter Tab Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
          {[
            { id: 'all', label: 'All Inquiries', count: leads.length },
            { id: 'new', label: 'New', count: leads.filter((l) => l.status === 'new').length },
            {
              id: 'contacted',
              label: 'Contacted',
              count: leads.filter((l) => l.status === 'contacted').length
            },
            {
              id: 'demo_scheduled',
              label: 'Demo Scheduled',
              count: leads.filter((l) => l.status === 'demo_scheduled').length
            },
            {
              id: 'converted',
              label: 'Converted',
              count: leads.filter((l) => l.status === 'converted').length
            },
            {
              id: 'lost',
              label: 'Lost',
              count: leads.filter((l) => l.status === 'lost').length
            }
          ].map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-medium transition cursor-pointer select-none whitespace-nowrap flex items-center gap-1.5 ${
                  active
                    ? 'bg-purple-600/25 text-purple-700 dark:text-purple-200 border border-purple-500/50 shadow-sm shadow-purple-900/30'
                    : 'bg-slate-100/80 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-transparent'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    active
                      ? 'bg-purple-500/40 text-slate-900 dark:text-white'
                      : 'bg-slate-100/80 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Showing Count Information */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
        <div>
          Showing <span className="font-semibold text-slate-900 dark:text-white">{filteredLeads.length}</span> of{' '}
          <span className="font-semibold text-slate-900 dark:text-white">{leads.length}</span> leads
        </div>
      </div>

      {/* Empty State */}
      {filteredLeads.length === 0 && (
        <div className="rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-[#0a1329]/80 border border-purple-500/30 p-6 sm:p-12 text-center shadow-sm dark:shadow-lg">
          <Inbox className="w-11 h-11 sm:w-12 sm:h-12 text-purple-400/50 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">No inquiries found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-sm mx-auto leading-relaxed">
            We couldn&apos;t find any lead matching your search query or filter selection.
          </p>
          <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-700 dark:text-purple-300 border border-purple-500/40 text-xs font-medium transition cursor-pointer whitespace-nowrap"
              >
                Clear All Filters
              </button>
            )}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#7d36fa] hover:bg-[#6c2ee0] text-white text-xs font-medium transition cursor-pointer whitespace-nowrap"
            >
              Add Inbound Lead
            </button>
          </div>
        </div>
      )}

      {/* List / Table View (Click any row to open Lead Detail Card) */}
      {filteredLeads.length > 0 && (
        <div className="overflow-hidden rounded-2xl bg-white dark:bg-[#0a1329]/90 border border-purple-500/30 shadow-[0_6px_22px_rgba(15,23,42,0.07)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] min-w-0">
          {/* Mobile Card View (< md) */}
          <div className="md:hidden divide-y divide-slate-200 dark:divide-white/[0.06]">
            {paginatedLeads.map((lead) => {
              const cleanPhone = lead.phone.replace(/[^0-9]/g, '');
              const statusConfig = getStatusBadgeStyle(lead.status);
              return (
                <div
                  key={lead.id}
                  onClick={() => setSelectedLead(lead)}
                  className="p-3.5 sm:p-4 space-y-2.5 hover:bg-purple-50/50 dark:hover:bg-white/[0.03] transition cursor-pointer text-xs"
                >
                  <div className="flex items-start justify-between gap-2.5 min-w-0">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-purple-500/15 dark:bg-purple-600/30 border border-purple-500/30 dark:border-purple-400/40 flex items-center justify-center font-bold text-purple-700 dark:text-white shrink-0">
                        {lead.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-slate-900 dark:text-white truncate">{lead.name}</div>
                        <div className="text-[11px] text-purple-700/90 dark:text-purple-300/80 flex items-center gap-1 min-w-0">
                          <Building2 className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                          <span className="truncate">{lead.businessName}</span>
                        </div>
                      </div>
                    </div>

                    <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={lead.status}
                        onChange={(e) => handleUpdateStatus(lead.id, e.target.value as LeadInquiry['status'])}
                        className={`appearance-none text-[10px] font-bold uppercase pl-2.5 pr-6 py-1 rounded-full border outline-none cursor-pointer ${statusConfig.pill}`}
                      >
                        <option value="new" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">NEW</option>
                        <option value="contacted" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">CONTACTED</option>
                        <option value="demo_scheduled" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">DEMO</option>
                        <option value="converted" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">CONVERTED</option>
                        <option value="lost" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">LOST</option>
                      </select>
                      <ChevronDown className="w-3 h-3 text-current opacity-70 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {lead.notes && (
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 italic line-clamp-2 break-words">
                      &ldquo;{lead.notes}&rdquo;
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
                    <div className="flex items-center gap-2 min-w-0 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-[10px]">
                        {getSourceIcon(lead.source)}
                        <span>{lead.source}</span>
                      </span>
                      <span className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
                        {new Date(lead.submittedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={`https://wa.me/${cleanPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 transition"
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={`mailto:${lead.email}`}
                        onClick={() => handleCopy(lead.email, `email-${lead.id}`, 'Email')}
                        className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-white/5 text-purple-700 dark:text-purple-300 hover:bg-slate-200/80 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 transition"
                        title="Email"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => handleDeleteLead(lead.id, lead.name)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden md:block overflow-x-auto lg:overflow-x-visible purple-scrollbar">
            <table className="w-full min-w-[760px] lg:min-w-0 lg:table-fixed text-left text-xs">
              <thead className="bg-slate-100/80 dark:bg-white/[0.02] border-b border-slate-200/80 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3 pl-4 pr-2.5 whitespace-nowrap">Lead / Business</th>
                  <th className="py-3 px-2.5 whitespace-nowrap">Contact</th>
                  <th className="py-3 px-2 w-[104px] whitespace-nowrap">Source</th>
                  <th className="py-3 px-2 w-[112px] whitespace-nowrap">Status</th>
                  <th className="py-3 px-2.5 whitespace-nowrap">Inquiry Notes</th>
                  <th className="py-3 px-2 w-[68px] whitespace-nowrap">Date</th>
                  <th className="py-3 pl-2 pr-4 w-[94px] text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06] text-slate-700 dark:text-slate-300">
                {paginatedLeads.map((lead) => {
                  const cleanPhone = lead.phone.replace(/[^0-9]/g, '');
                  const statusConfig = getStatusBadgeStyle(lead.status);

                  return (
                    <tr
                      key={lead.id}
                      onClick={() => setSelectedLead(lead)}
                      className="hover:bg-purple-50/50 dark:hover:bg-white/[0.03] transition cursor-pointer group"
                    >
                      {/* Name & Business */}
                      <td className="py-3 pl-4 pr-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-purple-500/15 dark:bg-purple-600/30 border border-purple-500/30 dark:border-purple-400/40 flex items-center justify-center font-bold text-purple-700 dark:text-white shrink-0">
                            {lead.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors truncate">
                              {lead.name}
                            </div>
                            <div className="text-[11px] text-purple-700/90 dark:text-purple-300/80 flex items-center gap-1 min-w-0">
                              <Building2 className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                              <span className="truncate">{lead.businessName}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3 px-2.5 font-mono text-[11px]">
                        <div className="truncate">{lead.phone}</div>
                        <div className="text-slate-500 dark:text-slate-400 text-[10px] truncate">{lead.email}</div>
                      </td>

                      {/* Source */}
                      <td className="py-3 px-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-[10px] max-w-full">
                          {getSourceIcon(lead.source)}
                          <span className="truncate">{lead.source}</span>
                        </span>
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3 px-2 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="relative inline-block">
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              handleUpdateStatus(
                                lead.id,
                                e.target.value as LeadInquiry['status']
                              )
                            }
                            className={`appearance-none text-[10px] font-bold uppercase pl-2.5 pr-6 py-1 rounded-full border outline-none cursor-pointer ${statusConfig.pill}`}
                          >
                            <option value="new" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">NEW</option>
                            <option value="contacted" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">CONTACTED</option>
                            <option value="demo_scheduled" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">DEMO</option>
                            <option value="converted" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">CONVERTED</option>
                            <option value="lost" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">LOST</option>
                          </select>
                          <ChevronDown className="w-3 h-3 text-current opacity-70 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </td>

                      {/* Notes */}
                      <td className="py-3 px-2.5 truncate text-slate-700 dark:text-slate-300 italic">
                        &ldquo;{lead.notes}&rdquo;
                      </td>

                      {/* Date */}
                      <td className="py-3 px-2 text-slate-500 dark:text-slate-400 text-[11px] font-mono whitespace-nowrap">
                        {new Date(lead.submittedAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short'
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`https://wa.me/${cleanPhone}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 transition"
                            title="WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={`mailto:${lead.email}`}
                            onClick={() => handleCopy(lead.email, `email-${lead.id}`, 'Email')}
                            className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-white/5 text-purple-700 dark:text-purple-300 hover:bg-slate-200/80 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 transition"
                            title="Email"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => handleDeleteLead(lead.id, lead.name)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 8-per-page Pagination Bar */}
      {!loading && (
        <PaginationBar
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          itemLabel="leads"
        />
      )}
      </div>

      {/* Modal: Lead Detail Card (opens when clicking a list row) */}
      {selectedLead && (() => {
        const cleanPhone = selectedLead.phone.replace(/[^0-9]/g, '');
        const statusConfig = getStatusBadgeStyle(selectedLead.status);
        return (
          <div
            onClick={() => setSelectedLead(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-200 cursor-pointer overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#0a1329] border border-purple-500/30 shadow-2xl dark:shadow-[0_25px_60px_rgba(0,0,0,0.85),0_0_35px_rgba(125,54,250,0.22)] p-5 sm:p-6 cursor-default my-auto"
            >
              {/* Top Bar: Source Badge + Status Dropdown + Close */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 text-[11px] font-medium tracking-wide">
                  {getSourceIcon(selectedLead.source)}
                  <span>{selectedLead.source}</span>
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative">
                    <select
                      value={selectedLead.status}
                      onChange={(e) =>
                        handleUpdateStatus(
                          selectedLead.id,
                          e.target.value as LeadInquiry['status']
                        )
                      }
                      className={`appearance-none text-[10px] sm:text-[11px] font-bold tracking-wider uppercase pl-3 pr-7 py-1.5 rounded-full border outline-none cursor-pointer transition-all ${statusConfig.pill}`}
                    >
                      <option value="new" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">NEW</option>
                      <option value="contacted" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">CONTACTED</option>
                      <option value="demo_scheduled" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">DEMO SCHEDULED</option>
                      <option value="converted" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">CONVERTED</option>
                      <option value="lost" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">LOST</option>
                    </select>
                    <ChevronDown className="w-3 h-3 text-current opacity-70 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedLead(null)}
                    aria-label="Close lead details"
                    className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Customer / Merchant Profile */}
              <div className="flex items-start gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] border border-purple-400/40 flex items-center justify-center text-white text-lg font-bold shrink-0 shadow-md shadow-purple-950/30">
                  {selectedLead.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-snug break-words">
                      {selectedLead.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleDeleteLead(selectedLead.id, selectedLead.name)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition cursor-pointer shrink-0"
                      title="Delete Lead"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-purple-700 dark:text-purple-300 font-medium mt-0.5 truncate">
                    <Building2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span className="truncate">{selectedLead.businessName}</span>
                  </div>
                </div>
              </div>

              {/* Inquiry Notes Bubble */}
              <div className="mb-4 rounded-2xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] p-3.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <div className="flex items-start justify-between gap-2">
                  <p className="italic font-normal text-slate-800 dark:text-slate-200 break-words">
                    &ldquo;{selectedLead.notes}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteLead(selectedLead);
                      setEditNoteText(selectedLead.notes);
                    }}
                    className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-500/15 transition shrink-0 cursor-pointer"
                    title="Edit inquiry note"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Contact Badges (Phone & Email) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-5">
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060c1d]/90 border border-purple-500/20 text-slate-700 dark:text-slate-300">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="flex items-center gap-2 hover:text-slate-900 dark:hover:text-white transition truncate"
                  >
                    <Phone className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span className="font-mono text-slate-900 dark:text-white text-[11px] truncate">
                      {selectedLead.phone}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedLead.phone, `phone-${selectedLead.id}`, 'Phone')}
                    className="p-1 text-slate-500 hover:text-purple-700 dark:text-purple-300 transition cursor-pointer"
                  >
                    {copiedKey === `phone-${selectedLead.id}` ? (
                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060c1d]/90 border border-purple-500/20 text-slate-700 dark:text-slate-300">
                  <a
                    href={`mailto:${selectedLead.email}`}
                    onClick={() => handleCopy(selectedLead.email, `email-${selectedLead.id}`, 'Email')}
                    className="flex items-center gap-2 hover:text-slate-900 dark:hover:text-white transition truncate"
                  >
                    <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span className="text-[11px] truncate text-slate-800 dark:text-slate-200">
                      {selectedLead.email}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedLead.email, `email-${selectedLead.id}`, 'Email')}
                    className="p-1 text-slate-500 hover:text-purple-700 dark:text-purple-300 transition cursor-pointer"
                  >
                    {copiedKey === `email-${selectedLead.id}` ? (
                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                </div>
              </div>

              {/* Footer Bar: Submitted Time & Action Buttons */}
              <div className="pt-3.5 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {new Date(selectedLead.submittedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="p-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/80 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 transition"
                    title={`Call ${selectedLead.name}`}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href={`https://wa.me/${cleanPhone}?text=Namaste%20${encodeURIComponent(
                      selectedLead.name
                    )}%20Ji%2C%20thank%20you%20for%20contacting%20DhandaGrow.%20How%20can%20we%20help%20your%20business%20grow%3F`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 border border-emerald-500/35 flex items-center gap-1.5 transition whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={`mailto:${selectedLead.email}?subject=DhandaGrow%20Demo%20%26%20Consultation`}
                    onClick={() => handleCopy(selectedLead.email, `email-${selectedLead.id}`, 'Email')}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 flex items-center gap-1.5 transition whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>Email</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal: Add Inbound Lead */}
      {isAddModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-200 cursor-pointer overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-white/95 dark:bg-[#091226]/95 border border-purple-500/30 shadow-2xl dark:shadow-[0_25px_60px_rgba(0,0,0,0.85),0_0_35px_rgba(125,54,250,0.22)] p-6 sm:p-7 overflow-hidden cursor-default my-auto"
          >
            {/* Top ambient glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gradient-to-b from-purple-600/20 via-purple-600/5 to-transparent blur-2xl pointer-events-none" />

            <div className="relative z-10 flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] border border-purple-400/40 shadow-md shadow-purple-950/30 flex items-center justify-center text-white shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Add Inbound Lead
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5 leading-snug">
                    Record client inquiry from offline calls, referrals or campaigns
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleFillDemoData}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-xs font-medium transition cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                >
                  Auto-fill
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-white/10 transition cursor-pointer shrink-0"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateLead} className="relative z-10 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    Lead Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sunil Agarwal"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    Business / Shop Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Agarwal Sweets, Jaipur"
                    value={newBusinessName}
                    onChange={(e) => setNewBusinessName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +91 98290 11223"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal font-mono transition outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. sunil@agarwalsweets.in"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    Acquisition Source
                  </label>
                  <div className="relative">
                    <select
                      value={newSource}
                      onChange={(e) => setNewSource(e.target.value as LeadInquiry['source'])}
                      className="appearance-none w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 text-xs text-slate-900 dark:text-white outline-none cursor-pointer transition"
                    >
                      <option value="Website Landing" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Website Landing</option>
                      <option value="Pricing Inquiry" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Pricing Inquiry</option>
                      <option value="Direct Referral" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Direct Referral</option>
                      <option value="About Page" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">About Page</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    Initial Status
                  </label>
                  <div className="relative">
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as LeadInquiry['status'])}
                      className="appearance-none w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 text-xs text-slate-900 dark:text-white outline-none cursor-pointer transition"
                    >
                      <option value="new" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">NEW</option>
                      <option value="contacted" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">CONTACTED</option>
                      <option value="demo_scheduled" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">DEMO SCHEDULED</option>
                      <option value="converted" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">CONVERTED</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                  Inquiry Notes & Requirements
                </label>
                <textarea
                  rows={3}
                  placeholder="Details about customer's business model, catalog size or required features..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200/80 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-300 text-xs font-medium transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7d36fa] to-[#6a25e3] hover:from-[#6c2ee0] hover:to-[#5c1fd0] text-white text-xs font-semibold shadow-lg shadow-purple-950/50 transition cursor-pointer disabled:opacity-50 active:scale-95 flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Add Lead to CRM</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Inquiry Note */}
      {editingNoteLead && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingNoteLead(null);
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-200 cursor-pointer overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-white/95 dark:bg-[#091226]/95 border border-purple-500/30 shadow-[0_25px_60px_rgba(0,0,0,0.85),0_0_35px_rgba(125,54,250,0.22)] p-6 overflow-hidden cursor-default my-auto"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Edit Note for {editingNoteLead.name}
                </h3>
                <p className="text-xs text-purple-700/90 dark:text-purple-300/80 font-normal mt-0.5">
                  {editingNoteLead.businessName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingNoteLead(null)}
                className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <textarea
                rows={4}
                value={editNoteText}
                onChange={(e) => setEditNoteText(e.target.value)}
                placeholder="Update requirements, meeting summary, follow-up comments..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none resize-none"
              />

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingNoteLead(null)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-300 text-xs font-medium transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#7d36fa] hover:bg-[#6c2ee0] text-white text-xs font-semibold shadow-lg shadow-purple-950/40 transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
