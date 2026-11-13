'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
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
  PanelLeftClose,
  PanelLeftOpen,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';

export interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string | null;
  badgeColor?: string;
  badgePulse?: boolean;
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
    ],
  },
  {
    title: 'Growth & Intelligence',
    items: [
      {
        name: 'AI Tools & Engine',
        href: '/dashboard/ai-engine',
        icon: Sparkles,
        badge: 'Active',
        badgeColor: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        badgePulse: true,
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
        badgePulse: true,
      },
      {
        name: 'Content & CMS',
        href: '/dashboard/blog',
        icon: FileText,
        badge: null,
      },
    ],
  },
  {
    title: 'System',
    items: [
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
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Motion Values for Subtle 3D Tilt & Parallax
  const mouseX = useMotionValue(130);
  const mouseY = useMotionValue(200);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  // Fast, responsive spring physics
  const springConfig = { damping: 20, stiffness: 260, mass: 0.35 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);

  // Noticeable yet elegant 3D tilt angles (±3 degrees)
  const rotateX = useSpring(useTransform(normY, [-0.5, 0.5], [3, -3]), springConfig);
  const rotateY = useSpring(useTransform(normX, [-0.5, 0.5], [-3.2, 3.2]), springConfig);
  const parallaxX = useSpring(useTransform(normX, [-0.5, 0.5], [-3.5, 3.5]), springConfig);
  const parallaxY = useSpring(useTransform(normY, [-0.5, 0.5], [-3, 3]), springConfig);

  // Vibrant Dynamic Cursor-Following Spotlight Gradient
  const spotlightBackground = useMotionTemplate`radial-gradient(
    380px circle at ${smoothMouseX}px ${smoothMouseY}px,
    rgba(252, 154, 93, 0.18) 0%,
    rgba(190, 50, 255, 0.10) 35%,
    transparent 75%
  )`;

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

  const isItemActive = (href: string) => {
    if (!pathname) return false;
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Mouse Tracking Handlers
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    mouseX.set(px);
    mouseY.set(py);

    normX.set(px / rect.width - 0.5);
    normY.set(py / rect.height - 0.5);
  };

  const handleMouseEnter = () => {
    setIsSidebarHovered(true);
  };

  const handleMouseLeave = () => {
    setIsSidebarHovered(false);
    normX.set(0);
    normY.set(0);
  };

  // Render navigation item helper
  const renderNavItem = (item: NavItem, collapsed: boolean) => {
    const active = isItemActive(item.href);
    const Icon = item.icon;

    if (collapsed) {
      return (
        <div key={item.href} className="relative group flex justify-center py-1">
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
          >
            <Link
              href={item.href}
              onClick={onCloseMobile}
              aria-label={item.name}
              className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-tr from-[#fc9a5d]/25 via-purple-500/15 to-[#f0449b]/20 text-[#fc9a5d] border border-[#fc9a5d]/40 shadow-[0_0_18px_rgba(252,154,93,0.22)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="activeCollapsedBar"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-gradient-to-b from-[#fc9a5d] to-[#f0449b] shadow-[0_0_10px_rgba(252,154,93,0.8)]"
                />
              )}
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-115 group-hover:rotate-[-4deg] ${
                  active ? 'text-[#fc9a5d]' : 'text-slate-400 group-hover:text-slate-100'
                }`}
              />

              {/* Notification micro dot in collapsed mode */}
              {item.badge && !active && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#fc9a5d] ring-2 ring-[#0a0a0f] animate-pulse" />
              )}
            </Link>
          </motion.div>

          {/* Floating Tooltip with Name & Badge */}
          <div className="absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-[#14141e]/98 backdrop-blur-md border border-white/10 text-white text-xs whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-150 z-50 flex items-center gap-2">
            <span className="font-semibold">{item.name}</span>
            {item.badge && (
              <span
                className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                  item.badgeColor || 'bg-white/10 text-slate-300'
                }`}
              >
                {item.badge}
              </span>
            )}
          </div>
        </div>
      );
    }

    return (
      <motion.div
        key={item.href}
        whileHover={
          prefersReducedMotion
            ? undefined
            : { x: 7, scale: 1.015 }
        }
        whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 450, damping: 24 }}
        className="relative"
      >
        <Link
          href={item.href}
          onClick={onCloseMobile}
          className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group overflow-hidden ${
            active
              ? 'text-white shadow-md shadow-[#fc9a5d]/10'
              : 'text-slate-400 hover:text-white hover:bg-gradient-to-r hover:from-[#fc9a5d]/12 hover:via-purple-500/08 hover:to-transparent hover:border hover:border-[#fc9a5d]/30 hover:shadow-lg hover:shadow-[#fc9a5d]/10'
          }`}
        >
          {/* Subtle moving highlight sheen on hover */}
          {!active && (
            <span className="absolute inset-0 bg-gradient-to-r from-[#fc9a5d]/[0.12] via-purple-500/[0.06] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none rounded-xl" />
          )}

          {/* Active Animated Background with Framer Motion layoutId */}
          {active && (
            <motion.div
              layoutId="activeNavIndicator"
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#fc9a5d]/22 via-[#f0449b]/12 to-[#be32ff]/06 border border-[#fc9a5d]/40 shadow-[0_0_22px_rgba(252,154,93,0.18)] pointer-events-none"
            >
              {/* Glowing Left Indicator Bar */}
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-5 rounded-r-full bg-gradient-to-b from-[#fc9a5d] to-[#f0449b] shadow-[0_0_12px_rgba(252,154,93,0.9)]" />
            </motion.div>
          )}

          {/* Left Side: Icon & Title */}
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div
              className={`p-1 rounded-lg transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-br from-[#fc9a5d]/30 to-[#f0449b]/25 text-[#fc9a5d] shadow-[0_0_14px_rgba(252,154,93,0.35)]'
                  : 'text-slate-400 group-hover:text-[#fc9a5d] group-hover:scale-122 group-hover:rotate-[-6deg] group-hover:shadow-[0_0_12px_rgba(252,154,93,0.35)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0 transition-transform duration-200" />
            </div>
            <span
              className={`truncate transition-all duration-200 group-hover:translate-x-2 ${
                active ? 'font-semibold tracking-tight text-white' : 'font-normal group-hover:text-white'
              }`}
            >
              {item.name}
            </span>
          </div>

          {/* Right Side: Badge & Active Chevron */}
          <div className="relative z-10 flex items-center gap-1.5 shrink-0">
            {item.badge && (
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold transition-all duration-200 group-hover:scale-110 group-hover:translate-x-1 flex items-center gap-1 ${
                  item.badgeColor || 'bg-white/[0.08] text-slate-300 border border-white/10 group-hover:border-[#fc9a5d]/40 group-hover:text-white'
                }`}
              >
                {item.badgePulse && (
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shrink-0" />
                )}
                <span>{item.badge}</span>
              </span>
            )}
            {active && (
              <ChevronRight className="w-3.5 h-3.5 text-[#fc9a5d] animate-in fade-in slide-in-from-left-1 duration-200 group-hover:translate-x-1 transition-transform" />
            )}
          </div>
        </Link>
      </motion.div>
    );
  };

  // Main Inner Content
  const renderSidebarBody = (collapsed: boolean, isMobile: boolean) => (
    <div className="flex flex-col h-full select-none relative overflow-hidden bg-[#081226]">
      {/* Subtle Ambient Background Mesh */}
      <div className="absolute top-0 left-0 w-full h-48 bg-[radial-gradient(ellipse_120%_80%_at_20%_-20%,rgba(125,54,250,0.12),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-full h-48 bg-[radial-gradient(ellipse_120%_80%_at_80%_120%,rgba(252,154,93,0.06),rgba(255,255,255,0))] pointer-events-none" />

      {/* Dynamic Cursor-Following Spotlight Light Layer */}
      {!isMobile && !prefersReducedMotion && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500 ease-out"
          style={{
            background: spotlightBackground,
            opacity: isSidebarHovered ? 1 : 0,
          }}
        />
      )}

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
                title="DhandaGrow Admin OS"
                className="relative w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#fc9a5d]/40 flex items-center justify-center p-1.5 shadow-md hover:shadow-[0_0_15px_rgba(252,154,93,0.3)] transition-all group"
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
          <>
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02, y: -0.5 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            >
              <Link href="/dashboard" className="flex items-center gap-2.5 group focus:outline-none">
                <div className="relative h-10 w-36 flex items-center justify-center bg-white/[0.04] backdrop-blur-md px-2 py-1 rounded-xl border border-white/10 group-hover:border-[#fc9a5d]/60 group-hover:shadow-[0_0_20px_rgba(252,154,93,0.22)] group-hover:bg-white/[0.07] transition-all duration-300">
                  <Image
                    src="/images/dhandagrow-horizontal.png"
                    alt="DhandaGrow AI"
                    width={140}
                    height={32}
                    className="h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    priority
                  />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-black tracking-widest bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] bg-clip-text text-transparent uppercase group-hover:brightness-110 transition-all">
                      Admin OS
                    </span>
                    <span className="flex h-1.5 w-1.5 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono tracking-tight group-hover:text-slate-300 transition-colors">
                    v2.4 Enterprise
                  </span>
                </div>
              </Link>
            </motion.div>

            {/* Desktop Collapse Button or Mobile Close Button */}
            {isMobile ? (
              <button
                onClick={onCloseMobile}
                aria-label="Close sidebar"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={toggleCollapse}
                title="Collapse sidebar (Ctrl+B)"
                aria-label="Collapse sidebar"
                className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] border border-transparent hover:border-white/10 transition-all cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4 transition-transform duration-200 hover:scale-115" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Glowing Cursor Laser Tracker on Border */}
      {!isMobile && !prefersReducedMotion && (
        <motion.div
          className="pointer-events-none absolute right-0 w-[3px] h-32 -translate-y-16 bg-gradient-to-b from-transparent via-[#fc9a5d] to-transparent z-40 transition-opacity duration-200"
          style={{
            top: smoothMouseY,
            opacity: isSidebarHovered ? 1 : 0,
            filter: 'drop-shadow(0 0 10px rgba(252, 154, 93, 0.95)) drop-shadow(0 0 20px rgba(240, 68, 155, 0.6))',
          }}
        />
      )}

      {/* Navigation Modules List with Cursor Parallax */}
      <motion.div
        style={
          !isMobile && !prefersReducedMotion && isSidebarHovered
            ? {
                x: parallaxX,
                y: parallaxY,
              }
            : undefined
        }
        className={`relative z-10 flex-1 overflow-y-auto sidebar-scrollbar py-3.5 transition-transform duration-75 ${
          collapsed ? 'px-2' : 'px-3 space-y-4'
        }`}
      >
        {navSections.map((section, idx) => (
          <div key={section.title} className="space-y-1">
            {collapsed ? (
              idx > 0 && <div className="w-6 h-px mx-auto bg-white/[0.08] my-2.5" />
            ) : (
              <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>{section.title}</span>
                <span className="h-px flex-1 ml-3 bg-gradient-to-r from-white/[0.07] to-transparent" />
              </div>
            )}

            <div className={collapsed ? 'space-y-1' : 'space-y-1'}>
              {section.items.map((item) => renderNavItem(item, collapsed))}
            </div>
          </div>
        ))}

        {/* External Portal Link */}
        <div className="pt-2">
          {collapsed ? (
            <div className="relative group flex justify-center py-1">
              <motion.div
                whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              >
                <a
                  href="https://dhandagrow.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Live dhandagrow.com"
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] transition-all duration-200"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </motion.div>
              <div className="absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-[#14141e]/98 backdrop-blur-md border border-white/10 text-white text-xs whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-150 z-50 flex items-center gap-2">
                <span>Live dhandagrow.com</span>
                <span className="text-[10px] text-[#fc9a5d] font-mono">External &rarr;</span>
              </div>
            </div>
          ) : (
            <>
              <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>External Access</span>
                <span className="h-px flex-1 ml-3 bg-gradient-to-r from-white/[0.07] to-transparent" />
              </div>
              <motion.div
                whileHover={prefersReducedMotion ? undefined : { x: 3 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              >
                <a
                  href="https://dhandagrow.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent hover:border-white/[0.07] transition-all duration-200 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1 rounded-lg text-slate-400 group-hover:text-[#fc9a5d] group-hover:scale-115 group-hover:rotate-[-4deg] transition-all">
                      <ExternalLink className="w-4 h-4" />
                    </div>
                    <span className="font-medium group-hover:translate-x-1 transition-transform duration-200">
                      Live dhandagrow.com
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] font-mono text-[#fc9a5d] bg-[#fc9a5d]/10 px-2 py-0.5 rounded-full border border-[#fc9a5d]/20 group-hover:border-[#fc9a5d]/50 group-hover:scale-105 transition-all">
                    Live{' '}
                    <ArrowUpRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                </a>
              </motion.div>
            </>
          )}
        </div>
      </motion.div>

      {/* Expand Button When Collapsed (Pinned before profile) */}
      {collapsed && (
        <div className="relative z-10 p-2 border-t border-white/[0.06] flex justify-center">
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
        </div>
      )}

      {/* Super Admin Profile & Session Box */}
      <div className={`relative z-10 border-t border-white/[0.08] bg-[#081226]/95 backdrop-blur-md ${collapsed ? 'p-2.5 flex justify-center' : 'p-3'}`}>
        {collapsed ? (
          <div className="relative group">
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
            >
              <Link
                href="/dashboard/settings"
                className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-white/15 bg-gradient-to-tr from-slate-800 to-slate-700 flex items-center justify-center hover:border-[#fc9a5d]/40 transition-colors"
              >
                {adminAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={adminAvatar} alt={adminName} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-bold text-xs text-white">{adminName.charAt(0)}</span>
                )}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#09090d]" />
              </Link>
            </motion.div>

            {/* Profile Popover */}
            <div className="absolute left-full bottom-0 ml-3 p-3 rounded-2xl bg-[#14141e]/98 backdrop-blur-xl border border-white/15 shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-200 z-50 w-52">
              <div className="flex items-center gap-2.5 pb-2.5 mb-2.5 border-b border-white/10">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#fc9a5d] to-[#be32ff] flex items-center justify-center text-black font-extrabold text-xs">
                  {adminName.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{adminName}</div>
                  <div className="text-[10px] text-emerald-400 font-mono">{adminRole}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard/settings"
                  className="flex-1 text-center py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 transition-colors"
                >
                  Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  Exit
                </button>
              </div>
            </div>
          </div>
        ) : (
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="p-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.07] hover:border-white/15 hover:shadow-[0_4px_20px_rgba(0,0,0,0.3)] transition-all duration-200 flex items-center justify-between gap-2.5 shadow-sm group"
          >
            <Link
              href="/dashboard/settings"
              className="flex items-center gap-2.5 overflow-hidden flex-1 min-w-0 focus:outline-none"
            >
              <div className="relative w-9 h-9 rounded-xl overflow-hidden shrink-0 border border-white/15 bg-gradient-to-tr from-slate-800 to-slate-700 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200">
                {adminAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={adminAvatar} alt={adminName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-[#fc9a5d] to-[#be32ff] flex items-center justify-center text-black font-extrabold text-xs">
                    {adminName.charAt(0)}
                  </div>
                )}
                {/* Live online green beacon */}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#09090d] group-hover:scale-110 transition-transform" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-white truncate group-hover:text-[#fc9a5d] group-hover:translate-x-0.5 transition-all duration-200">
                    {adminName}
                  </span>
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-[9px] font-mono font-bold tracking-tight text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 uppercase truncate">
                    {adminRole}
                  </span>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-1 shrink-0">
              <Link
                href="/dashboard/settings"
                title="Settings"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 hover:scale-115 transition-all"
              >
                <Settings className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={handleLogout}
                title="End Session (Log Out)"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 border border-transparent hover:border-rose-500/30 hover:scale-115 transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar with Subtle 3D Tilt, Parallax & Dynamic Spotlight */}
      <motion.aside
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformPerspective: 1000,
                transformStyle: 'preserve-3d',
              }
        }
        className={`hidden lg:flex flex-col shrink-0 bg-[#081226]/95 backdrop-blur-2xl border-r border-white/[0.08] hover:border-[#fc9a5d]/35 h-screen sticky top-0 z-30 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] origin-left will-change-transform ${
          isSidebarHovered ? 'shadow-[8px_0_40px_rgba(252,154,93,0.14)]' : ''
        } ${isMounted && isCollapsed ? 'w-[76px]' : 'w-[268px]'}`}
      >
        {renderSidebarBody(isMounted && isCollapsed, false)}
      </motion.aside>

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
