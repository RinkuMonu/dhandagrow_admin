'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  cachedAdminFetch,
  clearAdminFetchCache,
  peekAdminSnapshot,
  prefetchAdminFetch,
} from '@/lib/adminFetch';
import {
  Users,
  Search,
  Plus,
  Filter,
  Download,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Building,
  Mail,
  Sparkles,
  AlertCircle,
  X,
  Camera,
  Layers,
  ArrowUpDown,
  ShieldCheck,
  Eye,
  ExternalLink,
  Globe,
  Copy,
  Check,
  Share2,
  Zap,
  TrendingUp,
  Calendar,
  Lock,
  Sliders,
  CheckCircle,
  ShoppingBag,
  Palette,
  Store,
  User,
  ChevronDown,
  LayoutGrid,
  List,
  Bell
} from 'lucide-react';
import { BusinessUser, BillingCycle, PLAN_PRICING, PLAN_CREDITS } from '@/lib/types';
import SendNotificationModal, { NotificationRecipientUser } from '@/components/SendNotificationModal';
import { PaginationBar } from '@/components/PaginationBar';
import { getSafeAvatarUrl } from '@/lib/userMapper';

export default function UsersManagementPage() {
  const router = useRouter();
  const [users, setUsers] = useState<BusinessUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleTab, setRoleTab] = useState<'all' | 'businessman' | 'influencer'>('all');
  const [counts, setCounts] = useState({ all: 0, businessmen: 0, influencers: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 10;
  const [mobileLayout, setMobileLayout] = useState<'cards' | 'table'>('cards');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<BusinessUser | null>(null);
  const [viewingUser, setViewingUser] = useState<BusinessUser | null>(null);
  const [copiedDrawerId, setCopiedDrawerId] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    role: 'businessman' as 'businessman' | 'influencer',
    plan: 'Pro' as BusinessUser['plan'],
    billingCycle: 'Monthly' as BillingCycle,
    status: 'active' as BusinessUser['status'],
    aiCreditsTotal: 350,
    socialAccountsConnected: 3
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [addError, setAddError] = useState<string | null>(null);
  const [creatingUser, setCreatingUser] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [updatingUser, setUpdatingUser] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; role?: string } | null>(null);
  const [deletingUser, setDeletingUser] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notifyTarget, setNotifyTarget] = useState<NotificationRecipientUser | null>(null);
  const [openActionMenu, setOpenActionMenu] = useState<{
    user: BusinessUser;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useEffect(() => {
    if (!openActionMenu) return;
    const closeMenu = () => setOpenActionMenu(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenActionMenu(null);
    };
    window.addEventListener('click', closeMenu);
    window.addEventListener('scroll', closeMenu, true);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('click', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
      window.removeEventListener('keydown', handleKey);
    };
  }, [openActionMenu]);

  const buildUsersUrl = (targetPage: number) => {
    const query = new URLSearchParams();
    query.set('page', String(targetPage));
    query.set('limit', String(PAGE_SIZE));
    if (searchTerm) query.set('search', searchTerm);
    if (planFilter !== 'all') query.set('plan', planFilter);
    if (statusFilter !== 'all') query.set('status', statusFilter);
    if (roleTab !== 'all') query.set('role', roleTab);
    return `/api/admin/users?${query.toString()}`;
  };

  const applyUsersData = (data: any, targetPage: number) => {
    setUsers(data.users || []);
    setTotalFiltered(typeof data.total === 'number' ? data.total : (data.users || []).length);
    const nextTotalPages = typeof data.totalPages === 'number' ? Math.max(1, data.totalPages) : 1;
    setTotalPages(nextTotalPages);
    if (typeof data.page === 'number' && data.page !== targetPage) {
      setCurrentPage(data.page);
    }
    if (data.counts) {
      setCounts(data.counts);
    }
    if (targetPage < nextTotalPages) {
      prefetchAdminFetch(buildUsersUrl(targetPage + 1), 30000);
    }
  };

  const fetchUsers = async (targetPage = currentPage, forceRefresh = false) => {
    try {
      const url = buildUsersUrl(targetPage);
      if (!forceRefresh) {
        const snap = peekAdminSnapshot<any>(url, 30000);
        if (snap) {
          applyUsersData(snap, targetPage);
          setLoading(false);
        } else {
          setLoading(true);
        }
      } else {
        clearAdminFetchCache('/api/admin/users');
        setLoading(true);
      }

      const data = await cachedAdminFetch<any>(url, 30000, { forceRefresh });
      if (data) {
        applyUsersData(data, targetPage);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchUsers(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, planFilter, statusFilter, roleTab]);

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    setCurrentPage(nextPage);
    fetchUsers(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const createdRole = formData.role;
    setAddError(null);
    setCreatingUser(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowAddModal(false);
        setFormData({
          businessName: '',
          ownerName: '',
          email: '',
          phone: '',
          role: 'businessman',
          plan: 'Pro' as BusinessUser['plan'],
          billingCycle: 'Monthly' as BillingCycle,
          status: 'active',
          aiCreditsTotal: 350,
          socialAccountsConnected: 3
        });
        showToast(`${createdRole === 'influencer' ? 'Influencer' : 'Business'} account created successfully`);
        fetchUsers(currentPage, true);
      } else {
        const errData = await res.json().catch(() => null);
        const msg = errData?.error || 'Failed to create account';
        setAddError(msg);
      }
    } catch {
      const msg = 'Failed to create account';
      setAddError(msg);
    } finally {
      setCreatingUser(false);
    }
  };

  const openEditModal = (user: BusinessUser) => {
    setEditError(null);
    setSelectedUser(user);
    setShowEditModal(true);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setEditError(null);
    setUpdatingUser(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedUser.id,
          businessName: selectedUser.businessName,
          ownerName: selectedUser.ownerName,
          email: selectedUser.email,
          phone: selectedUser.phone,
          role: selectedUser.role || 'businessman',
          plan: selectedUser.plan,
          billingCycle: selectedUser.billingCycle,
          status: selectedUser.status,
          aiCreditsTotal: selectedUser.aiCreditsTotal
        })
      });
      if (res.ok) {
        setShowEditModal(false);
        showToast('Account record updated');
        fetchUsers(currentPage, true);
      } else {
        const errData = await res.json().catch(() => null);
        setEditError(errData?.error || 'Failed to update account');
      }
    } catch {
      setEditError('Failed to update account');
    } finally {
      setUpdatingUser(false);
    }
  };

  const openDeleteModal = (user: BusinessUser) => {
    setDeleteError(null);
    setDeleteTarget({ id: user.id, name: user.businessName, role: user.role });
  };

  const confirmDeleteUser = async () => {
    if (!deleteTarget) return;

    setDeleteError(null);
    setDeletingUser(true);
    try {
      const res = await fetch(`/api/admin/users?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const deletedName = deleteTarget.name;
        if (viewingUser?.id === deleteTarget.id) {
          setViewingUser(null);
        }
        setDeleteTarget(null);
        showToast(`Account ${deletedName} removed`);
        fetchUsers(currentPage, true);
      } else {
        const errData = await res.json().catch(() => null);
        setDeleteError(errData?.error || 'Failed to delete account');
      }
    } catch {
      setDeleteError('Failed to delete account');
    } finally {
      setDeletingUser(false);
    }
  };

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToastType(type);
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const exportCSV = () => {
    const headers = ['ID', 'Role', 'Account / Business', 'Owner / Creator', 'Email', 'Phone', 'Plan', 'Billing Cycle', 'Amount (INR)', 'Status', 'AI Credits Used', 'AI Credits Total'];
    const rows = users.map(u => {
      const cycle = (u.billingCycle || 'Monthly') as BillingCycle;
      const amount = u.planAmount !== undefined ? u.planAmount : (PLAN_PRICING[u.plan]?.[cycle] ?? 0);
      return [
        u.id,
        u.role || 'businessman',
        `"${u.businessName}"`,
        `"${u.ownerName}"`,
        u.email,
        u.phone,
        u.plan,
        cycle,
        amount,
        u.status,
        u.aiCreditsUsed,
        u.aiCreditsTotal
      ];
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `dhandagrow-accounts-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-4 sm:bottom-6 right-4 sm:right-6 left-4 sm:left-auto z-[70] p-3.5 sm:p-4 rounded-xl border text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-4 backdrop-blur-md ${
            toastType === 'error'
              ? 'bg-red-50 dark:bg-red-950/90 border-red-300 dark:border-red-500/50 text-red-800 dark:text-red-200'
              : 'bg-emerald-50 dark:bg-emerald-950/90 border-emerald-300 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-200'
          }`}
        >
          {toastType === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          )}
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/40 flex items-center justify-center shrink-0 text-purple-600 dark:text-purple-400 shadow-sm shadow-purple-950/20">
            <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Businessmen & Influencers Directory
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 sm:line-clamp-none">
              Live MongoDB directory: Small shop merchants, enterprises & social creators
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <button
            onClick={exportCSV}
            className="flex-1 sm:flex-initial justify-center px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100/80 dark:bg-white/[0.05] hover:bg-slate-100/80 dark:hover:bg-white/[0.1] border border-slate-200/80 dark:border-white/10 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => {
              setAddError(null);
              setShowAddModal(true);
            }}
            className="flex-1 sm:flex-initial justify-center px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 hover:border-purple-400/60 shadow-lg shadow-purple-950/40 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {/* Role Segmentation Tabs: All, Businessman, Influencer */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 p-1.5 rounded-2xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 w-full sm:w-fit">
        <button
          onClick={() => setRoleTab('all')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
            roleTab === 'all'
              ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-500/25 dark:shadow-purple-950/40'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>All Accounts</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
              roleTab === 'all'
                ? 'bg-white/20 text-white'
                : 'bg-slate-200/80 text-slate-700 dark:bg-black/30 dark:text-slate-300'
            }`}
          >
            {counts.all || users.length}
          </span>
        </button>

        <button
          onClick={() => setRoleTab('businessman')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
            roleTab === 'businessman'
              ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-500/25 dark:shadow-purple-950/40'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
          }`}
        >
          <Building
            className={`w-4 h-4 shrink-0 ${
              roleTab === 'businessman' ? 'text-white' : 'text-purple-600 dark:text-purple-300'
            }`}
          />
          <span>Businessmen & Shops</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
              roleTab === 'businessman'
                ? 'bg-white/20 text-white'
                : 'bg-purple-500/15 text-purple-700 dark:bg-purple-500/20 dark:text-purple-200'
            }`}
          >
            {counts.businessmen}
          </span>
        </button>

        <button
          onClick={() => setRoleTab('influencer')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
            roleTab === 'influencer'
              ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white shadow-md shadow-pink-500/25 dark:shadow-pink-950/40'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
          }`}
        >
          <Sparkles
            className={`w-4 h-4 shrink-0 ${
              roleTab === 'influencer' ? 'text-white' : 'text-fuchsia-600 dark:text-fuchsia-300'
            }`}
          />
          <span>Influencers & Creators</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
              roleTab === 'influencer'
                ? 'bg-white/20 text-white'
                : 'bg-pink-500/15 text-pink-700 dark:bg-pink-500/20 dark:text-pink-200'
            }`}
          >
            {counts.influencers}
          </span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-[#081226] p-3 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-lg shadow-slate-200/60 dark:shadow-black/20 flex flex-col md:flex-row items-stretch md:items-center gap-2.5 sm:gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, owner, creator, email, or phone..."
            className="w-full pl-10 pr-4 py-2.5 sm:py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 transition shadow-sm"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full md:w-auto">
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="w-full sm:w-auto px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/10 hover:border-slate-200/80 dark:hover:border-white/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 text-slate-800 dark:text-slate-200 focus:outline-none transition cursor-pointer"
          >
            <option value="all">All Plans</option>
            <option value="free">Free Tier</option>
            <option value="pro">Pro Tier</option>
            <option value="pro plus">Pro Plus</option>
            <option value="business">Business</option>
            <option value="business premium">Business Premium</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/10 hover:border-slate-200/80 dark:hover:border-white/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 text-slate-800 dark:text-slate-200 focus:outline-none transition cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Mobile View Mode Switcher (Cards vs Table) */}
      <div className="flex md:hidden items-center justify-between text-xs px-1 text-slate-500 dark:text-slate-400">
        <span>
          {totalFiltered > 0
            ? `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, totalFiltered)} of ${totalFiltered} accounts`
            : `Showing ${users.length} accounts`}
        </span>
        <div className="flex items-center bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 rounded-xl p-0.5">
          <button
            onClick={() => setMobileLayout('cards')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
              mobileLayout === 'cards'
                ? 'bg-[#7d36fa] text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Cards</span>
          </button>
          <button
            onClick={() => setMobileLayout('table')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
              mobileLayout === 'table'
                ? 'bg-[#7d36fa] text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Table</span>
          </button>
        </div>
      </div>

      {/* Mobile Cards View (Displayed on mobile/tablet when Cards mode is selected) */}
      {mobileLayout === 'cards' && (
        <div className="space-y-3 md:hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {loading ? (
            <div className="col-span-full bg-white dark:bg-[#081226] rounded-2xl border border-slate-200/80 dark:border-white/10 p-8 text-center text-slate-500 dark:text-slate-400 text-xs">
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                <span>Loading accounts from SU AI Backend...</span>
              </div>
            </div>
          ) : users.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-[#081226] rounded-2xl border border-slate-200/80 dark:border-white/10 p-8 text-center text-slate-500 text-xs">
              No accounts found matching your selected filters.
            </div>
          ) : (
            users.map((user) => {
              const usagePercentage = Math.round((user.aiCreditsUsed / (user.aiCreditsTotal || 1)) * 100) || 0;
              const cycle = (user.billingCycle || 'Monthly') as BillingCycle;
              const effectiveAmount = user.planAmount !== undefined ? user.planAmount : (PLAN_PRICING[user.plan]?.[cycle] ?? 0);
              const isInfluencer = user.role === 'influencer';

              return (
                <div
                  key={user.id}
                  onClick={() => setViewingUser(user)}
                  className="bg-white dark:bg-[#081226] rounded-2xl border border-slate-200/80 dark:border-white/10 p-4 shadow-lg shadow-slate-200/60 dark:shadow-black/20 hover:border-purple-500/40 transition cursor-pointer flex flex-col justify-between space-y-3"
                >
                  {/* Card Top: Avatar, Names, Role & Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200/80 dark:border-white/10 bg-slate-100/80 dark:bg-white/5">
                        <img
                          src={getSafeAvatarUrl(user.avatar || user.profileImage, user.businessName || user.ownerName, user.role)}
                          alt={user.businessName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.businessName || user.ownerName)}&backgroundColor=${user.role === 'admin' ? 'f59e0b' : isInfluencer ? 'd946ef' : '7c3aed'}`;
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 dark:text-white text-sm truncate flex items-center gap-1.5">
                          <span>{user.businessName}</span>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.ownerName}</p>
                        {user.category && (
                          <span className="inline-block mt-0.5 text-[9px] font-normal px-1.5 py-0.5 rounded bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10">
                            {user.category}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          user.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                        {user.status}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                        user.role === 'admin'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                          : isInfluencer
                          ? 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30'
                          : 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
                      }`}>
                        {user.role === 'admin' ? 'Admin' : isInfluencer ? 'Influencer' : 'Business'}
                      </span>
                    </div>
                  </div>

                  {/* Quick Info Grid */}
                  <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Contact</span>
                      <span className="text-slate-900 dark:text-white font-mono text-[11px] block">{user.phone}</span>
                      <span className="text-slate-500 dark:text-slate-400 text-[10px] truncate block">{user.email}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Plan & Amount</span>
                      <span className="text-purple-700 dark:text-purple-300 font-semibold text-[11px] block">{user.plan} • {user.billingCycle || 'Monthly'}</span>
                      <span className="text-slate-900 dark:text-white font-mono font-bold text-xs block">₹{effectiveAmount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* AI Credits Bar */}
                  <div>
                    <div className="flex items-center justify-between text-[10px] mb-1">
                      <span className="text-slate-500 dark:text-slate-400">AI Credits Usage</span>
                      <span className="font-mono text-slate-900 dark:text-white">{user.aiCreditsUsed} / {user.aiCreditsTotal} ({usagePercentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100/80 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          usagePercentage > 85
                            ? 'bg-rose-500'
                            : isInfluencer
                            ? 'bg-gradient-to-r from-fuchsia-500 to-pink-500'
                            : 'bg-[#7d36fa]'
                        }`}
                        style={{ width: `${Math.min(100, usagePercentage)}%` }}
                      />
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="pt-2 border-t border-slate-200/80 dark:border-white/5 flex items-center justify-between gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => router.push(`/dashboard/brandkit?business=${encodeURIComponent(user.businessName)}&user=${encodeURIComponent(user.ownerName || '')}`)}
                      className="flex-1 py-1.5 px-2 rounded-lg text-xs text-purple-700 dark:text-purple-300 hover:text-slate-900 dark:hover:text-white bg-purple-500/15 hover:bg-purple-500/30 border border-purple-500/30 flex items-center justify-center gap-1 cursor-pointer transition"
                    >
                      <Palette className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                      <span className="text-[11px] font-medium">Brandkit</span>
                    </button>

                    <button
                      onClick={() =>
                        setNotifyTarget({
                          id: user.id,
                          name: user.businessName || user.ownerName || 'User',
                          email: user.email,
                          role: user.role,
                        })
                      }
                      className="p-1.5 rounded-lg text-amber-600 dark:text-amber-400 hover:text-slate-900 dark:hover:text-white hover:bg-amber-500/20 bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 cursor-pointer transition"
                      title="Send Notification"
                    >
                      <Bell className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setViewingUser(user)}
                      className="p-1.5 rounded-lg text-purple-600 dark:text-purple-400 hover:text-slate-900 dark:hover:text-white hover:bg-purple-500/20 bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 cursor-pointer transition"
                      title="Inspect Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => openEditModal(user)}
                      className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 cursor-pointer transition"
                      title="Edit Account"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => openDeleteModal(user)}
                      className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 cursor-pointer transition"
                      title="Delete Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
          </div>

          {!loading && totalFiltered > 0 && (
            <PaginationBar
              currentPage={currentPage}
              totalItems={totalFiltered}
              pageSize={PAGE_SIZE}
              onPageChange={handlePageChange}
              itemLabel="accounts"
              variant="card"
              className="border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#081226] shadow-lg shadow-slate-200/60 dark:shadow-black/20"
            />
          )}
        </div>
      )}

      {/* Users & Influencers Table (Hidden on mobile when cards mode is active) */}
      <div className={`bg-white dark:bg-[#081226] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-lg shadow-slate-200/60 dark:shadow-black/20 overflow-hidden ${
        mobileLayout === 'table' ? 'block' : 'hidden md:block'
      }`}>
        <div className="overflow-x-auto xl:overflow-x-visible purple-scrollbar">
          <table className="w-full min-w-[960px] xl:min-w-0 xl:table-fixed text-left text-xs">
            <thead className="bg-slate-100/80 dark:bg-white/[0.02] border-b border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 pl-4 pr-3 w-[25%] font-semibold whitespace-nowrap">Account & Name</th>
                <th className="py-3 px-3 w-[128px] font-semibold whitespace-nowrap">Role</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Contact Info</th>
                <th className="py-3 px-3 w-[96px] font-semibold whitespace-nowrap">Plan</th>
                <th className="py-3 px-2.5 w-[78px] font-semibold whitespace-nowrap">Amount</th>
                <th className="py-3 px-3 w-[104px] font-semibold whitespace-nowrap">AI Credits</th>
                <th className="py-3 px-2.5 w-[88px] font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 pl-2.5 pr-4 w-[134px] font-semibold text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 dark:text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                      <span>Loading accounts from SU AI Backend...</span>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No accounts found matching your selected filters.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const usagePercentage = Math.round((user.aiCreditsUsed / (user.aiCreditsTotal || 1)) * 100) || 0;
                  const cycle = (user.billingCycle || 'Monthly') as BillingCycle;
                  const effectiveAmount = user.planAmount !== undefined ? user.planAmount : (PLAN_PRICING[user.plan]?.[cycle] ?? 0);
                  const isInfluencer = user.role === 'influencer';

                  return (
                    <tr
                      key={user.id}
                      onClick={() => setViewingUser(user)}
                      className="hover:bg-slate-100/80 dark:hover:bg-white/[0.04] transition cursor-pointer group"
                    >
                      {/* Name & Account */}
                      <td className="py-3 pl-4 pr-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative w-9 h-9 xl:w-10 xl:h-10 rounded-xl overflow-hidden shrink-0 border border-slate-200/80 dark:border-white/10 shadow-sm flex items-center justify-center bg-slate-100/80 dark:bg-white/5 group-hover:border-purple-500/40 transition">
                            <img
                              src={getSafeAvatarUrl(user.avatar || user.profileImage, user.businessName || user.ownerName, user.role)}
                              alt={user.businessName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.businessName || user.ownerName)}&backgroundColor=${user.role === 'admin' ? 'f59e0b' : isInfluencer ? 'd946ef' : '7c3aed'}`;
                              }}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 min-w-0">
                              <span className="truncate group-hover:text-purple-700 dark:group-hover:text-purple-300 transition" title={user.businessName}>
                                {user.businessName}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal mt-0.5 flex items-center gap-1.5 min-w-0">
                              <span className="truncate" title={user.ownerName}>{user.ownerName}</span>
                              {user.category && (
                                <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 shrink-0 max-w-[90px] truncate">
                                  {user.category}
                                </span>
                              )}
                              {user.followerCount !== undefined && user.followerCount > 0 && (
                                <span className="text-[10px] text-fuchsia-600 dark:text-fuchsia-400 font-mono shrink-0">
                                  • {user.followerCount.toLocaleString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          user.role === 'admin'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                            : isInfluencer
                            ? 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30'
                            : 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
                        }`}>
                          {user.role === 'admin' ? (
                            <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                          ) : isInfluencer ? (
                            <Sparkles className="w-3 h-3 text-fuchsia-600 dark:text-fuchsia-400 shrink-0" />
                          ) : (
                            <Building className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                          )}
                          <span>
                            {user.role === 'admin'
                              ? 'Admin'
                              : isInfluencer
                              ? 'Influencer'
                              : 'Business'}
                          </span>
                        </span>
                      </td>

                      {/* Contact Info */}
                      <td className="py-3 px-3 min-w-0">
                        <div className="text-slate-900 dark:text-white font-mono text-[11px] truncate">{user.phone}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate" title={user.email}>{user.email}</div>
                      </td>

                      {/* Plan & Cycle */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 inline-block mb-0.5 max-w-full truncate">
                          {user.plan}
                        </span>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{user.billingCycle || 'Monthly'}</div>
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-2.5 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        ₹{effectiveAmount.toLocaleString('en-IN')}
                      </td>

                      {/* AI Credits */}
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-between text-[10px] mb-1 gap-1.5">
                          <span className="text-slate-500 dark:text-slate-400">Used</span>
                          <span className="font-mono text-slate-900 dark:text-white whitespace-nowrap">
                            {user.aiCreditsUsed}/{user.aiCreditsTotal}
                          </span>
                        </div>
                        <div className="w-full bg-slate-200/80 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              usagePercentage > 85
                                ? 'bg-rose-500'
                                : isInfluencer
                                ? 'bg-gradient-to-r from-fuchsia-500 to-pink-500'
                                : 'bg-[#7d36fa]'
                            }`}
                            style={{ width: `${Math.min(100, usagePercentage)}%` }}
                          />
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            user.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              user.status === 'active' ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-rose-500 dark:bg-rose-400'
                            }`}
                          />
                          {user.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/dashboard/brandkit?business=${encodeURIComponent(user.businessName)}&user=${encodeURIComponent(user.ownerName || '')}`);
                            }}
                            title="View Brandkit"
                            className="px-2 py-1 rounded-lg text-[11px] font-medium text-purple-700 dark:text-purple-300 hover:text-slate-900 dark:hover:text-white bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 transition flex items-center gap-1 cursor-pointer whitespace-nowrap shadow-xs"
                          >
                            <Palette className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                            <span>Brandkit</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (openActionMenu?.user.id === user.id) {
                                setOpenActionMenu(null);
                                return;
                              }
                              const rect = e.currentTarget.getBoundingClientRect();
                              const menuWidth = 180;
                              const openUp = window.innerHeight - rect.bottom < 190;
                              setOpenActionMenu({
                                user,
                                top: openUp ? rect.top - 6 : rect.bottom + 6,
                                left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)),
                                openUp,
                              });
                            }}
                            title="More Actions"
                            aria-label="More Actions"
                            aria-expanded={openActionMenu?.user.id === user.id}
                            className={`p-1.5 rounded-lg border transition cursor-pointer ${
                              openActionMenu?.user.id === user.id
                                ? 'bg-purple-500/15 border-purple-500/40 text-purple-700 dark:text-purple-300'
                                : 'bg-slate-100/80 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10'
                            }`}
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 10-per-page Pagination Bar */}
        {!loading && totalFiltered > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3.5 border-t border-slate-200/80 dark:border-white/[0.06] bg-slate-100/80 dark:bg-white/[0.01]">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Showing{' '}
              <span className="text-slate-900 dark:text-white font-semibold">
                {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, totalFiltered)}
              </span>{' '}
              of <span className="text-slate-900 dark:text-white font-semibold">{totalFiltered}</span> accounts
            </span>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200/80 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                  .map((p, idx, arr) => {
                    const prev = arr[idx - 1];
                    const showEllipsis = prev !== undefined && p - prev > 1;
                    return (
                      <React.Fragment key={p}>
                        {showEllipsis && (
                          <span className="px-1.5 text-xs text-slate-500">...</span>
                        )}
                        <button
                          type="button"
                          onClick={() => handlePageChange(p)}
                          className={`min-w-[30px] px-2 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            p === currentPage
                              ? 'bg-purple-600/30 border-purple-500/60 text-slate-900 dark:text-white'
                              : 'bg-slate-100/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    );
                  })}
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200/80 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Row Actions Dropdown Menu (unclipped across all rows) */}
      {openActionMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            top: openActionMenu.top,
            left: openActionMenu.left,
            transform: openActionMenu.openUp ? 'translateY(-100%)' : undefined,
          }}
          className="fixed z-50 w-44 rounded-xl bg-white dark:bg-[#0b1528] border border-slate-200 dark:border-white/15 shadow-xl dark:shadow-2xl p-1.5 animate-in fade-in zoom-in-95 duration-100"
        >
          <button
            type="button"
            onClick={() => {
              const u = openActionMenu.user;
              setOpenActionMenu(null);
              setNotifyTarget({
                id: u.id,
                name: u.businessName || u.ownerName || 'User',
                email: u.email,
                role: u.role,
              });
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300 transition cursor-pointer text-left"
          >
            <Bell className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Send Notification</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const u = openActionMenu.user;
              setOpenActionMenu(null);
              setViewingUser(u);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-purple-500/10 hover:text-purple-700 dark:hover:text-purple-300 transition cursor-pointer text-left"
          >
            <Eye className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>Inspect Details</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const u = openActionMenu.user;
              setOpenActionMenu(null);
              openEditModal(u);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition cursor-pointer text-left"
          >
            <Edit2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
            <span>Edit Account</span>
          </button>

          <div className="my-1 border-t border-slate-200/80 dark:border-white/10" />

          <button
            type="button"
            onClick={() => {
              const u = openActionMenu.user;
              setOpenActionMenu(null);
              openDeleteModal(u);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer text-left"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>Delete Account</span>
          </button>
        </div>
      )}

      {/* Add User / Creator Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white dark:bg-[#0B101D] max-w-xl w-full p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-[#1e2a42] shadow-2xl relative max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <Plus className="w-5 h-5 text-purple-600 dark:text-purple-400 stroke-[2.5]" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  Register New Account
                </h2>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              {addError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  <span>{addError}</span>
                </div>
              )}
              {/* Account Role Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2.5">
                  Account Role *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'businessman' })}
                    className={`p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between px-4 transition cursor-pointer ${
                      formData.role === 'businessman'
                        ? 'bg-gradient-to-r from-[#6366f1] via-[#7c3aed] to-[#a855f7] text-white border-purple-400/50 shadow-[0_0_25px_rgba(147,51,234,0.45)]'
                        : 'bg-white dark:bg-[#0e1628] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-[#1e2a42] hover:border-slate-600 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Store className={`w-4 h-4 ${formData.role === 'businessman' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                      <span>Businessman / Shop</span>
                    </div>
                    {formData.role === 'businessman' && (
                      <div className="w-4 h-4 rounded-full bg-slate-100/80 dark:bg-white/20 flex items-center justify-center text-slate-900 dark:text-white shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'influencer' })}
                    className={`p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between px-4 transition cursor-pointer ${
                      formData.role === 'influencer'
                        ? 'bg-gradient-to-r from-[#6366f1] via-[#7c3aed] to-[#a855f7] text-white border-purple-400/50 shadow-[0_0_25px_rgba(147,51,234,0.45)]'
                        : 'bg-white dark:bg-[#0e1628] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-[#1e2a42] hover:border-slate-600 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className={`w-4 h-4 ${formData.role === 'influencer' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                      <span>Influencer / Creator</span>
                    </div>
                    {formData.role === 'influencer' && (
                      <div className="w-4 h-4 rounded-full bg-slate-100/80 dark:bg-white/20 flex items-center justify-center text-slate-900 dark:text-white shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                </div>
              </div>

              {/* Business Name */}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {formData.role === 'influencer' ? 'Channel / Brand Name *' : 'Business Name *'}
                </label>
                <div className="relative flex items-center">
                  <Store className="w-4 h-4 text-purple-600 dark:text-purple-400 absolute left-3.5 pointer-events-none shrink-0" />
                  <input
                    type="text"
                    required
                    placeholder={
                      formData.role === 'influencer'
                        ? 'e.g. Surat Fashion Stories'
                        : 'Royal Garments & Boutique'
                    }
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className="w-full bg-white dark:bg-[#0e1628] border border-slate-200 dark:border-[#1e2a42] hover:border-slate-600 focus:border-purple-500 rounded-xl pl-10 pr-3.5 py-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Owner Name */}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {formData.role === 'influencer' ? 'Creator Full Name *' : 'Owner Name *'}
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 pointer-events-none shrink-0" />
                  <input
                    type="text"
                    required
                    placeholder={formData.role === 'influencer' ? 'Priya Sharma' : 'Rajesh Kumar'}
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    className="w-full bg-white dark:bg-[#0e1628] border border-slate-200 dark:border-[#1e2a42] hover:border-slate-600 focus:border-purple-500 rounded-xl pl-10 pr-3.5 py-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Email Address & Mobile Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 pointer-events-none shrink-0" />
                    <input
                      type="email"
                      required
                      placeholder="account@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-white dark:bg-[#0e1628] border border-slate-200 dark:border-[#1e2a42] hover:border-slate-600 focus:border-purple-500 rounded-xl pl-10 pr-3.5 py-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Mobile Phone *
                  </label>
                  <div className="relative flex items-center w-full bg-white dark:bg-[#0e1628] border border-slate-200 dark:border-[#1e2a42] hover:border-slate-600 focus-within:border-purple-500 rounded-xl px-3 py-2.5 sm:py-3 transition">
                    <div className="flex items-center gap-1 text-xs text-slate-700 dark:text-slate-300 pr-2 border-r border-slate-200/80 dark:border-white/10 shrink-0 select-none">
                      <span>🇮🇳</span>
                      <ChevronDown className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="bg-transparent pl-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none w-full"
                    />
                  </div>
                </div>
              </div>

              {/* Plan Tier & Billing Cycle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Plan Tier
                  </label>
                  <div className="relative flex items-center">
                    <select
                      value={formData.plan}
                      onChange={(e) => {
                        const newPlan = e.target.value as BusinessUser['plan'];
                        setFormData({
                          ...formData,
                          plan: newPlan,
                          aiCreditsTotal: PLAN_CREDITS[newPlan] || 350
                        });
                      }}
                      className="appearance-none w-full bg-white dark:bg-[#0e1628] border border-slate-200 dark:border-[#1e2a42] hover:border-slate-600 focus:border-purple-500 rounded-xl px-3.5 py-3 text-xs sm:text-sm text-slate-900 dark:text-white pr-9 focus:outline-none transition cursor-pointer"
                    >
                      <option value="Pro">Pro (₹799/mo)</option>
                      <option value="Pro Plus">Pro Plus (₹2,999/mo)</option>
                      <option value="Business">Business (₹4,999/mo)</option>
                      <option value="Business Premium">Business Premium (₹9,999/mo)</option>
                      <option value="Free">Free (₹0)</option>
                    </select>

                    <div className="absolute right-8 pointer-events-none hidden xs:flex items-center">
                      {formData.plan === 'Pro Plus' && (
                        <span className="text-[10px] font-semibold text-[#22d3ee] bg-[#4c1d95]/70 border border-[#7c3aed]/50 px-2 py-0.5 rounded">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Billing Cycle
                  </label>
                  <div className="relative flex items-center">
                    <select
                      value={formData.billingCycle}
                      onChange={(e) =>
                        setFormData({ ...formData, billingCycle: e.target.value as BillingCycle })
                      }
                      className="appearance-none w-full bg-white dark:bg-[#0e1628] border border-slate-200 dark:border-[#1e2a42] hover:border-slate-600 focus:border-purple-500 rounded-xl px-3.5 py-3 text-xs sm:text-sm text-slate-900 dark:text-white pr-9 focus:outline-none transition cursor-pointer"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Yearly">Yearly</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 sm:pt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-[#0e1628] border border-slate-200 dark:border-[#1e2a42] hover:bg-slate-100/80 dark:hover:bg-white/5 transition cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#7c3aed] to-[#9333ea] hover:brightness-110 shadow-[0_0_20px_rgba(147,51,234,0.45)] active:scale-95 transition flex items-center gap-1.5 cursor-pointer text-center disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>
                    {creatingUser
                      ? 'Creating...'
                      : formData.role === 'influencer'
                      ? 'Create Influencer'
                      : 'Create Business'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white dark:bg-[#081226] max-w-xl w-full p-4 sm:p-6 md:p-7 rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-2xl relative max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-3.5 mb-4 sm:mb-5 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
                <Edit2 className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Edit Account Details
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                    selectedUser.role === 'influencer'
                      ? 'bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-500/30'
                      : selectedUser.role === 'admin'
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                      : 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
                  }`}
                >
                  {selectedUser.role === 'influencer'
                    ? 'Influencer / Creator'
                    : selectedUser.role === 'admin'
                    ? 'Admin'
                    : 'Business'}
                </span>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-3.5 sm:space-y-4">
              {editError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}
              {/* Role Toggle in Edit */}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Account Role</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedUser({ ...selectedUser, role: 'businessman' })}
                    className={`p-2.5 sm:p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                      (selectedUser.role || 'businessman') === 'businessman'
                        ? 'bg-purple-600 text-white border-purple-500 shadow-md'
                        : 'bg-slate-50 dark:bg-[#0b162c] text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-white/10 hover:border-slate-200/80 dark:hover:border-white/20'
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    <span>Businessman</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedUser({ ...selectedUser, role: 'influencer' })}
                    className={`p-2.5 sm:p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                      selectedUser.role === 'influencer'
                        ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white border-pink-500 shadow-md'
                        : 'bg-slate-50 dark:bg-[#0b162c] text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-white/10 hover:border-slate-200/80 dark:hover:border-white/20'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Influencer</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">Account / Brand Name</label>
                <input
                  type="text"
                  value={selectedUser.businessName}
                  onChange={(e) => setSelectedUser({ ...selectedUser, businessName: e.target.value })}
                  className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/10 hover:border-slate-200/80 dark:hover:border-white/20 focus:border-purple-500 focus:outline-none text-slate-900 dark:text-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">Owner / Creator Name</label>
                <input
                  type="text"
                  value={selectedUser.ownerName}
                  onChange={(e) => setSelectedUser({ ...selectedUser, ownerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/10 hover:border-slate-200/80 dark:hover:border-white/20 focus:border-purple-500 focus:outline-none text-slate-900 dark:text-white transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">Plan Tier</label>
                  <select
                    value={selectedUser.plan}
                    onChange={(e) => {
                      const newPlan = e.target.value as BusinessUser['plan'];
                      setSelectedUser({
                        ...selectedUser,
                        plan: newPlan,
                        aiCreditsTotal: PLAN_CREDITS[newPlan] || selectedUser.aiCreditsTotal
                      });
                    }}
                    className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/10 hover:border-slate-200/80 dark:hover:border-white/20 focus:border-purple-500 focus:outline-none text-slate-800 dark:text-slate-200 transition cursor-pointer"
                  >
                    <option value="Free">Free (₹0)</option>
                    <option value="Pro">Pro (₹799/mo)</option>
                    <option value="Pro Plus">Pro Plus (₹2,999/mo)</option>
                    <option value="Business">Business (₹4,999/mo)</option>
                    <option value="Business Premium">Business Premium (₹9,999/mo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 sm:mb-2">Account Status</label>
                  <select
                    value={selectedUser.status}
                    onChange={(e) => setSelectedUser({ ...selectedUser, status: e.target.value as BusinessUser['status'] })}
                    className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/10 hover:border-slate-200/80 dark:hover:border-white/20 focus:border-purple-500 focus:outline-none text-slate-800 dark:text-slate-200 transition cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 sm:pt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5 border border-slate-200/80 dark:border-white/10 transition cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingUser}
                  className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] shadow-md shadow-purple-950/40 transition cursor-pointer text-center disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {updatingUser ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Slide-over User Detail Drawer */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            onClick={() => setViewingUser(null)}
            className="absolute inset-0 bg-slate-900/45 dark:bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
            <div className="w-screen max-w-full sm:max-w-md md:max-w-xl bg-white dark:bg-[#09142e] border-l border-slate-200/80 dark:border-white/10 shadow-2xl flex flex-col relative z-10 animate-in slide-in-from-right duration-300">
              {/* Header */}
              <div className="p-4 sm:p-6 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between bg-slate-100/80 dark:bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Account Intelligence</span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`/dashboard/users/${viewingUser.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-xs font-semibold transition"
                    title="Open Full Page View"
                  >
                    <span>Full Profile</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>

                  <button
                    onClick={() => setViewingUser(null)}
                    className="p-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
                {/* Hero Avatar & Identity */}
                <div className="relative overflow-hidden rounded-2xl p-4 sm:p-6 border border-slate-200/90 dark:border-white/10 bg-gradient-to-br from-purple-50/90 via-white to-slate-50 dark:from-purple-900/20 dark:via-slate-900/40 dark:to-slate-900/80 shadow-sm dark:shadow-none">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4">
                    <div className="relative shrink-0 w-fit">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden p-1 border border-purple-500/40 bg-gradient-to-br from-purple-500/20 to-fuchsia-500/10 shadow-xl">
                        <img
                          src={getSafeAvatarUrl(
                            viewingUser.avatar || viewingUser.profileImage,
                            viewingUser.businessName || viewingUser.ownerName,
                            viewingUser.role
                          )}
                          alt={viewingUser.businessName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-xl"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                              viewingUser.businessName || viewingUser.ownerName
                            )}&backgroundColor=7c3aed,db2777`;
                          }}
                        />
                      </div>
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-[#09142e]" />
                    </div>

                    <div className="space-y-1 min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">{viewingUser.businessName}</h3>
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-medium truncate">{viewingUser.ownerName}</p>

                      <div className="flex items-center gap-1.5 sm:gap-2 pt-1 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            viewingUser.role === 'admin'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                              : viewingUser.role === 'influencer'
                              ? 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30'
                              : 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
                          }`}
                        >
                          {viewingUser.role === 'admin' ? (
                            <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          ) : viewingUser.role === 'influencer' ? (
                            <Sparkles className="w-3 h-3 text-fuchsia-400" />
                          ) : (
                            <Building className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                          )}
                          <span>
                            {viewingUser.role === 'admin'
                              ? 'Admin'
                              : viewingUser.role === 'influencer'
                              ? 'Influencer'
                              : 'Businessman'}
                          </span>
                        </span>

                        {viewingUser.category && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10">
                            {viewingUser.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ID badge with copy */}
                  <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Database Record ID:</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(viewingUser.id);
                        setCopiedDrawerId(true);
                        setTimeout(() => setCopiedDrawerId(false), 2000);
                      }}
                      className="font-mono text-[11px] text-purple-700 dark:text-purple-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 bg-slate-100/80 dark:bg-white/5 px-2 py-0.5 rounded border border-slate-200/80 dark:border-white/5 transition w-fit cursor-pointer"
                    >
                      {copiedDrawerId ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                          <span>{viewingUser.id.slice(0, 14)}...</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 3 Metric Cards */}
                <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                  <div className="p-2 sm:p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 text-center">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Plan</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 truncate">{viewingUser.plan}</div>
                    <div className="text-[10px] text-purple-600 dark:text-purple-400 font-mono mt-0.5 truncate">
                      {viewingUser.billingCycle || 'Monthly'}
                    </div>
                  </div>

                  <div className="p-2 sm:p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 text-center">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Credits</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 font-mono truncate">
                      {viewingUser.aiCreditsUsed}/{viewingUser.aiCreditsTotal}
                    </div>
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">Allocated</div>
                  </div>

                  <div className="p-2 sm:p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 text-center">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Amount</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 font-mono truncate">
                      ₹{(viewingUser.planAmount ?? 0).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Plan Price</div>
                  </div>
                </div>

                {/* Contact & Verification Cards */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>Communication Channels</span>
                  </h4>

                  <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-2.5 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Email Address</span>
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className="font-mono text-slate-900 dark:text-white text-[11px] sm:text-xs truncate">{viewingUser.email}</span>
                        {viewingUser.emailVerified && (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 shrink-0">
                            Verified
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Phone Number</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-900 dark:text-white text-[11px] sm:text-xs">{viewingUser.phone}</span>
                        {viewingUser.phoneVerified && (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 shrink-0">
                            Verified
                          </span>
                        )}
                      </div>
                    </div>

                    {viewingUser.website && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Store Website</span>
                        <a
                          href={viewingUser.website.startsWith('http') ? viewingUser.website : `https://${viewingUser.website}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-700 dark:text-purple-300 font-mono flex items-center gap-1 underline text-[11px] sm:text-xs truncate"
                        >
                          <span className="truncate">{viewingUser.website}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Business Details if any */}
                {(viewingUser.sellingModel || (viewingUser.selectedServices && viewingUser.selectedServices.length > 0)) && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>E-Commerce & Services</span>
                    </h4>

                    <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-2.5 text-xs">
                      {viewingUser.sellingModel && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">Selling Model</span>
                          <span className="text-slate-900 dark:text-white font-mono">{viewingUser.sellingModel}</span>
                        </div>
                      )}

                      {viewingUser.selectedServices && viewingUser.selectedServices.length > 0 && (
                        <div>
                          <span className="text-slate-500 dark:text-slate-400 block mb-1.5">Selected AI Automation</span>
                          <div className="flex flex-wrap gap-1">
                            {viewingUser.selectedServices.map((s: string) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 rounded text-[10px] bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20"
                              >
                                {s.replace(/_/g, ' ')}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer Actions */}
              <div className="p-3.5 sm:p-5 border-t border-slate-200/80 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.02] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
                <button
                  onClick={() => {
                    router.push(`/dashboard/brandkit?business=${encodeURIComponent(viewingUser.businessName)}&user=${encodeURIComponent(viewingUser.ownerName || '')}`);
                  }}
                  style={{
                    background: 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)',
                  }}
                  className="w-full sm:w-auto py-2.5 px-3.5 rounded-xl text-slate-900 dark:text-white text-xs font-medium text-center transition flex items-center justify-center gap-1.5 shadow-md hover:brightness-110 cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5 shrink-0" />
                  <span>View Brandkit</span>
                </button>

                <a
                  href={`/dashboard/users/${viewingUser.id}`}
                  className="w-full sm:flex-1 py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold text-center transition shadow-lg shadow-purple-950/40 flex items-center justify-center gap-1.5"
                >
                  <span>Full Detail Page</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>

                <button
                  onClick={() => {
                    openEditModal(viewingUser);
                    setViewingUser(null);
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200/80 dark:border-white/10 transition cursor-pointer text-center"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md animate-in fade-in"
          onClick={() => {
            if (!deletingUser) setDeleteTarget(null);
          }}
        >
          <div
            className="bg-white dark:bg-[#0B101D] max-w-md w-full p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-red-500/25 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3.5 mb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center shrink-0">
                  <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                    Delete Account
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    This action cannot be undone
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingUser}
                onClick={() => setDeleteTarget(null)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {deleteError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-5">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-slate-900 dark:text-white">{deleteTarget.name}</span>
              {deleteTarget.role && (
                <span className="text-slate-500 dark:text-slate-400">
                  {' '}
                  ({deleteTarget.role === 'influencer' ? 'Influencer / Creator' : deleteTarget.role === 'admin' ? 'Admin' : 'Business'})
                </span>
              )}
              ?
            </p>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-2.5">
              <button
                type="button"
                disabled={deletingUser}
                onClick={() => setDeleteTarget(null)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-[#0e1628] border border-slate-200 dark:border-[#1e2a42] hover:bg-slate-100/80 dark:hover:bg-white/5 transition cursor-pointer text-center disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingUser}
                onClick={confirmDeleteUser}
                className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-red-600 hover:bg-red-500 shadow-lg shadow-red-950/50 transition flex items-center gap-1.5 cursor-pointer text-center disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" />
                <span>{deletingUser ? 'Deleting...' : 'Yes, Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      <SendNotificationModal
        isOpen={Boolean(notifyTarget)}
        onClose={() => setNotifyTarget(null)}
        initialUser={notifyTarget}
        onSuccess={({ title }) => {
          showToast(`Notification "${title}" sent to ${notifyTarget?.name || 'user'}`);
        }}
      />
    </div>
  );
}
