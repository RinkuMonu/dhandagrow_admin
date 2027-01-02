'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { cachedAdminFetch, clearAdminFetchCache, prefetchAdminFetch } from '@/lib/adminFetch';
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
  MoreVertical,
  Upload,
} from 'lucide-react';
import { BlogPost } from '@/lib/types';
import { getSafeAvatarUrl } from '@/lib/userMapper';

const CATEGORIES = [
  'All',
  'AI & Tech',
  'Content Strategy',
  'Analytics & AI',
  'AI Marketing',
  'Fashion & Retail',
  'Local SEO',
  'E-Commerce',
  'Business Growth'
];

function renderInlineMarkdown(text: string): React.ReactNode[] {
  // Split on **bold** or `inline code` tokens
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-purple-700 dark:text-purple-300 font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderArticleContent(content?: string): React.ReactNode {
  if (!content || !content.trim()) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400 italic">
        No article body provided.
      </p>
    );
  }

  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; text: string }[] = [];
  let listOrdered = false;

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    if (listOrdered) {
      blocks.push(
        <ol
          key={`${keyPrefix}-ol`}
          className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInlineMarkdown(item.text)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul
          key={`${keyPrefix}-ul`}
          className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed marker:text-purple-500"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInlineMarkdown(item.text)}</li>
          ))}
        </ul>
      );
    }
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`h3-${idx}`);
      blocks.push(
        <h4 key={idx} className="text-sm sm:text-base font-bold text-slate-900 dark:text-white pt-2">
          {renderInlineMarkdown(line.slice(4))}
        </h4>
      );
      return;
    }

    if (line.startsWith('## ')) {
      flushList(`h2-${idx}`);
      blocks.push(
        <h3 key={idx} className="text-base sm:text-lg font-bold text-slate-900 dark:text-white pt-3">
          {renderInlineMarkdown(line.slice(3))}
        </h3>
      );
      return;
    }

    if (line.startsWith('# ')) {
      flushList(`h1-${idx}`);
      blocks.push(
        <h2 key={idx} className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white pt-2">
          {renderInlineMarkdown(line.slice(2))}
        </h2>
      );
      return;
    }

    if (line.startsWith('> ')) {
      flushList(`bq-${idx}`);
      blocks.push(
        <blockquote
          key={idx}
          className="pl-3.5 border-l-2 border-purple-500 text-sm text-slate-600 dark:text-slate-300 italic"
        >
          {renderInlineMarkdown(line.slice(2))}
        </blockquote>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listOrdered) flushList(`switch-${idx}`);
      listOrdered = false;
      listItems.push({ ordered: false, text: bulletMatch[1] });
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (listItems.length > 0 && !listOrdered) flushList(`switch-${idx}`);
      listOrdered = true;
      listItems.push({ ordered: true, text: orderedMatch[1] });
      return;
    }

    flushList(`p-${idx}`);
    blocks.push(
      <p key={idx} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {renderInlineMarkdown(line)}
      </p>
    );
  });

  flushList('end');
  return blocks;
}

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

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [readingPost, setReadingPost] = useState<BlogPost | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [openActionId, setOpenActionId] = useState<string | null>(null);

  useEffect(() => {
    if (!openActionId) return;
    const closeMenu = () => setOpenActionId(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, [openActionId]);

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
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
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
    setImagePreviewError(false);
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
          clearAdminFetchCache('/api/admin/blog');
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
          clearAdminFetchCache('/api/admin/blog');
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
    setImagePreviewError(false);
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
        clearAdminFetchCache('/api/admin/blog');
        const data = await res.json();
        setPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, published: data.published } : p))
        );
        showToast(`Article marked as ${data.published ? 'Published' : 'Draft'}`);
        fetchPosts();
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
        clearAdminFetchCache('/api/admin/blog');
        setPosts((prev) => prev.filter((p) => p.id !== deletingPostId));
        showToast('Article deleted successfully');
        setDeletingPostId(null);
        if (readingPost?.id === deletingPostId) {
          setReadingPost(null);
        }
        fetchPosts();
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete post');
    }
  };

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/blog/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.url) {
        showToast(data?.error || 'Failed to upload image');
        return;
      }
      setImagePreviewError(false);
      setFormData((prev) => ({ ...prev, cover_image: data.url }));
      showToast('Cover image uploaded!');
    } catch {
      showToast('Failed to upload image');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <>
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-900/90 to-slate-900/95 border border-purple-500/40 text-white shadow-2xl backdrop-blur-md animate-in slide-in-from-top-4 duration-200">
          <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
          <span className="text-xs font-medium tracking-wide">{toastMessage}</span>
        </div>
      )}

      <div className="space-y-4 sm:space-y-6 pb-20 min-w-0 animate-in fade-in duration-300">

      {/* Hero Header Card */}
      <div
        className="rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-[#081226] border border-slate-200/80 dark:border-purple-500/35 px-4 sm:px-7 py-4 sm:py-6 shadow-sm dark:shadow-[0_0_35px_rgba(125,54,250,0.15)] flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5 relative overflow-hidden"
      >
        {/* Left Hero Content */}
        <div className="space-y-2 relative z-10 min-w-0 w-full md:w-auto md:flex-1">
          {/* Pill Tag */}
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-[9.5px] sm:text-xs max-w-full">
            <Monitor className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <span className="font-medium text-slate-900 dark:text-white tracking-normal sm:tracking-wide leading-snug truncate">DHANDAGROW BLOG &amp; CONTENT ENGINE</span>
          </div>

          {/* Title */}
          <h1
            className="text-xl sm:text-2xl lg:text-3xl text-slate-900 dark:text-white font-bold tracking-tight whitespace-normal break-words leading-tight"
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

        {/* Action Buttons: Refresh + New Article matching page theme */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 relative z-10 w-full md:w-auto">
          <button
            type="button"
            onClick={fetchPosts}
            className="p-2.5 rounded-full bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-purple-500/35 hover:border-purple-400/70 text-slate-600 dark:text-purple-300 hover:text-purple-700 dark:hover:text-white hover:bg-purple-50 dark:hover:bg-purple-500/15 shadow-sm transition cursor-pointer shrink-0"
            title="Refresh Articles"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-purple-600 dark:text-purple-300' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingPost(null);
              resetForm();
              setShowAddModal(true);
            }}
            className="flex-1 sm:flex-initial px-5 sm:px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border border-purple-400/30 text-white text-xs sm:text-sm font-semibold shadow-md shadow-purple-500/30 dark:shadow-purple-900/40 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 text-white shrink-0" />
            <span>New Article</span>
          </button>
        </div>
      </div>

      {/* 4 Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
        {/* Card 1: Total Articles */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#0b1c3e] via-slate-50 dark:via-[#091530] to-slate-100 dark:to-[#081226] border border-blue-500/30 hover:border-blue-500/60 p-4 sm:p-4.5 relative overflow-hidden shadow-lg transition-all group min-w-0">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-blue-500/25 border border-blue-400/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs text-slate-700 dark:text-slate-300 font-normal block truncate">Total Articles</span>
                <div className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-tight mt-0.5">
                  {stats.total || posts.length}
                </div>
              </div>
            </div>
            {/* Sparkline wave */}
            <svg viewBox="0 0 100 35" className="w-16 sm:w-20 h-9 overflow-visible shrink-0" fill="none">
              <path d="M0 25 Q 25 10, 50 20 T 100 8" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="100" cy="8" r="3" fill="#38bdf8" />
            </svg>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal">
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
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
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#092a2a] via-slate-50 dark:via-[#071d22] to-slate-100 dark:to-[#081226] border border-emerald-500/30 hover:border-emerald-500/60 p-4 sm:p-4.5 relative overflow-hidden shadow-lg transition-all group min-w-0">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-emerald-500/25 border border-emerald-400/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <Radio className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs text-slate-700 dark:text-slate-300 font-normal block truncate">Live &amp; Published</span>
                <div className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-tight mt-0.5">
                  {stats.published}
                </div>
              </div>
            </div>
            {/* Sparkline wave */}
            <svg viewBox="0 0 100 35" className="w-16 sm:w-20 h-9 overflow-visible shrink-0" fill="none">
              <path d="M0 28 Q 30 22, 60 14 T 100 6" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="100" cy="6" r="3" fill="#10b981" />
            </svg>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal">
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0}% publish rate</span>
          </div>
        </div>

        {/* Card 3: Editorial Drafts */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#2a1c0d] via-slate-50 dark:via-[#1c140a] to-slate-100 dark:to-[#081226] border border-amber-500/30 hover:border-amber-500/60 p-4 sm:p-4.5 relative overflow-hidden shadow-lg transition-all group min-w-0">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-amber-500/25 border border-amber-400/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                <Edit3 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs text-slate-700 dark:text-slate-300 font-normal block truncate">Editorial Drafts</span>
                <div className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-tight mt-0.5">
                  {stats.drafts}
                </div>
              </div>
            </div>
            {/* Sparkline wave */}
            <svg viewBox="0 0 100 35" className="w-16 sm:w-20 h-9 overflow-visible shrink-0" fill="none">
              <path d="M0 20 Q 30 26, 60 20 T 100 15" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="100" cy="15" r="3" fill="#f59e0b" />
            </svg>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400/90 font-normal">
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{stats.total > 0 ? Math.round((stats.drafts / stats.total) * 100) : 0}% in drafts</span>
          </div>
        </div>

        {/* Card 4: Total Readers */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#250d38] via-slate-50 dark:via-[#180a26] to-slate-100 dark:to-[#081226] border border-purple-500/30 hover:border-purple-500/60 p-4 sm:p-4.5 relative overflow-hidden shadow-lg transition-all group min-w-0">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-purple-500/25 border border-purple-400/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs text-slate-700 dark:text-slate-300 font-normal block truncate">Total Readers</span>
                <div className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight leading-tight mt-0.5">
                  {(stats.total_views ?? 0).toLocaleString()}
                </div>
              </div>
            </div>
            {/* Sparkline wave */}
            <svg viewBox="0 0 100 35" className="w-16 sm:w-20 h-9 overflow-visible shrink-0" fill="none">
              <path d="M0 30 Q 30 18, 65 24 T 100 10" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="100" cy="10" r="3" fill="#a855f7" />
            </svg>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal">
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{stats.published > 0 ? Math.round((stats.total_views || 0) / stats.published).toLocaleString() : 0} avg views / post</span>
          </div>
        </div>
      </div>

      {/* Filter & Control Bar - Pill Shape matching Image 2 */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white/95 dark:bg-[#0a142e]/70 border border-slate-200/80 dark:border-white/10 backdrop-blur-md flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 min-w-0">
        {/* Left: Search input with rounded-full pill */}
        <div className="relative w-full lg:flex-1 lg:max-w-md min-w-0">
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
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 flex-wrap min-w-0">
          {/* Status Tabs Pills */}
          <div className="flex flex-wrap items-center p-1 rounded-2xl sm:rounded-full bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-xs w-full sm:w-auto">
            <button
              onClick={() => setStatusFilter('all')}
              className={`flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 rounded-full font-normal transition-all cursor-pointer text-center ${
                statusFilter === 'all'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('published')}
              className={`flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 rounded-full font-normal transition-all cursor-pointer text-center ${
                statusFilter === 'published'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Published
            </button>
            <button
              onClick={() => setStatusFilter('draft')}
              className={`flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 rounded-full font-normal transition-all cursor-pointer text-center ${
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
            className="w-full sm:w-auto px-4 py-2 rounded-full bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-normal outline-none focus:border-purple-500/50 cursor-pointer"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="glass-card rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 p-4 space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-14 rounded-xl animate-pulse bg-slate-100/80 dark:bg-white/[0.03]"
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
      ) : (
        /* List View */
        <div className="glass-card rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-xl min-w-0">
          {/* Mobile Card View (< md) */}
          <div className="md:hidden divide-y divide-slate-200 dark:divide-white/5">
            {paginatedPosts.map((post, idx) => {
              const isMenuOpen = openActionId === post.id;
              const openUpward = paginatedPosts.length > 2 && idx >= paginatedPosts.length - 2;
              return (
                <div
                  key={post.id}
                  onClick={() => setReadingPost(post)}
                  className="p-3.5 sm:p-4 hover:bg-slate-100/80 dark:hover:bg-white/[0.04] transition cursor-pointer space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2.5 min-w-0">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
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
                        <div className="font-semibold text-sm text-slate-900 dark:text-white leading-snug line-clamp-2">
                          {post.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate mt-0.5">
                          /{post.slug}
                        </div>
                      </div>
                    </div>

                    <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenActionId((prev) => (prev === post.id ? null : post.id));
                        }}
                        aria-label="Article actions"
                        aria-expanded={isMenuOpen}
                        className={`p-1.5 rounded-lg border transition cursor-pointer ${
                          isMenuOpen
                            ? 'bg-purple-50 dark:bg-purple-500/15 border-purple-400/50 text-purple-700 dark:text-purple-300'
                            : 'bg-slate-100/80 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/15 border-slate-200/70 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {isMenuOpen && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className={`absolute right-0 ${
                            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                          } w-40 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-purple-500/35 shadow-xl py-1.5 z-50 text-left text-xs`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenActionId(null);
                              handleOpenEdit(post);
                            }}
                            className="w-full px-3 py-2 flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer font-medium"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0" />
                            <span>Edit</span>
                          </button>
                          <div className="my-1 border-t border-slate-200/80 dark:border-white/10" />
                          <button
                            type="button"
                            onClick={() => {
                              setOpenActionId(null);
                              setDeletingPostId(post.id);
                            }}
                            className="w-full px-3 py-2 flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition cursor-pointer font-medium"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 text-[10px] font-medium truncate max-w-[140px]">
                        {post.category}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300 truncate max-w-[120px]">{post.author}</span>
                      <span className="text-slate-400 dark:text-slate-500">•</span>
                      <span className="font-mono text-cyan-600 dark:text-cyan-400">{(post.views || 0).toLocaleString()} views</span>
                    </div>

                    <button
                      onClick={() => handleToggleStatus(post)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border transition shrink-0 ${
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
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop & Tablet Table View (>= md) */}
          <div className="hidden md:block overflow-x-auto lg:overflow-x-visible purple-scrollbar">
            <table className="w-full min-w-[740px] lg:min-w-0 lg:table-fixed text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-4 pl-5 pr-3 whitespace-nowrap rounded-tl-3xl">Article &amp; Title</th>
                  <th className="py-4 px-3 w-[124px] whitespace-nowrap">Category</th>
                  <th className="py-4 px-3 w-[120px] whitespace-nowrap">Author</th>
                  <th className="py-4 px-3 w-[74px] whitespace-nowrap">Views</th>
                  <th className="py-4 px-3 w-[98px] whitespace-nowrap">Status</th>
                  <th className="py-4 pl-3 pr-5 w-[76px] text-right whitespace-nowrap rounded-tr-3xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                {paginatedPosts.map((post, idx) => {
                  const isMenuOpen = openActionId === post.id;
                  const openUpward = paginatedPosts.length > 2 && idx >= paginatedPosts.length - 2;
                  return (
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

                    <td className="py-3.5 pl-3 pr-5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="relative inline-flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenActionId((prev) => (prev === post.id ? null : post.id));
                          }}
                          aria-label="Article actions"
                          aria-expanded={isMenuOpen}
                          className={`p-1.5 rounded-lg border transition cursor-pointer ${
                            isMenuOpen
                              ? 'bg-purple-50 dark:bg-purple-500/15 border-purple-400/50 text-purple-700 dark:text-purple-300'
                              : 'bg-slate-100/80 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/15 border-slate-200/70 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {isMenuOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className={`absolute right-0 ${
                              openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                            } w-40 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-purple-500/35 shadow-xl py-1.5 z-50 text-left text-xs`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionId(null);
                                handleOpenEdit(post);
                              }}
                              className="w-full px-3 py-2 flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer font-medium"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0" />
                              <span>Edit</span>
                            </button>
                            <div className="my-1 border-t border-slate-200/80 dark:border-white/10" />
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionId(null);
                                setDeletingPostId(post.id);
                              }}
                              className="w-full px-3 py-2 flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition cursor-pointer font-medium"
                            >
                              <Trash2 className="w-3.5 h-3.5 shrink-0" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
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
      </div>

      {/* CREATE / EDIT ARTICLE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl glass-card rounded-2xl sm:rounded-3xl border-slate-200/80 dark:border-white/20 p-4 sm:p-8 bg-white dark:bg-[#0a1226] text-slate-900 dark:text-white shadow-2xl my-4 sm:my-8 max-h-[92vh] sm:max-h-[90vh] flex flex-col">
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
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white text-xs outline-none cursor-pointer"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option
                        key={cat}
                        value={cat}
                        className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cover Image Upload + URL + Preview */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Cover Image (Upload or URL)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleCoverImageUpload}
                  className="hidden"
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={formData.cover_image}
                    onChange={(e) => {
                      setImagePreviewError(false);
                      setFormData({ ...formData, cover_image: e.target.value });
                    }}
                    placeholder="Upload image or paste URL (e.g. https://... or /blog/...)"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white text-xs outline-none"
                  />
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 disabled:opacity-60 shadow-sm shadow-purple-500/25"
                  >
                    <Upload className={`w-3.5 h-3.5 ${uploadingImage ? 'animate-bounce' : ''}`} />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  </button>
                </div>

                {formData.cover_image ? (
                  <div className="mt-2.5 relative rounded-xl overflow-hidden border border-slate-200/80 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03]">
                    {imagePreviewError ? (
                      <div className="h-28 flex flex-col items-center justify-center gap-1.5 px-4 text-center">
                        <ImageIcon className="w-5 h-5 text-slate-400" />
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Image preview unavailable. Upload an image file or paste a valid image URL.
                        </p>
                      </div>
                    ) : (
                      <div className="h-32 relative">
                        <img
                          src={formData.cover_image}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={() => setImagePreviewError(true)}
                        />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreviewError(false);
                        setFormData({ ...formData, cover_image: '' });
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white transition cursor-pointer"
                      title="Remove cover image"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="mt-2 w-full py-4 px-4 rounded-xl border border-dashed border-slate-300 dark:border-white/15 hover:border-purple-500/60 bg-slate-50/70 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-300 flex items-center justify-center gap-2 text-xs transition cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    <span>{uploadingImage ? 'Uploading cover image...' : 'Click to choose a cover image from your computer (JPG, PNG, WebP)'}</span>
                  </button>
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
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 bg-white dark:bg-slate-900 border-slate-300 dark:border-white/20 accent-purple-600"
                  />
                  <span className="text-xs text-slate-900 dark:text-white font-medium">Publish immediately (Live)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 bg-white dark:bg-slate-900 border-slate-300 dark:border-white/20 accent-purple-600"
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
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/75 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setReadingPost(null)}
          />

          <div className="relative w-full max-w-2xl bg-white dark:bg-[#09142e] border-l border-slate-200/80 dark:border-white/10 h-full overflow-y-auto overflow-x-hidden purple-scrollbar flex flex-col z-10 shadow-2xl animate-in slide-in-from-right duration-300">
            {/* Sticky Header */}
            <div className="sticky top-0 z-20 px-5 sm:px-6 py-3.5 border-b border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#09142e]/95 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <span className="px-2.5 py-1 rounded-lg bg-purple-500/12 border border-purple-500/25 text-purple-700 dark:text-purple-300 text-xs font-semibold">
                  {readingPost.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    readingPost.published
                      ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/12 border-amber-500/30 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      readingPost.published ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {readingPost.published ? 'Published' : 'Draft'}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const target = readingPost;
                    setReadingPost(null);
                    handleOpenEdit(target);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-purple-50 dark:hover:bg-purple-500/15 border border-slate-200/80 dark:border-white/10 hover:border-purple-400/50 text-slate-700 dark:text-slate-200 hover:text-purple-700 dark:hover:text-purple-300 text-xs font-medium transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReadingPost(null)}
                  aria-label="Close article preview"
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/15 border border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Reader Content */}
            <div className="p-5 sm:p-8 space-y-5 sm:space-y-6">
              {/* Cover Image */}
              <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 h-56 sm:h-72 w-full bg-slate-100 dark:bg-slate-900 shadow-sm">
                <img
                  src={
                    readingPost.coverImage ||
                    readingPost.cover_image ||
                    'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=1000'
                  }
                  alt={readingPost.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=1000&auto=format&fit=crop&q=80';
                  }}
                />
              </div>

              {/* Title & Metadata */}
              <div className="space-y-3">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug tracking-tight">
                  {readingPost.title}
                </h1>

                <div className="flex items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span className="text-slate-900 dark:text-white font-medium">{readingPost.author}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span>{readingPost.readTime || readingPost.read_time || '5 min read'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    <span>{(readingPost.views || 0).toLocaleString()} views</span>
                  </div>
                  {(readingPost.publishedAt || readingPost.created_at) && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {new Date(readingPost.publishedAt || readingPost.created_at || '').toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Excerpt Callout */}
              {readingPost.excerpt && (
                <div className="p-4 rounded-xl bg-purple-50/80 dark:bg-purple-500/10 border border-purple-200/80 dark:border-purple-500/20 border-l-4 border-l-purple-600 dark:border-l-purple-400 text-purple-900 dark:text-purple-200 text-xs sm:text-[13px] leading-relaxed">
                  {readingPost.excerpt}
                </div>
              )}

              {/* Formatted Body */}
              <div className="space-y-3.5 border-t border-slate-200/80 dark:border-white/10 pt-5">
                {renderArticleContent(readingPost.content)}
              </div>

              {/* Tags */}
              {readingPost.tags && readingPost.tags.length > 0 && (
                <div className="pt-5 border-t border-slate-200/80 dark:border-white/10">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                    Tagged Topics
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {readingPost.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 text-[11px] font-mono"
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
                className="px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeletePost}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-lg shadow-rose-600/30 transition cursor-pointer"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
