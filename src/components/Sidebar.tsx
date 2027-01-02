'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { cachedAdminFetch, prefetchAdminFetch } from '@/lib/adminFetch';
import { useTheme } from './ThemeProvider';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Sparkles,
  Megaphone,
  Inbox,
  FileText,
  Settings,
  LogOut,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  X,
  PanelLeftOpen,
  CheckCircle2,
  ArrowUpRight,
  BarChart3,
  Palette,
  Coins,
  Camera,
  Wand2,
  Globe,
  UserCheck,
  Headphones,
  Bell,
  Home,
  Receipt,
  User,
  Box,
  ShieldCheck,
} from 'lucide-react';

export interface SubNavItem {
  name: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string | null;
}

export interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string | null;
  badgeColor?: string;
  badgePulse?: boolean;
  subItems?: SubNavItem[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    title: 'Core Platform',
    items: [
      {
        name: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
        badge: null,
      },
      {
        name: 'Businesses & Users',
        href: '/dashboard/users',
        icon: Users,
        badge: null,
      },
      {
        name: 'Brand Kit Management',
        href: '/dashboard/brandkit',
        icon: Palette,
        badge: null,
      },
      {
        name: 'Payment & Billing',
        href: '/dashboard/billing',
        icon: CreditCard,
        badge: null,
        subItems: [
          {
            name: 'Billing Overview',
            href: '/dashboard/billing',
            icon: Home,
          },
          {
            name: 'Transactions',
            href: '/dashboard/billing/transactions',
            icon: Receipt,
          },
          {
            name: 'Subscription Plans',
            href: '/dashboard/billing/plans',
            icon: CreditCard,
          },
          {
            name: 'Invoices & Receipts',
            href: '/dashboard/billing/invoices',
            icon: FileText,
          },
          {
            name: 'Payment Settings',
            href: '/dashboard/billing/settings',
            icon: Settings,
          },
        ],
      },
      {
        name: 'Credits Management',
        href: '/dashboard/credits',
        icon: Coins,
        badge: 'New',
        badgeColor: 'bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-500/40',
        badgePulse: true,
        subItems: [
          {
            name: 'Credits Overview',
            href: '/dashboard/credits',
            icon: Home,
          },
          {
            name: 'Transactions',
            href: '/dashboard/credits/transactions',
            icon: Receipt,
          },
        ],
      },
    ],
  },
  {
    title: 'Growth & Intelligence',
    items: [
      {
        name: 'AI Avatar & Try-On',
        href: '/dashboard/photoshoot',
        icon: Camera,
        badge: 'New',
        badgeColor: 'bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-500/40',
        subItems: [
          {
            name: 'AI Avatar',
            href: '/dashboard/photoshoot/avatar',
            icon: User,
          },
          {
            name: 'Virtual Try-On',
            href: '/dashboard/photoshoot/product',
            icon: Box,
          },
        ],
      },
      {
        name: 'AI Content Management',
        href: '/dashboard/ai-content',
        icon: Wand2,
        badge: 'New',
        badgeColor: 'bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-500/40',
      },
      {
        name: 'Website Builder',
        href: '/dashboard/website-builder',
        icon: Globe,
        badge: 'New',
        badgeColor: 'bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-500/40',
      },
      {
        name: 'Marketing Campaigns',
        href: '/dashboard/campaigns',
        icon: Megaphone,
        badge: 'Coming Soon',
        badgeColor: 'bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-500/40',
      },
      {
        name: 'Influencers',
        href: '/dashboard/influencers',
        icon: UserCheck,
        badge: null,
      },
      {
        name: 'Leads & Inquiries',
        href: '/dashboard/leads',
        icon: Inbox,
        badge: null,
        badgeColor: 'bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-500/40',
        badgePulse: true,
      },
    ],
  },
  {
    title: 'Reports & Analytics',
    items: [
      {
        name: 'Reports',
        href: '/dashboard/reports',
        icon: BarChart3,
        badge: 'Live +',
        badgeColor: 'bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-500/40',
        badgePulse: true,
      },
    ],
  },
  {
    title: 'Support & Content',
    items: [
      {
        name: 'Support & Customers',
        href: '/dashboard/support',
        icon: Headphones,
        badge: null,
        badgeColor: 'bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 dark:border-purple-500/40',
        badgePulse: true,
      },
      {
        name: 'Blog & Content CMS',
        href: '/dashboard/blog',
        icon: FileText,
        badge: null,
      },
      {
        name: 'Notifications',
        href: '/dashboard/notifications',
        icon: Bell,
        badge: null,
      },
    ],
  },
  {
    title: 'System',
    items: [
      {
        name: 'Security Audit & 2FA',
        href: '/dashboard/security',
        icon: ShieldCheck,
        badge: null,
      },
      {
        name: 'System Settings',
        href: '/dashboard/settings',
        icon: Settings,
        badge: null,
      },
    ],
  },
];

