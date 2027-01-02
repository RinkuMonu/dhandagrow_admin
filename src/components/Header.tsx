'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Menu,
  Search,
  Bell,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  X,
  Mail,
  Phone,
} from 'lucide-react';
import { SearchModal } from './SearchModal';
import { ThemeToggle } from './ThemeToggle';
import { cachedAdminFetch, clearAdminFetchCache } from '@/lib/adminFetch';

interface HeaderProps {
  onToggleMobileMenu: () => void;
  adminName?: string;
  adminEmail?: string;
  adminPhone?: string;
  adminRole?: string;
  onProfileUpdate?: (updated: { name: string; email: string; phone: string }) => void;
}

export function Header({
  onToggleMobileMenu,
  adminName = 'Super Admin',
  adminEmail = '',
  adminPhone = '',
  adminRole = 'SUPER_ADMIN',
  onProfileUpdate
}: HeaderProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [name, setName] = useState(adminName);
  const [email, setEmail] = useState(adminEmail);
  const [phone, setPhone] = useState(adminPhone);
  const [savingProfile, setSavingProfile] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<{ connected: boolean; latencyMs?: number; title?: string } | null>(null);

  useEffect(() => {
    setName(adminName);
    if (adminEmail !== undefined) setEmail(adminEmail);
    if (adminPhone !== undefined) setPhone(adminPhone);
  }, [adminName, adminEmail, adminPhone]);

  useEffect(() => {
    cachedAdminFetch<{ health?: { connected: boolean; latencyMs?: number; title?: string } }>(
      '/api/admin/backend-status',
      15000
    ).then((d) => {
      if (d?.health) {
        setBackendStatus({
          connected: d.health.connected,
          latencyMs: d.health.latencyMs,
          title: d.health.title,
        });
      } else {
        setBackendStatus({ connected: false });
      }
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const [notifications, setNotifications] = useState<
    Array<{
      id: string | number;
      title: string;
      desc: string;
      time: string;
      type: string;
      read?: boolean;
      actionUrl?: string;
    }>
  >([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  const loadNotifications = useCallback((forceRefresh: boolean = false) => {
    if (forceRefresh) {
      clearAdminFetchCache('/api/admin/notifications');
    }
    cachedAdminFetch<{ notifications?: any[]; unreadCount?: number }>(
      '/api/admin/notifications',
      8000
    ).then((d) => {
      if (d && Array.isArray(d.notifications)) {
        setNotifications(
          d.notifications.slice(0, 5).map((n: any) => ({
            id: n.id,
            title: n.title,
            desc: n.message,
            time: n.timestamp,
            type: n.type || 'info',
            read: Boolean(n.read),
            actionUrl: n.actionUrl
          }))
        );
        setUnreadNotificationsCount(
          typeof d.unreadCount === 'number'
            ? d.unreadCount
            : d.notifications.filter((n: any) => !n.read).length
        );
      }
    });
  }, []);

  useEffect(() => {
    loadNotifications(false);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadNotifications(false);
      }
    };
    const handleNotifEvent = () => loadNotifications(true);
    window.addEventListener('dhandagrow-notifications-updated', handleNotifEvent);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('dhandagrow-notifications-updated', handleNotifEvent);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [loadNotifications]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch {
      router.push('/login');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 w-full min-h-16 h-auto bg-white/85 dark:bg-[#081226]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/[0.08] px-3 sm:px-4 lg:px-5 2xl:px-8 py-3 flex items-center justify-between gap-3 transition-colors duration-200">
        {/* Left Side: Mobile Menu + Search bar */}
        <div className="flex items-center gap-2 lg:gap-3 min-w-0 flex-1">
          <button
            type="button"
            suppressHydrationWarning
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 cursor-pointer"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Quick Mobile Search Trigger */}
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setSearchOpen(true)}
            className="sm:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 cursor-pointer shrink-0"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Quick Search Trigger */}
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setSearchOpen(true)}
            className="hidden sm:flex items-center gap-2.5 px-3.5 lg:px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 hover:border-[#fc9a5d]/50 dark:hover:border-[#fc9a5d]/40 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition text-xs w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl xl:max-w-3xl 2xl:max-w-4xl min-w-0 group cursor-pointer"
          >
            <Search className="w-4 h-4 text-slate-400 group-hover:text-[#fc9a5d] transition-colors shrink-0" />
            <span className="flex-1 text-left truncate">
              Search businesses, plans, AI tools...
            </span>
            <kbd className="font-mono text-[10px] bg-white dark:bg-white/10 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/10 shrink-0">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right Side: Security Pill, Theme Toggle, Notifications, User Dropdown */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 xl:gap-3 shrink-0">
          {/* Real-time Security Pill (Vaishnavi) */}
          <div className="hidden xl:flex items-center gap-1.5 2xl:gap-2 px-2.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
          </div>

          {/* Light / Dark Mode Theme Toggle */}
          <ThemeToggle />

          {/* Notification Button & Popover */}
          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => {
                const nextOpen = !notificationsOpen;
                setNotificationsOpen(nextOpen);
                setProfileOpen(false);
                if (nextOpen) {
                  loadNotifications();
                }
              }}
              className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 transition cursor-pointer"
              aria-label="View notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#f0449b] text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
                <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[68px] sm:top-full sm:mt-2 w-auto sm:w-[360px] lg:w-[380px] max-w-[calc(100vw-24px)] max-h-[85vh] flex flex-col glass-card p-3 shadow-2xl border border-slate-200 dark:border-white/15 z-50 animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-white/10 px-1 shrink-0">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Notifications
                    </span>
                    <span className="text-[10px] text-purple-700 dark:text-purple-300 font-mono px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30">
                      {unreadNotificationsCount} Unread
                    </span>
                  </div>

                  <div className="space-y-2 overflow-y-auto purple-scrollbar pr-0.5">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          setNotificationsOpen(false);
                          if (!n.read) {
                            fetch('/api/admin/notifications', {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ action: 'markRead', id: n.id })
                            })
                              .then(() => window.dispatchEvent(new Event('dhandagrow-notifications-updated')))
                              .catch(() => { });
                          }
                          if (n.actionUrl) {
                            router.push(n.actionUrl);
                          } else {
                            router.push('/dashboard/notifications');
                          }
                        }}
                        className={`p-2.5 rounded-xl transition flex items-start gap-2.5 cursor-pointer border ${n.read
                          ? 'bg-slate-50 dark:bg-white/[0.02] hover:bg-slate-100 dark:hover:bg-white/[0.06] border-slate-200/70 dark:border-white/5'
                          : 'bg-purple-500/[0.08] hover:bg-purple-500/[0.14] border-purple-500/30'
                          }`}
                      >
                        {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />}
                        {n.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />}
                        {n.type === 'alert' && <AlertTriangle className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />}
                        {n.type === 'info' && <Sparkles className="w-4 h-4 text-[#fc9a5d] shrink-0 mt-0.5" />}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">{n.title}</span>
                            {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-purple-500 dark:bg-purple-400 shrink-0" />}
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5">{n.desc}</div>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1 block">{n.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-200 dark:border-white/10 text-center flex items-center justify-between px-1 shrink-0">
                    <button
                      onClick={() => {
                        setNotificationsOpen(false);
                        router.push('/dashboard/notifications');
                      }}
                      className="text-[11px] text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:underline font-normal cursor-pointer"
                    >
                      All Notifications &rarr;
                    </button>
                    <button
                      onClick={() => {
                        setNotificationsOpen(false);
                        router.push('/dashboard/security');
                      }}
                      className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:underline font-normal cursor-pointer"
                    >
                      Audit Log &rarr;
                    </button>
                  </div>
                </div>
            )}
          </div>

          {/* Admin User Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
              className="flex items-center gap-2 lg:gap-2.5 pl-2 pr-2 lg:pr-3 py-1.5 rounded-xl bg-slate-100/70 dark:bg-white/[0.03] hover:bg-slate-200/70 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-white/10 transition cursor-pointer max-w-[190px] xl:max-w-[220px]"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#fc9a5d] to-[#f0449b] flex items-center justify-center text-black font-bold text-xs shadow-md">
                {name.charAt(0) || 'S'}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-900 dark:text-white leading-tight truncate max-w-[100px] xl:max-w-[130px]">
                  {name}
                </span>
                <span className="text-[10px] text-[#e07635] dark:text-[#fc9a5d] font-mono leading-tight">{adminRole}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 hidden md:block" />
            </button>

            {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-24px)] glass-card p-2 shadow-2xl border border-slate-200 dark:border-white/15 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 border-b border-slate-200 dark:border-white/10 mb-1">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">{name}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{email || '—'}</div>
                  </div>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setProfileModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>Profile Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      router.push('/dashboard/security');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition cursor-pointer mt-0.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Security & Account</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition mt-1 cursor-pointer border-t border-slate-200 dark:border-white/5 pt-2"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    <span>End Session (Logout)</span>
                  </button>
                </div>
            )}
          </div>
        </div>
      </header>

      {/* Profile Settings Modal */}
      {profileModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setProfileModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl bg-white dark:bg-[#091226]/95 border border-slate-200 dark:border-purple-500/30 shadow-2xl dark:shadow-[0_25px_60px_rgba(0,0,0,0.85),0_0_35px_rgba(125,54,250,0.22)] p-4 sm:p-6 lg:p-7 overflow-hidden cursor-default my-auto max-h-[92vh] flex flex-col"
          >
            {/* Ambient top glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gradient-to-b from-purple-600/15 dark:from-purple-600/20 via-purple-600/5 to-transparent blur-2xl pointer-events-none" />

            {/* Header */}
            <div className="relative z-10 flex items-start justify-between gap-3 mb-4 sm:mb-5 shrink-0">
              <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] border border-purple-400/40 shadow-lg shadow-purple-950/30 dark:shadow-purple-950/50 flex items-center justify-center text-white shrink-0">
                  <User className="w-5 h-5 text-purple-200" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">Profile Settings</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5 line-clamp-2 sm:line-clamp-none">
                    Manage your administrator credentials, email & contact preferences
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="p-1.5 sm:p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Avatar Card */}
            <div className="relative z-10 p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-purple-500/20 flex items-center justify-between gap-2.5 mb-4 sm:mb-5 shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-[#fc9a5d] to-[#f0449b] flex items-center justify-center text-black font-bold text-base sm:text-lg shadow-md shrink-0">
                  {name.charAt(0) || 'S'}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white block truncate">{name}</span>
                  <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono truncate block">{email || '—'}</span>
                </div>
              </div>
              <span className="text-[9px] sm:text-[10px] font-mono px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 uppercase shrink-0 whitespace-nowrap">
                {adminRole}
              </span>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingProfile(true);
                try {
                  const res = await fetch('/api/auth/me', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, phone }),
                  });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.error || 'Failed to save');
                  if (data.admin) {
                    setName(data.admin.name);
                    setEmail(data.admin.email);
                    setPhone(data.admin.phone || '');
                    onProfileUpdate?.({
                      name: data.admin.name,
                      email: data.admin.email,
                      phone: data.admin.phone || '',
                    });
                  }
                  setProfileModalOpen(false);
                  setToastMessage('Profile settings saved to MongoDB');
                } catch {
                  setToastMessage('Failed to save profile settings');
                } finally {
                  setSavingProfile(false);
                  setTimeout(() => setToastMessage(null), 3000);
                }
              }}
              className="relative z-10 space-y-4 sm:space-y-5 overflow-y-auto purple-scrollbar pr-0.5 flex-1 min-h-0"
            >
              <div>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-normal mb-2">
                  <User className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Admin Display Name</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100/70 dark:hover:bg-white/[0.05] focus:bg-white dark:focus:bg-white/[0.07] border border-slate-200 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs sm:text-sm text-slate-900 dark:text-white font-normal transition outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-normal mb-2">
                  <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Admin Email Address</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100/70 dark:hover:bg-white/[0.05] focus:bg-white dark:focus:bg-white/[0.07] border border-slate-200 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs sm:text-sm text-slate-900 dark:text-white font-normal transition outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-normal mb-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Contact Phone / WhatsApp</span>
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100/70 dark:hover:bg-white/[0.05] focus:bg-white dark:focus:bg-white/[0.07] border border-slate-200 dark:border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs sm:text-sm text-slate-900 dark:text-white font-normal transition outline-none"
                />
              </div>

              {/* Quick links to System Settings & Security */}
              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-normal">
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalOpen(false);
                    router.push('/dashboard/settings');
                  }}
                  className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:underline transition cursor-pointer text-left"
                >
                  System & Roles Settings &rarr;
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalOpen(false);
                    router.push('/dashboard/security');
                  }}
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:underline transition cursor-pointer text-left sm:text-right"
                >
                  2FA & Password &rarr;
                </button>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-4 sm:pt-5 border-t border-slate-200 dark:border-white/[0.08] shrink-0">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/10 transition font-normal cursor-pointer active:scale-95 text-center flex items-center justify-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full text-xs font-medium text-white bg-[#7d36fa] hover:bg-[#6c2ee0] transition border border-purple-500/40 shadow-lg shadow-purple-500/20 dark:shadow-purple-950/40 cursor-pointer flex items-center justify-center gap-2 active:scale-95 text-center disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 p-3.5 sm:p-4 rounded-xl bg-white dark:bg-purple-500/20 border border-purple-300 dark:border-purple-500/40 text-purple-800 dark:text-purple-200 text-xs font-medium dark:font-normal shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-4 backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      {/* Global Search Dialog */}
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}