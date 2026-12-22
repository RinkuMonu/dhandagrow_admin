'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { cachedAdminFetch, prefetchAdminFetch } from '@/lib/adminFetch';
import { PaginationBar } from '@/components/PaginationBar';
import {
  FileText,
  Plus,
  Eye,
  Trash2,
  Calendar,
  Clock,
  CheckCircle2,
  X,
  BookOpen,
  Search,
  Filter,
  Sparkles,
  TrendingUp,
  LayoutGrid,
  List,
  Edit3,
  ExternalLink,
  Share2,
  ArrowRight,
  ArrowUpRight,
  Tag,
  User,
  Image as ImageIcon,
  Check,
  AlertCircle,
  RefreshCw,
  Globe,
  Sliders,
  Monitor,
  Radio,
  Users,
} from 'lucide-react';
import { BlogPost } from '@/lib/types';
import { getSafeAvatarUrl } from '@/lib/userMapper';

const CATEGORIES = [
  'All',
  'AI Marketing',
  'Fashion & Retail',
  'Local SEO',
  'E-Commerce',
  'Business Growth'
];

export default function BlogCMSPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    drafts: 0,
    total_views: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [readingPost, setReadingPost] = useState<BlogPost | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'Business Growth',
    cover_image: '',
    excerpt: '',
    content: '',
    author: 'DhandaGrow Editorial',
    author_role: 'Growth Specialist',
    read_time: '5 min read',
    tags: '',
    published: true,
    featured: false
  });

  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const [totalItems, setTotalItems] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const PAGE_SIZE = 9;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, statusFilter, debouncedSearch]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });
      if (categoryFilter !== 'All') params.set('category', categoryFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);

      const data = await cachedAdminFetch<{ posts?: BlogPost[]; total?: number; stats?: any }>(
        `/api/admin/blog?${params.toString()}`,
        30000
      );
      if (data) {
        setPosts(data.posts || []);
        const totalVal = typeof data.total === 'number' ? data.total : (data.posts || []).length;
        setTotalItems(totalVal);
        if (data.stats) {
          setStats(data.stats);
        }
        if (currentPage * PAGE_SIZE < totalVal) {
          const nextParams = new URLSearchParams(params);
          nextParams.set('page', String(currentPage + 1));
          prefetchAdminFetch(`/api/admin/blog?${nextParams.toString()}`, 30000);
        }
      }
    } catch (err) {
      console.error('Failed to fetch blog posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [currentPage, categoryFilter, statusFilter, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPosts = posts;

  // Auto-generate slug from title
  const handleTitleChange = (val: string) => {
    const slug = val
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s-]+/g, '-')
      .trim();

    setFormData((prev) => ({
      ...prev,
      title: val,
      slug: prev.slug === '' || prev.slug === makeSlug(prev.title) ? slug : prev.slug
    }));
  };

  const makeSlug = (val: string) =>
    val
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s-]+/g, '-')
      .trim();

  // Open Edit Modal
  const handleOpenEdit = (post: BlogPost) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      slug: post.slug,
      category: post.category || 'Business Growth',
      cover_image: post.coverImage || post.cover_image || '',
      excerpt: post.excerpt,
      content: post.content,
      author: post.author,
      author_role: post.authorRole || post.author_role || 'Growth Specialist',
      read_time: post.readTime || post.read_time || '5 min read',
      tags: Array.isArray(post.tags) ? post.tags.join(', ') : '',
      published: post.published,
      featured: Boolean(post.featured)
    });
    setShowAddModal(true);
  };

  // Save (Create or Update)
  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...formData,
        tags: formData.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      };

      if (editingPost) {
        // Update
        const res = await fetch('/api/admin/blog', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingPost.id, ...payload })
        });

        if (res.ok) {
          showToast('Article updated successfully!');
          setShowAddModal(false);
          setEditingPost(null);
          resetForm();
          fetchPosts();
        } else {
          showToast('Error updating article. Please try again.');
        }
      } else {
        // Create
        const res = await fetch('/api/admin/blog', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast('New article published to CMS!');
          setShowAddModal(false);
          resetForm();
          fetchPosts();
        } else {
          showToast('Error saving article. Please check fields.');
        }
      }
    } catch (err) {
      console.error(err);
      showToast('An unexpected error occurred');
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      slug: '',
      category: 'Business Growth',
      cover_image: '',
      excerpt: '',
      content: '',
      author: 'DhandaGrow Editorial',
      author_role: 'Growth Specialist',
      read_time: '5 min read',
      tags: '',
      published: true,
      featured: false
    });
  };

  // Toggle Published/Draft Status
  const handleToggleStatus = async (post: BlogPost, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setTogglingId(post.id);

    try {
      const res = await fetch(`/api/admin/blog?id=${post.id}`, {
        method: 'PATCH'
      });
      if (res.ok) {
        const data = await res.json();
        setPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, published: data.published } : p))
        );
        showToast(`Article marked as ${data.published ? 'Published' : 'Draft'}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTogglingId(null);
    }
  };

  // Delete Post
  const handleDeletePost = async () => {
    if (!deletingPostId) return;
    try {
      const res = await fetch(`/api/admin/blog?id=${deletingPostId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.id !== deletingPostId));
        showToast('Article deleted successfully');
        setDeletingPostId(null);
        if (readingPost?.id === deletingPostId) {
          setReadingPost(null);
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete post');
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-900/90 to-slate-900/95 border border-purple-500/40 text-white shadow-2xl backdrop-blur-md animate-in slide-in-from-top-4 duration-200">
          <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 animate-spin" />
          <span className="text-xs font-medium tracking-wide">{toastMessage}</span>
        </div>
      )}

      {/* Hero Header Card - #081226 Solid Background with Pure White Text & Purple Border Button */}
      <div 
              className="rounded-2xl sm:rounded-3xl border border-purple-500/35 px-5 sm:px-8 py-5 sm:py-6 shadow-[0_0_35px_rgba(125,54,250,0.15)] flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden"
      >
        {/* Left Hero Content */}
        <div className="space-y-2 relative z-10">
          {/* Pill Tag */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs">
            <Monitor className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span  className="font-normal text-slate-900 dark:text-white tracking-wide">DHANDAGROW BLOG &amp; CONTENT ENGINE</span>
          </div>

          {/* Title - Single Line & Pure White */}
          <h1 
              className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold tracking-wide whitespace-nowrap"
          >
            Blog &amp; Content Management
          </h1>

          {/* Subtitle */}
          <p 
              className="text-xs sm:text-sm text-slate-600 dark:text-white/90 font-normal max-w-2xl leading-relaxed"
          >
            Create, publish, and manage SEO-optimized guides, retail strategies, and AI automation tutorials directly across the live DhandaGrow portal.
          </p>
        </div>

        {/* Action Buttons: Refresh + New Article with #081226 Background and Purple Border Line */}
        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={fetchPosts}
              className="p-2.5 rounded-full bg-white dark:bg-[#081226] border border-purple-500 hover:border-purple-400 text-purple-600 dark:text-purple-400 hover:text-slate-900 dark:hover:text-white shadow-[0_0_16px_rgba(168,85,247,0.3)] transition cursor-pointer"
            title="Refresh Articles"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-purple-700 dark:text-purple-300' : ''}`} />
          </button>

          <button
            onClick={() => {
              setEditingPost(null);
              resetForm();
              setShowAddModal(true);
            }}
              className="px-6 py-2.5 rounded-full bg-white dark:bg-[#081226] border border-purple-500 hover:border-purple-400 text-slate-900 dark:text-white text-sm font-medium shadow-[0_0_16px_rgba(168,85,247,0.4)] hover:shadow-[0_0_22px_rgba(168,85,247,0.6)] hover:bg-slate-50 dark:hover:bg-[#0c1b38] flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span  className="font-normal text-slate-900 dark:text-white">New Article</span>
          </button>
        </div>
      </div>

      {/* 4 Metric KPI Cards - Standalone Row matching Image 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {/* Card 1: Total Articles */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#0b1c3e] via-slate-50 dark:via-[#091530] to-slate-100 dark:to-[#081226] border border-blue-500/30 hover:border-blue-500/60 p-4.5 relative overflow-hidden shadow-lg transition-all group">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/25 border border-blue-400/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <span  className="text-xs text-slate-700 dark:text-slate-300 font-normal block whitespace-nowrap">Total Articles</span>
                <div  className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-tight mt-0.5">
                  {stats.total || posts.length}
                </div>
              </div>
            </div>
            {/* Sparkline wave */}
            <svg viewBox="0 0 100 35" className="w-20 h-9 overflow-visible shrink-0" fill="none">
              <path d="M0 25 Q 25 10, 50 20 T 100 8" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="100" cy="8" r="3" fill="#38bdf8" />
            </svg>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal" >
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            <span>
              {(() => {
                const thirtyDaysAgo = Date.now() - 30 * 86400000;
                const recent = posts.filter((p) => {
                  const t = new Date(p.created_at || p.publishedAt || 0).getTime();
                  return !Number.isNaN(t) && t >= thirtyDaysAgo;
                }).length;
                return `${recent} added last 30d`;
              })()}
            </span>
          </div>
        </div>

        {/* Card 2: Live & Published */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#092a2a] via-slate-50 dark:via-[#071d22] to-slate-100 dark:to-[#081226] border border-emerald-500/30 hover:border-emerald-500/60 p-4.5 relative overflow-hidden shadow-lg transition-all group">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/25 border border-emerald-400/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <Radio className="w-4 h-4" />
              </div>
              <div>
                <span  className="text-xs text-slate-700 dark:text-slate-300 font-normal block whitespace-nowrap">Live &amp; Published</span>
                <div  className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-tight mt-0.5">
                  {stats.published}
                </div>
              </div>
            </div>
            {/* Sparkline wave */}
            <svg viewBox="0 0 100 35" className="w-20 h-9 overflow-visible shrink-0" fill="none">
              <path d="M0 28 Q 30 22, 60 14 T 100 6" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="100" cy="6" r="3" fill="#10b981" />
            </svg>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal" >
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            <span>{stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0}% publish rate</span>
          </div>
        </div>

        {/* Card 3: Editorial Drafts */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#2a1c0d] via-slate-50 dark:via-[#1c140a] to-slate-100 dark:to-[#081226] border border-amber-500/30 hover:border-amber-500/60 p-4.5 relative overflow-hidden shadow-lg transition-all group">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/25 border border-amber-400/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                <Edit3 className="w-4 h-4" />
              </div>
              <div>
                <span  className="text-xs text-slate-700 dark:text-slate-300 font-normal block whitespace-nowrap">Editorial Drafts</span>
                <div  className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-tight mt-0.5">
                  {stats.drafts}
                </div>
              </div>
            </div>
            {/* Sparkline wave */}
            <svg viewBox="0 0 100 35" className="w-20 h-9 overflow-visible shrink-0" fill="none">
              <path d="M0 20 Q 30 26, 60 20 T 100 15" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="100" cy="15" r="3" fill="#f59e0b" />
            </svg>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-amber-400/90 font-normal" >
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            <span>{stats.total > 0 ? Math.round((stats.drafts / stats.total) * 100) : 0}% in drafts</span>
          </div>
        </div>

        {/* Card 4: Total Readers */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#250d38] via-slate-50 dark:via-[#180a26] to-slate-100 dark:to-[#081226] border border-purple-500/30 hover:border-purple-500/60 p-4.5 relative overflow-hidden shadow-lg transition-all group">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-500/25 border border-purple-400/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <span  className="text-xs text-slate-700 dark:text-slate-300 font-normal block whitespace-nowrap">Total Readers</span>
                <div  className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-tight mt-0.5">
                  {(stats.total_views ?? 0).toLocaleString()}
                </div>
              </div>
            </div>
            {/* Sparkline wave */}
            <svg viewBox="0 0 100 35" className="w-20 h-9 overflow-visible shrink-0" fill="none">
              <path d="M0 30 Q 30 18, 65 24 T 100 10" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="100" cy="10" r="3" fill="#a855f7" />
            </svg>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal" >
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            <span>{stats.published > 0 ? Math.round((stats.total_views || 0) / stats.published).toLocaleString() : 0} avg views / post</span>
          </div>
        </div>
      </div>

      {/* Filter & Control Bar - Pill Shape matching Image 2 */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white/95 dark:bg-[#0a142e]/70 border border-slate-200/80 dark:border-white/10 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Search input with rounded-full pill */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blogs by title, keywords, or author..."
              className="w-full pl-11 pr-10 py-2.5 rounded-full bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/15 focus:border-purple-500/60 text-slate-900 dark:text-white placeholder-slate-400 text-xs font-normal transition-all outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right: Filters & View Switcher */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Status Tabs Pills */}
          <div className="flex items-center p-1 rounded-full bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-1.5 rounded-full font-normal transition-all cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('published')}
              className={`px-4 py-1.5 rounded-full font-normal transition-all cursor-pointer ${
                statusFilter === 'published'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Published
            </button>
            <button
              onClick={() => setStatusFilter('draft')}
              className={`px-4 py-1.5 rounded-full font-normal transition-all cursor-pointer ${
                statusFilter === 'draft'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Drafts
            </button>
          </div>

          {/* Category Dropdown Pill */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 rounded-full bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-normal outline-none focus:border-purple-500/50 cursor-pointer"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-white dark:bg-slate-900 text-white">
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          {/* View mode toggle */}
          <div className="flex items-center p-1 rounded-2xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl transition cursor-pointer ${
                viewMode === 'grid' ? 'bg-purple-600 text-white shadow-md shadow-purple-500/30' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-xl transition cursor-pointer ${
                viewMode === 'table' ? 'bg-purple-600 text-white shadow-md shadow-purple-500/30' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="glass-card rounded-3xl overflow-hidden border-slate-200/80 dark:border-white/5 h-80 animate-pulse bg-slate-100/80 dark:bg-white/[0.02]"
            />
          ))}
        </div>
      ) : posts.length === 0 ? (
        /* Empty State */
        <div className="glass-card p-12 text-center rounded-3xl border-slate-200/80 dark:border-white/10 max-w-lg mx-auto my-12 space-y-4">
          <BookOpen className="w-12 h-12 text-purple-400/60 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Articles Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {search || categoryFilter !== 'All' || statusFilter !== 'all'
              ? 'No articles match your active filter criteria.'
              : 'Your editorial blog database is currently empty.'}
          </p>
          <button
            onClick={() => {
              setSearch('');
              setCategoryFilter('All');
              setStatusFilter('all');
              setEditingPost(null);
              resetForm();
              setShowAddModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Article</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedPosts.map((post) => (
            <div
              key={post.id}
              onClick={() => setReadingPost(post)}
              className="group glass-card rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 hover:border-purple-500/40 transition-all duration-300 flex flex-col cursor-pointer hover:shadow-2xl hover:shadow-purple-900/20 bg-white dark:bg-gradient-to-b dark:from-white/[0.03] dark:to-transparent transform hover:-translate-y-1"
            >
              {/* Cover Image */}
              <div className="relative h-48 w-full overflow-hidden bg-white dark:bg-slate-900">
                <img
                  src={
                    post.coverImage ||
                    post.cover_image ||
                    'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=800&auto=format&fit=crop&q=80'
                  }
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=800&auto=format&fit=crop&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-[#081226] via-transparent to-black/30" />

                {/* Status Badge */}
                <div className="absolute top-3 left-3">
                  <span
                    onClick={(e) => handleToggleStatus(post, e)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide backdrop-blur-md cursor-pointer transition ${
                      post.published
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/30'
                        : 'bg-amber-500/20 border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/30'
                    }`}
                    title="Click to toggle status"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        post.published ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                      }`}
                    />
                    {post.published ? 'Published' : 'Draft'}
                  </span>
                </div>

                {/* Category Pill */}
                <div className="absolute top-3 right-3">
                  <span className="px-2.5 py-1 rounded-full bg-slate-100/70 dark:bg-black/60 backdrop-blur-md border border-slate-200/80 dark:border-white/20 text-purple-700 dark:text-purple-300 text-[10px] font-semibold">
                    {post.category}
                  </span>
                </div>

                {/* Read time */}
                <div className="absolute bottom-3 left-3 flex items-center gap-1 text-[11px] text-slate-700 dark:text-slate-300 font-medium">
                  <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>{post.readTime || post.read_time || '5 min read'}</span>
                </div>

                {/* Views Counter */}
                <div className="absolute bottom-3 right-3 flex items-center gap-1 text-[11px] text-slate-700 dark:text-slate-300 font-medium bg-slate-100/70 dark:bg-black/50 px-2 py-0.5 rounded-md backdrop-blur-sm">
                  <Eye className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                  <span>{(post.views || 0).toLocaleString()}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-purple-700 dark:group-hover:text-purple-700 dark:hover:text-purple-300 transition line-clamp-2 leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                {/* Author & Actions Bar */}
                <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-[10px] font-bold text-purple-700 dark:text-purple-200">
                      {(post.author || 'D')[0]}
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-900 dark:text-white leading-tight">
                        {post.author}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : 'Recent'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleOpenEdit(post)}
                      className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/15 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition"
                      title="Edit Article"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingPostId(post.id)}
                      className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-white/5 hover:bg-rose-500/20 text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition"
                      title="Delete Article"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="glass-card rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-xl">
          <div className="overflow-x-auto lg:overflow-x-visible purple-scrollbar">
            <table className="w-full min-w-[740px] lg:min-w-0 lg:table-fixed text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-4 pl-5 pr-3 whitespace-nowrap">Article &amp; Title</th>
                  <th className="py-4 px-3 w-[124px] whitespace-nowrap">Category</th>
                  <th className="py-4 px-3 w-[120px] whitespace-nowrap">Author</th>
                  <th className="py-4 px-3 w-[74px] whitespace-nowrap">Views</th>
                  <th className="py-4 px-3 w-[98px] whitespace-nowrap">Status</th>
                  <th className="py-4 pl-3 pr-5 w-[108px] text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                {paginatedPosts.map((post) => (
                  <tr
                    key={post.id}
                    onClick={() => setReadingPost(post)}
                    className="hover:bg-slate-100/80 dark:hover:bg-white/[0.04] transition cursor-pointer group"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-10 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 shrink-0 border border-slate-200 dark:border-white/10">
                          <img
                            src={
                              post.coverImage ||
                              post.cover_image ||
                              'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=300&auto=format&fit=crop&q=80'
                            }
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=300&auto=format&fit=crop&q=80';
                            }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div title={post.title} className="font-semibold text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-300 transition truncate">
                            {post.title}
                          </div>
                          <div title={`/${post.slug}`} className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">
                            /{post.slug}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span title={post.category} className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 text-[10px] font-medium inline-block max-w-full truncate">
                        {post.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <div title={post.author} className="text-slate-900 dark:text-white font-medium truncate">{post.author}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {post.readTime || post.read_time || '5 min'}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 font-mono text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
                      {(post.views || 0).toLocaleString()}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleToggleStatus(post)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border transition ${
                          post.published
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25'
                            : 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            post.published ? 'bg-emerald-400' : 'bg-amber-400'
                          }`}
                        />
                        {post.published ? 'Published' : 'Draft'}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setReadingPost(post)}
                          className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/15 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition"
                          title="Preview Article"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(post)}
                          className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/15 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingPostId(post.id)}
                          className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-white/5 hover:bg-rose-500/20 text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 9-per-page Pagination Bar */}
      {!loading && (
        <PaginationBar
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          itemLabel="articles"
        />
      )}

      {/* CREATE / EDIT ARTICLE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl glass-card rounded-3xl border-slate-200/80 dark:border-white/20 p-6 sm:p-8 bg-white dark:bg-[#0a1226] text-slate-900 dark:text-white shadow-2xl my-8 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h2 className="text-lg font-bold">
                  {editingPost ? 'Edit Article' : 'Compose New Article'}
                </h2>
              </div>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingPost(null);
                }}
                className="p-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSavePost} className="flex-1 overflow-y-auto py-5 space-y-4 pr-1">
              {/* Title */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Article Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. 5 AI Strategies Indian Boutiques Use to 3x Sales"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white text-xs outline-none"
                />
              </div>

              {/* Slug & Category Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="auto-generated-slug"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white text-xs font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-white/10 focus:border-purple-500 text-white text-xs outline-none cursor-pointer"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cover Image URL + Preview */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Cover Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.cover_image}
                    onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white text-xs outline-none"
                  />
                </div>
                {formData.cover_image && (
                  <div className="mt-2 h-28 rounded-xl overflow-hidden border border-slate-200/80 dark:border-white/10 relative">
                    <img
                      src={formData.cover_image}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=400';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Short Excerpt / Meta Summary *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="A concise 2-sentence summary that grabs readers and ranks on Google..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white text-xs outline-none"
                />
              </div>

              {/* Author & Read Time */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Author Name
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Author Title
                  </label>
                  <input
                    type="text"
                    value={formData.author_role}
                    onChange={(e) => setFormData({ ...formData, author_role: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Read Time
                  </label>
                  <input
                    type="text"
                    value={formData.read_time}
                    onChange={(e) => setFormData({ ...formData, read_time: e.target.value })}
                    placeholder="e.g. 5 min read"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs outline-none"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="WhatsAppMarketing, RetailGrowth, IndianSellers"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs outline-none"
                />
              </div>

              {/* Full Content Markdown */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Article Body (Markdown Supported) *
                </label>
                <textarea
                  required
                  rows={8}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="# Article Headline&#10;&#10;Write comprehensive article paragraphs, bullet points, and guides..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white text-xs font-mono outline-none leading-relaxed"
                />
              </div>

              {/* Publish Toggle & Featured */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 bg-white dark:bg-slate-900 border-white/20"
                  />
                  <span className="text-xs text-slate-900 dark:text-white font-medium">Publish immediately (Live)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 bg-white dark:bg-slate-900 border-white/20"
                  />
                  <span className="text-xs text-slate-900 dark:text-white font-medium">Featured on Home</span>
                </label>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg shadow-purple-600/30 transition disabled:opacity-50"
                >
                  {saving ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{editingPost ? 'Update Article' : 'Publish Article'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SLIDE-OVER ARTICLE READER DRAWER */}
      {readingPost && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/70 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setReadingPost(null)}
          />

          <div className="relative w-full max-w-2xl bg-white dark:bg-[#09142e] border-l border-slate-200/80 dark:border-white/10 h-full overflow-y-auto flex flex-col z-10 shadow-2xl animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="sticky top-0 z-20 p-4 sm:p-5 border-b border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#09142e]/90 backdrop-blur-md flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs font-semibold">
                  {readingPost.category}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    readingPost.published
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {readingPost.published ? 'Published' : 'Draft'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(readingPost)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/15 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => setReadingPost(null)}
                  className="p-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Reader Content */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Cover Image */}
              <div className="rounded-2xl overflow-hidden border border-white/10 h-64 sm:h-72 w-full bg-white dark:bg-slate-900">
                <img
                  src={
                    readingPost.coverImage ||
                    readingPost.cover_image ||
                    'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=1000'
                  }
                  alt={readingPost.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Title & Metadata */}
              <div className="space-y-3">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
                  {readingPost.title}
                </h1>

                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 flex-wrap pt-1">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span className="text-slate-900 dark:text-white font-medium">{readingPost.author}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>{readingPost.readTime || readingPost.read_time || '5 min read'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    <span>{(readingPost.views || 0).toLocaleString()} views</span>
                  </div>
                </div>
              </div>

              {/* Excerpt callout */}
              <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-200 text-xs italic leading-relaxed">
                "{readingPost.excerpt}"
              </div>

              {/* Body */}
              <div className="prose prose-invert prose-sm max-w-none text-slate-700 dark:text-slate-300 leading-relaxed space-y-4 whitespace-pre-line border-t border-slate-200/80 dark:border-white/10 pt-6">
                {readingPost.content}
              </div>

              {/* Tags */}
              {readingPost.tags && readingPost.tags.length > 0 && (
                <div className="pt-6 border-t border-slate-200/80 dark:border-white/10">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Tagged Topics
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {readingPost.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 text-[11px] font-mono"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingPostId && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-6 sm:p-8 max-w-md w-full border-rose-500/30 bg-white dark:bg-[#0d1629] text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Delete Article?</h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              Are you sure you want to delete this blog post from both MongoDB and the backend? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingPostId(null)}
                className="px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDeletePost}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-lg shadow-rose-600/30 transition"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