// Flat export of all navigation items to preserve 100% backwards compatibility
export const navigationItems: NavItem[] = navSections.flatMap((section) => section.items);

const SIDEBAR_PREFETCH_API: Record<string, string> = {
  '/dashboard': '/api/admin/overview',
  '/dashboard/users': '/api/admin/users?page=1&limit=10',
  '/dashboard/brandkit': '/api/admin/brandkit?page=1&limit=9',
  '/dashboard/billing': '/api/admin/billing?range=This%20Month',
  '/dashboard/billing/plans': '/api/admin/billing?range=This%20Month',
  '/dashboard/billing/transactions': '/api/admin/billing/transactions?page=1&limit=10',
  '/dashboard/billing/invoices': '/api/admin/billing/invoices?page=1&limit=10',
  '/dashboard/credits': '/api/admin/credits?page=1&limit=10',
  '/dashboard/credits/transactions': '/api/admin/credits?page=1&limit=10',
  '/dashboard/photoshoot': '/api/admin/photoshoot?page=1&limit=8',
  '/dashboard/photoshoot/avatar': '/api/admin/photoshoot?page=1&limit=8&photoshoot_type=avatar',
  '/dashboard/photoshoot/product': '/api/admin/photoshoot?page=1&limit=8&photoshoot_type=product',
  '/dashboard/ai-content': '/api/admin/ai-content?page=1&limit=9',
  '/dashboard/website-builder': '/api/admin/website-builder?page=1&limit=8',
  '/dashboard/influencers': '/api/admin/influencers?page=1&limit=9',
  '/dashboard/leads': '/api/admin/leads?page=1&limit=8',
  '/dashboard/reports': '/api/admin/reports?range=30d',
  '/dashboard/support': '/api/admin/support?page=1&limit=5&range=Last+30+Days',
  '/dashboard/blog': '/api/admin/blog?page=1&limit=9',
  '/dashboard/notifications': '/api/admin/notifications?page=1&limit=8',
  '/dashboard/security': '/api/admin/security?page=1&limit=8',
};

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  adminName?: string;
  adminRole?: string;
  adminAvatar?: string;
}

