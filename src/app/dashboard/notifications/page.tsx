'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { PaginationBar } from '@/components/PaginationBar';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Trash2,
  Check,
  ExternalLink,
  Info,
  Settings,
  Search,
  X,
  Pin,
  Activity,
  Sliders,
  Send,
  Users,
  ChevronDown
} from 'lucide-react';
import { SystemNotification } from '@/lib/types';
import SendNotificationModal from '@/components/SendNotificationModal';

interface ExtendedNotification extends SystemNotification {
  pinned?: boolean;
}

const INITIAL_NOTIFICATIONS: ExtendedNotification[] = [
  {
    id: 'notif-1',
    title: 'High AI Token Spike Detected',
    message:
      'WhatsApp Automated Sales & Chat Bot generated 34,120 API requests in the last 4 hours, crossing 85% of standard peak thresholds.',
    type: 'warning',
    category: 'AI Engine',
    timestamp: '10 minutes ago',
    read: false,
    pinned: false,
    actionUrl: '/dashboard/ai-content'
  },
  {
    id: 'notif-2',
    title: 'New Pro Plus Annual Subscription Activated',
    message:
      'Rajdhani Saree Mandir (Surat) upgraded to Pro Plus Annual Plan (₹28,790) via Razorpay UPI.',
    type: 'success',
    category: 'Billing',
    timestamp: '28 minutes ago',
    read: false,
    pinned: false,
    actionUrl: '/dashboard/billing'
  },
  {
    id: 'notif-3',
    title: 'Blocked IP from Admin Sign-in Attempt',
    message:
      'Firewall automatically blocked IP 185.220.101.5 (Tor Exit Node) after 5 repeated invalid 2FA attempts.',
    type: 'alert',
    category: 'Security',
    timestamp: '1 hour ago',
    read: false,
    pinned: false,
    actionUrl: '/dashboard/security'
  },
  {
    id: 'notif-4',
    title: '4 High-Intent Leads Received',
    message:
      'New merchant inquiries received from Delhi, Jaipur and Mumbai requesting custom DhandaGrow WhatsApp CRM onboarding.',
    type: 'info',
    category: 'Leads',
    timestamp: '2 hours ago',
    read: true,
    pinned: false,
    actionUrl: '/dashboard/leads'
  },
  {
    id: 'notif-5',
    title: 'Meta Ad Campaign Performance Milestone',
    message:
      'Weekend Monsoon Combo 40% Off campaign crossed 45,600 reach with 412 verified retail conversions.',
    type: 'success',
    category: 'Campaigns',
    timestamp: '5 hours ago',
    read: true,
    pinned: false,
    actionUrl: '/dashboard/campaigns'
  },
  {
    id: 'notif-6',
    title: 'Automated Database Backup Completed',
    message:
      'Nightly incremental backup of all 1,840 merchant profiles and transaction ledgers encrypted and synced to cold storage.',
    type: 'info',
    category: 'System',
    timestamp: 'Yesterday at 04:00 AM',
    read: true,
    pinned: false
  }
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<ExtendedNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);
  const [sentNotifications, setSentNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!showHeaderMenu) return;
    const close = () => setShowHeaderMenu(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowHeaderMenu(false);
    };
    window.addEventListener('click', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [showHeaderMenu]);

  // Notification Settings Preferences State
  const [settings, setSettings] = useState<Record<string, boolean>>({
    emailAlerts: true,
    criticalSpikePush: true,
    billingReceipts: true,
    securityBlock2FA: true,
    userAlerts: true,
    supportAlerts: true,
    leadAlerts: true,
    blogAlerts: true,
    campaignAlerts: true,
    nightlyDigest: false
  });

  const [backendStatus, setBackendStatus] = useState<{ connected: boolean; latencyMs: number }>({
    connected: true,
    latencyMs: 0,
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const [totalItems, setTotalItems] = useState(0);
  const [apiTotalCount, setApiTotalCount] = useState<number | null>(null);
  const [apiUnreadCount, setApiUnreadCount] = useState<number | null>(null);
  const [apiSecurityCount, setApiSecurityCount] = useState<number | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const PAGE_SIZE = 8;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, debouncedSearch]);

  const fetchNotifications = async (isCancelled = () => false) => {
    try {
      setLoading(true);
      const { cachedAdminFetch, prefetchAdminFetch } = await import('@/lib/adminFetch');
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });
      if (categoryFilter !== 'all' && categoryFilter !== 'sent') params.set('category', categoryFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);

      const [data, healthData] = await Promise.all([
        cachedAdminFetch<any>(`/api/admin/notifications?${params.toString()}`, 30000),
        cachedAdminFetch<any>('/api/admin/backend-status', 10000).catch(() => null),
      ]);
      if (!isCancelled() && healthData) {
        const h = healthData.health || healthData;
        setBackendStatus({
          connected: Boolean(h.connected),
          latencyMs: Number(h.latencyMs || 0),
        });
      }
      if (!isCancelled() && data) {
        let totalVal = 0;
        if (Array.isArray(data.notifications)) {
          setNotifications(data.notifications);
          totalVal = typeof data.total === 'number' ? data.total : data.notifications.length;
          setTotalItems(totalVal);
        }
        if (currentPage * PAGE_SIZE < totalVal) {
          const nextParams = new URLSearchParams(params);
          nextParams.set('page', String(currentPage + 1));
          prefetchAdminFetch(`/api/admin/notifications?${nextParams.toString()}`, 30000);
        }
        if (typeof data.totalCount === 'number') setApiTotalCount(data.totalCount);
        if (typeof data.unreadCount === 'number') setApiUnreadCount(data.unreadCount);
        if (typeof data.securityCount === 'number') setApiSecurityCount(data.securityCount);
        if (data.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
      }
    } catch {
      // ignore
    } finally {
      if (!isCancelled()) setLoading(false);
    }
  };

  const fetchSentNotifications = async (isCancelled = () => false) => {
    try {
      const { cachedAdminFetch } = await import('@/lib/adminFetch');
      const data = await cachedAdminFetch<any>('/api/admin/notifications/send?limit=50', 5000);
      if (!isCancelled() && Array.isArray(data?.notifications)) {
        setSentNotifications(data.notifications);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchNotifications(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [currentPage, categoryFilter, debouncedSearch]);

  useEffect(() => {
    let cancelled = false;
    fetchSentNotifications(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, []);

  const notifyHeaderRefresh = () => {
    window.dispatchEvent(new Event('dhandagrow-notifications-updated'));
  };

  const markAsRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    showToast('Notification marked as read');
    await fetch('/api/admin/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'markRead', id })
    }).catch(() => {});
    notifyHeaderRefresh();
  };

  const togglePin = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
    await fetch('/api/admin/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'togglePin', id })
    }).catch(() => {});
    notifyHeaderRefresh();
  };

  const markAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read');
    await fetch('/api/admin/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'markAllRead' })
    }).catch(() => {});
    notifyHeaderRefresh();
  };

  const deleteNotification = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    showToast('Notification removed');
    await fetch(`/api/admin/notifications?id=${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }).catch(() => {});
    notifyHeaderRefresh();
  };

  const clearAllRead = async () => {
    const unreadOnly = notifications.filter((n) => !n.read);
    setNotifications(unreadOnly);
    showToast('Cleared all read notifications');
    await fetch('/api/admin/notifications?clearRead=true', {
      method: 'DELETE'
    }).catch(() => {});
    notifyHeaderRefresh();
  };

  // Metrics
  const totalCount = apiTotalCount ?? notifications.length;
  const unreadCount = apiUnreadCount ?? notifications.filter((n) => !n.read).length;
  const securityCount = apiSecurityCount ?? notifications.filter((n) => n.category.toLowerCase() === 'security').length;

  // Server-paginated Notifications
  const filteredNotifications = notifications;

  // Separate Today vs Yesterday & Earlier using actual createdAt date
  const isNotificationToday = (n: ExtendedNotification & { createdAt?: string }) => {
    if (n.createdAt) {
      const d = new Date(n.createdAt);
      if (!Number.isNaN(d.getTime())) {
        return d.toDateString() === new Date().toDateString();
      }
    }
    const ts = (n.timestamp || '').toLowerCase();
    return ts.includes('just now') || ts.includes('min') || ts.includes('hour');
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedNotifications = notifications;

  const todayNotifications = paginatedNotifications.filter(isNotificationToday);
  const earlierNotifications = paginatedNotifications.filter((n) => !isNotificationToday(n));

  const getNotificationCategoryBadge = (category: string) => {
    switch (category.toLowerCase()) {
      case 'ai engine':
        return 'bg-amber-500/15 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-500/30';
      case 'billing':
        return 'bg-emerald-500/15 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30';
      case 'security':
        return 'bg-rose-500/15 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-500/30';
      case 'campaigns':
        return 'bg-purple-500/15 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-500/30';
      case 'leads':
        return 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30';
      default:
        return 'bg-slate-200/80 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700/50';
    }
  };

  const getNotificationTypeIcon = (type: SystemNotification['type']) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />;
      case 'success':
        return <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />;
      case 'alert':
        return <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />;
      default:
        return <Info className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />;
    }
  };

  const getNotificationAccentBorder = (type: SystemNotification['type']) => {
    switch (type) {
      case 'warning':
        return 'from-amber-400 to-amber-600 shadow-[0_0_12px_#f59e0b]';
      case 'success':
        return 'from-emerald-400 to-emerald-600 shadow-[0_0_12px_#10b981]';
      case 'alert':
        return 'from-rose-400 to-rose-600 shadow-[0_0_12px_#f43f5e]';
      default:
        return 'from-purple-400 to-purple-600 shadow-[0_0_12px_#a855f7]';
    }
  };

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50 p-3 sm:p-4 rounded-xl bg-slate-50/90 dark:bg-[#0e1f38]/95 border border-purple-500/40 text-purple-700 dark:text-purple-200 text-xs font-medium shadow-2xl flex items-center gap-2.5 backdrop-blur-md animate-in slide-in-from-bottom-4 max-w-[90vw] sm:max-w-md">
          <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      <div className="space-y-4 sm:space-y-6 pb-12 font-sans w-full max-w-full min-w-0 overflow-x-hidden">

      {/* Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 gap-1.5 sm:gap-2">
        <span className="hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer">System Workspace</span>
        <span className="text-slate-600">&gt;</span>
        <span className="text-slate-700 dark:text-slate-300 font-medium">Notifications & Alerts</span>
      </div>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-purple-500/15 dark:bg-purple-900/30 border border-purple-500/40 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-sm dark:shadow-purple-950/40 shrink-0">
            <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug truncate">
              Notifications & Alerts
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 sm:line-clamp-none">
              Real-time platform logs, payment receipts, AI threshold alerts and system events.
            </p>
          </div>
        </div>

        {/* Single-row Action Controls: Primary CTA + Manage Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowSendModal(true)}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 border border-purple-400/30 text-xs font-semibold text-white shadow-md shadow-purple-500/20 dark:shadow-purple-900/40 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5 shrink-0" />
            <span>Send Notification</span>
          </button>

          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setShowHeaderMenu((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#0e1628] hover:bg-slate-50 dark:hover:bg-[#142038] border border-slate-200 dark:border-[#1e2a42] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white shadow-sm transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Actions</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showHeaderMenu ? 'rotate-180' : ''}`} />
            </button>

            {showHeaderMenu && (
              <div className="absolute right-0 top-full mt-2 w-52 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-purple-500/35 shadow-xl py-1.5 z-50 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    markAllAsRead();
                    setShowHeaderMenu(false);
                  }}
                  disabled={unreadCount === 0}
                  className="w-full px-3.5 py-2 text-left flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-500/15 disabled:opacity-45 disabled:pointer-events-none transition cursor-pointer font-medium"
                >
                  <span className="flex items-center gap-2.5">
                    <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span>Mark all read</span>
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 text-[10px] font-semibold">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clearAllRead();
                    setShowHeaderMenu(false);
                  }}
                  disabled={notifications.filter((n) => n.read).length === 0}
                  className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-300 disabled:opacity-45 disabled:pointer-events-none transition cursor-pointer font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Clear read</span>
                </button>

                <div className="my-1 border-t border-slate-200/80 dark:border-white/10" />

                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(true);
                    setShowHeaderMenu(false);
                  }}
                  className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer font-medium"
                >
                  <Settings className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Notification Settings</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top 4 KPI / Status Cards (2 cols on mobile, 4 cols on lg) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Card 1: TOTAL ALERTS */}
        <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-3.5 sm:p-5 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              TOTAL ALERTS
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-sm shadow-purple-950/40 shrink-0">
              <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-600 dark:text-purple-400" />
            </div>
          </div>

          <div className="my-2 sm:my-3">
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-mono tracking-tight">
              {totalCount}
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 min-w-0">
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate min-w-0">Aggregated events</span>
            <div className="w-12 sm:w-14 xl:w-16 h-5 sm:h-7 shrink-0">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 35">
                <path
                  d="M 0,26 Q 20,26 35,20 T 70,12 T 100,5"
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 2: UNREAD ALERTS */}
        <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-3.5 sm:p-5 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              UNREAD ALERTS
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-sm shadow-amber-950/40 shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 dark:text-amber-400" />
            </div>
          </div>

          <div className="my-2 sm:my-3">
            <div className="text-2xl sm:text-3xl font-bold text-[#38bdf8] font-mono tracking-tight">
              {unreadCount}
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 min-w-0">
            <span className="px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-medium bg-cyan-500/15 dark:bg-cyan-950/60 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 inline-flex items-center gap-1 sm:gap-1.5 min-w-0 max-w-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4] shadow-[0_0_6px_#06b6d4] shrink-0" />
              <span className="truncate">Requiring review</span>
            </span>
            <div className="w-12 sm:w-14 xl:w-16 h-5 sm:h-7 shrink-0">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 35">
                <path
                  d="M 0,28 Q 20,28 40,22 T 75,12 T 100,4"
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 3: SECURITY EVENTS */}
        <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-3.5 sm:p-5 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              SECURITY EVENTS
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-sm shadow-rose-950/40 shrink-0">
              <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-600 dark:text-rose-400" />
            </div>
          </div>

          <div className="my-2 sm:my-3">
            <div className="text-2xl sm:text-3xl font-bold text-[#f43f5e] font-mono tracking-tight">
              {securityCount}
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 min-w-0">
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate min-w-0">Firewall & 2FA</span>
            <div className="w-12 sm:w-14 xl:w-16 h-5 sm:h-7 shrink-0">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 35">
                <path
                  d="M 0,27 Q 25,27 45,22 T 80,10 T 100,6"
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 4: SYSTEM HEALTH */}
        <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-3.5 sm:p-5 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              SYSTEM HEALTH
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm shadow-emerald-950/40 shrink-0">
              <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>

          <div className="my-2 sm:my-3">
            <div className="text-2xl sm:text-3xl font-bold text-[#10b981] font-mono tracking-tight">
              {backendStatus.connected
                ? `${Math.max(90, 100 - securityCount * 0.25).toFixed(2).replace(/\.00$/, '')}%`
                : 'Offline'}
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 min-w-0">
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate min-w-0">
              {backendStatus.connected
                ? `SU AI Backend (${backendStatus.latencyMs}ms)`
                : 'Backend Unreachable'}
            </span>
            <div className="w-12 sm:w-14 xl:w-16 h-5 sm:h-7 shrink-0">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 35">
                <path
                  d="M 0,20 L 30,20 L 36,8 L 44,30 L 50,14 L 56,24 L 62,20 L 100,20"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs & Search Bar (Responsive Layout) */}
      <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-3 sm:gap-4 pt-1 w-full min-w-0">
        {/* Left Category Tabs */}
        <div className="flex items-center gap-1.5 flex-nowrap sm:flex-wrap overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 scrollbar-none min-w-0 flex-1">
          {[
            { id: 'all', label: `All (${totalCount})` },
            { id: 'unread', label: `Unread (${unreadCount})` },
            { id: 'users', label: 'Users' },
            { id: 'billing', label: 'Billing' },
            { id: 'support', label: 'Support' },
            { id: 'leads', label: 'Leads' },
            { id: 'blog', label: 'Blog' },
            { id: 'ai engine', label: 'AI Engine' },
            { id: 'security', label: 'Security' },
            { id: 'campaigns', label: 'Campaigns' },
            { id: 'system', label: 'System' },
            { id: 'sent', label: `Sent to Users (${sentNotifications.length})` }
          ].map((tab) => {
            const isActive = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition shrink-0 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#7c3aed] text-white shadow-md shadow-purple-600/30'
                    : 'bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-500'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right Search Input */}
        <div className="relative w-full xl:w-72 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notifications or logs..."
            className="w-full bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-xl pl-9 pr-7 sm:pr-8 py-2 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-500 hover:border-slate-500 focus:outline-none focus:border-purple-500 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Notifications List with Timeline Dividers */}
      <div className="space-y-4">
        {categoryFilter === 'sent' ? (
          sentNotifications.length === 0 ? (
            <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-8 sm:p-12 text-center shadow-lg">
              <Send className="w-8 h-8 sm:w-10 sm:h-10 text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No user notifications sent yet</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Click &quot;Send Notification&quot; above to send offers, updates, or alerts to users.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 sm:space-y-3">
              {sentNotifications
                .filter((sn) => {
                  if (!searchQuery.trim()) return true;
                  const q = searchQuery.toLowerCase();
                  return (
                    (sn.title || '').toLowerCase().includes(q) ||
                    (sn.message || '').toLowerCase().includes(q) ||
                    (sn.moduleLabel || '').toLowerCase().includes(q) ||
                    (sn.messageTypeLabel || '').toLowerCase().includes(q) ||
                    (sn.targetUserName || '').toLowerCase().includes(q)
                  );
                })
                .map((sn) => (
                  <div
                    key={sn.id}
                    className="relative bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-4 sm:p-5 transition hover:border-purple-500/35 overflow-hidden"
                  >
                    <div className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b from-purple-400 to-purple-600" />
                    <div className="pl-2.5 sm:pl-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">{sn.title}</h3>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-500/15 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                            {sn.messageTypeLabel}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                            {sn.moduleLabel}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                          <Users className="w-3 h-3" />
                          {sn.target === 'single_user'
                            ? sn.targetUserName || '1 User'
                            : `${sn.recipientCount || 0} Users (${String(sn.target || '').replace('_', ' ')})`}
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{sn.message}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                        <span>{sn.timestamp || 'Just now'}</span>
                        {sn.actionUrl && (
                          <span className="font-mono text-[10px] text-purple-600 dark:text-purple-400">{sn.actionUrl}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )
        ) : loading ? (
          <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-8 sm:p-12 text-center shadow-lg">
            <Bell className="w-8 h-8 text-purple-400/60 mx-auto mb-3 animate-pulse" />
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-8 sm:p-12 text-center shadow-lg">
            <Bell className="w-8 h-8 sm:w-10 sm:h-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No notifications in this filter</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              You are all caught up! New events and alerts will appear here in real time.
            </p>
          </div>
        ) : (
          <>
            {/* TODAY SECTION */}
            {todayNotifications.length > 0 && (
              <div className="space-y-2.5 sm:space-y-3">
                <div className="flex items-center gap-3 sm:gap-4 py-1.5 sm:py-2">
                  <div className="flex-1 h-px bg-slate-100/80 dark:bg-white/[0.06]" />
                  <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 uppercase tracking-widest select-none">
                    TODAY
                  </span>
                  <div className="flex-1 h-px bg-slate-100/80 dark:bg-white/[0.06]" />
                </div>

                {todayNotifications.map((n) => (
                  <NotificationCard
                    key={n.id}
                    notification={n}
                    onMarkRead={() => markAsRead(n.id)}
                    onTogglePin={() => togglePin(n.id)}
                    onDelete={() => deleteNotification(n.id)}
                    badgeClass={getNotificationCategoryBadge(n.category)}
                    typeIcon={getNotificationTypeIcon(n.type)}
                    accentBorderGradient={getNotificationAccentBorder(n.type)}
                  />
                ))}
              </div>
            )}

            {/* EARLIER / YESTERDAY SECTION */}
            {earlierNotifications.length > 0 && (
              <div className="space-y-2.5 sm:space-y-3 pt-2">
                <div className="flex items-center gap-3 sm:gap-4 py-1.5 sm:py-2">
                  <div className="flex-1 h-px bg-slate-100/80 dark:bg-white/[0.06]" />
                  <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 uppercase tracking-widest select-none">
                    YESTERDAY & EARLIER
                  </span>
                  <div className="flex-1 h-px bg-slate-100/80 dark:bg-white/[0.06]" />
                </div>

                {earlierNotifications.map((n) => (
                  <NotificationCard
                    key={n.id}
                    notification={n}
                    onMarkRead={() => markAsRead(n.id)}
                    onTogglePin={() => togglePin(n.id)}
                    onDelete={() => deleteNotification(n.id)}
                    badgeClass={getNotificationCategoryBadge(n.category)}
                    typeIcon={getNotificationTypeIcon(n.type)}
                    accentBorderGradient={getNotificationAccentBorder(n.type)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* 8-per-page Pagination Bar */}
        {categoryFilter !== 'sent' && !loading && (
          <PaginationBar
            currentPage={safePage}
            totalItems={totalItems}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="notifications"
          />
        )}
      </div>

      </div>

      {/* NOTIFICATION SETTINGS MODAL (Responsive) */}
      {showSettingsModal && (
        <div
          onClick={() => setShowSettingsModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col p-4 sm:p-6 shadow-2xl relative overflow-hidden"
          >
            <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-200/80 dark:border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-purple-500/15 dark:bg-purple-900/40 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-tight">
                    Notification Preferences
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Choose which real-time alerts you receive
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                aria-label="Close Notification Preferences"
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100/80 dark:hover:bg-white/5 transition cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto overflow-x-hidden purple-scrollbar">
              {[
                {
                  key: 'userAlerts',
                  title: 'Users & Account Alerts',
                  desc: 'New business/influencer signups, suspensions & deletions'
                },
                {
                  key: 'billingReceipts',
                  title: 'Billing Receipts & Upgrades',
                  desc: 'Real-time payment confirmations & plan price updates'
                },
                {
                  key: 'supportAlerts',
                  title: 'Support & Refund Alerts',
                  desc: 'New support tickets, priority escalations & refunds'
                },
                {
                  key: 'leadAlerts',
                  title: 'Leads & CRM Inquiries',
                  desc: 'New business leads & status conversions'
                },
                {
                  key: 'blogAlerts',
                  title: 'Blog & Content Alerts',
                  desc: 'New articles published or saved as drafts'
                },
                {
                  key: 'campaignAlerts',
                  title: 'Campaigns & Marketing Alerts',
                  desc: 'Campaign launches, pauses & reach milestones'
                },
                {
                  key: 'criticalSpikePush',
                  title: 'AI Token Spike Push Alerts',
                  desc: 'Notify admin when API usage spikes above 80%'
                },
                {
                  key: 'securityBlock2FA',
                  title: 'Firewall IP Block Warnings',
                  desc: 'Log and notify on repeated brute-force 2FA failures'
                },
                {
                  key: 'emailAlerts',
                  title: 'Instant Critical Alert Emails',
                  desc: 'Send email on high severity security & server downtime'
                }
              ].map((pref, index, list) => {
                const enabled = Boolean(settings[pref.key]);
                const isLastOdd = list.length % 2 === 1 && index === list.length - 1;
                return (
                  <div
                    key={pref.key}
                    onClick={() => setSettings({ ...settings, [pref.key]: !enabled })}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-white/[0.07] bg-slate-50/70 dark:bg-white/[0.02] hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:border-purple-400/50 transition-colors cursor-pointer select-none min-w-0 ${
                      isLastOdd ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                        {pref.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {pref.desc}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`Toggle ${pref.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSettings({ ...settings, [pref.key]: !enabled });
                      }}
                      className={`w-10 h-6 shrink-0 rounded-full p-1 transition-colors duration-200 flex items-center cursor-pointer ${
                        enabled ? 'bg-[#7c3aed]' : 'bg-slate-300 dark:bg-slate-700/70'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          enabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-3.5 mt-3.5 border-t border-slate-200/80 dark:border-white/10 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/5 border border-slate-200/80 dark:border-white/10 transition cursor-pointer text-center"
              >
                Close
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowSettingsModal(false);
                  showToast('Notification settings saved');
                  await fetch('/api/admin/notifications', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'saveSettings', settings })
                  }).catch(() => {});
                  await fetchNotifications();
                  notifyHeaderRefresh();
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7c3aed] hover:bg-[#6d28d9] shadow-md shadow-purple-600/25 transition cursor-pointer text-center"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
      <SendNotificationModal
        isOpen={showSendModal}
        onClose={() => setShowSendModal(false)}
        onSuccess={({ recipientCount, title }) => {
          showToast(`Notification "${title}" sent to ${recipientCount} user${recipientCount === 1 ? '' : 's'}`);
          fetchSentNotifications();
        }}
      />
    </>
  );
}

// Subcomponent: Individual Responsive Notification Card
function NotificationCard({
  notification,
  onMarkRead,
  onTogglePin,
  onDelete,
  badgeClass,
  typeIcon,
  accentBorderGradient
}: {
  notification: ExtendedNotification;
  onMarkRead: () => void;
  onTogglePin: () => void;
  onDelete: () => void;
  badgeClass: string;
  typeIcon: React.ReactNode;
  accentBorderGradient: string;
}) {
  return (
    <div
      className={`bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] hover:border-purple-400/60 dark:hover:border-slate-600/80 rounded-2xl p-3.5 sm:p-5 relative overflow-hidden shadow-md dark:shadow-lg transition-all group`}
    >
      {/* Curved glowing vertical indicator bar on the left edge */}
      <div
        className={`w-1 sm:w-1.5 bg-gradient-to-b ${accentBorderGradient} rounded-l-2xl absolute left-0 top-0 bottom-0`}
      />

      <div className="pl-1.5 sm:pl-3 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-3.5">
        {/* Left side content */}
        <div className="space-y-1 sm:space-y-1.5 min-w-0 flex-1">
          {/* Header Row: Type Icon + Title + Category Badge + Unread Purple Dot */}
          <div className="flex items-start sm:items-center gap-2 sm:gap-2.5 flex-wrap">
            {typeIcon}
            <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white tracking-tight leading-snug">
              {notification.title}
            </h3>

            {/* Category Badge */}
            <span
              className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${badgeClass}`}
            >
              {notification.category}
            </span>

            {/* Glowing Purple Unread Dot */}
            {!notification.read && (
              <span className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_#a855f7] shrink-0" />
            )}

            {/* Pinned badge if pinned */}
            {notification.pinned && (
              <span className="text-[9px] sm:text-[10px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/15 dark:bg-amber-950/40 border border-amber-500/30 px-1.5 py-0.5 rounded flex items-center gap-1">
                <Pin className="w-2.5 h-2.5 fill-amber-400" />
                Pinned
              </span>
            )}
          </div>

          {/* Description / Message */}
          <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 font-normal leading-relaxed max-w-3xl break-words">
            {notification.message}
          </p>

          {/* Timestamp and Action URL */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            <span>{notification.timestamp}</span>
            {notification.actionUrl && (
              <Link
                href={notification.actionUrl}
                className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium inline-flex items-center gap-1 transition"
              >
                <span>View in dashboard</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>

        {/* Right side actions group (Neat touch targets on mobile) */}
        <div className="flex items-center gap-1.5 sm:gap-2 self-end md:self-center shrink-0 mt-1 md:mt-0">
          {/* Mark read button */}
          <button
            onClick={onMarkRead}
            disabled={notification.read}
            title={notification.read ? 'Already read' : 'Mark read'}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center transition cursor-pointer ${
              notification.read
                ? 'bg-transparent border-transparent text-slate-600 cursor-default opacity-40'
                : 'bg-slate-50 dark:bg-[#121c2e] hover:bg-slate-50 dark:hover:bg-[#1b2840] border-slate-200 dark:border-[#23314d] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* Pin button */}
          <button
            onClick={onTogglePin}
            title={notification.pinned ? 'Unpin' : 'Pin to top'}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center transition cursor-pointer ${
              notification.pinned
                ? 'bg-amber-500/15 dark:bg-amber-950/40 border-amber-500/40 text-amber-600 dark:text-amber-400'
                : 'bg-slate-50 dark:bg-[#121c2e] hover:bg-slate-50 dark:hover:bg-[#1b2840] border-slate-200 dark:border-[#23314d] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Pin className={`w-3.5 h-3.5 ${notification.pinned ? 'fill-amber-400' : ''}`} />
          </button>

          {/* Delete button */}
          <button
            onClick={onDelete}
            title="Delete notification"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-rose-500/15 dark:bg-rose-950/25 hover:bg-rose-500/25 dark:hover:bg-rose-950/60 border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 flex items-center justify-center transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
