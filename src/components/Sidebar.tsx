'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  motion,
  AnimatePresence,
} from 'framer-motion';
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
  X,
  PanelLeftOpen,
  CheckCircle2,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  Bell,
  UserCheck,
  Palette,
  Wand2,
  Camera,
  User,
  Box,
  ChevronDown,
  Globe,
  Headphones,
  Coins,
  Crown,
  Home,
  Receipt,
  Ticket,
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
    title: '',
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
        badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
        badgePulse: true,
        subItems: [
          {
            name: 'Credits Overview',
            href: '/dashboard/credits',
            icon: Home,
          },
          {
            name: 'Transactions',
            href: '/dashboard/credits#transactions',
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
        name: 'AI Tools & Engine',
        href: '/dashboard/ai-engine',
        icon: Sparkles,
        badge: 'Active',
        badgeColor: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        badgePulse: true,
      },
      {
        name: 'AI Photoshoot Studio',
        href: '/dashboard/photoshoot',
        icon: Camera,
        badge: 'New',
        badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
        subItems: [
          {
            name: 'AI Avatar Photoshoot',
            href: '/dashboard/photoshoot/avatar',
            icon: User,
          },
          {
            name: 'AI Product Photography',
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
        badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
      },
      {
        name: 'Website Builder Management',
        href: '/dashboard/website-builder',
        icon: Globe,
        badge: 'New',
        badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
      },
      {
        name: 'Marketing Campaigns',
        href: '/dashboard/campaigns',
        icon: Megaphone,
        badge: null,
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
        badge: '4 New',
        badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
        badgePulse: true,
      },
      {
        name: 'Support & Customer Management',
        href: '/dashboard/support',
        icon: Headphones,
        badge: '5 Open',
        badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
        badgePulse: true,
        subItems: [
          {
            name: 'Support Tickets',
            href: '/dashboard/support',
            icon: Ticket,
          },
        ],
      },
      {
        name: 'Blog & Content',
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
export const navigationItems = [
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
    badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
    badgePulse: true,
    subItems: [
      {
        name: 'Credits Overview',
        href: '/dashboard/credits',
        icon: Home,
      },
      {
        name: 'Transactions',
        href: '/dashboard/credits#transactions',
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
    name: 'AI Tools & Engine',
    href: '/dashboard/ai-engine',
    icon: Sparkles,
    badge: 'Active',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  },
  {
    name: 'AI Photoshoot Studio',
    href: '/dashboard/photoshoot',
    icon: Camera,
    badge: 'New',
    badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
    subItems: [
      {
        name: 'AI Avatar Photoshoot',
        href: '/dashboard/photoshoot/avatar',
        icon: User,
      },
      {
        name: 'AI Product Photography',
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
    badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
  },
  {
    name: 'Website Builder Management',
    href: '/dashboard/website-builder',
    icon: Globe,
    badge: 'New',
    badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
  },
  {
    name: 'Marketing Campaigns',
    href: '/dashboard/campaigns',
    icon: Megaphone,
    badge: null,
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
    badge: '4 New',
    badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
  },
  {
    name: 'Support & Customer Management',
    href: '/dashboard/support',
    icon: Headphones,
    badge: '5 Open',
    badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/40',
    badgePulse: true,
    subItems: [
      {
        name: 'Support Tickets',
        href: '/dashboard/support',
        icon: Ticket,
      },
    ],
  },
  {
    name: 'Blog & Content',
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
  {
    name: 'System Settings',
    href: '/dashboard/settings',
    icon: Settings,
    badge: null,
  },
];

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

  // Desktop Collapsible state with persistence
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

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

    if (typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mq.matches);
      const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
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

  const [expandedSubmenus, setExpandedSubmenus] = useState<Record<string, boolean>>({
    '/dashboard/photoshoot': true,
    '/dashboard/billing': true,
    '/dashboard/support': true,
    '/dashboard/credits': true,
  });

  useEffect(() => {
    if (pathname && (pathname.startsWith('/dashboard/photoshoot') || pathname.startsWith('/dashboard/billing') || pathname.startsWith('/dashboard/support') || pathname.startsWith('/dashboard/credits'))) {
      if (pathname.startsWith('/dashboard/photoshoot')) {
        setExpandedSubmenus((prev) => ({ ...prev, '/dashboard/photoshoot': true }));
      }
      if (pathname.startsWith('/dashboard/billing')) {
        setExpandedSubmenus((prev) => ({ ...prev, '/dashboard/billing': true }));
      }
      if (pathname.startsWith('/dashboard/support')) {
        setExpandedSubmenus((prev) => ({ ...prev, '/dashboard/support': true }));
      }
      if (pathname.startsWith('/dashboard/credits')) {
        setExpandedSubmenus((prev) => ({ ...prev, '/dashboard/credits': true }));
      }
    }
  }, [pathname]);

  const isItemActive = (href: string) => {
    if (!pathname) return false;
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Render navigation item helper - 100% reliable instant click
  const renderNavItem = (item: NavItem, collapsed: boolean) => {
    const active = isItemActive(item.href);
    const Icon = item.icon;
    const hasSubItems = Boolean(item.subItems && item.subItems.length > 0);
    const isExpanded = expandedSubmenus[item.href] ?? (active || false);

    if (collapsed) {
      return (
        <div key={item.href} className="relative group flex justify-center py-1">
          <Link
            href={item.href}
            onClick={onCloseMobile}
            aria-label={item.name}
            className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer ${
              active
                ? 'text-white border border-[#3d197e]/60 shadow-[0_4px_16px_rgba(45,17,95,0.5)]'
                : 'text-[#F5F5F5]/70 hover:text-white hover:bg-white/[0.06]'
            }`}
            style={
              active
                ? {
                    background: 'linear-gradient(180deg, #2D115F 0%, #150634 50%, #000000 100%)',
                  }
                : undefined
            }
          >
            <Icon
              className={`w-5 h-5 shrink-0 transition-transform duration-150 ${
                active ? 'text-white' : 'text-[#F5F5F5]/70 group-hover:text-white'
              }`}
            />

            {/* Notification micro dot in collapsed mode */}
            {item.badge && !active && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#c084fc] ring-2 ring-[#081226] animate-pulse" />
            )}
          </Link>

          {/* Floating Tooltip with Name & Sub-items */}
          <div className="absolute left-full ml-3 p-2.5 rounded-xl bg-[#081226] backdrop-blur-md border border-white/10 text-white text-xs whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-150 z-50 flex flex-col gap-1.5 min-w-[190px]">
            <span className="font-semibold text-white px-2 py-0.5 border-b border-white/10 flex items-center justify-between">
              <span>{item.name}</span>
              {item.badge && (
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                    item.badgeColor || 'bg-white/10 text-slate-300'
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
                    onClick={onCloseMobile}
                    className="px-2 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.08] transition text-left"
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
      return (
        <div key={item.href} className="relative space-y-1">
          <Link
            href={item.href}
            onClick={() => {
              setExpandedSubmenus((prev) => ({ ...prev, [item.href]: true }));
              onCloseMobile?.();
            }}
            className={`relative flex items-center justify-between px-5 py-3.5 rounded-full text-[15px] transition-colors duration-150 group cursor-pointer select-none ${
              active
                ? 'text-white border border-[#3d197e]/60 shadow-[0_6px_24px_rgba(45,17,95,0.45)]'
                : 'text-[#F5F5F5]/75 hover:text-white hover:bg-white/[0.04]'
            }`}
            style={
              active
                ? {
                    background: 'linear-gradient(180deg, #2D115F 0%, #150634 50%, #000000 100%)',
                  }
                : undefined
            }
          >
            {/* Left Side: Icon & Title */}
            <div className="relative z-10 flex items-center gap-4 min-w-0">
              <Icon
                className={`w-5 h-5 shrink-0 transition-transform duration-150 ${
                  active ? 'text-white' : 'text-[#F5F5F5]/70 group-hover:text-white'
                }`}
              />
              <span
                className={`truncate tracking-wide text-[15px] font-normal ${
                  active ? 'text-white' : 'text-[#F5F5F5]/85 group-hover:text-white'
                }`}
              >
                {item.name}
              </span>
            </div>

            {/* Right Side: Badge & Expand Chevron */}
            <div className="relative z-10 flex items-center gap-2 shrink-0">
              {item.badge && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold transition-all duration-150 group-hover:scale-105 flex items-center gap-1 ${
                    item.badgeColor || 'bg-white/[0.08] text-slate-300 border border-white/10 group-hover:text-white'
                  }`}
                >
                  <span>{item.badge}</span>
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setExpandedSubmenus((prev) => ({ ...prev, [item.href]: !isExpanded }));
                }}
                className="p-1 hover:bg-white/10 rounded-lg transition cursor-pointer"
                title={isExpanded ? 'Collapse submenu' : 'Expand submenu'}
              >
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                    isExpanded ? 'rotate-180 text-white' : ''
                  }`}
                />
              </button>
            </div>
          </Link>

          {/* Sub Items Accordion */}
          {isExpanded && (
            <div className="ml-5 pl-4 border-l border-purple-500/30 space-y-1 py-1">
              {item.subItems?.map((sub) => {
                const SubIcon = sub.icon || Sparkles;
                const subActive = pathname === sub.href;

                return (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    onClick={onCloseMobile}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-full text-[13px] transition-all duration-150 cursor-pointer ${
                      subActive
                        ? 'text-white border border-[#3d197e]/60 shadow-[0_4px_16px_rgba(45,17,95,0.4)]'
                        : 'text-[#F5F5F5]/70 hover:text-white hover:bg-white/[0.04]'
                    }`}
                    style={
                      subActive
                        ? {
                            background: 'linear-gradient(180deg, #2D115F 0%, #150634 50%, #000000 100%)',
                          }
                        : undefined
                    }
                  >
                    <SubIcon className={`w-4 h-4 shrink-0 ${subActive ? 'text-white' : 'text-[#F5F5F5]/60'}`} />
                    <span className={`truncate font-normal ${subActive ? 'text-white' : 'text-[#F5F5F5]/80'}`}>
                      {sub.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <div key={item.href} className="relative">
        <Link
          href={item.href}
          onClick={onCloseMobile}
          className={`relative flex items-center justify-between px-5 py-3.5 rounded-full text-[15px] transition-colors duration-150 group cursor-pointer select-none ${
            active
              ? 'text-white border border-[#3d197e]/60 shadow-[0_6px_24px_rgba(45,17,95,0.45)]'
              : 'text-[#F5F5F5]/75 hover:text-white hover:bg-white/[0.04]'
          }`}
          style={
            active
              ? {
                  background: 'linear-gradient(180deg, #2D115F 0%, #150634 50%, #000000 100%)',
                }
              : undefined
          }
        >
          {/* Left Side: Bare Icon & Title */}
          <div className="relative z-10 flex items-center gap-4 min-w-0">
            <Icon
              className={`w-5 h-5 shrink-0 transition-transform duration-150 ${
                active ? 'text-white' : 'text-[#F5F5F5]/70 group-hover:text-white'
              }`}
            />
            <span
              className={`truncate tracking-wide text-[15px] font-normal ${
                active ? 'text-white' : 'text-[#F5F5F5]/85 group-hover:text-white'
              }`}
            >
              {item.name}
            </span>
          </div>

          {/* Right Side: Badge */}
          {item.badge && (
            <div className="relative z-10 flex items-center gap-1.5 shrink-0">
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold transition-all duration-150 group-hover:scale-105 flex items-center gap-1 ${
                  item.badgeColor || 'bg-white/[0.08] text-slate-300 border border-white/10 group-hover:text-white'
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
      </div>
    );
  };

  // Main Inner Content
  const renderSidebarBody = (collapsed: boolean, isMobile: boolean) => (
    <div className="flex flex-col h-full select-none relative overflow-hidden bg-[#081226] font-roboto">
      {/* Brand Header */}
      <div
        className={`relative z-10 border-b border-white/[0.07] shrink-0 flex items-center transition-all duration-300 ${
          collapsed ? 'h-18 p-3 justify-center' : 'h-18 px-4 py-4 justify-between'
        }`}
      >
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
            >
              <Link
                href="/dashboard"
                title="DhandaGrow"
                className="relative w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 hover:border-purple-500/40 flex items-center justify-center p-1.5 shadow-md hover:shadow-[0_0_15px_rgba(125,54,250,0.3)] transition-all group"
              >
                <Image
                  src="/images/dhandagrow-icon.png"
                  alt="DhandaGrow"
                  width={32}
                  height={32}
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border-2 border-[#081226]" />
              </Link>
            </motion.div>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <Link href="/dashboard" className="flex items-center flex-1 focus:outline-none py-1">
              <Image
                src="/images/dhandagrow-horizontal.png"
                alt="DhandaGrow AI"
                width={240}
                height={52}
                className="h-9 w-auto max-w-[220px] object-contain transition-transform duration-300 hover:scale-102"
                priority
              />
            </Link>
            {isMobile && (
              <button
                onClick={onCloseMobile}
                aria-label="Close sidebar"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Navigation Modules List */}
      <div
        className={`relative z-10 flex-1 overflow-y-auto sidebar-scrollbar py-3.5 ${
          collapsed ? 'px-2' : 'px-3'
        }`}
      >
        <div className="space-y-1">
          {navigationItems.map((item) => renderNavItem(item, collapsed))}
        </div>

        {/* Upgrade to Pro Card matching Image 2 with 3D Rocket */}
        {!collapsed && (
          <div className="pt-3 pb-1">
            <div className="p-3.5 rounded-2xl bg-gradient-to-b from-[#1b103e] via-[#12082b] to-[#081226] border border-purple-500/35 relative overflow-hidden shadow-lg shadow-purple-950/40">
              {/* Floating 3D Rocket SVG on right side matching Image 2 */}
              <div className="absolute right-2 top-2 pointer-events-none drop-shadow-[0_8px_16px_rgba(168,85,247,0.4)]">
                <svg width="46" height="46" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g transform="rotate(-35 32 32)">
                    {/* Rocket body */}
                    <path d="M32 6 C24 16, 20 32, 22 46 L42 46 C44 32, 40 16, 32 6 Z" fill="url(#rocketBodyGrad)" stroke="#c084fc" strokeWidth="1" />
                    {/* Rocket tip */}
                    <path d="M32 6 C28 12, 26 18, 26 22 L38 22 C38 18, 36 12, 32 6 Z" fill="#ec4899" />
                    {/* Rocket window */}
                    <circle cx="32" cy="30" r="5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="33" cy="29" r="1.5" fill="#ffffff" />
                    {/* Fins */}
                    <path d="M22 36 L12 44 L22 46 Z" fill="#a855f7" />
                    <path d="M42 36 L52 44 L42 46 Z" fill="#a855f7" />
                    {/* Flame */}
                    <path d="M26 46 Q 32 60, 38 46 Q 32 54, 26 46 Z" fill="#f59e0b" />
                    <path d="M28 46 Q 32 55, 36 46 Z" fill="#fde047" />
                  </g>
                  <defs>
                    <linearGradient id="rocketBodyGrad" x1="22" y1="6" x2="42" y2="46" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#f8fafc" />
                      <stop offset="0.7" stopColor="#cbd5e1" />
                      <stop offset="1" stopColor="#94a3b8" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              <div className="flex items-center gap-1.5 mb-1 relative z-10">
                <span className="text-sm">🚀</span>
                <span className="text-xs font-semibold text-white tracking-wide">Upgrade to Pro</span>
              </div>
              <p className="text-[11px] text-slate-300 font-light leading-snug mb-3 max-w-[170px] relative z-10">
                Unlock more features &amp; grow faster!
              </p>
              <button 
                onClick={() => {}}
                className="w-full py-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:brightness-110 active:scale-95 text-white text-xs font-medium shadow-md shadow-purple-500/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer relative z-10"
              >
                <span>Upgrade Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* External Portal Link */}
        <div className="pt-2">
          {collapsed ? (
            <div className="relative group flex justify-center py-1">
              <a
                href="https://dhandagrow.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Live dhandagrow.com"
                className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] transition-all duration-200"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <a
              href="https://dhandagrow.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent hover:border-white/[0.07] transition-all duration-200 group"
            >
              <div className="flex items-center gap-3">
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-purple-400 transition-colors" />
                <span className="font-medium">Live dhandagrow.com</span>
              </div>
              <ArrowUpRight className="w-3 h-3 text-purple-400" />
            </a>
          )}
        </div>
      </div>

      {/* Pinned Bottom Section: Expand Toggle & Logout Button */}
      <div
        className={`relative z-10 border-t border-white/[0.08] bg-[#081226] ${
          collapsed ? 'p-2.5 flex flex-col items-center gap-2' : 'p-3'
        }`}
      >
        {collapsed ? (
          <>
            <motion.button
              whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              onClick={toggleCollapse}
              title="Expand sidebar (Ctrl+B)"
              aria-label="Expand sidebar"
              className="w-10 h-10 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white border border-white/10 flex items-center justify-center transition-all cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </motion.button>

            <div className="relative group flex justify-center">
              <button
                onClick={handleLogout}
                title="Logout"
                aria-label="Logout"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-rose-400 hover:text-rose-300 hover:bg-rose-500/15 border border-rose-500/25 hover:border-rose-500/40 transition-all cursor-pointer group"
              >
                <LogOut className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
              </button>
              <div className="absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-[#081226] backdrop-blur-md border border-white/10 text-rose-300 text-xs whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-150 z-50">
                Logout
              </div>
            </div>
          </>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-5 py-3 rounded-full text-[15px] font-normal text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/25 hover:border-rose-500/40 transition-all duration-150 cursor-pointer group select-none shadow-sm shadow-rose-950/20"
          >
            <LogOut className="w-5 h-5 shrink-0 text-rose-400 group-hover:scale-110 transition-transform" />
            <span className="truncate tracking-wide font-normal">Logout</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#081226] border-r border-white/[0.08] hover:border-purple-500/30 h-screen sticky top-0 z-30 transition-all duration-300 origin-left ${
          isMounted && isCollapsed ? 'w-[76px]' : 'w-[285px]'
        }`}
      >
        {renderSidebarBody(isMounted && isCollapsed, false)}
      </aside>

      {/* Mobile Animated Drawer with Backdrop Blur */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            {/* Backdrop with Fade */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
              onClick={onCloseMobile}
            />

            {/* Sliding Drawer Panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative w-[285px] max-w-[85vw] bg-[#081226] border-r border-white/10 h-full shadow-2xl z-10 flex flex-col"
            >
              {renderSidebarBody(false, true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