export function Sidebar({
  mobileOpen = false,
  onCloseMobile,
  adminName = 'Super Admin',
  adminRole = 'SUPER_ADMIN',
  adminAvatar,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Desktop Collapsible state with persistence
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [disabledCategories, setDisabledCategories] = useState<string[]>([]);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const prefetchedRoutesRef = useRef<Set<string>>(new Set());
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelHoverIntent = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const triggerPrefetch = useCallback(
    (href: string, fetchApi = false) => {
      if (!href || href === pathname) return;
      cancelHoverIntent();
      if (!prefetchedRoutesRef.current.has(href)) {
        prefetchedRoutesRef.current.add(href);
        router.prefetch(href);
      }
      if (fetchApi) {
        const apiUrl = SIDEBAR_PREFETCH_API[href];
        if (apiUrl) {
          prefetchAdminFetch(apiUrl, 30000);
        }
      }
    },
    [pathname, router]
  );

  const schedulePrefetch = useCallback(
    (href: string) => {
      if (!href || href === pathname) return;
      cancelHoverIntent();
      hoverTimerRef.current = setTimeout(() => {
        triggerPrefetch(href, true);
      }, 65);
    },
    [pathname, triggerPrefetch]
  );

  // Clear optimistic pending route when navigation settles (plus safety timeout)
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    if (!pendingHref) return;
    const t = setTimeout(() => setPendingHref(null), 2500);
    return () => clearTimeout(t);
  }, [pendingHref]);

  useEffect(() => () => cancelHoverIntent(), []);

  const [liveCounts, setLiveCounts] = useState<{
    users?: number;
    newLeads?: number;
    openTickets?: number;
  }>({});

  useEffect(() => {
    let active = true;
    cachedAdminFetch<{ users?: number; newLeads?: number; openTickets?: number }>(
      '/api/admin/sidebar-counts',
      10000
    ).then((counts) => {
      if (!active || !counts) return;
      setLiveCounts({
        users: typeof counts.users === 'number' ? counts.users : undefined,
        newLeads: typeof counts.newLeads === 'number' ? counts.newLeads : undefined,
        openTickets: typeof counts.openTickets === 'number' ? counts.openTickets : undefined,
      });
    });
    return () => { active = false; };
  }, []);

  // Submenu expansion state
  const [expandedSubmenus, setExpandedSubmenus] = useState<Record<string, boolean>>({
    '/dashboard/photoshoot': true,
    '/dashboard/billing': true,
  });

  useEffect(() => {
    const activeCheck = pendingHref || pathname;
    if (activeCheck && (activeCheck.startsWith('/dashboard/photoshoot') || activeCheck.startsWith('/dashboard/billing') || activeCheck.startsWith('/dashboard/credits'))) {
      if (activeCheck.startsWith('/dashboard/photoshoot')) {
        setExpandedSubmenus((prev) => ({ ...prev, '/dashboard/photoshoot': true }));
      }
      if (activeCheck.startsWith('/dashboard/billing')) {
        setExpandedSubmenus((prev) => ({ ...prev, '/dashboard/billing': true }));
      }
      if (activeCheck.startsWith('/dashboard/credits')) {
        setExpandedSubmenus((prev) => ({ ...prev, '/dashboard/credits': true }));
      }
    }
  }, [pathname, pendingHref]);

  useEffect(() => {
    setIsMounted(true);
    try {
      const saved = localStorage.getItem('dhandagrow_sidebar_collapsed');
      if (saved !== null) {
        setIsCollapsed(saved === 'true');
      }
    } catch {
      // Ignore localStorage errors
    }

    const loadSidebarConfig = () => {
      try {
        const raw = localStorage.getItem('dhandagrow_admin_sidebar_config');
        if (!raw) {
          setDisabledCategories([]);
          return;
        }
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setDisabledCategories(
            parsed.filter((item: any) => item && item.enabled === false).map((item: any) => String(item.id))
          );
        }
      } catch {
        setDisabledCategories([]);
      }
    };

    const handlePreview = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (Array.isArray(detail)) {
        setDisabledCategories(
          detail.filter((item: any) => item && item.enabled === false).map((item: any) => String(item.id))
        );
      }
    };

    loadSidebarConfig();
    window.addEventListener('dhandagrow-sidebar-updated', loadSidebarConfig);
    window.addEventListener('dhandagrow-sidebar-preview', handlePreview);
    window.addEventListener('storage', loadSidebarConfig);
    return () => {
      window.removeEventListener('dhandagrow-sidebar-updated', loadSidebarConfig);
      window.removeEventListener('dhandagrow-sidebar-preview', handlePreview);
      window.removeEventListener('storage', loadSidebarConfig);
    };
  }, []);

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('dhandagrow_sidebar_collapsed', String(next));
      } catch {
        // Ignore localStorage errors
      }
      return next;
    });
  };

  // Keyboard shortcut Ctrl+B / Cmd+B to toggle sidebar collapse on desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleCollapse();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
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

  const currentRoute = pendingHref || pathname;

  const isItemActive = (href: string) => {
    if (!currentRoute) return false;
    if (href === '/dashboard') {
      return currentRoute === '/dashboard';
    }
    return currentRoute === href || currentRoute.startsWith(`${href}/`);
  };

  const handleNavClick = (href: string) => {
    if (href && href !== pathname) {
      setPendingHref(href);
    }
    onCloseMobile?.();
  };

  const toggleSubmenu = (href: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedSubmenus((prev) => ({
      ...prev,
      [href]: !prev[href],
    }));
  };

  const isSubItemActive = (item: NavItem, sub: SubNavItem) => {
    if (!currentRoute) return false;
    if (currentRoute === sub.href) return true;
    if (
      item.href === '/dashboard/photoshoot' &&
      currentRoute === '/dashboard/photoshoot' &&
      sub.href === '/dashboard/photoshoot/avatar'
    ) {
      return true;
    }
    return false;
  };

  // Render navigation item helper (zero Framer Motion click overhead)
  const renderNavItem = (item: NavItem, collapsed: boolean, _isMobile: boolean) => {
    const active = isItemActive(item.href);
    const Icon = item.icon;
    const hasSubItems = Boolean(item.subItems && item.subItems.length > 0);
    const hasActiveSubItem = Boolean(
      hasSubItems && item.subItems?.some((sub) => isSubItemActive(item, sub))
    );
    const isExpanded = expandedSubmenus[item.href] ?? (active || false);

    const activeGradientStyle = isDark
      ? { background: 'linear-gradient(180deg, #2D115F 0%, #150634 50%, #000000 100%)' }
      : { background: 'linear-gradient(135deg, #7d36fa 0%, #5b21b6 100%)' };

    const activeStyle = active ? activeGradientStyle : undefined;
    const parentSolidActive = active && !hasActiveSubItem;
    const parentSubtleActive = active && hasActiveSubItem;

    if (collapsed) {
      return (
        <div key={item.href} className="relative group flex justify-center py-1">
          <Link
            href={item.href}
            prefetch={false}
            onClick={() => handleNavClick(item.href)}
            onPointerEnter={() => schedulePrefetch(item.href)}
            onPointerLeave={cancelHoverIntent}
            onPointerDown={() => triggerPrefetch(item.href, true)}
            onFocus={() => triggerPrefetch(item.href, true)}
            aria-label={item.name}
            className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 active:scale-95 touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 ${active
              ? 'text-white border border-purple-500/50 dark:border-[#3d197e]/60 shadow-[0_4px_16px_rgba(125,54,250,0.35)] dark:shadow-[0_4px_16px_rgba(45,17,95,0.5)]'
              : 'text-slate-600 dark:text-[#F5F5F5]/70 hover:text-purple-700 dark:hover:text-white hover:bg-purple-500/10 dark:hover:bg-white/[0.06] hover:scale-105'
              }`}
            style={activeStyle}
          >
            <Icon
              className={`w-5 h-5 shrink-0 transition-transform duration-150 ${active ? 'text-white' : 'text-slate-500 dark:text-[#F5F5F5]/70 group-hover:scale-110 group-hover:text-purple-600 dark:group-hover:text-purple-400'
                }`}
            />

            {/* Notification micro dot in collapsed mode */}
            {item.badge && !active && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#7d36fa] dark:bg-[#c084fc] ring-2 ring-white dark:ring-[#081226]" />
            )}
          </Link>

          {/* Floating Tooltip with Name & Sub-items */}
          <div className="absolute left-full ml-3 p-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity duration-150 z-50 flex flex-col gap-1.5 min-w-[190px]">
            <span className="font-semibold text-slate-900 dark:text-white px-2 py-0.5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
              <span>{item.name}</span>
              {item.badge && (
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${item.badgeColor || 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                >
                  {item.badge}
                </span>
              )}
            </span>
            {hasSubItems && (
              <div className="flex flex-col gap-1 pt-0.5">
                {item.subItems?.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    prefetch={false}
                    onClick={() => handleNavClick(sub.href)}
                    onPointerEnter={() => schedulePrefetch(sub.href)}
                    onPointerLeave={cancelHoverIntent}
                    onPointerDown={() => triggerPrefetch(sub.href, true)}
                    onFocus={() => triggerPrefetch(sub.href, true)}
                    className="px-2 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition text-left text-xs touch-manipulation"
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (hasSubItems) {
      const targetHref = item.subItems?.[0]?.href ?? item.href;
      return (
        <div key={item.href} className="space-y-1">
          <div
            style={parentSolidActive ? activeGradientStyle : undefined}
            className={`relative flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-full text-[13px] font-medium transition-all duration-150 group overflow-hidden ${parentSolidActive
              ? 'text-white border border-purple-500/40 dark:border-[#3d197e]/60 shadow-[0_6px_20px_rgba(125,54,250,0.28)] dark:shadow-[0_6px_24px_rgba(45,17,95,0.45)]'
              : parentSubtleActive
              ? 'text-purple-700 dark:text-purple-200 bg-purple-500/10 dark:bg-purple-500/15 border border-purple-500/25 dark:border-purple-500/30'
              : 'text-slate-600 dark:text-[#F5F5F5]/75 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/90 dark:hover:bg-white/[0.05]'
              }`}
          >
            <Link
              href={targetHref}
              prefetch={false}
              onClick={() => handleNavClick(targetHref)}
              onPointerEnter={() => schedulePrefetch(targetHref)}
              onPointerLeave={cancelHoverIntent}
              onPointerDown={() => triggerPrefetch(targetHref, true)}
              onFocus={() => triggerPrefetch(targetHref, true)}
              className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1 py-0.5 focus:outline-none touch-manipulation"
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform duration-150 ${parentSolidActive
                  ? 'text-white'
                  : parentSubtleActive
                  ? 'text-purple-600 dark:text-purple-300'
                  : 'text-slate-600 dark:text-[#F5F5F5]/75 group-hover:scale-105 group-hover:text-purple-600 dark:group-hover:text-purple-400'
                  }`}
              />
              <span
                className={`truncate tracking-normal ${parentSolidActive
                  ? 'font-bold text-white'
                  : parentSubtleActive
                  ? 'font-bold text-purple-800 dark:text-purple-200'
                  : 'font-semibold text-slate-800 dark:text-[#F5F5F5]/90 group-hover:text-slate-950 dark:group-hover:text-white'
                  }`}
              >
                {item.name}
              </span>
            </Link>

            <div className="relative z-10 flex items-center gap-1 shrink-0">
              {item.badge && (
                <span
                  className={`text-[9.5px] px-1.5 py-0.5 rounded-full font-semibold ${parentSolidActive
                    ? 'bg-white/20 text-white border border-white/30'
                    : item.badgeColor || 'bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10'
                    }`}
                >
                  {item.badge}
                </span>
              )}
              <button
                suppressHydrationWarning
                type="button"
                onClick={(e) => toggleSubmenu(item.href, e)}
                className={`p-1 rounded-full transition-colors cursor-pointer touch-manipulation ${parentSolidActive
                  ? 'hover:bg-white/15 text-purple-100 hover:text-white'
                  : parentSubtleActive
                  ? 'hover:bg-purple-500/20 text-purple-600 dark:text-purple-300'
                  : 'hover:bg-purple-500/10 dark:hover:bg-white/10 text-purple-600/80 dark:text-purple-400/80 hover:text-purple-700 dark:hover:text-white'
                  }`}
                aria-label="Toggle submenu"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${isExpanded ? 'rotate-180' : 'rotate-0'}`}
                />
              </button>
            </div>
          </div>

          {/* Submenu links */}
          {isExpanded && (
            <div className="pl-6 pr-1 space-y-1">
              {item.subItems?.map((sub) => {
                const subActive = isSubItemActive(item, sub);
                const SubIcon = sub.icon;
                return (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    prefetch={false}
                    onClick={() => handleNavClick(sub.href)}
                    onPointerEnter={() => schedulePrefetch(sub.href)}
                    onPointerLeave={cancelHoverIntent}
                    onPointerDown={() => triggerPrefetch(sub.href, true)}
                    onFocus={() => triggerPrefetch(sub.href, true)}
                    style={subActive ? activeGradientStyle : undefined}
                    className={`relative flex items-center gap-2 px-3 py-1.5 rounded-full text-xs transition-all duration-150 active:scale-[0.98] touch-manipulation group overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 ${subActive
                      ? 'text-white border border-purple-500/40 dark:border-[#3d197e]/60 shadow-[0_4px_14px_rgba(125,54,250,0.28)] font-semibold'
                      : 'font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/90 dark:hover:bg-white/[0.05] hover:translate-x-0.5'
                      }`}
                  >
                    {SubIcon && (
                      <SubIcon
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${subActive
                          ? 'text-white'
                          : 'text-slate-500 dark:text-slate-400 group-hover:scale-105 group-hover:text-purple-600 dark:group-hover:text-purple-400'
                          }`}
                      />
                    )}
                    <span className="relative z-10 truncate">{sub.name}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        prefetch={false}
        onClick={() => handleNavClick(item.href)}
        onPointerEnter={() => schedulePrefetch(item.href)}
        onPointerLeave={cancelHoverIntent}
        onPointerDown={() => triggerPrefetch(item.href, true)}
        onFocus={() => triggerPrefetch(item.href, true)}
        style={active ? activeGradientStyle : undefined}
        className={`relative flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-full text-[13px] font-medium transition-all duration-150 active:scale-[0.98] touch-manipulation group overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 ${active
          ? 'text-white border border-purple-500/40 dark:border-[#3d197e]/60 shadow-[0_6px_20px_rgba(125,54,250,0.28)] dark:shadow-[0_6px_24px_rgba(45,17,95,0.45)]'
          : 'text-slate-600 dark:text-[#F5F5F5]/75 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/90 dark:hover:bg-white/[0.05] hover:translate-x-0.5'
          }`}
      >
        {/* Left Side: Icon & Title */}
        <div className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1">
          <Icon
            className={`w-4 h-4 shrink-0 transition-transform duration-150 ${active
              ? 'text-white'
              : 'text-slate-600 dark:text-[#F5F5F5]/75 group-hover:scale-105 group-hover:text-purple-600 dark:group-hover:text-purple-400'
              }`}
          />
          <span
            className={`truncate tracking-normal ${active ? 'font-bold text-white' : 'font-semibold text-slate-800 dark:text-[#F5F5F5]/90 group-hover:text-slate-950 dark:group-hover:text-white'
              }`}
          >
            {item.name}
          </span>
        </div>

        {/* Right Side: Badge */}
        {item.badge && (
          <div className="relative z-10 flex items-center gap-1 shrink-0">
            <span
              className={`text-[9.5px] px-1.5 py-0.5 rounded-full font-semibold transition-colors duration-150 flex items-center gap-1 ${active
                ? 'bg-white/20 text-white border border-white/30'
                : item.badgeColor || 'bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 group-hover:text-slate-900 dark:group-hover:text-white'
                }`}
            >
              {item.badgePulse && (
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shrink-0" />
              )}
              <span>{item.badge}</span>
            </span>
          </div>
        )}
      </Link>
    );
  };

  // Main Inner Content
  const renderSidebarBody = (collapsed: boolean, isMobile: boolean) => (
    <div className="flex flex-col h-full min-h-0 w-full select-none relative overflow-hidden bg-white dark:bg-[#081226] font-sans transition-colors duration-200">
      {/* Subtle Ambient Background Mesh */}
      <div className="absolute top-0 left-0 w-full h-48 bg-[radial-gradient(ellipse_120%_80%_at_20%_-20%,rgba(125,54,250,0.08),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_120%_80%_at_20%_-20%,rgba(125,54,250,0.12),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-full h-48 bg-[radial-gradient(ellipse_120%_80%_at_80%_120%,rgba(125,54,250,0.04),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_120%_80%_at_80%_120%,rgba(125,54,250,0.06),rgba(255,255,255,0))] pointer-events-none" />

      {/* Dynamic Cursor-Following Spotlight Light Layer removed for instant zero-lag clicks */}

      {/* Brand Header */}
      <div
        className={`relative z-10 border-b border-slate-200/80 dark:border-white/[0.07] shrink-0 flex items-center transition-all duration-300 ${collapsed
          ? 'h-16 lg:h-[68px] xl:h-[72px] p-2.5 xl:p-3 justify-center'
          : 'h-16 lg:h-[68px] xl:h-[72px] px-3 lg:px-3.5 xl:px-4 py-3 justify-between'
          }`}
      >
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Link
              href="/dashboard"
              title="DhandaGrow"
              onClick={() => handleNavClick('/dashboard')}
              className="relative w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 hover:border-purple-500/40 flex items-center justify-center p-1.5 shadow-sm dark:shadow-md hover:shadow-[0_0_15px_rgba(125,54,250,0.2)] transition-all active:scale-95 group"
            >
              <Image
                src="/images/dhandagrow-icon.png?v=2"
                alt="DhandaGrow"
                width={36}
                height={36}
                unoptimized
                className="w-full h-full object-contain group-hover:scale-110 transition-transform"
              />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border-2 border-white dark:border-[#081226]" />
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <Link href="/dashboard" className="flex items-center flex-1 focus:outline-none py-1">
              <Image
                src="/images/dhandagrow-horizontal.png?v=2"
                alt="DhandaGrow AI"
                width={220}
                height={49}
                unoptimized
                className="h-8 lg:h-9 xl:h-10 w-auto max-w-[180px] lg:max-w-[205px] xl:max-w-[225px] object-contain transition-transform duration-300 hover:scale-102"
                priority
              />
            </Link>
            {isMobile && (
              <button
                suppressHydrationWarning
                onClick={onCloseMobile}
                aria-label="Close sidebar"
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Navigation Modules List with Cursor Parallax */}
      {(() => {
        const SIDEBAR_HREF_TO_CATEGORY: Record<string, string> = {
          '/dashboard': 'overview',
          '/dashboard/users': 'users',
          '/dashboard/brandkit': 'users',
          '/dashboard/billing': 'monetization',
          '/dashboard/credits': 'monetization',
          '/dashboard/ai-content': 'ai-management',
          '/dashboard/photoshoot': 'ai-management',
          '/dashboard/campaigns': 'marketing',
          '/dashboard/influencers': 'marketing',
          '/dashboard/website-builder': 'marketing',
          '/dashboard/blog': 'marketing',
          '/dashboard/leads': 'communication',
          '/dashboard/notifications': 'communication',
          '/dashboard/support': 'support',
          '/dashboard/reports': 'reports',
        };
        const visibleNavSections = navSections
          .map((section) => ({
            ...section,
            items: section.items
              .filter((item) => {
                const catId = SIDEBAR_HREF_TO_CATEGORY[item.href];
                return !catId || !disabledCategories.includes(catId);
              })
              .map((item) => {
                if (item.href === '/dashboard/users' && liveCounts.users !== undefined) {
                  return { ...item, badge: liveCounts.users.toLocaleString('en-IN') };
                }
                if (item.href === '/dashboard/leads' && liveCounts.newLeads && liveCounts.newLeads > 0) {
                  return { ...item, badge: `${liveCounts.newLeads} New` };
                }
                if (item.href === '/dashboard/support' && liveCounts.openTickets && liveCounts.openTickets > 0) {
                  return { ...item, badge: `${liveCounts.openTickets} Open` };
                }
                return item;
              }),
          }))
          .filter((section) => section.items.length > 0);
        return (
          <div
            className={`relative z-10 flex-1 min-h-0 overflow-y-auto sidebar-scrollbar py-2 lg:py-2.5 ${collapsed ? 'px-1.5 xl:px-2' : 'px-2 lg:px-2.5 space-y-2 lg:space-y-2.5'
              }`}
          >
            {visibleNavSections.map((section, idx) => (
              <div key={section.title} className="space-y-1">
                {collapsed ? (
                  idx > 0 && <div className="w-6 h-px mx-auto bg-slate-200 dark:bg-white/[0.08] my-2" />
                ) : (
                  <div className="px-2 lg:px-2 xl:px-2.5 pt-1.5 pb-0.5 text-[9.5px] xl:text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#F5F5F5]/60 flex items-center justify-between">
                    <span>{section.title}</span>
                    <span className="h-px flex-1 ml-3 bg-gradient-to-r from-slate-200 dark:from-white/[0.07] to-transparent" />
                  </div>
                )}

                <div className="space-y-1">
                  {section.items.map((item) => renderNavItem(item, collapsed, isMobile))}
                </div>
              </div>
            ))}

            {/* External Portal Link */}
            <div className="pt-2 pb-1">
              {collapsed ? (
                <div className="relative group flex justify-center py-1">
                  <a
                    href="https://dhandagrow.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Live dhandagrow.com"
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-all duration-150 active:scale-95"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <div className="absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-white dark:bg-[#14141e]/98 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 flex items-center gap-2">
                    <span>Live dhandagrow.com</span>
                    <span className="text-[10px] text-purple-600 dark:text-purple-400 font-mono">External &rarr;</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#F5F5F5]/60 flex items-center justify-between">
                    <span>External Access</span>
                    <span className="h-px flex-1 ml-3 bg-gradient-to-r from-slate-200 dark:from-white/[0.07] to-transparent" />
                  </div>
                  <div>
                    <a
                      href="https://dhandagrow.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] text-slate-800 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.04] border border-transparent hover:border-slate-200 dark:hover:border-white/[0.07] transition-colors duration-150 group"
                    >
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-lg text-slate-600 dark:text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </div>
                        <span className="font-semibold">
                          Live dhandagrow.com
                        </span>
                      </div>
                      <span className="flex items-center gap-1 text-[10px] font-mono text-purple-700 dark:text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20 group-hover:border-purple-500/50 transition-colors">
                        Live <ArrowUpRight className="w-2.5 h-2.5" />
                      </span>
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* Expand Button When Collapsed (Pinned before profile) */}
      {collapsed && (
        <div className="relative z-10 p-2 border-t border-slate-200/80 dark:border-white/[0.06] flex justify-center">
          <button
            suppressHydrationWarning
            onClick={toggleCollapse}
            title="Expand sidebar (Ctrl+B)"
            aria-label="Expand sidebar"
            className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 flex items-center justify-center transition-all active:scale-95 cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Super Admin Profile & Session Box (Vaishnavi's Signature Component) */}
      <div className={`relative z-10 border-t border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#081226] shrink-0 ${collapsed ? 'p-2 flex justify-center' : 'p-2 lg:p-2.5'}`}>
        {collapsed ? (
          <div className="relative group">
            <div className="relative shrink-0 cursor-pointer hover:scale-105 transition-transform duration-150">
              <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-200 dark:border-white/15 bg-gradient-to-tr from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center shadow-md">
                {adminAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={adminAvatar} alt={adminName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] flex items-center justify-center text-white font-extrabold text-xs">
                    {adminName.charAt(0)}
                  </div>
                )}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-[#081226]" />
            </div>
            <div className="absolute left-full ml-3 px-3 py-2 rounded-xl bg-white dark:bg-[#081226] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 flex flex-col gap-1">
              <span className="font-semibold">{adminName}</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono uppercase">{adminRole}</span>
            </div>
          </div>
        ) : (
          <div
            className="flex items-center justify-between gap-2 p-2 rounded-2xl bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.07] border border-slate-200/80 dark:border-white/[0.08] hover:border-purple-500/30 transition-all shadow-sm"
          >
            <Link
              href="/dashboard/settings"
              onClick={() => handleNavClick('/dashboard/settings')}
              onPointerEnter={() => triggerPrefetch('/dashboard/settings', false)}
              className="flex items-center gap-2.5 overflow-hidden flex-1 min-w-0 focus:outline-none group"
            >
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-200 dark:border-white/15 bg-gradient-to-tr from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center shadow-md">
                  {adminAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={adminAvatar} alt={adminName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] flex items-center justify-center text-white font-extrabold text-xs">
                      {adminName.charAt(0)}
                    </div>
                  )}
                </div>
                {/* Live online green beacon - unclipped outside overflow-hidden */}
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-[#081226] group-hover:scale-110 transition-transform shadow-xs" />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white truncate group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                    {adminName}
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-[9px] font-mono font-bold tracking-tight text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 uppercase whitespace-nowrap">
                    {adminRole}
                  </span>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-0.5 shrink-0">
              <Link
                href="/dashboard/settings"
                title="Settings"
                onClick={() => handleNavClick('/dashboard/settings')}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/[0.08] border border-transparent hover:border-slate-200 dark:hover:border-white/10 transition-all"
              >
                <Settings className="w-3.5 h-3.5" />
              </Link>
              <button
                suppressHydrationWarning
                onClick={handleLogout}
                title="End Session (Log Out)"
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/15 border border-transparent hover:border-rose-500/30 transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Instant Top Route-Transition Progress Indicator */}
      {pendingHref && pendingHref !== pathname && (
        <div className="fixed top-0 left-0 right-0 z-[100] h-[3px] overflow-hidden pointer-events-none bg-purple-500/15">
          <div
            className="h-full w-2/3 animate-pulse"
            style={{
              background: 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)',
            }}
          />
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white dark:bg-[#081226] border-r border-slate-200/80 dark:border-white/[0.08] hover:border-purple-500/30 h-screen min-h-0 sticky top-0 z-30 transition-[width,box-shadow,border-color] duration-200
          ${isMounted && isCollapsed ? 'w-[64px] xl:w-[72px] 2xl:w-[76px]' : 'w-[268px] lg:w-[278px] xl:w-[288px] 2xl:w-[296px]'}`}
      >
        {renderSidebarBody(isMounted && isCollapsed, false)}
      </aside>

      {/* Mobile Animated Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm cursor-pointer transition-opacity"
            onClick={onCloseMobile}
          />

          {/* Sliding Drawer Panel */}
          <div className="relative w-[285px] max-w-[85vw] bg-white dark:bg-[#081226] border-r border-slate-200 dark:border-white/10 h-full shadow-2xl z-10 flex flex-col">
            {renderSidebarBody(false, true)}
          </div>
        </div>
      )}
    </>
  );
}