'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  CreditCard,
  Inbox,
  Filter,
  Trash2,
  Check,
  ExternalLink,
  Info,
} from 'lucide-react';
import { SystemNotification } from '@/lib/types';

const INITIAL_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'notif-1',
    title: 'High AI Token Spike Detected',
    message: 'WhatsApp Automated Sales & Chat Bot generated 34,120 API requests in the last 4 hours, crossing 85% of standard peak thresholds.',
    type: 'warning',
    category: 'AI Engine',
    timestamp: '10 minutes ago',
    read: false,
    actionUrl: '/dashboard/ai-engine',
  },
  {
    id: 'notif-2',
    title: 'New Pro Plus Annual Subscription Activated',
    message: 'Rajdhani Saree Mandir (Surat) upgraded to Pro Plus Annual Plan (₹28,790) via Razorpay UPI.',
    type: 'success',
    category: 'Billing',
    timestamp: '28 minutes ago',
    read: false,
    actionUrl: '/dashboard/billing',
  },
  {
    id: 'notif-3',
    title: 'Blocked IP from Admin Sign-in Attempt',
    message: 'Firewall automatically blocked IP 185.220.101.5 (Tor Exit Node) after 5 repeated invalid 2FA attempts.',
    type: 'alert',
    category: 'Security',
    timestamp: '1 hour ago',
    read: false,
    actionUrl: '/dashboard/security',
  },
  {
    id: 'notif-4',
    title: '4 High-Intent Leads Received',
    message: 'New merchant inquiries received from Delhi, Jaipur and Mumbai requesting custom DhandaGrow WhatsApp CRM onboarding.',
    type: 'info',
    category: 'Leads',
    timestamp: '2 hours ago',
    read: true,
    actionUrl: '/dashboard/leads',
  },
  {
    id: 'notif-5',
    title: 'Meta Ad Campaign Performance Milestone',
    message: 'Weekend Monsoon Combo 40% Off campaign crossed 45,600 reach with 412 verified retail conversions.',
    type: 'success',
    category: 'Campaigns',
    timestamp: '5 hours ago',
    read: true,
    actionUrl: '/dashboard/campaigns',
  },
  {
    id: 'notif-6',
    title: 'Automated Database Backup Completed',
    message: 'Nightly incremental backup of all 1,840 merchant profiles and transaction ledgers encrypted and synced to cold storage.',
    type: 'info',
    category: 'System',
    timestamp: 'Yesterday at 04:00 AM',
    read: true,
  },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<SystemNotification[]>(INITIAL_NOTIFICATIONS);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read');
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    showToast('Notification removed');
  };

  const clearAllRead = () => {
    setNotifications((prev) => prev.filter((n) => !n.read));
    showToast('Cleared all read notifications');
  };

  const filteredNotifications =
    categoryFilter === 'all'
      ? notifications
      : categoryFilter === 'unread'
      ? notifications.filter((n) => !n.read)
      : notifications.filter((n) => n.category.toLowerCase() === categoryFilter.toLowerCase());

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getTypeIcon = (type: SystemNotification['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />;
      case 'alert':
        return <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-purple-400 shrink-0" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-200 text-xs font-normal shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-purple-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/40 flex items-center justify-center shrink-0 text-purple-400 shadow-sm shadow-purple-950/20">
            <Bell className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-normal text-white tracking-tight">
              Notifications & Alerts
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 font-normal">
              Real-time platform logs, payment receipts, AI threshold alerts and system events
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-slate-300 hover:text-white transition flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Check className="w-3.5 h-3.5 text-purple-400" />
            <span>Mark all read</span>
          </button>
          <button
            onClick={clearAllRead}
            className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-slate-300 hover:text-white transition flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Clear read</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card p-4 border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.16)] hover:border-purple-400 hover:shadow-[0_0_22px_rgba(125,54,250,0.28)] transition-all duration-300">
          <div className="text-[11px] text-slate-400 font-normal uppercase tracking-wider">Total Alerts</div>
          <div className="text-2xl font-normal text-white mt-1">{notifications.length}</div>
          <div className="text-[10px] text-slate-500 mt-1 font-normal">Aggregated events</div>
        </div>

        <div className="glass-card p-4 border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.16)] hover:border-purple-400 hover:shadow-[0_0_22px_rgba(125,54,250,0.28)] transition-all duration-300">
          <div className="text-[11px] text-slate-400 font-normal uppercase tracking-wider">Unread Alerts</div>
          <div className="text-2xl font-normal text-purple-400 mt-1">{unreadCount}</div>
          <div className="text-[10px] text-slate-500 mt-1 font-normal">Requiring review</div>
        </div>

        <div className="glass-card p-4 border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.16)] hover:border-purple-400 hover:shadow-[0_0_22px_rgba(125,54,250,0.28)] transition-all duration-300">
          <div className="text-[11px] text-slate-400 font-normal uppercase tracking-wider">Security Events</div>
          <div className="text-2xl font-normal text-rose-400 mt-1">
            {notifications.filter((n) => n.category === 'Security').length}
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-normal">Firewall & 2FA</div>
        </div>

        <div className="glass-card p-4 border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.16)] hover:border-purple-400 hover:shadow-[0_0_22px_rgba(125,54,250,0.28)] transition-all duration-300">
          <div className="text-[11px] text-slate-400 font-normal uppercase tracking-wider">System Health</div>
          <div className="text-2xl font-normal text-emerald-400 mt-1">99.98%</div>
          <div className="text-[10px] text-slate-500 mt-1 font-normal">All nodes operational</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          {[
            { id: 'all', label: `All (${notifications.length})` },
            { id: 'unread', label: `Unread (${unreadCount})` },
            { id: 'ai engine', label: 'AI Engine' },
            { id: 'billing', label: 'Billing' },
            { id: 'security', label: 'Security' },
            { id: 'leads', label: 'Leads' },
            { id: 'campaigns', label: 'Campaigns' },
            { id: 'system', label: 'System' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-normal transition whitespace-nowrap cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-[#7d36fa] text-white shadow-sm shadow-purple-950/40 border border-purple-500/40'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Bell className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-normal text-white">No notifications in this filter</h3>
            <p className="text-xs text-slate-400 mt-1 font-normal">
              You are all caught up! New alerts will appear here in real time.
            </p>
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              className={`glass-card p-5 transition flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                !n.read ? 'border-purple-500/30 bg-purple-500/[0.02]' : 'border-white/5 opacity-85 hover:opacity-100'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5">{getTypeIcon(n.type)}</div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-normal text-white">{n.title}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-400 uppercase">
                      {n.category}
                    </span>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-purple-400 ring-2 ring-purple-900/50" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300 font-normal leading-relaxed max-w-3xl">
                    {n.message}
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500 font-normal">
                    <span>{n.timestamp}</span>
                    {n.actionUrl && (
                      <Link
                        href={n.actionUrl}
                        className="text-purple-400 hover:text-purple-300 inline-flex items-center gap-1 font-normal transition"
                      >
                        <span>View in dashboard</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Actions */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                {!n.read && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    title="Mark as read"
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-purple-300 border border-white/10 transition cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(n.id)}
                  title="Remove alert"
                  className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-white/10 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

