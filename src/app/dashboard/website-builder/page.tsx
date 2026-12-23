'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { PaginationBar } from '@/components/PaginationBar';
import {
  Globe,
  Layout,
  Laptop,
  Smartphone,
  Tablet,
  ExternalLink,
  Eye,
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
  MoreVertical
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
  monthlyVisitors: string;
  totalOrders: number;
  whatsAppNumber: string;
  status: 'Live' | 'Draft' | 'Maintenance' | 'Suspended' | 'Deploying';
  createdAt: string;
  lastUpdated: string;
}

const INITIAL_WEBSITES: ClientWebsite[] = [
  {
    id: 'ws-101',
    businessName: 'dmart.com',
    userName: 'Radhakishan Damani',
    userAvatar: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&auto=format&fit=crop&q=80',
    storeTitle: 'DMart Ready Express Storefront',
    tagline: 'Wholesale Savings on Daily Grocery & Staples',
    subdomain: 'dmart-ready.dhandagrow.site',
    customDomain: 'dmartready.com',
    hasSSL: true,
    industry: 'Retail & Grocery',
    templateName: 'Vyapar Supermarket Pro',
    themeColor: '#059669',
    thumbnailUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80',
    pagesCount: 8,
    monthlyVisitors: '64.5K',
    totalOrders: 10,
    whatsAppNumber: '+91 98201 12345',
    status: 'Live',
    createdAt: '12 days ago',
    lastUpdated: '1 hour ago'
  },
  {
    id: 'ws-102',
    businessName: 'organicfresh.com',
    userName: 'Anita Patel',
    userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    storeTitle: 'Organic Fresh Storefront',
    tagline: 'Farm-Fresh Certified Organic Fruits & Veggies',
    subdomain: 'organic-fresh.dhandagrow.site',
    hasSSL: true,
    industry: 'Organic & Grocery',
    templateName: 'GreenFresh Theme',
    themeColor: '#10b981',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    isAvatarThumb: true,
    pagesCount: 5,
    monthlyVisitors: '21.2K',
    totalOrders: 340,
    whatsAppNumber: '+91 98791 22334',
    status: 'Live',
    createdAt: '18 days ago',
    lastUpdated: '3 hours ago'
  },
  {
    id: 'ws-103',
    businessName: 'electrohub.com',
    userName: 'Kabir Sen',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    storeTitle: 'Electro Hub Storefront',
    tagline: 'Next-Gen Smartwatches, Audio & Gadgets',
    subdomain: 'electro-hub.dhandagrow.site',
    hasSSL: true,
    industry: 'Electronics',
    templateName: 'CyberStore V2',
    themeColor: '#3b82f6',
    thumbnailUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
    pagesCount: 12,
    monthlyVisitors: '0',
    totalOrders: 0,
    whatsAppNumber: '+91 98210 99887',
    status: 'Deploying',
    createdAt: '22 days ago',
    lastUpdated: 'Just now'
  },
  {
    id: 'ws-104',
    businessName: 'royalsweets.com',
    userName: 'Suresh Agrawal',
    userAvatar: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=100&auto=format&fit=crop&q=80',
    storeTitle: 'Royal Sweets & Pure Ghee Mithai Box',
    tagline: 'Traditional Kaju Katli, Motichoor & Festive Hampers',
    subdomain: 'royalsweets.dhandagrow.site',
    customDomain: 'royalsweetsonline.com',
    hasSSL: true,
    industry: 'Food & Dining',
    templateName: 'Artisan Sweets & Gourmet Catalog',
    themeColor: '#f0449b',
    thumbnailUrl: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=600&auto=format&fit=crop&q=80',
    pagesCount: 5,
    monthlyVisitors: '24.9K',
    totalOrders: 670,
    whatsAppNumber: '+91 99112 33445',
    status: 'Live',
    createdAt: '1 month ago',
    lastUpdated: '2 days ago'
  },
  {
    id: 'ws-105',
    businessName: 'urbanstep.com',
    userName: 'Neha Gupta',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    storeTitle: 'Urban Step Streetwear & Sneaker Club',
    tagline: 'Limited Edition High-Tops & Casual Footwear',
    subdomain: 'urbanstep.dhandagrow.site',
    customDomain: 'urbanstepfootwear.in',
    hasSSL: true,
    industry: 'Fashion & Apparel',
    templateName: 'Modern Streetwear Store',
    themeColor: '#fc9a5d',
    thumbnailUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600&auto=format&fit=crop&q=80',
    pagesCount: 4,
    monthlyVisitors: '11.8K',
    totalOrders: 185,
    whatsAppNumber: '+91 98101 55667',
    status: 'Draft',
    createdAt: '3 days ago',
    lastUpdated: 'Yesterday'
  },
  {
    id: 'ws-106',
    businessName: 'modernliving.com',
    userName: 'Amit Sharma',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    storeTitle: 'Modern Living Teak Furnishings',
    tagline: 'Handcrafted Solid Wood Living & Bedroom Decor',
    subdomain: 'modernliving.dhandagrow.site',
    customDomain: 'modernlivinginteriors.in',
    hasSSL: true,
    industry: 'Services',
    templateName: 'Minimalist Interior & Living Catalog',
    themeColor: '#0284c7',
    thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    pagesCount: 6,
    monthlyVisitors: '9.2K',
    totalOrders: 64,
    whatsAppNumber: '+91 98330 44556',
    status: 'Live',
    createdAt: '2 months ago',
    lastUpdated: '5 days ago'
  }
];

