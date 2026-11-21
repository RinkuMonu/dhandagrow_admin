'use client';

import React, { useState, useEffect } from 'react';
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
  Tag,
  User,
  Image as ImageIcon,
  Check,
  AlertCircle,
  RefreshCw,
  Globe,
  Sliders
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

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'All') params.set('category', categoryFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/admin/blog?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
        if (data.stats) {
          setStats(data.stats);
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
  }, [categoryFilter, statusFilter]);

  // Handle Search on Enter or debounced
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPosts();
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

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
          <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
          <span className="text-xs font-medium tracking-wide">{toastMessage}</span>
        </div>
      )}

      {/* Hero Header Card */}
      <div className="relative overflow-hidden rounded-3xl p-5 sm:p-7 lg:p-8 border border-white/10 bg-gradient-to-br from-[#0b1633] via-[#081226] to-[#140e33] shadow-2xl">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[11px] font-semibold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span>DhandaGrow Blog & Content Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Blog & Content Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Create, publish, and manage SEO-optimized guides, retail strategies, and AI automation tutorials directly across the live DhandaGrow portal.
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 flex-wrap sm:flex-nowrap w-full sm:w-auto justify-end">
            <button
              onClick={fetchPosts}
              className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
              title="Refresh Articles"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-purple-400' : ''}`} />
            </button>

            <button
              onClick={() => {
                setEditingPost(null);
                resetForm();
                setShowAddModal(true);
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-semibold text-xs shadow-lg shadow-purple-600/30 hover:shadow-purple-600/50 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>New Article</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-white/10">
          <div className="glass-card p-4 rounded-2xl border-white/5 bg-white/[0.02] flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-medium uppercase tracking-wider truncate">Total Articles</span>
              <FileText className="w-4 h-4 text-purple-400 shrink-0 ml-1.5" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{stats.total || posts.length}</div>
            <div className="text-[10px] text-slate-400 mt-1 truncate">Stored in MongoDB `blogs`</div>
          </div>

          <div className="glass-card p-4 rounded-2xl border-white/5 bg-white/[0.02] flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between text-emerald-400 mb-2">
              <span className="text-[11px] font-medium uppercase tracking-wider truncate">Live & Published</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-1.5" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{stats.published}</div>
            <div className="text-[10px] text-emerald-400/80 mt-1 truncate">Visible on dhandagrow.com</div>
          </div>

          <div className="glass-card p-4 rounded-2xl border-white/5 bg-white/[0.02] flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between text-amber-400 mb-2">
              <span className="text-[11px] font-medium uppercase tracking-wider truncate">Editorial Drafts</span>
              <Clock className="w-4 h-4 text-amber-400 shrink-0 ml-1.5" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{stats.drafts}</div>
            <div className="text-[10px] text-amber-400/80 mt-1 truncate">Pending review / private</div>
          </div>

          <div className="glass-card p-4 rounded-2xl border-white/5 bg-white/[0.02] flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between text-cyan-400 mb-2">
              <span className="text-[11px] font-medium uppercase tracking-wider truncate">Total Readers</span>
              <TrendingUp className="w-4 h-4 text-cyan-400 shrink-0 ml-1.5" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {(stats.total_views || 0).toLocaleString()}
            </div>
            <div className="text-[10px] text-cyan-400/80 mt-1 truncate">Accumulated article views</div>
          </div>
        </div>
      </div>

      {/* Filter & Control Bar */}
      <div className="glass-card p-3.5 sm:p-4 rounded-2xl border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        {/* Left: Search input */}
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blogs by title, keywords, or author..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500/50 text-white placeholder-slate-400 text-xs transition outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right: Filters & View Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap justify-between lg:justify-end w-full lg:w-auto">
          {/* Status Tabs */}
          <div className="flex items-center p-1 rounded-xl bg-white/5 border border-white/10 text-xs shrink-0">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('published')}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                statusFilter === 'published'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Published
            </button>
            <button
              onClick={() => setStatusFilter('draft')}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                statusFilter === 'draft'
                  ? 'bg-amber-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Drafts
            </button>
          </div>

          {/* Category Dropdown */}
          <div className="relative shrink-0 flex-1 sm:flex-none">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-[#0b162c] border border-white/10 text-white text-xs outline-none focus:border-purple-500/50 cursor-pointer appearance-none pr-8 font-medium"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#0b162c] text-white">
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
            <Sliders className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* View mode toggle */}
          <div className="flex items-center p-1 rounded-xl bg-white/5 border border-white/10 text-xs shrink-0">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'grid' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'table' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="glass-card rounded-3xl overflow-hidden border-white/5 h-80 animate-pulse bg-white/[0.02]"
            />
          ))}
        </div>
      ) : posts.length === 0 ? (
        /* Empty State */
        <div className="glass-card p-8 sm:p-12 text-center rounded-3xl border-white/10 max-w-lg mx-auto my-12 space-y-4">
          <BookOpen className="w-12 h-12 text-purple-400/60 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Articles Found</h3>
          <p className="text-xs text-slate-400">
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Article</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {posts.map((post) => (
            <div
              key={post.id}
              onClick={() => setReadingPost(post)}
              className="group glass-card rounded-3xl overflow-hidden border-white/10 hover:border-purple-500/40 transition-all duration-300 flex flex-col cursor-pointer hover:shadow-2xl hover:shadow-purple-900/20 bg-gradient-to-b from-white/[0.03] to-transparent transform hover:-translate-y-1"
            >
              {/* Cover Image */}
              <div className="relative h-48 w-full overflow-hidden bg-slate-900">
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#081226] via-transparent to-black/30" />

                {/* Status Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span
                    onClick={(e) => handleToggleStatus(post, e)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide backdrop-blur-md cursor-pointer transition select-none ${
                      post.published
                        ? 'bg-emerald-500/25 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/35 shadow-md shadow-emerald-950/40'
                        : 'bg-amber-500/25 border border-amber-500/50 text-amber-300 hover:bg-amber-500/35 shadow-md shadow-amber-950/40'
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
                <div className="absolute top-3 right-3 z-10 max-w-[50%]">
                  <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-purple-300 text-[10px] font-semibold truncate block shadow-md">
                    {post.category}
                  </span>
                </div>

                {/* Read time */}
                <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-200 font-medium bg-black/60 px-2 py-0.5 rounded-md backdrop-blur-sm border border-white/10">
                  <Clock className="w-3 h-3 text-purple-400" />
                  <span>{post.readTime || post.read_time || '5 min read'}</span>
                </div>

                {/* Views Counter */}
                <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-200 font-medium bg-black/60 px-2 py-0.5 rounded-md backdrop-blur-sm border border-white/10">
                  <Eye className="w-3 h-3 text-cyan-400" />
                  <span>{(post.views || 0).toLocaleString()}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3.5 min-w-0">
                <div className="space-y-1.5 min-w-0">
                  <h3 className="font-bold text-white text-sm sm:text-base group-hover:text-purple-300 transition line-clamp-2 leading-snug tracking-tight" title={post.title}>
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                {/* Author & Actions Bar */}
                <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-[10px] font-bold text-purple-200 shrink-0">
                      {(post.author || 'D')[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold text-white leading-tight truncate">
                        {post.author}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : 'Recent'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleOpenEdit(post)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition cursor-pointer"
                      title="Edit Article"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingPostId(post.id)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition cursor-pointer"
                      title="Delete Article"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="glass-card rounded-3xl overflow-hidden border-white/10 shadow-2xl">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full min-w-[760px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02] text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-4 px-5">Article & Title</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Author</th>
                  <th className="py-4 px-4">Views</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    onClick={() => setReadingPost(post)}
                    className="hover:bg-white/[0.04] transition cursor-pointer group"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-white/10">
                          <img
                            src={
                              post.coverImage ||
                              post.cover_image ||
                              'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=300&auto=format&fit=crop&q=80'
                            }
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-semibold text-white group-hover:text-purple-300 transition line-clamp-1 max-w-md">
                            {post.title}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            /{post.slug}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[10px] font-medium">
                        {post.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-white font-medium">{post.author}</div>
                      <div className="text-[10px] text-slate-400">
                        {post.readTime || post.read_time || '5 min'}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-cyan-400">
                      {(post.views || 0).toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleToggleStatus(post)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border transition ${
                          post.published
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25'
                            : 'bg-amber-500/15 border-amber-500/30 text-amber-400 hover:bg-amber-500/25'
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
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition"
                          title="Preview Article"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(post)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingPostId(post.id)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition"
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

      {/* CREATE / EDIT ARTICLE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl glass-card rounded-3xl border-white/20 p-6 sm:p-8 bg-[#0a1226] text-white shadow-2xl my-8 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-400" />
                <h2 className="text-lg font-bold">
                  {editingPost ? 'Edit Article' : 'Compose New Article'}
                </h2>
              </div>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingPost(null);
                }}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSavePost} className="flex-1 overflow-y-auto py-5 space-y-4 pr-1">
              {/* Title */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Article Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. 5 AI Strategies Indian Boutiques Use to 3x Sales"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 text-white text-xs outline-none"
                />
              </div>

              {/* Slug & Category Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="auto-generated-slug"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 text-white text-xs font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 focus:border-purple-500 text-white text-xs outline-none cursor-pointer"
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
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Cover Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.cover_image}
                    onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 text-white text-xs outline-none"
                  />
                </div>
                {formData.cover_image && (
                  <div className="mt-2 h-28 rounded-xl overflow-hidden border border-white/10 relative">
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
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Short Excerpt / Meta Summary *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="A concise 2-sentence summary that grabs readers and ranks on Google..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 text-white text-xs outline-none"
                />
              </div>

              {/* Author & Read Time */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Author Name
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Author Title
                  </label>
                  <input
                    type="text"
                    value={formData.author_role}
                    onChange={(e) => setFormData({ ...formData, author_role: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Read Time
                  </label>
                  <input
                    type="text"
                    value={formData.read_time}
                    onChange={(e) => setFormData({ ...formData, read_time: e.target.value })}
                    placeholder="e.g. 5 min read"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="WhatsAppMarketing, RetailGrowth, IndianSellers"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none"
                />
              </div>

              {/* Full Content Markdown */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Article Body (Markdown Supported) *
                </label>
                <textarea
                  required
                  rows={8}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="# Article Headline&#10;&#10;Write comprehensive article paragraphs, bullet points, and guides..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 text-white text-xs font-mono outline-none leading-relaxed"
                />
              </div>

              {/* Publish Toggle & Featured */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 bg-slate-900 border-white/20"
                  />
                  <span className="text-xs text-white font-medium">Publish immediately (Live)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 bg-slate-900 border-white/20"
                  />
                  <span className="text-xs text-white font-medium">Featured on Home</span>
                </label>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition"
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setReadingPost(null)}
          />

          <div className="relative w-full max-w-2xl bg-[#09142e] border-l border-white/10 h-full overflow-y-auto flex flex-col z-10 shadow-2xl animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="sticky top-0 z-20 p-4 sm:p-5 border-b border-white/10 bg-[#09142e]/90 backdrop-blur-md flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-semibold">
                  {readingPost.category}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    readingPost.published
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {readingPost.published ? 'Published' : 'Draft'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(readingPost)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white text-xs transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => setReadingPost(null)}
                  className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Reader Content */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Cover Image */}
              <div className="rounded-2xl overflow-hidden border border-white/10 h-64 sm:h-72 w-full bg-slate-900">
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
                <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  {readingPost.title}
                </h1>

                <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap pt-1">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-purple-400" />
                    <span className="text-white font-medium">{readingPost.author}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-400" />
                    <span>{readingPost.readTime || readingPost.read_time || '5 min read'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{(readingPost.views || 0).toLocaleString()} views</span>
                  </div>
                </div>
              </div>

              {/* Excerpt callout */}
              <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-200 text-xs italic leading-relaxed">
                "{readingPost.excerpt}"
              </div>

              {/* Body */}
              <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed space-y-4 whitespace-pre-line border-t border-white/10 pt-6">
                {readingPost.content}
              </div>

              {/* Tags */}
              {readingPost.tags && readingPost.tags.length > 0 && (
                <div className="pt-6 border-t border-white/10">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Tagged Topics
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {readingPost.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300 text-[11px] font-mono"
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-6 sm:p-8 max-w-md w-full border-rose-500/30 bg-[#0d1629] text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Delete Article?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to delete this blog post from both MongoDB and the backend? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingPostId(null)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition"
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
