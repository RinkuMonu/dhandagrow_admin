'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Sparkles,
  Megaphone,
  Inbox,
  FileText,
  Shield,
  Settings,
  LogOut,
  ExternalLink,
  ChevronRight,
  X
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  adminName?: string;
  adminRole?: string;
  adminAvatar?: string;
}

export const navigationItems = [
  {
    name: 'Overview',
    href: '/dashboard',
    icon: LayoutDashboard,
    badge: null,
  },
  {
    name: 'Businesses & Users',
    href: '/dashboard/users',
    icon: Users,
    badge: '1.8k',
  },
  {
    name: 'Plans & Revenue',
    href: '/dashboard/billing',
    icon: CreditCard,
    badge: '₹14.8L',
  },
  {
    name: 'AI Tools & Engine',
    href: '/dashboard/ai-engine',
    icon: Sparkles,
    badge: 'Active',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  },
  {
    name: 'Marketing Campaigns',
    href: '/dashboard/campaigns',
    icon: Megaphone,
    badge: null,
  },
  {
    name: 'Leads & Inquiries',
    href: '/dashboard/leads',
    icon: Inbox,
    badge: '4 New',
    badgeColor: 'bg-[#fc9a5d]/20 text-[#fc9a5d] border border-[#fc9a5d]/40',
  },
  {
    name: 'Content & CMS',
    href: '/dashboard/blog',
    icon: FileText,
    badge: null,
  },
  {
    name: 'Security & Audit Logs',
    href: '/dashboard/security',
    icon: Shield,
    badge: 'Secure',
    badgeColor: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  },
  {
    name: 'System Settings',
    href: '/dashboard/settings',
    icon: Settings,
    badge: null,
  },
];

export function Sidebar({
  mobileOpen = false,
  onCloseMobile,
  adminName = 'Super Admin',
  adminRole = 'SUPER_ADMIN',
  adminAvatar
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch {
      router.push('/login');
    }
  };

  const navContent = (
    <div className="flex flex-col h-full select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-white/[0.08] flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="relative h-10 w-32 flex items-center justify-center bg-white/5 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/10 group-hover:border-[#fc9a5d]/40 transition-colors">
            <Image
              src="/images/dhandagrow-logo.png"
              alt="DhandaGrow"
              width={100}
              height={26}
              className="h-7 w-auto object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-widest text-[#fc9a5d] uppercase">Admin OS</span>
            <span className="text-[10px] text-slate-400">v2.4 Enterprise</span>
          </div>
        </Link>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Security Status Ribbon */}
      <div className="mx-4 mt-4 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-[11px] font-medium text-emerald-300">Security Guard Active</span>
        </div>
        <span className="text-[10px] font-mono text-emerald-400/80">256-BIT</span>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Management Modules
        </div>

        {navigationItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-[#fc9a5d]/20 to-[#f0449b]/15 text-white border border-[#fc9a5d]/30 shadow-md shadow-[#fc9a5d]/10'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-[#fc9a5d]' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span>{item.name}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      item.badgeColor || 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-[#fc9a5d]" />}
              </div>
            </Link>
          );
        })}

        <div className="pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          External Portal
        </div>
        <a
          href="https://dhandagrow.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition"
        >
          <div className="flex items-center gap-3">
            <ExternalLink className="w-4 h-4 text-slate-400" />
            <span>Live dhandagrow.com</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">Live</span>
        </a>
      </div>

      {/* Admin Profile & Logout Box */}
      <div className="p-3 border-t border-white/[0.08] bg-[#0c0c10]">
        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 border border-white/10 bg-slate-800 flex items-center justify-center">
              {adminAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={adminAvatar} alt={adminName} className="w-full h-full object-cover" />
              ) : (
                <Shield className="w-4 h-4 text-[#fc9a5d]" />
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-white truncate">{adminName}</span>
              <span className="text-[10px] text-emerald-400 font-mono tracking-tight">{adminRole}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Log out securely"
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-[#0e0e13] border-r border-white/[0.08] h-screen sticky top-0 z-30">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#0e0e13] border-r border-white/[0.1] h-full shadow-2xl z-10">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}