export default function WebsiteBuilderManagementPage() {
  const [websites, setWebsites] = useState<ClientWebsite[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Live' | 'Draft'>('All');
  const [industryFilter, setIndustryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Preview State (multi-device preview drawer)
  const [previewingSite, setPreviewingSite] = useState<ClientWebsite | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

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
  const [apiStats, setApiStats] = useState<{ totalWebsites: number; liveCount: number; sslCount: number; totalOrders: number } | null>(null);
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

  // Unique Industries
  const allIndustries = useMemo(() => {
    return Array.from(new Set(websites.map((w) => w.industry)));
  }, [websites]);

  // KPIs
  const totalCount = apiStats?.totalWebsites ?? totalItems;
  const liveCount = apiStats?.liveCount ?? websites.filter((w) => w.status === 'Live').length;
  const customDomainCount = websites.filter((w) => Boolean(w.customDomain)).length;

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
              {websites.length}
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
              +12.5% This Month
            </span>
            <span className="text-slate-500 dark:text-slate-400 truncate">
              100% Responsive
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
              98.98% Global Uptime
            </span>
            <span className="text-slate-500 dark:text-slate-400 truncate">
              Active Edge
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
              Auto SSL &amp; DNS Verified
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
              184.2K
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
              -18.4% This Month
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
                  {t === 'All' ? `All Stores (${websites.length})` : t === 'Live' ? `Live (${liveCount})` : 'Drafts'}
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
        <div className="overflow-x-auto lg:overflow-x-visible purple-scrollbar w-full">
          <table className="min-w-[740px] lg:min-w-0 lg:table-fixed w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/90 dark:bg-[#080d19]/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                <th className="py-3.5 pl-4 pr-2.5 whitespace-nowrap">Storefront</th>
                <th className="py-3.5 px-2.5 w-[15%] whitespace-nowrap">Merchant</th>
                <th className="py-3.5 px-2.5 whitespace-nowrap">Domain &amp; SSL</th>
                <th className="py-3.5 px-2.5 w-[16%] whitespace-nowrap">Template</th>
                <th className="py-3.5 px-2.5 w-[11%] whitespace-nowrap">Traffic</th>
                <th className="py-3.5 px-2.5 w-[106px] whitespace-nowrap">Status</th>
                <th className="py-3.5 pl-2 pr-4 w-[78px] text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {paginatedWebsites.map((site) => {
                return (
                  <tr key={site.id} className="hover:bg-slate-100/80 dark:hover:bg-white/[0.02] transition-colors group">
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
                    <td className="py-3 pl-2 pr-4 text-right">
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
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/85 backdrop-blur-md flex justify-end animate-in fade-in">
          <div className="w-full max-w-5xl bg-white dark:bg-[#081226] border-l border-purple-900/40 h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#060c18]">
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <h3  className="text-sm sm:text-base lg:text-lg text-slate-900 dark:text-white font-bold truncate">
                    {previewingSite.storeTitle}
                  </h3>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full uppercase">
                    {previewingSite.status}
                  </span>
                </div>
                <p  className="text-xs text-slate-500 dark:text-slate-400 font-normal truncate">
                  https://{previewingSite.customDomain || previewingSite.subdomain}
                </p>
              </div>

              {/* Device Selector Switcher */}
              <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="flex items-center bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 rounded-2xl p-1 shrink-0">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      previewDevice === 'desktop'
                        ? 'bg-[#7d36fa] text-white shadow'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Laptop className="w-3.5 h-3.5" />
                    <span  className="hidden sm:inline">Desktop</span>
                  </button>
                  <button
                    onClick={() => setPreviewDevice('tablet')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      previewDevice === 'tablet'
                        ? 'bg-[#7d36fa] text-white shadow'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    <span  className="hidden sm:inline">Tablet</span>
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      previewDevice === 'mobile'
                        ? 'bg-[#7d36fa] text-white shadow'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span  className="hidden sm:inline">Mobile</span>
                  </button>
                </div>

                <button
                  onClick={() => setPreviewingSite(null)}
                  className="p-1.5 sm:p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Live Rendered Store Simulator Canvas */}
            <div className="flex-1 overflow-y-auto overflow-x-auto p-3 sm:p-6 bg-white dark:bg-[#040812] flex items-start justify-center">
              <div
                className={`transition-all duration-300 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/15 bg-white text-slate-900 shadow-2xl w-full ${
                  previewDevice === 'desktop'
                    ? 'max-w-4xl'
                    : previewDevice === 'tablet'
                    ? 'max-w-[720px]'
                    : 'max-w-[360px]'
                }`}
              >
                {/* Store Header Navigation */}
                <div className="bg-white dark:bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Store className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-medium text-sm truncate">{previewingSite.businessName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded text-[10px]">
                      WhatsApp Direct
                    </span>
                    <button className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-normal">
                      Chat to Order
                    </button>
                  </div>
                </div>

                {/* Hero Banner Section */}
                <div
                  className="p-6 sm:p-8 text-white relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${previewingSite.themeColor} 0%, #090e1f 100%)`
                  }}
                >
                  <span className="bg-slate-100/80 dark:bg-white/20 px-2.5 py-0.5 rounded-full text-[10px] tracking-wide uppercase inline-block mb-2 font-normal">
                    {previewingSite.industry}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-normal leading-tight max-w-xl">
                    {previewingSite.storeTitle}
                  </h2>
                  <p className="text-white/80 text-xs sm:text-sm mt-1 max-w-lg font-normal">
                    {previewingSite.tagline}
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <button className="px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-normal shadow">
                      Explore Products
                    </button>
                    <button className="px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/15 text-slate-900 dark:text-white text-xs font-normal">
                      Order via WhatsApp
                    </button>
                  </div>
                </div>

                {/* Categories Bar */}
                <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs text-slate-700">
                  <span className="font-normal text-slate-900 bg-white px-3 py-1 rounded-full border border-slate-300 shadow-sm shrink-0">
                    All Products
                  </span>
                  <span className="bg-white px-3 py-1 rounded-full border border-slate-200 shrink-0">Best Deals</span>
                  <span className="bg-white px-3 py-1 rounded-full border border-slate-200 shrink-0">New In Stock</span>
                  <span className="bg-white px-3 py-1 rounded-full border border-slate-200 shrink-0">Top Rated</span>
                </div>

                {/* Sample Products Grid */}
                <div className="p-6 grid grid-cols-2 sm:grid-cols-3 gap-4 bg-white">
                  {[
                    { title: 'Premium Festive Selection', price: '₹799', was: '₹1,299', tag: '38% OFF' },
                    { title: 'Wholesale Super Saver Pack', price: '₹1,499', was: '₹2,199', tag: 'Best Seller' },
                    { title: 'Artisan Crafted Specialty', price: '₹499', was: '₹749', tag: 'Fresh Arrival' }
                  ].map((p, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-2xl p-3 flex flex-col justify-between space-y-2">
                      <div className="aspect-square w-full rounded-xl bg-slate-100 overflow-hidden relative border border-slate-100">
                        <Image
                          src={previewingSite.thumbnailUrl}
                          alt={p.title}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                        <span className="absolute top-1.5 left-1.5 bg-rose-600 text-white text-[9px] px-1.5 py-0.5 rounded font-normal">
                          {p.tag}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-normal text-slate-800 line-clamp-1">{p.title}</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-normal text-slate-900">{p.price}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 line-through">{p.was}</span>
                        </div>
                      </div>
                      <button className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-normal flex items-center justify-center gap-1">
                        <span>WhatsApp Order</span>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Store Footer */}
                <div className="p-4 bg-white dark:bg-slate-900 text-slate-400 text-xs flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800">
                  <span>Powered by DhandaGrow AI Website Engine</span>
                  <span>WhatsApp: {previewingSite.whatsAppNumber}</span>
                </div>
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

          <button
            type="button"
            onClick={() => {
              setPreviewingSite(openActionMenu.site);
              setOpenActionMenu(null);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer font-medium"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Preview</span>
          </button>

          <a
            href={`https://${openActionMenu.site.customDomain || openActionMenu.site.subdomain}`}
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

