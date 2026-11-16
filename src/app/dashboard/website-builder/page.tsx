'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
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
  Tag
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
  industry: 'Retail & Grocery' | 'Fashion & Apparel' | 'Food & Dining' | 'Jewellery & Luxury' | 'Electronics' | 'Services';
  templateName: string;
  themeColor: string;
  thumbnailUrl: string;
  pagesCount: number;
  monthlyVisitors: string;
  totalOrders: number;
  whatsAppNumber: string;
  status: 'Live' | 'Draft' | 'Maintenance' | 'Suspended';
  createdAt: string;
  lastUpdated: string;
}

const INITIAL_WEBSITES: ClientWebsite[] = [
  {
    id: 'ws-101',
    businessName: 'Dmart.Com',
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
    totalOrders: 1420,
    whatsAppNumber: '+91 98201 12345',
    status: 'Live',
    createdAt: '12 days ago',
    lastUpdated: '1 hour ago'
  },
  {
    id: 'ws-102',
    businessName: 'Surat Textiles Hub',
    userName: 'Rajesh Patel',
    userAvatar: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=100&auto=format&fit=crop&q=80',
    storeTitle: 'Surat Silk Saree & Lehenga Boutique',
    tagline: 'Direct Wholesale Banarasi & Designer Bridal Sarees',
    subdomain: 'surattextiles.dhandagrow.site',
    customDomain: 'surattextileshub.in',
    hasSSL: true,
    industry: 'Fashion & Apparel',
    templateName: 'Royal Ethnic Saree Boutique',
    themeColor: '#7d36fa',
    thumbnailUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&auto=format&fit=crop&q=80',
    pagesCount: 6,
    monthlyVisitors: '42.1K',
    totalOrders: 890,
    whatsAppNumber: '+91 98791 22334',
    status: 'Live',
    createdAt: '18 days ago',
    lastUpdated: '3 hours ago'
  },
  {
    id: 'ws-103',
    businessName: 'PXORA Official',
    userName: 'Vikram Mehta',
    userAvatar: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=100&auto=format&fit=crop&q=80',
    storeTitle: 'PXORA Heritage Kundan & Gold Jewels',
    tagline: 'Certified 24K Temple Gold & Polki Chokers',
    subdomain: 'pxorajewels.dhandagrow.site',
    customDomain: 'pxorafashion.com',
    hasSSL: true,
    industry: 'Jewellery & Luxury',
    templateName: 'Luxury Kundan & Gold Studio',
    themeColor: '#be32ff',
    thumbnailUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
    pagesCount: 7,
    monthlyVisitors: '38.4K',
    totalOrders: 512,
    whatsAppNumber: '+91 98210 99887',
    status: 'Live',
    createdAt: '22 days ago',
    lastUpdated: 'Yesterday'
  },
  {
    id: 'ws-104',
    businessName: 'Royal Confectionery',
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
    businessName: 'Urban Step Footwear',
    userName: 'Neha Gupta',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    storeTitle: 'Urban Step Streetwear & Sneaker Club',
    tagline: 'Limited Edition High-Tops & Casual Footwear',
    subdomain: 'urbanstep.dhandagrow.site',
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
    businessName: 'Modern Living Store',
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
    status: 'Maintenance',
    createdAt: '2 months ago',
    lastUpdated: '5 days ago'
  }
];

