'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { PaginationBar } from '@/components/PaginationBar';
import { GeneratedWebsiteRenderer, GeneratedWebsiteData } from '@/components/GeneratedWebsiteRenderer';
import {
  Globe,
  Layout,
  Laptop,
  Smartphone,
  Tablet,
  ExternalLink,
  Edit3,
  Trash2,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  Clock,
  ArrowUpRight,
  Settings,
  Layers,
  Lock,
  RefreshCw,
  Copy,
  Check,
  ShoppingBag,
  Store,
  X,
  ChevronDown,
  Building2,
  User,
  Zap,
  Tag,
  MoreVertical,
  Loader2
} from 'lucide-react';

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

export interface ClientWebsite {
  id: string;
  businessName: string;
  userName: string;
  userAvatar?: string;
  storeTitle: string;
  tagline: string;
  subdomain: string;
  customDomain?: string;
  hasSSL: boolean;
  industry: 'Retail & Grocery' | 'Organic & Grocery' | 'Fashion & Apparel' | 'Food & Dining' | 'Jewellery & Luxury' | 'Electronics' | 'Services';
  templateName: string;
  themeColor: string;
  thumbnailUrl: string;
  isAvatarThumb?: boolean;
  pagesCount: number;
  pageNames?: string[];
  previewItems?: Array<{
    title: string;
    subtitle: string;
    price: string;
    tag: string;
    imageUrl: string;
  }>;
  monthlyVisitors: string;
  totalOrders: number;
  whatsAppNumber: string;
  status: 'Live' | 'Draft' | 'Maintenance' | 'Suspended' | 'Deploying';
  createdAt: string;
  lastUpdated: string;
}

