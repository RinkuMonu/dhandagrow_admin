'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { cachedAdminFetch } from '@/lib/adminFetch';
import { PaginationBar } from '@/components/PaginationBar';
import {
  UserCheck,
  Search,
  Plus,
  Filter,
  Instagram,
  Youtube,
  Linkedin,
  MessageCircle,
  ExternalLink,
  TrendingUp,
  Users,
  Award,
  DollarSign,
  Phone,
  Mail,
  MapPin,
  X,
  CheckCircle2,
  ChevronDown,
  User,
  AtSign,
  Tag,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { InfluencerRecord } from '@/lib/types';

const INITIAL_INFLUENCERS: InfluencerRecord[] = [
  {
    id: 'inf-1',
    name: 'Pooja Sharma',
    handle: '@poojasharma_ethnic',
    platform: 'Instagram',
    category: 'Retail & Dukan',
    followers: '185K',
    engagementRate: '4.8%',
    location: 'Surat, Gujarat',
    status: 'Active',
    dealsClosed: 8,
    revenueGenerated: '₹3,40,000',
    contactEmail: 'pooja.collab@gmail.com',
    contactPhone: '+91 98251 44321',
  },
  {
    id: 'inf-2',
    name: 'Aman Verma',
    handle: '@delhifoodanddukan',
    platform: 'Instagram',
    category: 'Food & Cafe',
    followers: '320K',
    engagementRate: '6.2%',
    location: 'Delhi NCR',
    status: 'Active',
    dealsClosed: 12,
    revenueGenerated: '₹4,85,000',
    contactEmail: 'aman@delhifoodie.in',
    contactPhone: '+91 99110 55432',
  },
  {
    id: 'inf-3',
    name: 'Tech Vyapar Hindi',
    handle: '@techvyapar',
    platform: 'YouTube',
    category: 'Tech & AI',
    followers: '540K',
    engagementRate: '7.1%',
    location: 'Jaipur, Rajasthan',
    status: 'Negotiation',
    dealsClosed: 3,
    revenueGenerated: '₹1,20,000',
    contactEmail: 'business@techvyapar.com',
    contactPhone: '+91 94140 22319',
  },
  {
    id: 'inf-4',
    name: 'Vikram Rajput',
    handle: '@vikram_retailgrowth',
    platform: 'LinkedIn',
    category: 'Local Business',
    followers: '42K',
    engagementRate: '5.4%',
    location: 'Mumbai, Maharashtra',
    status: 'Active',
    dealsClosed: 5,
    revenueGenerated: '₹2,10,000',
    contactEmail: 'vikram@retailedge.co',
    contactPhone: '+91 98200 99881',
  },
  {
    id: 'inf-5',
    name: 'Ritu Khandelwal',
    handle: '@jaipurfashionwalk',
    platform: 'Instagram',
    category: 'Retail & Dukan',
    followers: '96K',
    engagementRate: '3.9%',
    location: 'Jaipur, Rajasthan',
    status: 'Outreach',
    dealsClosed: 0,
    revenueGenerated: '₹0',
    contactEmail: 'ritu@fashionwalk.in',
    contactPhone: '+91 97841 33210',
  },
  {
    id: 'inf-6',
    name: 'Harshita Rao',
    handle: '@bengalurubusinessbuzz',
    platform: 'Instagram',
    category: 'Local Business',
    followers: '210K',
    engagementRate: '5.1%',
    location: 'Bengaluru, Karnataka',
    status: 'Completed',
    dealsClosed: 6,
    revenueGenerated: '₹1,95,000',
    contactEmail: 'harshita@buzzblr.com',
    contactPhone: '+91 98450 77112',
  },
];

export default function InfluencersPage() {
  const [influencers, setInfluencers] = useState<InfluencerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ audienceReach: '0', attributedRevenue: '₹0' });
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New influencer form state
  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [newPlatform, setNewPlatform] = useState<InfluencerRecord['platform']>('Instagram');
  const [newCategory, setNewCategory] = useState<InfluencerRecord['category']>('Retail & Dukan');
  const [newFollowers, setNewFollowers] = useState('');
  const [newEngagement, setNewEngagement] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalOpen) {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen]);

  const [totalItems, setTotalItems] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const PAGE_SIZE = 9;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, platformFilter, statusFilter]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(PAGE_SIZE),
        });
        if (platformFilter !== 'all') params.set('platform', platformFilter);
        if (statusFilter !== 'all') params.set('status', statusFilter);
        if (debouncedSearch) params.set('search', debouncedSearch);

        const { cachedAdminFetch: _c, prefetchAdminFetch } = await import('@/lib/adminFetch');
        const data = await _c<{ influencers?: InfluencerRecord[]; total?: number; summary?: any }>(
          `/api/admin/influencers?${params.toString()}`,
          30000
        );
        if (!active || !data) return;
        if (Array.isArray(data.influencers)) {
          setInfluencers(data.influencers);
          const tot = typeof data.total === 'number' ? data.total : data.influencers.length;
          setTotalItems(tot);
          if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
            const nextParams = new URLSearchParams(params);
            nextParams.set('page', String(currentPage + 1));
            prefetchAdminFetch(`/api/admin/influencers?${nextParams.toString()}`, 30000);
          }
        }
        if (data.summary) setSummary(data.summary);
      } catch {
        // ignore network error
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [currentPage, debouncedSearch, platformFilter, statusFilter]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleStatusChange = async (id: string, newStatus: InfluencerRecord['status']) => {
    setInfluencers((prev) =>
      prev.map((inf) => (inf.id === id ? { ...inf, status: newStatus } : inf))
    );
    showToast(`Creator status updated to ${newStatus}`);
    try {
      await fetch('/api/admin/influencers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
    } catch {
      // ignore
    }
  };

  const handleAddInfluencer = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const nameToSave = newName.trim() || 'Ramesh Soni (Creator)';
    const rawHandle = newHandle.trim() || 'surat_vyapar';
    const handleToSave = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;

    let newCreator: InfluencerRecord = {
      id: `inf-${Date.now()}`,
      name: nameToSave,
      handle: handleToSave,
      platform: newPlatform,
      category: newCategory,
      followers: newFollowers.trim() || '150K',
      engagementRate: newEngagement.trim() || '5.2%',
      location: newLocation.trim() || 'Ahmedabad, Gujarat',
      status: 'Outreach',
      dealsClosed: 0,
      revenueGenerated: '₹0',
      contactEmail: newEmail.trim() || 'creator@domain.com',
      contactPhone: newPhone.trim() || '+91 98765 43210',
    };

    try {
      const res = await fetch('/api/admin/influencers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCreator),
      });
      const data = await res.json();
      if (res.ok && data.influencer) {
        newCreator = data.influencer;
      }
    } catch {
      // optimistic fallback
    }

    setInfluencers([newCreator, ...influencers]);
    setModalOpen(false);
    showToast(`Influencer "${nameToSave}" added successfully`);

    // Reset form
    setNewName('');
    setNewHandle('');
    setNewFollowers('');
    setNewEngagement('');
    setNewLocation('');
    setNewEmail('');
    setNewPhone('');
  };

  const fillDemoData = () => {
    setNewName('Kavita Patel');
    setNewHandle('@kavita_sarees');
    setNewPlatform('Instagram');
    setNewCategory('Retail & Dukan');
    setNewFollowers('240K');
    setNewEngagement('6.4%');
    setNewLocation('Surat, Gujarat');
    setNewEmail('kavita.collab@gmail.com');
    setNewPhone('+91 98250 88712');
    showToast('Demo creator data auto-filled');
  };

  const hasActiveFilters = searchQuery !== '' || platformFilter !== 'all' || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setPlatformFilter('all');
    setStatusFilter('all');
  };

  const filteredInfluencers = influencers;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedInfluencers = influencers;

  const getPlatformIcon = (platform: InfluencerRecord['platform']) => {
    switch (platform) {
      case 'Instagram':
        return <Instagram className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />;
      case 'YouTube':
        return <Youtube className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />;
      case 'LinkedIn':
        return <Linkedin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />;
      default:
        return <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    }
  };

  const activeCampaignsCount = influencers.filter((i) => i.status === 'Active').length;

  return (
    <div className="space-y-5 sm:space-y-6 max-w-7xl mx-auto pb-10">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#0e172f]/95 border border-purple-500/40 text-purple-700 dark:text-purple-200 text-xs font-medium shadow-[0_10px_30px_rgba(0,0,0,0.5),0_0_20px_rgba(168,85,247,0.25)] flex items-center gap-2.5 backdrop-blur-md animate-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] border border-purple-400/40 flex items-center justify-center shrink-0 text-white shadow-lg shadow-purple-950/40">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>Influencer Marketing & Creator Hub</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-normal leading-relaxed">
              Manage regional business influencers, affiliate onboarding and lead acquisition ROI
            </p>
          </div>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium text-white bg-[#7d36fa] hover:bg-[#6c2ee0] transition-all border border-purple-400/40 shadow-lg shadow-purple-950/40 hover:shadow-purple-900/60 cursor-pointer w-full sm:w-auto active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Influencer</span>
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1 */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white dark:from-[#0c1838]/85 via-slate-50 dark:via-[#0a1329]/90 to-slate-100 dark:to-[#081226] p-4 sm:p-5 border border-purple-500/25 hover:border-purple-400/50 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(125,54,250,0.2)] transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Creators Listed
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-white tracking-tight">
            {influencers.length}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-normal truncate">
            Active creator partners
          </div>
        </div>

        {/* Metric 2 */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white dark:from-[#0c1838]/85 via-slate-50 dark:via-[#0a1329]/90 to-slate-100 dark:to-[#081226] p-4 sm:p-5 border border-purple-500/25 hover:border-purple-400/50 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(125,54,250,0.2)] transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Active Campaigns
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-purple-600 dark:text-purple-400 tracking-tight">
            {activeCampaignsCount}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-normal truncate">
            Currently running promotions
          </div>
        </div>

        {/* Metric 3 */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white dark:from-[#0c1838]/85 via-slate-50 dark:via-[#0a1329]/90 to-slate-100 dark:to-[#081226] p-4 sm:p-5 border border-purple-500/25 hover:border-purple-400/50 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(125,54,250,0.2)] transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Audience Reach
            </span>
            <div className="w-7 h-7 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tracking-tight">
            {summary.audienceReach}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-normal truncate">
            Tier 2 & 3 Indian merchants
          </div>
        </div>

        {/* Metric 4 */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white dark:from-[#0c1838]/85 via-slate-50 dark:via-[#0a1329]/90 to-slate-100 dark:to-[#081226] p-4 sm:p-5 border border-purple-500/25 hover:border-purple-400/50 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(125,54,250,0.2)] transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Attributed Revenue
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-white tracking-tight">
            {summary.attributedRevenue}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-normal truncate">
            Direct subscription conversions
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-2xl bg-white/95 dark:bg-[#0a1329]/90 border border-purple-500/30 p-3.5 sm:p-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search input with Clear Icon */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-purple-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by creator name, @handle, city or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-normal outline-none transition-all"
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

        {/* Dropdowns + Filter Info */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full md:w-auto">
          {/* Platform Filter */}
          <div className="relative w-full sm:w-40">
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="appearance-none w-full pl-3 pr-8 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 hover:border-purple-500/40 text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-normal cursor-pointer outline-none transition-all"
            >
              <option value="all" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">All Platforms</option>
              <option value="instagram" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Instagram</option>
              <option value="youtube" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">YouTube</option>
              <option value="linkedin" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">LinkedIn</option>
              <option value="whatsapp" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">WhatsApp</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Status Filter */}
          <div className="relative w-full sm:w-40">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none w-full pl-3 pr-8 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 hover:border-purple-500/40 text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-normal cursor-pointer outline-none transition-all"
            >
              <option value="all" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">All Statuses</option>
              <option value="active" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Active</option>
              <option value="negotiation" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Negotiation</option>
              <option value="outreach" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Outreach</option>
              <option value="completed" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Completed</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Reset Filters Button if Active */}
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              title="Reset filters"
              className="col-span-2 sm:col-span-1 px-3 py-2.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs font-medium transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Filter Summary Bar */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
        <div>
          Showing <span className="font-semibold text-slate-900 dark:text-white">{filteredInfluencers.length}</span> of{' '}
          <span className="font-semibold text-slate-900 dark:text-white">{influencers.length}</span> creators
        </div>
      </div>

      {/* Influencers Cards Grid - Fully Responsive */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {loading ? (
          <div className="col-span-full rounded-2xl bg-white/95 dark:bg-[#0a1329]/80 border border-purple-500/30 p-12 text-center shadow-lg">
            <UserCheck className="w-10 h-10 text-purple-400/60 mx-auto mb-3 animate-pulse" />
            <p className="text-xs text-slate-500 dark:text-slate-400">Loading creators from SU_AI_Backend...</p>
          </div>
        ) : filteredInfluencers.length === 0 ? (
          <div className="col-span-full rounded-2xl bg-white/95 dark:bg-[#0a1329]/80 border border-purple-500/30 p-12 text-center shadow-lg">
            <UserCheck className="w-12 h-12 text-purple-400/50 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">No creators match your filter</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-sm mx-auto">
              We couldn&apos;t find any influencer matching your search query or filter selection.
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 px-4 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-700 dark:text-purple-300 border border-purple-500/40 text-xs font-medium transition cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          paginatedInfluencers.map((creator) => (
            <div
              key={creator.id}
              className="rounded-2xl bg-gradient-to-b from-white dark:from-[#0c1838]/85 via-slate-50 dark:via-[#0a1329]/90 to-slate-100 dark:to-[#081226] border border-purple-500/25 hover:border-purple-400/50 p-4 sm:p-5 flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.35)] hover:shadow-[0_0_25px_rgba(125,54,250,0.25)] transition-all duration-300 relative group"
            >
              <div>
                {/* Top Row: Avatar, Name, Handle & Status */}
                <div className="flex items-start justify-between gap-2.5 mb-3.5">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Avatar with Platform indicator */}
                    <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] flex items-center justify-center text-white text-base sm:text-lg font-bold shrink-0 border border-purple-400/40 shadow-md">
                      {creator.name.charAt(0)}
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/15 flex items-center justify-center shadow">
                        {getPlatformIcon(creator.platform)}
                      </div>
                    </div>

                    {/* Name & Handle - Spacious with no truncated overflow */}
                    <div className="min-w-0 flex-1">
                      <h3
                        className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white tracking-tight leading-snug truncate group-hover:text-purple-700 dark:group-hover:text-purple-700 dark:hover:text-purple-300 transition-colors"
                        title={creator.name}
                      >
                        {creator.name}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className="text-xs font-mono text-purple-700/90 dark:text-purple-300/80 truncate block"
                          title={creator.handle}
                        >
                          {creator.handle}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sleek Compact Status Pill Dropdown */}
                  <div className="relative shrink-0">
                    <select
                      value={creator.status}
                      onChange={(e) =>
                        handleStatusChange(creator.id, e.target.value as InfluencerRecord['status'])
                      }
                      className={`appearance-none text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider pl-2.5 pr-6 py-1 rounded-full border outline-none cursor-pointer transition-all ${
                        creator.status === 'Active'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/25 shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                          : creator.status === 'Negotiation'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/40 hover:bg-amber-500/25 shadow-[0_0_10px_rgba(245,158,11,0.15)]'
                          : creator.status === 'Outreach'
                          ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40 hover:bg-purple-500/25 shadow-[0_0_10px_rgba(168,85,247,0.15)]'
                          : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40 hover:bg-sky-500/25 shadow-[0_0_10px_rgba(14,165,233,0.15)]'
                      }`}
                    >
                      <option value="Active" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Active</option>
                      <option value="Negotiation" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Negotiation</option>
                      <option value="Outreach" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Outreach</option>
                      <option value="Completed" className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">Completed</option>
                    </select>
                    <ChevronDown className="w-3 h-3 text-current opacity-70 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Badges & Location Row */}
                <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500 dark:text-slate-400 mb-4">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/25 text-purple-700 dark:text-purple-300 text-[11px] font-medium">
                    <Tag className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                    <span>{creator.category}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3 h-3 text-purple-400/80" />
                    <span>{creator.location}</span>
                  </span>
                </div>
              </div>

              {/* Middle Metrics: Followers, Engagement, Revenue with Divider Lines */}
              <div className="grid grid-cols-3 gap-1 py-3 px-2 sm:px-3 rounded-xl bg-white/95 dark:bg-[#060c1d]/80 border border-purple-500/20 divide-x divide-slate-200 dark:divide-white/[0.08] text-center mb-4">
                <div className="px-1">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">
                    Followers
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                    {creator.followers}
                  </div>
                </div>
                <div className="px-1">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">
                    Eng. Rate
                  </div>
                  <div className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 font-mono">
                    {creator.engagementRate}
                  </div>
                </div>
                <div className="px-1">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">
                    Revenue
                  </div>
                  <div className="text-sm sm:text-base font-bold text-purple-700 dark:text-purple-300 mt-0.5 font-mono">
                    {creator.revenueGenerated}
                  </div>
                </div>
              </div>

              {/* Bottom Row: Contact Actions & Deals */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-white/[0.08] text-xs">
                {/* Contact Quick Buttons */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <a
                    href={`mailto:${creator.contactEmail}`}
                    onClick={() => {
                      navigator.clipboard?.writeText(creator.contactEmail).catch(() => {});
                      showToast(`Email copied: ${creator.contactEmail}`);
                    }}
                    title={`Email: ${creator.contactEmail}`}
                    className="w-8 h-8 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all hover:scale-105 active:scale-95"
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`https://wa.me/${creator.contactPhone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    title={`WhatsApp: ${creator.contactPhone}`}
                    className="w-8 h-8 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`tel:${creator.contactPhone.replace(/[^0-9]/g, '')}`}
                    title={`Call: ${creator.contactPhone}`}
                    className="w-8 h-8 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/25 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Deals Closed Pill */}
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300">
                  <Award className="w-3 h-3 text-purple-400/80" />
                  <span>{creator.dealsClosed} deals closed</span>
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 9-per-page Pagination Bar */}
      {!loading && (
        <PaginationBar
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          itemLabel="creators"
        />
      )}

      {/* Add Influencer Modal */}
      {modalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-200 cursor-pointer overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[92vh] flex flex-col rounded-3xl bg-white/95 dark:bg-[#091226]/95 border border-purple-500/30 shadow-[0_25px_60px_rgba(0,0,0,0.85),0_0_35px_rgba(125,54,250,0.22)] p-5 sm:p-7 overflow-hidden cursor-default my-auto"
          >
            {/* Ambient top glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gradient-to-b from-purple-600/20 via-purple-600/5 to-transparent blur-2xl pointer-events-none" />

            {/* Modal Header */}
            <div className="relative z-10 flex items-start justify-between gap-3 mb-5 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] border border-purple-400/40 shadow-lg shadow-purple-950/50 flex items-center justify-center text-white shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Add Influencer Partner
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5">
                    Record creator profile for regional marketing campaigns & affiliate tracking
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={fillDemoData}
                  className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-[11px] sm:text-xs font-medium transition cursor-pointer active:scale-95 whitespace-nowrap"
                >
                  Auto-fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer active:scale-95"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Form Scrollable Body */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddInfluencer();
              }}
              className="relative z-10 space-y-4 overflow-y-auto pr-1 flex-1 custom-scrollbar"
            >
              {/* Creator Name & Social Handle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    <User className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>Creator / Influencer Name</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Soni"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    <AtSign className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>Social Handle</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. @surat_vyapar"
                    value={newHandle}
                    onChange={(e) => setNewHandle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none font-mono"
                  />
                </div>
              </div>

              {/* Primary Platform Interactive Selector */}
              <div>
                <label className="block text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                  Primary Platform
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    {
                      id: 'Instagram',
                      icon: Instagram,
                      color: 'text-pink-400',
                      activeStyle:
                        'bg-pink-500/20 border-pink-500/60 text-white shadow-[0_0_12px_rgba(244,114,182,0.25)] ring-1 ring-pink-500/50',
                    },
                    {
                      id: 'YouTube',
                      icon: Youtube,
                      color: 'text-red-600 dark:text-red-400',
                      activeStyle:
                        'bg-red-500/20 border-red-500/60 text-white shadow-[0_0_12px_rgba(239,68,68,0.25)] ring-1 ring-red-500/50',
                    },
                    {
                      id: 'LinkedIn',
                      icon: Linkedin,
                      color: 'text-sky-600 dark:text-sky-400',
                      activeStyle:
                        'bg-sky-500/20 border-sky-500/60 text-white shadow-[0_0_12px_rgba(14,165,233,0.25)] ring-1 ring-sky-500/50',
                    },
                    {
                      id: 'WhatsApp',
                      icon: MessageCircle,
                      color: 'text-emerald-600 dark:text-emerald-400',
                      activeStyle:
                        'bg-emerald-500/20 border-emerald-500/60 text-white shadow-[0_0_12px_rgba(16,185,129,0.25)] ring-1 ring-emerald-500/50',
                    },
                  ].map((p) => {
                    const Icon = p.icon;
                    const active = newPlatform === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setNewPlatform(p.id as InfluencerRecord['platform'])}
                        className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs transition border cursor-pointer select-none active:scale-95 ${
                          active
                            ? p.activeStyle
                            : 'bg-slate-100/80 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] hover:border-slate-200/80 dark:hover:border-white/20 border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${p.color}`} />
                        <span className="font-medium">{p.id}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Niche Category Buttons */}
              <div>
                <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                  <Tag className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>Niche / Business Category</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    'Retail & Dukan',
                    'Local Business',
                    'Food & Cafe',
                    'Tech & AI',
                    'E-commerce',
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewCategory(cat as InfluencerRecord['category'])}
                      className={`px-3 py-1.5 rounded-xl text-xs transition border cursor-pointer select-none active:scale-95 ${
                        newCategory === cat
                          ? 'bg-purple-500/20 border-purple-500/60 text-purple-700 dark:text-purple-300 ring-1 ring-purple-500/40 shadow-sm'
                          : 'bg-slate-100/80 dark:bg-white/[0.03] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] hover:border-slate-200/80 dark:hover:border-white/20 border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Followers, Engagement Rate & City */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    <Users className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>Followers</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 150K"
                    value={newFollowers}
                    onChange={(e) => setNewFollowers(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Eng. Rate</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 5.2%"
                    value={newEngagement}
                    onChange={(e) => setNewEngagement(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>City / Region</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ahmedabad"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
              </div>

              {/* Contact Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>Contact Email</span>
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. creator@domain.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium mb-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Phone / WhatsApp</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus:bg-slate-100/80 dark:focus:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/80 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 transition font-medium cursor-pointer active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleAddInfluencer()}
                  className="px-6 py-2.5 rounded-full text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] transition border border-purple-400/40 shadow-lg shadow-purple-950/40 cursor-pointer flex items-center gap-2 active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Influencer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