export default function WebsiteBuilderManagementPage() {
  const [websites, setWebsites] = useState<ClientWebsite[]>(INITIAL_WEBSITES);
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

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filtered Websites
  const filteredWebsites = useMemo(() => {
    return websites.filter((site) => {
      // Type pill filter
      if (typeFilter === 'Live' && site.status !== 'Live') return false;
      if (typeFilter === 'Draft' && site.status !== 'Draft') return false;

      // Industry filter
      if (industryFilter !== 'All' && site.industry !== industryFilter) return false;

      // Status dropdown filter
      if (statusFilter !== 'All' && site.status !== statusFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = site.storeTitle.toLowerCase().includes(q);
        const matchesBusiness = site.businessName.toLowerCase().includes(q);
        const matchesUser = site.userName.toLowerCase().includes(q);
        const matchesSub = site.subdomain.toLowerCase().includes(q);
        const matchesCustom = (site.customDomain || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesBusiness && !matchesUser && !matchesSub && !matchesCustom) {
          return false;
        }
      }
      return true;
    });
  }, [websites, typeFilter, industryFilter, statusFilter, searchQuery]);

  // Unique Industries
  const allIndustries = useMemo(() => {
    return Array.from(new Set(websites.map((w) => w.industry)));
  }, [websites]);

  // KPIs
  const totalCount = websites.length;
  const liveCount = websites.filter((w) => w.status === 'Live').length;
  const customDomainCount = websites.filter((w) => Boolean(w.customDomain)).length;

  // Handle Save Edit
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSite) return;

    setWebsites((prev) =>
      prev.map((site) => (site.id === editingSite.id ? { ...editingSite, lastUpdated: 'Just now' } : site))
    );
    setToastMessage(`Updated website settings for "${editingSite.storeTitle}" successfully.`);
    setEditingSite(null);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handle Deploy New Website
  const handleDeployNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deployTitle.trim() || !deploySubdomain.trim()) return;

    const newSite: ClientWebsite = {
      id: `ws-${Date.now()}`,
      businessName: deployBusiness,
      userName: deployBusiness === 'Dmart.Com' ? 'Radhakishan Damani' : 'Business Owner',
      storeTitle: deployTitle,
      tagline: 'Modern AI-Powered Storefront',
      subdomain: `${deploySubdomain.toLowerCase().replace(/[^a-z0-9-]/g, '')}.dhandagrow.site`,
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

    setWebsites((prev) => [newSite, ...prev]);
    setIsDeployModalOpen(false);
    setDeployTitle('');
    setDeploySubdomain('');
    setToastMessage(`🚀 Storefront "${newSite.storeTitle}" successfully deployed & published!`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Handle Delete
  const handleDelete = (id: string) => {
    const site = websites.find((w) => w.id === id);
    setWebsites((prev) => prev.filter((w) => w.id !== id));
    setDeletingId(null);
    setToastMessage(`Removed website "${site?.storeTitle || 'store'}".`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-roboto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0f1d3a] border border-purple-500/50 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span style={{ fontWeight: 300 }} className="font-light">{toastMessage}</span>
        </div>
      )}

      {/* Header Banner - Strict font-light (fontWeight: 300) per user specification */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-purple-950/40 via-[#0e172e] to-[#081226] border border-purple-500/30 px-6 sm:px-8 py-4 sm:py-5 shadow-[0_0_30px_rgba(125,54,250,0.15)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <span style={{ fontWeight: 300 }} className="text-slate-400 font-light !font-light">
                Digital Storefronts
              </span>
              <span className="text-slate-600">›</span>
              <span style={{ fontWeight: 300 }} className="text-purple-300 font-light !font-light flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-purple-400" />
                Website Builder Management
              </span>
              <span style={{ fontWeight: 300 }} className="bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2.5 py-0.5 rounded-full text-[10px] tracking-wide uppercase font-light !font-light">
                AI SITE ENGINE
              </span>
            </div>
            <h1
              style={{ fontWeight: 300 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-light !font-light text-white tracking-normal flex items-center gap-3"
            >
              Website Builder Management
            </h1>
            <p
              style={{ fontWeight: 300 }}
              className="text-slate-300 text-sm max-w-3xl leading-relaxed font-light !font-light"
            >
              Deploy, customize, monitor, and manage responsive AI-powered e-commerce storefronts, custom domains, and digital product catalogs for all registered merchants on DhandaGrow.
            </p>
          </div>

          {/* Right Action Button with Signature 4-Color Gradient */}
          <div className="flex items-center gap-3 sm:self-center shrink-0">
            <button
              onClick={() => setIsDeployModalOpen(true)}
              style={{
                background: SIGNATURE_GRADIENT,
                fontWeight: 300,
              }}
              className="px-7 py-3.5 rounded-2xl text-white text-sm font-light !font-light hover:brightness-110 shadow-xl shadow-purple-500/30 flex items-center justify-center gap-2.5 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span style={{ fontWeight: 300 }} className="font-light !font-light">
                Deploy New Website
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Overview Cards (Broad horizontally, short vertically per user preference) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="rounded-2xl bg-[#081226]/85 border border-purple-900/30 py-3.5 px-5 sm:px-6 shadow-md flex items-center justify-between">
          <div className="space-y-0.5">
            <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light uppercase tracking-wider block">
              Total Client Stores
            </span>
            <span style={{ fontWeight: 300 }} className="text-xl sm:text-2xl text-white font-light block">
              {totalCount}
            </span>
            <span style={{ fontWeight: 300 }} className="text-[11px] text-emerald-400 font-light block">
              100% Mobile Responsive
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-300">
            <Store className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-2xl bg-[#081226]/85 border border-purple-900/30 py-3.5 px-5 sm:px-6 shadow-md flex items-center justify-between">
          <div className="space-y-0.5">
            <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light uppercase tracking-wider block">
              Live & Published
            </span>
            <span style={{ fontWeight: 300 }} className="text-xl sm:text-2xl text-white font-light block">
              {liveCount}
            </span>
            <span style={{ fontWeight: 300 }} className="text-[11px] text-emerald-400 font-light block">
              99.98% Global Uptime
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-2xl bg-[#081226]/85 border border-purple-900/30 py-3.5 px-5 sm:px-6 shadow-md flex items-center justify-between">
          <div className="space-y-0.5">
            <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light uppercase tracking-wider block">
              Custom Domains
            </span>
            <span style={{ fontWeight: 300 }} className="text-xl sm:text-2xl text-white font-light block">
              {customDomainCount}
            </span>
            <span style={{ fontWeight: 300 }} className="text-[11px] text-purple-300 font-light block">
              Auto SSL & DNS Verified
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-300">
            <Globe className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="rounded-2xl bg-[#081226]/85 border border-purple-900/30 py-3.5 px-5 sm:px-6 shadow-md flex items-center justify-between">
          <div className="space-y-0.5">
            <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light uppercase tracking-wider block">
              Store Traffic
            </span>
            <span style={{ fontWeight: 300 }} className="text-xl sm:text-2xl text-white font-light block">
              184.2K
            </span>
            <span style={{ fontWeight: 300 }} className="text-[11px] text-emerald-400 font-light block">
              +18.4% This Month
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7d36fa] to-[#f0449b] flex items-center justify-center text-white">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar (Single Row, No Wrapping) */}
      <div className="rounded-3xl bg-[#0b1528] border border-white/10 p-4 sm:p-5 shadow-xl flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search website name, business, user, or domain..."
            className="w-full bg-[#081226] border border-white/10 rounded-2xl pl-11 pr-10 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/60 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap sm:flex-nowrap">
          {/* Type Pills */}
          <div className="flex items-center bg-[#081226] border border-white/10 rounded-2xl p-1 shrink-0">
            {(['All', 'Live', 'Draft'] as const).map((t) => {
              const isSelected = typeFilter === t;
              return (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-3.5 py-2 rounded-xl text-xs transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span style={{ fontWeight: 300 }} className="font-light">
                    {t === 'All' ? `All Stores (${websites.length})` : t === 'Live' ? `Live (${liveCount})` : 'Drafts'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Industry Filter */}
          <div className="relative shrink-0">
            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="appearance-none bg-[#081226] border border-white/10 hover:border-purple-500/40 text-slate-300 text-xs px-4 py-2.5 pr-8 rounded-2xl focus:outline-none focus:border-purple-500/60 transition cursor-pointer"
            >
              <option value="All">All Industries</option>
              {allIndustries.map((ind) => (
                <option key={ind} value={ind} className="bg-[#081226] text-white">
                  {ind}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Status Filter */}
          <div className="relative shrink-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none bg-[#081226] border border-white/10 hover:border-purple-500/40 text-slate-300 text-xs px-4 py-2.5 pr-8 rounded-2xl focus:outline-none focus:border-purple-500/60 transition cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Live">Live & Active</option>
              <option value="Draft">Draft</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Suspended">Suspended</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Client Websites Directory Table */}
      <div className="rounded-3xl bg-[#081226]/90 border border-purple-900/30 overflow-hidden shadow-xl">
        <div className="overflow-x-auto purple-scrollbar">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#060c18]/60 text-slate-400">
                <th className="py-3.5 px-4 font-light" style={{ fontWeight: 300 }}>Storefront & Thumbnail</th>
                <th className="py-3.5 px-4 font-light" style={{ fontWeight: 300 }}>Merchant & Owner</th>
                <th className="py-3.5 px-4 font-light" style={{ fontWeight: 300 }}>Live Domain & SSL</th>
                <th className="py-3.5 px-4 font-light" style={{ fontWeight: 300 }}>AI Template & Pages</th>
                <th className="py-3.5 px-4 font-light" style={{ fontWeight: 300 }}>Traffic & Orders</th>
                <th className="py-3.5 px-4 font-light" style={{ fontWeight: 300 }}>Status</th>
                <th className="py-3.5 px-4 font-light text-right" style={{ fontWeight: 300 }}>Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredWebsites.map((site) => (
                <tr key={site.id} className="hover:bg-purple-950/20 transition-colors group">
                  {/* Storefront & Thumbnail */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-14 h-12 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-[#060c18]">
                        <Image
                          src={site.thumbnailUrl}
                          alt={site.storeTitle}
                          fill
                          unoptimized
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="min-w-0 max-w-[200px]">
                        <span style={{ fontWeight: 300 }} className="text-white font-light block truncate text-xs sm:text-sm">
                          {site.storeTitle}
                        </span>
                        <span className="text-[10px] text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-full inline-block mt-0.5">
                          {site.industry}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Merchant & Owner */}
                  <td className="py-4 px-4">
                    <div className="space-y-0.5">
                      <span style={{ fontWeight: 300 }} className="text-slate-200 font-light block">
                        {site.businessName}
                      </span>
                      <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light block">
                        User: {site.userName}
                      </span>
                    </div>
                  </td>

                  {/* Live Domain & SSL */}
                  <td className="py-4 px-4 max-w-[200px]">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span style={{ fontWeight: 300 }} className="text-purple-300 font-light truncate block">
                          {site.subdomain}
                        </span>
                      </div>
                      {site.customDomain && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Globe className="w-3 h-3 text-purple-400 shrink-0" />
                          <span className="truncate">{site.customDomain}</span>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* AI Template & Pages */}
                  <td className="py-4 px-4">
                    <div className="space-y-0.5">
                      <span style={{ fontWeight: 300 }} className="text-slate-300 font-light block">
                        {site.templateName}
                      </span>
                      <span style={{ fontWeight: 300 }} className="text-[10px] text-slate-400 font-light block">
                        {site.pagesCount} Active Pages
                      </span>
                    </div>
                  </td>

                  {/* Traffic & Orders */}
                  <td className="py-4 px-4">
                    <div className="space-y-0.5">
                      <span style={{ fontWeight: 300 }} className="text-white font-light block">
                        {site.monthlyVisitors} visits
                      </span>
                      <span style={{ fontWeight: 300 }} className="text-[10px] text-emerald-400 font-light block">
                        {site.totalOrders} WhatsApp Orders
                      </span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-light ${
                        site.status === 'Live'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : site.status === 'Draft'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      <span style={{ fontWeight: 300 }}>{site.status}</span>
                    </span>
                  </td>

                  {/* Admin Actions */}
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Live Preview Button */}
                      <button
                        onClick={() => setPreviewingSite(site)}
                        className="p-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/30 text-purple-300 hover:text-white transition cursor-pointer"
                        title="Interactive Live Storefront Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {/* Edit Website Config */}
                      <button
                        onClick={() => setEditingSite({ ...site })}
                        className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white transition cursor-pointer"
                        title="Edit Website Settings"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* External Link */}
                      <a
                        href={`https://${site.customDomain || site.subdomain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white transition cursor-pointer"
                        title="Open Live Website"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      {/* Delete */}
                      <button
                        onClick={() => setDeletingId(site.id)}
                        className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 hover:text-rose-100 transition cursor-pointer"
                        title="Delete Website"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredWebsites.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <AlertCircle className="w-8 h-8 text-slate-500" />
                      <span style={{ fontWeight: 300 }} className="text-sm font-light">
                        No storefronts found matching your search filters.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MULTI-DEVICE LIVE PREVIEW DRAWER (Desktop / Tablet / Mobile) */}
      {previewingSite && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex justify-end animate-in fade-in">
          <div className="w-full max-w-5xl bg-[#081226] border-l border-purple-900/40 h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="p-5 border-b border-white/[0.08] flex items-center justify-between bg-[#060c18]">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-purple-400" />
                  <h3 style={{ fontWeight: 300 }} className="text-base sm:text-lg text-white font-light">
                    {previewingSite.storeTitle}
                  </h3>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full uppercase">
                    {previewingSite.status}
                  </span>
                </div>
                <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                  https://{previewingSite.customDomain || previewingSite.subdomain}
                </p>
              </div>

              {/* Device Selector Switcher */}
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-[#081226] border border-white/10 rounded-2xl p-1">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      previewDevice === 'desktop'
                        ? 'bg-[#7d36fa] text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Laptop className="w-3.5 h-3.5" />
                    <span style={{ fontWeight: 300 }} className="hidden sm:inline">Desktop</span>
                  </button>
                  <button
                    onClick={() => setPreviewDevice('tablet')}
                    className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      previewDevice === 'tablet'
                        ? 'bg-[#7d36fa] text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    <span style={{ fontWeight: 300 }} className="hidden sm:inline">Tablet</span>
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      previewDevice === 'mobile'
                        ? 'bg-[#7d36fa] text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span style={{ fontWeight: 300 }} className="hidden sm:inline">Mobile</span>
                  </button>
                </div>

                <button
                  onClick={() => setPreviewingSite(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Live Rendered Store Simulator Canvas */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#040812] flex items-start justify-center">
              <div
                className={`transition-all duration-300 rounded-3xl overflow-hidden border border-white/15 bg-white text-slate-900 shadow-2xl ${
                  previewDevice === 'desktop'
                    ? 'w-full max-w-4xl'
                    : previewDevice === 'tablet'
                    ? 'w-[720px]'
                    : 'w-[360px]'
                }`}
              >
                {/* Store Header Navigation */}
                <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Store className="w-5 h-5 text-emerald-400" />
                    <span className="font-medium text-sm truncate">{previewingSite.businessName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded text-[10px]">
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
                  <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[10px] tracking-wide uppercase inline-block mb-2 font-normal">
                    {previewingSite.industry}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-normal leading-tight max-w-xl">
                    {previewingSite.storeTitle}
                  </h2>
                  <p className="text-white/80 text-xs sm:text-sm mt-1 max-w-lg font-light">
                    {previewingSite.tagline}
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <button className="px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-normal shadow">
                      Explore Products
                    </button>
                    <button className="px-4 py-2 rounded-xl bg-white/15 text-white text-xs font-normal">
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
                          <span className="text-[10px] text-slate-400 line-through">{p.was}</span>
                        </div>
                      </div>
                      <button className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-normal flex items-center justify-center gap-1">
                        <span>WhatsApp Order</span>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Store Footer */}
                <div className="p-4 bg-slate-900 text-slate-400 text-xs flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-800">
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#081226] border border-purple-900/50 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
                  <Edit3 className="w-5 h-5 text-purple-300" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 300 }} className="text-lg text-white font-light">
                    Edit Storefront Configuration
                  </h3>
                  <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                    Modify domain, AI template, brand theme colors, and publication status.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingSite(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              {/* Title & Tagline */}
              <div className="space-y-1">
                <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                  Storefront Title
                </label>
                <input
                  type="text"
                  value={editingSite.storeTitle}
                  onChange={(e) => setEditingSite({ ...editingSite, storeTitle: e.target.value })}
                  className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
                  required
                />
              </div>

              <div className="space-y-1">
                <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                  Tagline / Catchphrase
                </label>
                <input
                  type="text"
                  value={editingSite.tagline}
                  onChange={(e) => setEditingSite({ ...editingSite, tagline: e.target.value })}
                  className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
                />
              </div>

              {/* Subdomain & Custom Domain */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                    DhandaGrow Subdomain
                  </label>
                  <input
                    type="text"
                    value={editingSite.subdomain}
                    onChange={(e) => setEditingSite({ ...editingSite, subdomain: e.target.value })}
                    className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                    Custom Domain (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingSite.customDomain || ''}
                    placeholder="e.g. yourbrand.com"
                    onChange={(e) => setEditingSite({ ...editingSite, customDomain: e.target.value })}
                    className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
                  />
                </div>
              </div>

              {/* Template & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                    AI Storefront Template
                  </label>
                  <select
                    value={editingSite.templateName}
                    onChange={(e) => setEditingSite({ ...editingSite, templateName: e.target.value })}
                    className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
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
                  <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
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
                    className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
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
                <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                  WhatsApp Orders Direct Contact
                </label>
                <input
                  type="text"
                  value={editingSite.whatsAppNumber}
                  onChange={(e) => setEditingSite({ ...editingSite, whatsAppNumber: e.target.value })}
                  className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
                />
              </div>

              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingSite(null)}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ background: SIGNATURE_GRADIENT, fontWeight: 300 }}
                  className="px-6 py-2.5 rounded-xl text-white text-xs hover:brightness-110 shadow-md font-light"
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#081226] border border-purple-900/50 rounded-3xl max-w-xl w-full p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7d36fa] to-[#f0449b] flex items-center justify-center text-white">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 300 }} className="text-lg text-white font-light">
                    Deploy AI Storefront for Client
                  </h3>
                  <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                    Create a responsive e-commerce storefront with WhatsApp checkout in seconds.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsDeployModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDeployNew} className="space-y-4">
              <div className="space-y-1">
                <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                  Client Business
                </label>
                <select
                  value={deployBusiness}
                  onChange={(e) => setDeployBusiness(e.target.value)}
                  className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
                >
                  <option value="Dmart.Com">Dmart.Com (Radhakishan Damani)</option>
                  <option value="Surat Textiles Hub">Surat Textiles Hub (Rajesh Patel)</option>
                  <option value="PXORA Official">PXORA Official (Vikram Mehta)</option>
                  <option value="Royal Confectionery">Royal Confectionery (Suresh Agrawal)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                  Storefront Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. DMart Ready Wholesale Market"
                  value={deployTitle}
                  onChange={(e) => setDeployTitle(e.target.value)}
                  className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
                  required
                />
              </div>

              <div className="space-y-1">
                <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                  Subdomain Name
                </label>
                <div className="flex items-center bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white">
                  <input
                    type="text"
                    placeholder="mybrand"
                    value={deploySubdomain}
                    onChange={(e) => setDeploySubdomain(e.target.value)}
                    className="flex-1 bg-transparent focus:outline-none text-white"
                    required
                  />
                  <span className="text-purple-300 font-mono">.dhandagrow.site</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                    AI Storefront Template
                  </label>
                  <select
                    value={deployTemplate}
                    onChange={(e) => setDeployTemplate(e.target.value)}
                    className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
                  >
                    <option value="Vyapar Supermarket Pro">Vyapar Supermarket Pro</option>
                    <option value="Royal Ethnic Saree Boutique">Royal Ethnic Saree Boutique</option>
                    <option value="Luxury Kundan & Gold Studio">Luxury Kundan & Gold Studio</option>
                    <option value="Artisan Sweets & Gourmet Catalog">Artisan Sweets & Gourmet Catalog</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
                    Industry Category
                  </label>
                  <select
                    value={deployIndustry}
                    onChange={(e) => setDeployIndustry(e.target.value as ClientWebsite['industry'])}
                    className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
                  >
                    <option value="Retail & Grocery">Retail & Grocery</option>
                    <option value="Fashion & Apparel">Fashion & Apparel</option>
                    <option value="Jewellery & Luxury">Jewellery & Luxury</option>
                    <option value="Food & Dining">Food & Dining</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsDeployModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ background: SIGNATURE_GRADIENT, fontWeight: 300 }}
                  className="px-6 py-2.5 rounded-xl text-white text-xs hover:brightness-110 shadow-md font-light"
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#081226] border border-rose-500/30 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 style={{ fontWeight: 300 }} className="text-lg text-white font-light">
                Delete Storefront?
              </h3>
              <p style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light leading-relaxed">
                Are you sure you want to permanently delete this client website? Custom domains and catalogs associated with this storefront will be unlinked.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-light shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