export default function WebsiteBuilderManagementPage() {
  const [websites, setWebsites] = useState<ClientWebsite[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Live' | 'Draft'>('All');
  const [industryFilter, setIndustryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Preview State (multi-device preview drawer + live full project fetch)
  const [previewingSite, setPreviewingSite] = useState<ClientWebsite | null>(null);
  const [previewFullSite, setPreviewFullSite] = useState<GeneratedWebsiteData | null>(null);
  const [previewLoading, setPreviewLoading] = useState<boolean>(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const openSitePreview = async (site: ClientWebsite) => {
    setPreviewingSite(site);
    setPreviewFullSite(null);
    setPreviewLoading(true);
    setOpenActionMenu(null);
    try {
      const res = await fetch(`/api/admin/website-builder?id=${encodeURIComponent(site.id)}`);
      const json = await res.json();
      if (res.ok && json?.site) {
        setPreviewFullSite(json.site);
      }
    } catch {
      // Fallback handled in render below
    } finally {
      setPreviewLoading(false);
    }
  };

  // Edit Modal State
  const [editingSite, setEditingSite] = useState<ClientWebsite | null>(null);

  // Deploy New Website Modal
  const [isDeployModalOpen, setIsDeployModalOpen] = useState<boolean>(false);
  const [deployBusiness, setDeployBusiness] = useState<string>('Dmart.Com');
  const [deployTitle, setDeployTitle] = useState<string>('');
  const [deploySubdomain, setDeploySubdomain] = useState<string>('');
  const [deployTemplate, setDeployTemplate] = useState<string>('Vyapar Supermarket Pro');
  const [deployIndustry, setDeployIndustry] = useState<ClientWebsite['industry']>('Retail & Grocery');

  // Delete State
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Floating Action Menu
  const [openActionMenu, setOpenActionMenu] = useState<{
    site: ClientWebsite;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useEffect(() => {
    if (!openActionMenu) return;
    const close = () => setOpenActionMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenActionMenu(null);
    };
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [openActionMenu]);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [totalItems, setTotalItems] = useState(0);
  const [apiStats, setApiStats] = useState<{
    totalWebsites: number;
    liveCount: number;
    draftCount?: number;
    customDomainCount?: number;
    sslCount: number;
    totalOrders: number;
    totalTraffic?: string;
    recent30dCount?: number;
    industries?: string[];
  } | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 8;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [typeFilter, industryFilter, statusFilter, debouncedSearch]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const { cachedAdminFetch, prefetchAdminFetch } = await import('@/lib/adminFetch');
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(PAGE_SIZE),
        });
        const effectiveStatus = typeFilter === 'Live' ? 'Live' : typeFilter === 'Draft' ? 'Draft' : statusFilter;
        if (effectiveStatus !== 'All') params.set('status', effectiveStatus);
        if (industryFilter !== 'All') params.set('industry', industryFilter);
        if (debouncedSearch) params.set('search', debouncedSearch);

        const data = await cachedAdminFetch<{ websites?: any[]; total?: number; stats?: any }>(
          `/api/admin/website-builder?${params.toString()}`,
          30000
        );
        if (!active || !data) return;
        if (Array.isArray(data.websites)) {
          setWebsites(data.websites);
          const tot = typeof data.total === 'number' ? data.total : data.websites.length;
          setTotalItems(tot);
          if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
            const nextParams = new URLSearchParams(params);
            nextParams.set('page', String(currentPage + 1));
            prefetchAdminFetch(`/api/admin/website-builder?${nextParams.toString()}`, 30000);
          }
        }
        if (data.stats) setApiStats(data.stats);
      } catch {
        // ignore network error
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [currentPage, typeFilter, industryFilter, statusFilter, debouncedSearch]);

  // Server-paginated Websites
  const filteredWebsites = websites;

  // Unique Industries (prefer live full-DB list)
  const allIndustries = useMemo(() => {
    if (apiStats?.industries && apiStats.industries.length > 0) {
      return apiStats.industries;
    }
    return Array.from(new Set(websites.map((w) => w.industry)));
  }, [apiStats, websites]);

  // KPIs
  const totalCount = apiStats?.totalWebsites ?? totalItems;
  const liveCount = apiStats?.liveCount ?? websites.filter((w) => w.status === 'Live').length;
  const draftCount = apiStats?.draftCount ?? websites.filter((w) => w.status === 'Draft').length;
  const customDomainCount =
    apiStats?.customDomainCount ?? websites.filter((w) => Boolean(w.customDomain)).length;
  const sslCount = apiStats?.sslCount ?? websites.filter((w) => w.hasSSL).length;
  const totalTraffic = apiStats?.totalTraffic ?? '0';
  const recent30dCount = apiStats?.recent30dCount ?? 0;
  const totalOrdersCount = apiStats?.totalOrders ?? websites.reduce((s, w) => s + (w.totalOrders || 0), 0);
  const liveRate = totalCount > 0 ? Math.round((liveCount / totalCount) * 1000) / 10 : 0;

  // Handle Save Edit
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSite) return;

    try {
      await fetch('/api/admin/website-builder', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingSite),
      });
    } catch {
      // optimistic fallback
    }

    setWebsites((prev) =>
      prev.map((site) => (site.id === editingSite.id ? { ...editingSite, lastUpdated: 'Just now' } : site))
    );
    setToastMessage(`Updated website settings for "${editingSite.storeTitle}" successfully.`);
    setEditingSite(null);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handle Deploy New Website
  const handleDeployNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deployTitle.trim() || !deploySubdomain.trim()) return;

    const cleanSub = `${deploySubdomain.toLowerCase().replace(/[^a-z0-9-]/g, '')}.dhandagrow.site`;
    let createdSite: ClientWebsite = {
      id: `ws-${Date.now()}`,
      businessName: deployBusiness,
      userName: deployBusiness === 'Dmart.Com' ? 'Radhakishan Damani' : 'Business Owner',
      storeTitle: deployTitle,
      tagline: 'Modern AI-Powered Storefront',
      subdomain: cleanSub,
      hasSSL: true,
      industry: deployIndustry,
      templateName: deployTemplate,
      themeColor: '#7d36fa',
      thumbnailUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80',
      pagesCount: 5,
      monthlyVisitors: '0',
      totalOrders: 0,
      whatsAppNumber: '+91 98000 00000',
      status: 'Live',
      createdAt: 'Just now',
      lastUpdated: 'Just now'
    };

    try {
      const res = await fetch('/api/admin/website-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: deployBusiness,
          storeTitle: deployTitle,
          subdomain: cleanSub,
          industry: deployIndustry,
          templateName: deployTemplate,
        }),
      });
      const data = await res.json();
      if (res.ok && data.website) {
        createdSite = data.website;
      }
    } catch {
      // optimistic fallback
    }

    setWebsites((prev) => [createdSite, ...prev]);
    setTotalItems((prev) => prev + 1);
    setApiStats((prev) =>
      prev
        ? {
            ...prev,
            totalWebsites: prev.totalWebsites + 1,
            liveCount: createdSite.status === 'Live' ? prev.liveCount + 1 : prev.liveCount,
            draftCount: createdSite.status === 'Draft' ? (prev.draftCount ?? 0) + 1 : prev.draftCount,
            recent30dCount: (prev.recent30dCount ?? 0) + 1,
          }
        : prev
    );
    setIsDeployModalOpen(false);
    setDeployTitle('');
    setDeploySubdomain('');
    setToastMessage(`🚀 Storefront "${createdSite.storeTitle}" successfully deployed & published!`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Handle Delete
  const handleDelete = async (id: string) => {
    const site = websites.find((w) => w.id === id);
    try {
      await fetch(`/api/admin/website-builder?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // optimistic fallback
    }
    setWebsites((prev) => prev.filter((w) => w.id !== id));
    setTotalItems((prev) => Math.max(0, prev - 1));
    if (site) {
      setApiStats((prev) =>
        prev
          ? {
              ...prev,
              totalWebsites: Math.max(0, prev.totalWebsites - 1),
              liveCount: site.status === 'Live' ? Math.max(0, prev.liveCount - 1) : prev.liveCount,
              draftCount:
                site.status === 'Draft'
                  ? Math.max(0, (prev.draftCount ?? 0) - 1)
                  : prev.draftCount,
              sslCount: site.hasSSL ? Math.max(0, prev.sslCount - 1) : prev.sslCount,
            }
          : prev
      );
    }
    setDeletingId(null);
    setToastMessage(`Removed website "${site?.storeTitle || 'store'}".`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedWebsites = websites;

  return (
    <div className="space-y-5 sm:space-y-6 max-w-7xl mx-auto pb-16 font-roboto px-3 sm:px-4 lg:px-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md z-50 bg-white dark:bg-[#0f1d3a] border border-purple-500/50 text-slate-900 dark:text-white px-4 sm:px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span  className="font-normal">{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs flex-wrap">
            <span className="text-slate-500 dark:text-slate-400 font-normal whitespace-nowrap">Digital Storefronts</span>
            <span className="text-slate-600">›</span>
            <span className="text-purple-700 dark:text-purple-300 font-normal flex items-center gap-1.5 whitespace-nowrap">
              <Globe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              Website Builder Management
            </span>
            <span className="bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 px-2.5 py-0.5 rounded-full text-[10px] tracking-wider uppercase font-medium whitespace-nowrap">
              AI SITE ENGINE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white tracking-tight break-words">
            Website Builder Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-3xl leading-relaxed">
            Deploy, customize, monitor, and manage responsive AI-powered e-commerce storefronts, custom domains, and digital product catalogs for all registered merchants on DhandaGrow.
          </p>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Card 1: Total Client Stores */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1222] border border-purple-500/25 border-t-2 border-t-purple-500 p-4 sm:p-5 flex flex-col justify-between gap-3 relative overflow-hidden shadow-md hover:border-purple-500/50 transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider uppercase truncate">
              TOTAL CLIENT STORES
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-xs shrink-0">
              <Store className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-end justify-between gap-3">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-none">
              {totalCount}
            </span>
            <svg className="w-20 sm:w-24 h-7 text-purple-600 dark:text-purple-400 shrink-0" viewBox="0 0 80 28" fill="none">
              <defs>
                <linearGradient id="wbStoresGrad" x1="0" y1="0" x2="0" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#9333ea" stopOpacity="0.25" />
                  <stop offset="1" stopColor="#9333ea" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M2 22 C 16 24, 24 14, 38 16 C 50 18, 60 10, 78 5 L 78 28 L 2 28 Z" fill="url(#wbStoresGrad)" />
              <path d="M2 22 C 16 24, 24 14, 38 16 C 50 18, 60 10, 78 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2 text-[11px]">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold whitespace-nowrap">
              +{recent30dCount} This Month
            </span>
            <span className="text-slate-500 dark:text-slate-400 truncate">
              {draftCount} Drafts
            </span>
          </div>
        </div>

        {/* Card 2: Live & Published */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1222] border border-teal-500/25 border-t-2 border-t-teal-500 p-4 sm:p-5 flex flex-col justify-between gap-3 relative overflow-hidden shadow-md hover:border-teal-500/50 transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider uppercase truncate">
              LIVE &amp; PUBLISHED
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-600 dark:text-teal-400 shadow-xs shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-end justify-between gap-3">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-none">
              {liveCount}
            </span>
            <svg className="w-20 sm:w-24 h-7 text-teal-600 dark:text-teal-400 shrink-0" viewBox="0 0 80 28" fill="none">
              <defs>
                <linearGradient id="wbLiveGrad" x1="0" y1="0" x2="0" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0d9488" stopOpacity="0.25" />
                  <stop offset="1" stopColor="#0d9488" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M2 20 C 18 22, 28 17, 42 16 C 54 15, 64 11, 78 6 L 78 28 L 2 28 Z" fill="url(#wbLiveGrad)" />
              <path d="M2 20 C 18 22, 28 17, 42 16 C 54 15, 64 11, 78 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2 text-[11px]">
            <span className="text-teal-600 dark:text-teal-400 font-semibold whitespace-nowrap">
              {liveRate}% Publish Rate
            </span>
            <span className="text-slate-500 dark:text-slate-400 truncate">
              Active Storefronts
            </span>
          </div>
        </div>

        {/* Card 3: Custom Domains */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1222] border border-purple-500/25 border-t-2 border-t-purple-500 p-4 sm:p-5 flex flex-col justify-between gap-3 relative overflow-hidden shadow-md hover:border-purple-500/50 transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider uppercase truncate">
              CUSTOM DOMAINS
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-xs shrink-0">
              <Globe className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-end justify-between gap-3">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-none">
              {customDomainCount}
            </span>
            <svg className="w-20 sm:w-24 h-7 text-purple-600 dark:text-purple-400 shrink-0" viewBox="0 0 80 28" fill="none">
              <defs>
                <linearGradient id="wbDomainGrad" x1="0" y1="0" x2="0" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#9333ea" stopOpacity="0.25" />
                  <stop offset="1" stopColor="#9333ea" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M2 21 C 20 23, 30 18, 44 17 C 56 16, 66 11, 78 7 L 78 28 L 2 28 Z" fill="url(#wbDomainGrad)" />
              <path d="M2 21 C 20 23, 30 18, 44 17 C 56 16, 66 11, 78 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2 text-[11px]">
            <span className="text-purple-700 dark:text-purple-300 font-semibold whitespace-nowrap">
              {sslCount}/{totalCount} SSL Secured
            </span>
            <span className="text-slate-500 dark:text-slate-400 truncate">
              TLS Enabled
            </span>
          </div>
        </div>

        {/* Card 4: Store Traffic */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1222] border border-amber-500/25 border-t-2 border-t-amber-500 p-4 sm:p-5 flex flex-col justify-between gap-3 relative overflow-hidden shadow-md hover:border-amber-500/50 transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider uppercase truncate">
              STORE TRAFFIC
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[#d96821] dark:text-[#fc9a5d] shadow-xs shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-end justify-between gap-3">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-none">
              {totalTraffic}
            </span>
            <svg className="w-20 sm:w-24 h-7 text-amber-500 dark:text-[#fc9a5d] shrink-0" viewBox="0 0 80 28" fill="none">
              <defs>
                <linearGradient id="wbTrafficGrad" x1="0" y1="0" x2="0" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#f59e0b" stopOpacity="0.25" />
                  <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M2 22 C 18 17, 28 20, 42 18 C 54 16, 62 11, 78 14 L 78 28 L 2 28 Z" fill="url(#wbTrafficGrad)" />
              <path d="M2 22 C 18 17, 28 20, 42 18 C 54 16, 62 11, 78 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#d96821] dark:text-[#fc9a5d] font-semibold whitespace-nowrap">
              {totalOrdersCount} Total Orders
            </span>
            <span className="text-slate-500 dark:text-slate-400 truncate">
              Monthly Visits
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar (Responsive Layout) */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 sm:gap-4">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0 w-full">
          <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search website name, business, user, or domain..."
            className="w-full bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-white/10 rounded-full pl-11 pr-10 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-purple-500/50 transition shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Type Pills */}
          <div className="flex items-center bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-white/10 rounded-full p-1 overflow-x-auto purple-scrollbar shrink-0 justify-start sm:justify-center">
            {(['All', 'Live', 'Draft'] as const).map((t) => {
              const isSelected = typeFilter === t;
              return (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-normal whitespace-nowrap transition cursor-pointer shrink-0 ${isSelected
                      ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-500/30'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                  {t === 'All'
                    ? `All Stores (${totalCount})`
                    : t === 'Live'
                    ? `Live (${liveCount})`
                    : `Drafts (${draftCount})`}
                </button>
              );
            })}
          </div>

          {/* Dropdown Filters (Split 50-50 on mobile) */}
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            {/* Industry Filter */}
            <div className="relative flex-1 sm:flex-initial sm:w-auto">
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="w-full appearance-none bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-white/10 hover:border-purple-500/40 text-slate-700 dark:text-slate-300 text-xs px-4 py-2 pr-8 rounded-full focus:outline-none transition cursor-pointer"
              >
                <option value="All">All Industries</option>
                {allIndustries.map((ind) => (
                  <option key={ind} value={ind} className="bg-white dark:bg-[#0c1222] text-slate-900 dark:text-white">
                    {ind}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Status Filter */}
            <div className="relative flex-1 sm:flex-initial sm:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-white/10 hover:border-purple-500/40 text-slate-700 dark:text-slate-300 text-xs px-4 py-2 pr-8 rounded-full focus:outline-none transition cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Live">Live</option>
                <option value="Draft">Draft</option>
                <option value="Deploying">Deploying</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Suspended">Suspended</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Client Websites Directory Table */}
      <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200 dark:border-white/10 overflow-hidden shadow-xl">
        <div className="hidden md:block overflow-x-auto lg:overflow-x-visible purple-scrollbar">
          <table className="w-full min-w-[800px] lg:min-w-0 lg:table-fixed text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/90 dark:bg-[#080d19]/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                <th className="py-3.5 pl-4 pr-2.5 w-[24%] whitespace-nowrap">Storefront</th>
                <th className="py-3.5 px-2.5 w-[15%] whitespace-nowrap">Merchant</th>
                <th className="py-3.5 px-2.5 w-[19%] whitespace-nowrap">Domain &amp; SSL</th>
                <th className="py-3.5 px-2.5 w-[16%] whitespace-nowrap">Template</th>
                <th className="py-3.5 px-2.5 w-[10%] whitespace-nowrap">Traffic</th>
                <th className="py-3.5 px-2.5 w-[98px] whitespace-nowrap">Status</th>
                <th className="py-3.5 pl-2 pr-4 w-[68px] text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {paginatedWebsites.map((site) => {
                return (
                  <tr
                    key={site.id}
                    onClick={() => openSitePreview(site)}
                    className="hover:bg-purple-50/50 dark:hover:bg-white/[0.03] transition-colors group cursor-pointer"
                  >
                    {/* Storefront & Thumbnail */}
                    <td className="py-3 pl-4 pr-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {site.isAvatarThumb ? (
                          <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#08101e]">
                            <Image
                              src={site.thumbnailUrl}
                              alt={site.storeTitle}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="relative w-12 h-9 rounded-lg overflow-hidden shrink-0 border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#08101e]">
                            <Image
                              src={site.thumbnailUrl}
                              alt={site.storeTitle}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <span
                            title={site.storeTitle}
                            className="text-slate-900 dark:text-white font-semibold text-xs block truncate"
                          >
                            {site.storeTitle}
                          </span>
                          {site.industry === 'Retail & Grocery' && (
                            <span
                              title={site.industry}
                              className="inline-block max-w-full truncate text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-500/15 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 border border-purple-500/30"
                            >
                              {site.industry}
                            </span>
                          )}
                          {site.industry === 'Organic & Grocery' && (
                            <span
                              title={site.industry}
                              className="inline-block max-w-full truncate text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                            >
                              {site.industry}
                            </span>
                          )}
                          {site.industry === 'Electronics' && (
                            <span
                              title={site.industry}
                              className="inline-block max-w-full truncate text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-500/15 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-500/30"
                            >
                              {site.industry}
                            </span>
                          )}
                          {!['Retail & Grocery', 'Organic & Grocery', 'Electronics'].includes(site.industry) && (
                            <span
                              title={site.industry}
                              className="inline-block max-w-full truncate text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                            >
                              {site.industry}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Merchant & Owner */}
                    <td className="py-3 px-2.5">
                      <div className="space-y-0.5 min-w-0">
                        <span
                          title={site.businessName}
                          className="text-slate-900 dark:text-white font-semibold block text-xs truncate"
                        >
                          {site.businessName}
                        </span>
                        <span
                          title={site.userName}
                          className="text-slate-500 dark:text-slate-400 block text-[11px] truncate"
                        >
                          {site.userName}
                        </span>
                      </div>
                    </td>

                    {/* Live Domain & SSL */}
                    <td className="py-3 px-2.5">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 text-xs text-slate-900 dark:text-white min-w-0">
                          {site.hasSSL ? (
                            <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                          )}
                          <span title={site.subdomain} className="truncate">{site.subdomain}</span>
                        </div>
                        {site.customDomain && (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 min-w-0">
                            <Globe className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                            <span title={site.customDomain} className="truncate">{site.customDomain}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* AI Template & Pages */}
                    <td className="py-3 px-2.5">
                      <div className="space-y-0.5 min-w-0">
                        <span
                          title={site.templateName}
                          className="text-slate-900 dark:text-white font-semibold block text-xs truncate"
                        >
                          {site.templateName}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 block text-[11px] truncate">
                          {site.pagesCount} Active Pages
                        </span>
                      </div>
                    </td>

                    {/* Traffic & Orders */}
                    <td className="py-3 px-2.5">
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-slate-900 dark:text-white font-semibold block text-xs truncate">
                          {site.monthlyVisitors} visits
                        </span>
                        {site.totalOrders > 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400 text-[11px] font-medium block truncate">
                            +{site.totalOrders} orders
                          </span>
                        ) : null}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-2.5">
                      {site.status === 'Live' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          Live
                        </span>
                      )}
                      {site.status === 'Deploying' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                          Deploying
                        </span>
                      )}
                      {site.status === 'Draft' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" />
                          Draft
                        </span>
                      )}
                      {site.status !== 'Live' && site.status !== 'Deploying' && site.status !== 'Draft' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                          {site.status}
                        </span>
                      )}
                    </td>

                    {/* Actions: 3-dot dropdown trigger */}
                    <td className="py-3 pl-2 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openActionMenu?.site.id === site.id) {
                            setOpenActionMenu(null);
                            return;
                          }
                          const rect = e.currentTarget.getBoundingClientRect();
                          const menuWidth = 180;
                          const openUp = window.innerHeight - rect.bottom < 190;
                          setOpenActionMenu({
                            site,
                            top: openUp ? rect.top - 6 : rect.bottom + 6,
                            left: Math.max(
                              8,
                              Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
                            ),
                            openUp,
                          });
                        }}
                        className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-purple-500/15 hover:border-purple-500/40 text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-white transition cursor-pointer inline-flex items-center justify-center"
                        title="Storefront actions"
                        aria-label={`Actions for ${site.storeTitle}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredWebsites.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 dark:text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <AlertCircle className="w-8 h-8 text-slate-500" />
                      <span className="text-sm font-normal">
                        No storefronts found matching your search filters.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View (< md) - Zero Horizontal Scroll */}
        <div className="md:hidden divide-y divide-slate-200 dark:divide-white/[0.06]">
          {paginatedWebsites.map((site) => (
            <div
              key={site.id}
              onClick={() => openSitePreview(site)}
              className="p-3.5 space-y-2.5 hover:bg-purple-50/40 dark:hover:bg-white/[0.03] transition cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="relative w-11 h-9 rounded-lg overflow-hidden shrink-0 border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#08101e]">
                    <Image
                      src={site.thumbnailUrl}
                      alt={site.storeTitle}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {site.storeTitle}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {site.businessName} • {site.industry}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      site.status === 'Live'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                        : site.status === 'Deploying'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30'
                        : 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30'
                    }`}
                  >
                    {site.status}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (openActionMenu?.site.id === site.id) {
                        setOpenActionMenu(null);
                        return;
                      }
                      const rect = e.currentTarget.getBoundingClientRect();
                      const menuWidth = 180;
                      const openUp = window.innerHeight - rect.bottom < 190;
                      setOpenActionMenu({
                        site,
                        top: openUp ? rect.top - 6 : rect.bottom + 6,
                        left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)),
                        openUp,
                      });
                    }}
                    className="p-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 cursor-pointer"
                    aria-label={`Actions for ${site.storeTitle}`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400 pt-0.5">
                <span className="truncate max-w-[60%]">{site.templateName} ({site.pagesCount} pages)</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {site.monthlyVisitors} visits
                </span>
              </div>
            </div>
          ))}

          {filteredWebsites.length === 0 && (
            <div className="py-10 px-4 text-center text-slate-500 dark:text-slate-400">
              <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
              <span className="text-xs font-normal">
                No storefronts found matching your search filters.
              </span>
            </div>
          )}
        </div>

        {/* 8-per-page Pagination Bar */}
        {!loading && (
          <PaginationBar
            currentPage={safePage}
            totalItems={totalItems}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="storefronts"
            variant="inline"
            className="border-slate-200/80 dark:border-white/[0.06] bg-slate-100/80 dark:bg-white/[0.01]"
          />
        )}
      </div>

      {/* MULTI-DEVICE LIVE PREVIEW DRAWER (Desktop / Tablet / Mobile) */}
      {previewingSite && (
        <div
          onClick={() => {
            setPreviewingSite(null);
            setPreviewFullSite(null);
          }}
          className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/85 backdrop-blur-md flex justify-end animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl bg-white dark:bg-[#081226] sm:border-l border-purple-900/40 h-full flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="px-3.5 py-3 sm:px-5 sm:py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3 bg-white dark:bg-[#060c18] shrink-0">
              <div className="flex items-start justify-between gap-2 min-w-0 flex-1">
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <h3 className="text-sm sm:text-base lg:text-lg text-slate-900 dark:text-white font-bold break-words">
                      {previewingSite.storeTitle}
                    </h3>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full uppercase shrink-0">
                      {previewingSite.status}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-normal truncate">
                    {previewingSite.customDomain
                      ? `https://${previewingSite.customDomain}`
                      : `${previewingSite.businessName} • ${previewingSite.pagesCount} Generated Pages`}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setPreviewingSite(null);
                    setPreviewFullSite(null);
                  }}
                  aria-label="Close preview"
                  className="lg:hidden p-1.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Device Selector Switcher & Open Full Site */}
              <div className="flex items-center justify-between lg:justify-end gap-2 sm:gap-2.5 w-full lg:w-auto shrink-0 flex-wrap">
                <div className="flex items-center bg-slate-100/80 dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 rounded-2xl p-1 shrink-0">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      previewDevice === 'desktop'
                        ? 'bg-[#7d36fa] text-white shadow'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Laptop className="w-3.5 h-3.5" />
                    <span className="hidden xs:inline sm:inline">Desktop</span>
                  </button>
                  <button
                    onClick={() => setPreviewDevice('tablet')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      previewDevice === 'tablet'
                        ? 'bg-[#7d36fa] text-white shadow'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    <span className="hidden xs:inline sm:inline">Tablet</span>
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      previewDevice === 'mobile'
                        ? 'bg-[#7d36fa] text-white shadow'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="hidden xs:inline sm:inline">Mobile</span>
                  </button>
                </div>

                <a
                  href={`/site-preview/${encodeURIComponent(previewingSite.id)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs font-medium transition whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full Site</span>
                </a>

                <button
                  onClick={() => {
                    setPreviewingSite(null);
                    setPreviewFullSite(null);
                  }}
                  aria-label="Close preview"
                  className="hidden lg:inline-flex p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Live Rendered Store Simulator Canvas (Actual Generated Website from DB) */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-2.5 sm:p-5 bg-slate-100 dark:bg-[#040812] flex items-start justify-center">
              <div
                className={`transition-all duration-300 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/15 bg-white text-slate-900 shadow-2xl w-full ${
                  previewDevice === 'desktop'
                    ? 'max-w-5xl'
                    : previewDevice === 'tablet'
                    ? 'max-w-[720px]'
                    : 'max-w-[375px]'
                }`}
              >
                {previewLoading ? (
                  <div className="py-24 flex flex-col items-center justify-center gap-3 text-xs text-slate-500">
                    <Loader2 className="w-7 h-7 animate-spin text-purple-600" />
                    <span>Fetching generated website pages &amp; theme from database...</span>
                  </div>
                ) : (
                  <GeneratedWebsiteRenderer
                    compact
                    viewport={previewDevice}
                    siteData={
                      previewFullSite || {
                        id: previewingSite.id,
                        business_name: previewingSite.businessName,
                        business_category: previewingSite.industry,
                        status: previewingSite.status,
                        theme: { primary: previewingSite.themeColor },
                        pages: [
                          {
                            name: 'Home',
                            sections: [
                              {
                                type: 'hero',
                                title: previewingSite.storeTitle,
                                subtitle: previewingSite.tagline,
                                image_url: previewingSite.thumbnailUrl,
                              },
                            ],
                          },
                        ],
                      }
                    }
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT STOREFRONT CONFIGURATION MODAL */}
      {editingSite && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#081226] border border-purple-900/50 rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-7 space-y-4 sm:space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0">
                  <Edit3 className="w-4 h-4 sm:w-5 sm:h-5 text-purple-700 dark:text-purple-300" />
                </div>
                <div>
                  <h3  className="text-base sm:text-lg text-slate-900 dark:text-white font-bold">
                    Edit Storefront Configuration
                  </h3>
                  <p  className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-normal">
                    Modify domain, AI template, brand theme colors, and publication status.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingSite(null)}
                className="p-1.5 sm:p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 sm:space-y-4">
              {/* Title & Tagline */}
              <div className="space-y-1">
                <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                  Storefront Title
                </label>
                <input
                  type="text"
                  value={editingSite.storeTitle}
                  onChange={(e) => setEditingSite({ ...editingSite, storeTitle: e.target.value })}
                  className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                  required
                />
              </div>

              <div className="space-y-1">
                <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                  Tagline / Catchphrase
                </label>
                <input
                  type="text"
                  value={editingSite.tagline}
                  onChange={(e) => setEditingSite({ ...editingSite, tagline: e.target.value })}
                  className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                />
              </div>

              {/* Subdomain & Custom Domain */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                    DhandaGrow Subdomain
                  </label>
                  <input
                    type="text"
                    value={editingSite.subdomain}
                    onChange={(e) => setEditingSite({ ...editingSite, subdomain: e.target.value })}
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                    Custom Domain (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingSite.customDomain || ''}
                    placeholder="e.g. yourbrand.com"
                    onChange={(e) => setEditingSite({ ...editingSite, customDomain: e.target.value })}
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                  />
                </div>
              </div>

              {/* Template & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                    AI Storefront Template
                  </label>
                  <select
                    value={editingSite.templateName}
                    onChange={(e) => setEditingSite({ ...editingSite, templateName: e.target.value })}
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
                  >
                    <option value="Vyapar Supermarket Pro">Vyapar Supermarket Pro</option>
                    <option value="Royal Ethnic Saree Boutique">Royal Ethnic Saree Boutique</option>
                    <option value="Luxury Kundan & Gold Studio">Luxury Kundan & Gold Studio</option>
                    <option value="Artisan Sweets & Gourmet Catalog">Artisan Sweets & Gourmet Catalog</option>
                    <option value="Modern Streetwear Store">Modern Streetwear Store</option>
                    <option value="Minimalist Interior & Living Catalog">Minimalist Interior & Living Catalog</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                    Publication Status
                  </label>
                  <select
                    value={editingSite.status}
                    onChange={(e) =>
                      setEditingSite({
                        ...editingSite,
                        status: e.target.value as ClientWebsite['status']
                      })
                    }
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
                  >
                    <option value="Live">Live & Published</option>
                    <option value="Draft">Draft</option>
                    <option value="Maintenance">Maintenance Mode</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              {/* WhatsApp Checkout Phone */}
              <div className="space-y-1">
                <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                  WhatsApp Orders Direct Contact
                </label>
                <input
                  type="text"
                  value={editingSite.whatsAppNumber}
                  onChange={(e) => setEditingSite({ ...editingSite, whatsAppNumber: e.target.value })}
                  className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                />
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setEditingSite(null)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.05] hover:bg-slate-100/80 dark:hover:bg-white/[0.1] text-xs text-slate-700 dark:text-slate-300 transition text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ background: SIGNATURE_GRADIENT }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-white text-xs hover:brightness-110 shadow-md font-semibold transition text-center cursor-pointer"
                >
                  Save Storefront Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DEPLOY NEW STOREFRONT MODAL */}
      {isDeployModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#081226] border border-purple-900/50 rounded-2xl sm:rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-7 space-y-4 sm:space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#7d36fa] to-[#f0449b] flex items-center justify-center text-white shrink-0">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h3  className="text-base sm:text-lg text-slate-900 dark:text-white font-bold">
                    Deploy AI Storefront for Client
                  </h3>
                  <p  className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-normal">
                    Create a responsive e-commerce storefront with WhatsApp checkout in seconds.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsDeployModalOpen(false)}
                className="p-1.5 sm:p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDeployNew} className="space-y-3.5 sm:space-y-4">
              <div className="space-y-1">
                <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                  Client Business
                </label>
                <select
                  value={deployBusiness}
                  onChange={(e) => setDeployBusiness(e.target.value)}
                  className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
                >
                  <option value="Dmart.Com">Dmart.Com (Radhakishan Damani)</option>
                  <option value="Surat Textiles Hub">Surat Textiles Hub (Rajesh Patel)</option>
                  <option value="PXORA Official">PXORA Official (Vikram Mehta)</option>
                  <option value="Royal Confectionery">Royal Confectionery (Suresh Agrawal)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                  Storefront Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. DMart Ready Wholesale Market"
                  value={deployTitle}
                  onChange={(e) => setDeployTitle(e.target.value)}
                  className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                  required
                />
              </div>

              <div className="space-y-1">
                <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                  Subdomain Name
                </label>
                <div className="flex items-center bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white">
                  <input
                    type="text"
                    placeholder="mybrand"
                    value={deploySubdomain}
                    onChange={(e) => setDeploySubdomain(e.target.value)}
                    className="min-w-0 flex-1 bg-transparent focus:outline-none text-slate-900 dark:text-white truncate"
                    required
                  />
                  <span className="text-purple-700 dark:text-purple-300 font-mono shrink-0 pl-1 text-[11px] sm:text-xs">.dhandagrow.site</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                    AI Storefront Template
                  </label>
                  <select
                    value={deployTemplate}
                    onChange={(e) => setDeployTemplate(e.target.value)}
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
                  >
                    <option value="Vyapar Supermarket Pro">Vyapar Supermarket Pro</option>
                    <option value="Royal Ethnic Saree Boutique">Royal Ethnic Saree Boutique</option>
                    <option value="Luxury Kundan & Gold Studio">Luxury Kundan & Gold Studio</option>
                    <option value="Artisan Sweets & Gourmet Catalog">Artisan Sweets & Gourmet Catalog</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                    Industry Category
                  </label>
                  <select
                    value={deployIndustry}
                    onChange={(e) => setDeployIndustry(e.target.value as ClientWebsite['industry'])}
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
                  >
                    <option value="Retail & Grocery">Retail & Grocery</option>
                    <option value="Fashion & Apparel">Fashion & Apparel</option>
                    <option value="Jewellery & Luxury">Jewellery & Luxury</option>
                    <option value="Food & Dining">Food & Dining</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsDeployModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.05] hover:bg-slate-100/80 dark:hover:bg-white/[0.1] text-xs text-slate-700 dark:text-slate-300 transition text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ background: SIGNATURE_GRADIENT }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-white text-xs hover:brightness-110 shadow-md font-semibold transition text-center cursor-pointer"
                >
                  Deploy Storefront
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#081226] border border-rose-500/30 rounded-2xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <Trash2 className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>

            <div className="space-y-1">
              <h3  className="text-base sm:text-lg text-slate-900 dark:text-white font-bold">
                Delete Storefront?
              </h3>
              <p  className="text-xs text-slate-700 dark:text-slate-300 font-normal leading-relaxed">
                Are you sure you want to permanently delete this client website? Custom domains and catalogs associated with this storefront will be unlinked.
              </p>
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.06] hover:bg-slate-100/80 dark:hover:bg-white/[0.1] text-xs text-slate-700 dark:text-slate-300 transition text-center cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-normal shadow-lg shadow-rose-600/30 transition text-center cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating 3-Dot Storefront Action Menu */}
      {openActionMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            top: openActionMenu.top,
            left: openActionMenu.left,
            transform: openActionMenu.openUp ? 'translateY(-100%)' : undefined,
          }}
          className="fixed z-[80] w-44 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-purple-500/35 shadow-xl py-1.5 text-xs"
        >
          <button
            type="button"
            onClick={() => {
              setEditingSite({ ...openActionMenu.site });
              setOpenActionMenu(null);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-500/15 transition cursor-pointer font-medium"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Site</span>
          </button>

          <a
            href={
              openActionMenu.site.customDomain
                ? `https://${openActionMenu.site.customDomain}`
                : `/site-preview/${encodeURIComponent(openActionMenu.site.id)}`
            }
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpenActionMenu(null)}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer font-medium"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Live Store</span>
          </a>

          <div className="my-1 border-t border-slate-200/80 dark:border-white/10" />

          <button
            type="button"
            onClick={() => {
              setDeletingId(openActionMenu.site.id);
              setOpenActionMenu(null);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition cursor-pointer font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Store</span>
          </button>
        </div>
      )}
    </div>
  );
}

