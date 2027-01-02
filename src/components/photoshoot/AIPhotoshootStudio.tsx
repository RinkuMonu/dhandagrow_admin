'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PaginationBar } from '@/components/PaginationBar';
import {
  Camera,
  User,
  Shirt,
  Image as ImageIcon,
  RotateCcw,
  CheckCircle2,
  X,
  Download,
  Eye,
  Trash2,
  Search,
  LayoutGrid,
  List,
  Sparkles,
} from 'lucide-react';

export type PhotoshootType = 'all' | 'ai_avatar' | 'virtual_tryon';

export interface AIPhotoshootStudioProps {
  initialType?: PhotoshootType;
}

export interface ClientPhotoshootItem {
  id: string;
  businessName: string;
  userName: string;
  userAvatar?: string;
  productName: string;
  productCategory: string;
  productRawImage: string;
  personImage?: string | null;
  garmentImage?: string | null;
  photoshootType: 'ai_avatar' | 'virtual_tryon';
  modelPoseOrBackdrop: string;
  promptDirectives: string;
  renderedOutputImage: string;
  status: 'Completed' | 'Processing' | 'Pending Review';
  createdAt: string;
  creditsUsed: number;
}

function StudioImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  iconClassName = 'w-6 h-6 text-purple-500/50 dark:text-purple-400/50',
}: {
  src?: string;
  alt: string;
  className?: string;
  iconClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-purple-950/30">
        <ImageIcon className={iconClassName} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function AIPhotoshootStudio({ initialType = 'all' }: AIPhotoshootStudioProps) {
  const pathname = usePathname();
  const [items, setItems] = useState<ClientPhotoshootItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<PhotoshootType>(initialType);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [businessFilter, setBusinessFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const [viewingItem, setViewingItem] = useState<ClientPhotoshootItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [totalItems, setTotalItems] = useState(0);
  const [apiBusinesses, setApiBusinesses] = useState<string[]>([]);
  const [apiStats, setApiStats] = useState<{
    totalSessions?: number;
    avatarCount?: number;
    tryonCount?: number;
    productCount?: number;
    completedCount?: number;
  } | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 12;

  useEffect(() => {
    if (pathname === '/dashboard/photoshoot/avatar') {
      setSelectedTypeFilter('ai_avatar');
    } else if (pathname === '/dashboard/photoshoot/product') {
      setSelectedTypeFilter('virtual_tryon');
    } else if (pathname === '/dashboard/photoshoot') {
      setSelectedTypeFilter('all');
    } else {
      setSelectedTypeFilter(initialType);
    }
  }, [pathname, initialType]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTypeFilter, businessFilter, statusFilter, debouncedSearch]);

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
        if (selectedTypeFilter !== 'all') params.set('photoshoot_type', selectedTypeFilter);
        if (businessFilter !== 'All') params.set('business', businessFilter);
        if (statusFilter !== 'All') params.set('status', statusFilter);
        if (debouncedSearch) params.set('search', debouncedSearch);

        const data = await cachedAdminFetch<{
          items?: ClientPhotoshootItem[];
          businesses?: string[];
          total?: number;
          stats?: {
            totalSessions?: number;
            avatarCount?: number;
            tryonCount?: number;
            productCount?: number;
            completedCount?: number;
          };
        }>(`/api/admin/photoshoot?${params.toString()}`, 30000);

        if (!active || !data) return;
        if (Array.isArray(data.items)) {
          setItems(data.items);
          const tot = typeof data.total === 'number' ? data.total : data.items.length;
          setTotalItems(tot);
          if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
            const nextParams = new URLSearchParams(params);
            nextParams.set('page', String(currentPage + 1));
            prefetchAdminFetch(`/api/admin/photoshoot?${nextParams.toString()}`, 30000);
          }
        }
        if (data.stats) setApiStats(data.stats);
        if (Array.isArray(data.businesses)) setApiBusinesses(data.businesses);
      } catch {
        // ignore network error
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [currentPage, selectedTypeFilter, businessFilter, statusFilter, debouncedSearch]);

  const allBusinesses = useMemo(() => {
    if (apiBusinesses.length > 0) return apiBusinesses;
    return Array.from(new Set(items.map((i) => i.businessName)));
  }, [apiBusinesses, items]);

  const totalCount = apiStats?.totalSessions ?? totalItems ?? items.length;
  const avatarCount = apiStats?.avatarCount ?? items.filter((i) => i.photoshootType === 'ai_avatar').length;
  const tryonCount =
    apiStats?.tryonCount ??
    apiStats?.productCount ??
    items.filter((i) => i.photoshootType === 'virtual_tryon').length;
  const completedCount = apiStats?.completedCount ?? items.filter((i) => i.status === 'Completed').length;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    const itemToDelete = items.find((i) => i.id === deletingId);
    try {
      const res = await fetch(`/api/admin/photoshoot?id=${encodeURIComponent(deletingId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
      setItems((prev) => prev.filter((i) => i.id !== deletingId));
      setTotalItems((prev) => Math.max(0, prev - 1));
      if (viewingItem?.id === deletingId) setViewingItem(null);
      showToast(`Deleted "${itemToDelete?.productName || 'item'}".`);
    } catch {
      showToast('Failed to delete item.');
    } finally {
      setDeletingId(null);
    }
  };

  const isAvatarView = selectedTypeFilter === 'ai_avatar';
  const isTryonView = selectedTypeFilter === 'virtual_tryon';

  const headerTitle = isAvatarView
    ? 'AI Avatar Studio'
    : isTryonView
      ? 'Virtual Try-On Studio'
      : 'AI Avatar & Virtual Try-On';

  const headerSubtitle = isAvatarView
    ? 'User-generated face-locked AI Avatar portraits and prompts.'
    : isTryonView
      ? 'User-generated apparel & outfit Virtual Try-On results.'
      : 'All user panel AI Avatar portraits and Virtual Try-On results in one place.';

  return (
    <div className="space-y-4 sm:space-y-5 pb-16 min-w-0">
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center gap-2.5 bg-slate-900 text-white px-4 py-2.5 rounded-xl border border-purple-500/40 shadow-xl text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      {/* Simple Header with Single Studio Switcher */}
      <div className="rounded-2xl bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-purple-500/25 px-4 sm:px-5 py-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>AI Avatar &amp; Try-On</span>
            <span>›</span>
            <span className="text-purple-700 dark:text-purple-300 font-medium">{headerTitle}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight break-words">
            {headerTitle}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">{headerSubtitle}</p>
        </div>

        {/* Single Clean Switcher */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap w-full lg:w-auto">
          <div className="flex flex-wrap sm:flex-nowrap items-center bg-slate-100 dark:bg-[#060c18] border border-slate-200 dark:border-white/10 rounded-xl p-1 flex-1 sm:flex-initial">
            <Link
              href="/dashboard/photoshoot/avatar"
              className={`flex-1 sm:flex-initial justify-center px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
                isAvatarView
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>AI Avatar</span>
            </Link>
            <Link
              href="/dashboard/photoshoot/product"
              className={`flex-1 sm:flex-initial justify-center px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
                isTryonView
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Shirt className="w-3.5 h-3.5 shrink-0" />
              <span>Virtual Try-On</span>
            </Link>
            <Link
              href="/dashboard/photoshoot"
              className={`flex-1 sm:flex-initial justify-center px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
                selectedTypeFilter === 'all'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span>All</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setBusinessFilter('All');
              setStatusFilter('All');
              showToast('Filters reset.');
            }}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#060c18] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            title="Reset Filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3 Simple KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-xl bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-purple-500/25 p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Generations
            </span>
            <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
              {totalCount}
            </p>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
              {completedCount} Completed
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-300 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-cyan-500/30 p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              AI Avatar
            </span>
            <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
              {avatarCount}
            </p>
            <span className="text-[11px] text-cyan-600 dark:text-cyan-400">
              Face-Locked Portraits
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-pink-500/30 p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Virtual Try-On
            </span>
            <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
              {tryonCount}
            </p>
            <span className="text-[11px] text-pink-600 dark:text-pink-400">
              Apparel & Outfit Try-On
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-pink-500/15 text-pink-600 dark:text-pink-300 flex items-center justify-center">
            <Shirt className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Simple Search, Filter & Grid/Table Toggle */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-white/10 rounded-xl p-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isAvatarView
                ? 'Search by prompt, user, or studio...'
                : isTryonView
                  ? 'Search by garment, user, or studio...'
                  : 'Search by prompt, garment, or user...'
            }
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060c18] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <select
            value={businessFilter}
            onChange={(e) => setBusinessFilter(e.target.value)}
            className="flex-1 sm:flex-initial min-w-[135px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060c18] border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="All">All Users / Studios</option>
            {allBusinesses.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial min-w-[120px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060c18] border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="All">All Status</option>
            <option value="Completed">Completed</option>
            <option value="Processing">Processing</option>
            <option value="Pending Review">Pending Review</option>
          </select>

          <div className="flex items-center bg-slate-100 dark:bg-[#060c18] border border-slate-200 dark:border-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3 bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-white/10 rounded-2xl">
          <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Loading generations...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-white/10 rounded-2xl space-y-2">
          <ImageIcon className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No {isAvatarView ? 'AI Avatar' : isTryonView ? 'Virtual Try-On' : ''} generations found
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generations created from the user panel will appear here automatically.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => {
            const isAvatar = item.photoshootType === 'ai_avatar';
            return (
              <div
                key={item.id}
                className={`group rounded-2xl bg-white dark:bg-[#0b1328] border overflow-hidden shadow-sm hover:shadow-md transition flex flex-col ${
                  isAvatar
                    ? 'border-slate-200 dark:border-cyan-500/25 hover:border-cyan-400/60'
                    : 'border-slate-200 dark:border-pink-500/25 hover:border-pink-400/60'
                }`}
              >
                {/* Image Preview */}
                <div
                  onClick={() => setViewingItem(item)}
                  className="relative aspect-[4/5] w-full bg-slate-100 dark:bg-[#060c18] overflow-hidden cursor-pointer"
                >
                  <StudioImage
                    src={item.renderedOutputImage}
                    alt={item.productName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold backdrop-blur-md border ${
                        isAvatar
                          ? 'bg-cyan-950/75 text-cyan-200 border-cyan-400/40'
                          : 'bg-pink-950/75 text-pink-200 border-pink-400/40'
                      }`}
                    >
                      {isAvatar ? <User className="w-2.5 h-2.5" /> : <Shirt className="w-2.5 h-2.5" />}
                      {isAvatar ? 'AI Avatar' : 'Virtual Try-On'}
                    </span>
                  </div>
                  <div className="absolute top-2.5 right-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/75 text-emerald-300 border border-emerald-400/30 backdrop-blur-md">
                      {item.status}
                    </span>
                  </div>
                  {(item.personImage || item.garmentImage) && (
                    <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/15">
                      {item.personImage && (
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/30">
                            <StudioImage src={item.personImage} alt="User input" />
                          </div>
                          <span className="text-[8px] text-slate-200 mt-0.5">User</span>
                        </div>
                      )}
                      {!isAvatar && item.garmentImage && (
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/30">
                            <StudioImage src={item.garmentImage} alt="Product input" />
                          </div>
                          <span className="text-[8px] text-slate-200 mt-0.5">Product</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Details */}
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      {isAvatar ? 'Prompt / Style' : 'Garment / Outfit'}
                    </span>
                    <p
                      title={item.productName}
                      className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2"
                    >
                      {item.productName}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-700 dark:text-slate-200 truncate">
                        {item.userName}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">{item.createdAt}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setViewingItem(item)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-purple-500/20 text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-300 transition cursor-pointer"
                        title="View"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(item.id)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-rose-500/20 text-slate-600 dark:text-slate-300 hover:text-rose-500 transition cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#060c18]">
                  <th className="py-3 px-4">Output</th>
                  <th className="py-3 px-4">
                    {isAvatarView ? 'Prompt / Style' : isTryonView ? 'Garment / Outfit' : 'Prompt / Garment'}
                  </th>
                  {!isAvatarView && !isTryonView && <th className="py-3 px-4">Type</th>}
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-xs">
                {items.map((item) => {
                  const isAvatar = item.photoshootType === 'ai_avatar';
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          {item.personImage && (
                            <div
                              onClick={() => setViewingItem(item)}
                              title="Uploaded User Photo"
                              className="w-9 h-11 rounded-md overflow-hidden bg-slate-100 dark:bg-[#060c18] border border-cyan-500/30 cursor-pointer shrink-0"
                            >
                              <StudioImage src={item.personImage} alt="User input" />
                            </div>
                          )}
                          {!isAvatar && item.garmentImage && (
                            <div
                              onClick={() => setViewingItem(item)}
                              title="Uploaded Product Photo"
                              className="w-9 h-11 rounded-md overflow-hidden bg-slate-100 dark:bg-[#060c18] border border-pink-500/30 cursor-pointer shrink-0"
                            >
                              <StudioImage src={item.garmentImage} alt="Product input" />
                            </div>
                          )}
                          <div
                            onClick={() => setViewingItem(item)}
                            title="Generated Output"
                            className="w-12 h-14 rounded-lg overflow-hidden bg-slate-100 dark:bg-[#060c18] border border-slate-200 dark:border-white/10 cursor-pointer shrink-0"
                          >
                            <StudioImage src={item.renderedOutputImage} alt={item.productName} />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <p className="font-medium text-slate-900 dark:text-white line-clamp-2">
                          {item.productName}
                        </p>
                      </td>
                      {!isAvatarView && !isTryonView && (
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              isAvatar
                                ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                                : 'bg-pink-500/15 text-pink-700 dark:text-pink-300'
                            }`}
                          >
                            {isAvatar ? 'AI Avatar' : 'Virtual Try-On'}
                          </span>
                        </td>
                      )}
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-800 dark:text-slate-200">{item.userName}</p>
                        <p className="text-[11px] text-slate-400">{item.businessName}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {item.createdAt}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingItem(item)}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-purple-500/20 text-slate-600 dark:text-slate-300 cursor-pointer"
                            title="View"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingId(item.id)}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-rose-500/20 text-slate-600 dark:text-slate-300 hover:text-rose-500 cursor-pointer"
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

      {totalItems > PAGE_SIZE && (
        <PaginationBar
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      )}

      {/* Simple Preview Modal */}
      {viewingItem && (
        <div
          onClick={() => setViewingItem(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-white/15 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    viewingItem.photoshootType === 'ai_avatar'
                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                      : 'bg-pink-500/15 text-pink-700 dark:text-pink-300'
                  }`}
                >
                  {viewingItem.photoshootType === 'ai_avatar' ? 'AI Avatar' : 'Virtual Try-On'}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{viewingItem.createdAt}</span>
              </div>
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Input vs Output Image Comparison */}
              <div
                className={`grid gap-3.5 ${
                  viewingItem.photoshootType === 'virtual_tryon' && viewingItem.personImage && viewingItem.garmentImage
                    ? 'grid-cols-1 sm:grid-cols-3'
                    : viewingItem.personImage || viewingItem.garmentImage
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-1 max-w-sm mx-auto'
                }`}
              >
                {viewingItem.personImage && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-cyan-600 dark:text-cyan-400 block">
                      Uploaded User Photo
                    </span>
                    <div className="aspect-[4/5] rounded-xl overflow-hidden bg-slate-100 dark:bg-[#060c18] border border-cyan-500/30">
                      <StudioImage src={viewingItem.personImage} alt="Uploaded user photo" />
                    </div>
                  </div>
                )}

                {viewingItem.photoshootType === 'virtual_tryon' && viewingItem.garmentImage && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-pink-600 dark:text-pink-400 block">
                      Uploaded Product / Outfit
                    </span>
                    <div className="aspect-[4/5] rounded-xl overflow-hidden bg-slate-100 dark:bg-[#060c18] border border-pink-500/30">
                      <StudioImage src={viewingItem.garmentImage} alt="Uploaded product photo" />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-purple-600 dark:text-purple-400 block">
                    {viewingItem.photoshootType === 'ai_avatar' ? 'Generated AI Avatar' : 'Generated Try-On Output'}
                  </span>
                  <div className="aspect-[4/5] rounded-xl overflow-hidden bg-slate-100 dark:bg-[#060c18] border border-purple-500/40">
                    <StudioImage src={viewingItem.renderedOutputImage} alt={viewingItem.productName} />
                  </div>
                </div>
              </div>

              {!viewingItem.personImage && !viewingItem.garmentImage && (
                <p className="text-[11px] text-slate-400 text-center">
                  Uploaded input images were not stored for this older generation. New generations will show input photos here.
                </p>
              )}

              {/* Details + Actions */}
              <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                    {viewingItem.photoshootType === 'ai_avatar' ? 'Prompt / Style' : 'Garment / Outfit'}
                  </span>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {viewingItem.productName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {viewingItem.userName} ({viewingItem.businessName}) ·{' '}
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">{viewingItem.status}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
                  <a
                    href={viewingItem.renderedOutputImage}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>Open / Download</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setDeletingId(viewingItem.id)}
                    className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-semibold transition cursor-pointer text-center"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div
          onClick={() => setDeletingId(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0b1328] border border-slate-200 dark:border-white/15 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Delete Generation?</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              This will permanently remove this generation record from the database.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
