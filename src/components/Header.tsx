'use client';

import React, { useState, useEffect } from 'react';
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
  Sparkles
} from 'lucide-react';
import { SearchModal } from './SearchModal';

interface HeaderProps {
  onToggleMobileMenu: () => void;
  adminName?: string;
  adminRole?: string;
}

export function Header({
  onToggleMobileMenu,
  adminName = 'Super Admin',
  adminRole = 'SUPER_ADMIN'
}: HeaderProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState<{ connected: boolean; latencyMs?: number; title?: string } | null>(null);

  useEffect(() => {
    fetch('/api/admin/backend-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.health) {
          setBackendStatus({
            connected: d.health.connected,
            latencyMs: d.health.latencyMs,
            title: d.health.title
          });
        }
      })
      .catch(() => setBackendStatus({ connected: false }));
  }, []);

  const notifications = [
    {
      id: 1,
      title: 'Sample business signup',
      desc: 'Seed data: Sharma Electronics is listed on the Growth plan.',
      time: '12m ago',
      type: 'success'
    },
    {
      id: 2,
      title: 'Sample rate-limit event',
      desc: 'A seeded security event is available in the audit feed.',
      time: '45m ago',
      type: 'warning'
    },
    {
      id: 3,
      title: 'Sample AI usage alert',
      desc: 'Seeded AI usage metrics are shown for the demo workspace.',
      time: '2h ago',
      type: 'info'
    }
  ];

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
      <header className="sticky top-0 z-20 w-full min-h-16 h-auto bg-[#081226]/85 backdrop-blur-xl border-b border-white/[0.08] px-3  sm:px-4 lg:px-5 2xl:px-8 py-3 flex items-center justify-between gap-3">
        {/* Left Side: Mobile Menu + Search bar */}
        <div className="flex items-center gap-2 lg:gap-3 min-w-0 flex-1">
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 border border-white/10"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Quick Search Trigger */}
          <button
            onClick={() => setSearchOpen(true)}
            className="hidden sm:flex items-center gap-2 px-2.5 lg:px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#fc9a5d]/40 text-slate-400 hover:text-slate-200 transition text-xs w-full max-w-[220px] lg:max-w-[260px] xl:max-w-[320px] 2xl:max-w-[380px] min-w-0 md:w-80 group cursor-pointer"
          >
            <Search className="w-4 h-4 text-slate-400 group-hover:text-[#fc9a5d] transition-colors" />
            <span className="flex-1 text-left truncate ">
              Search businesses, plans, AI tools...</span>
            <kbd className="font-mono text-[10px] bg-white/10 text-slate-400 px-1.5 py-0.5 rounded border border-white/10">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right Side: Security Pill, Notifications, User Dropdown */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 xl:gap-3 shrink-0">
          {/* SU AI Backend Live Connectivity Badge */}
          {backendStatus && (
            <div
              title={`SU AI Backend: ${backendStatus.connected ? `Online (${backendStatus.latencyMs}ms)` : 'Offline'}`}
              className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-medium transition ${
                backendStatus.connected
                  ? 'bg-purple-500/15 border-purple-500/30 text-purple-200'
                  : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
              }`}
            >
              <span className="relative flex h-2 w-2">
                {backendStatus.connected && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    backendStatus.connected ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
              </span>
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>{backendStatus.connected ? 'SU AI Live' : 'Backend Standby'}</span>
            </div>
          )}

          {/* Admin sign-in protection status */}
          <div className="hidden md:flex items-center gap-2 px-2.5 xl:px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-semibold text-emerald-400 tracking-wide uppercase">
              Login protection
            </span>
          </div>

          {/* Mobile search button */}
          {/* <button
            onClick={() => setSearchOpen(true)}
            className="sm:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 border border-white/10"
          >
            <Search className="w-4 h-4" />
          </button> */}

          {/* Notification Button & Popover */}
          <div className="relative">
            <button
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
              }}
              className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 border border-white/10 transition"
              aria-label="View notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#f0449b]" />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2  w-[min(360px,calc(100vw-24px))] sm:w-[360px] lg:w-[380px] glass-card p-3 shadow-2xl border border-white/15 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 px-1">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Sample Notifications
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono">Demo</span>
                </div>

                <div className="space-y-2">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition flex items-start gap-2.5"
                    >
                      {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
                      {n.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
                      {n.type === 'info' && <Sparkles className="w-4 h-4 text-[#fc9a5d] shrink-0 mt-0.5" />}
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-white">{n.title}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{n.desc}</div>
                        <span className="text-[10px] text-slate-400 font-mono mt-1 block">{n.time}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-2 pt-2 border-t border-white/10 text-center">
                  <button
                    onClick={() => {
                      setNotificationsOpen(false);
                      router.push('/dashboard/security');
                    }}
                    className="text-[11px] text-[#fc9a5d] hover:underline font-medium"
                  >
                    View Complete Audit Log &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Admin User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
              className="flex items-center gap-2 lg:gap-2.5  pl-2 pr-2 lg:pr-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition cursor-pointer max-w-[190px] xl:max-w-[220px] "
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#fc9a5d] to-[#f0449b] flex items-center justify-center text-black font-bold text-xs shadow-md">
                {adminName.charAt(0)}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-semibold text-white leading-tight truncate max-w-[100px] xl:max-w-[130px]">
                  {adminName}</span>

                <span className="text-[10px] text-[#fc9a5d] font-mono leading-tight">{adminRole}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-52 glass-card p-2 shadow-2xl border border-white/15 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-white/10 mb-1">
                  <div className="text-xs font-semibold text-white">{adminName}</div>
                  <div className="text-[10px] text-slate-400">admin@dhandagrow.com</div>
                </div>

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    router.push('/dashboard/security');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Security & Account</span>
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition mt-1"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-400" />
                  <span>End Session (Logout)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Dialog */}
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

