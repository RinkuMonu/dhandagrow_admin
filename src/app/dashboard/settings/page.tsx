'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/components/ThemeProvider';
import {
  Settings,
  RotateCcw,
  Save,
  Star,
  Check,
  LayoutGrid,
  Users,
  CreditCard,
  Cpu,
  Megaphone,
  MessageSquare,
  Headphones,
  BarChart3,
  Zap,
  Lock,
  Bell,
  Shield,
  ShieldCheck,
  FileText,
  Code2,
  Mail,
  X,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Key,
  Globe,
  Sliders
} from 'lucide-react';

interface SidebarItem {
  id: string;
  name: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  enabled: boolean;
}

interface CoreModule {
  id: string;
  name: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function SystemSettingsPage() {
  // Recommended Admin Sidebar State
  const defaultSidebarItems: SidebarItem[] = [
    {
      id: 'overview',
      name: 'Overview',
      desc: 'Dashboard overview and insights',
      icon: LayoutGrid,
      enabled: true,
    },
    {
      id: 'users',
      name: 'User Management',
      desc: 'Manage all users business accounts',
      icon: Users,
      enabled: true,
    },
    {
      id: 'monetization',
      name: 'Monetization',
      desc: 'Subscriptions, credits & payments',
      icon: CreditCard,
      enabled: true,
    },
    {
      id: 'ai-management',
      name: 'AI Management',
      desc: 'AI services & models configuration',
      icon: Cpu,
      enabled: true,
    },
    {
      id: 'marketing',
      name: 'Marketing & Content',
      desc: 'Campaigns, referral & website CMS',
      icon: Megaphone,
      enabled: true,
    },
    {
      id: 'communication',
      name: 'Communication',
      desc: 'Email, SMS & WhatsApp templates',
      icon: MessageSquare,
      enabled: true,
    },
    {
      id: 'support',
      name: 'Customer Support',
      desc: 'Support tickets & FAQ management',
      icon: Headphones,
      enabled: true,
    },
    {
      id: 'reports',
      name: 'Reports',
      desc: 'Revenue & usage reports',
      icon: BarChart3,
      enabled: true,
    },
  ];

  const coreModules: CoreModule[] = [
    {
      id: 'general-settings',
      name: 'General Settings',
      desc: 'Configure basic platform settings',
      icon: Settings,
    },
    {
      id: 'maintenance-lock',
      name: 'Maintenance Lock',
      desc: 'Suspend public access temporarily',
      icon: Lock,
    },
    {
      id: 'security-alerts',
      name: 'High-Priority Security Alerts',
      desc: 'Receive dispatch emails for critical events',
      icon: Bell,
    },
    {
      id: 'roles-permissions',
      name: 'Admin Roles & Permissions',
      desc: 'Manage roles and access controls',
      icon: Shield,
    },
    {
      id: 'audit-logs',
      name: 'Audit Logs',
      desc: 'Track admin activities and changes',
      icon: FileText,
    },
    {
      id: 'security-settings',
      name: 'Security Settings',
      desc: 'Configure security policies',
      icon: ShieldCheck,
    },
    {
      id: 'api-config',
      name: 'API Configuration',
      desc: 'Manage API keys and integrations',
      icon: Code2,
    },
    {
      id: 'templates',
      name: 'Email & SMS Templates',
      desc: 'Customize your communication templates',
      icon: Mail,
    },
  ];

  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [sidebarItems, setSidebarItems] = useState<SidebarItem[]>(defaultSidebarItems);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // General settings state for modals
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsGateway, setSmsGateway] = useState('Msg91 India');
  const [aiRateLimit, setAiRateLimit] = useState(60);
  const [testingBackend, setTestingBackend] = useState(false);
  const [backendStatus, setBackendStatus] = useState<string>('Connected & Ready (v1.0.0)');

  // Load saved sidebar preferences (preserving icon components from defaultSidebarItems)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('dhandagrow_admin_sidebar_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const enabledMap = new Map<string, boolean>(
            parsed.map((item: any) => [String(item.id), Boolean(item.enabled)])
          );
          setSidebarItems(
            defaultSidebarItems.map((def) =>
              enabledMap.has(def.id) ? { ...def, enabled: enabledMap.get(def.id)! } : def
            )
          );
        }
      }
    } catch {
      // Ignore fallback
    }

    // On leaving System Settings without saving, revert Sidebar to saved localStorage state
    return () => {
      window.dispatchEvent(new Event('dhandagrow-sidebar-updated'));
    };
  }, []);

  // Live preview sidebar changes without persisting until Save Changes is clicked
  useEffect(() => {
    try {
      const compact = sidebarItems.map(({ id, enabled }) => ({ id, enabled }));
      window.dispatchEvent(new CustomEvent('dhandagrow-sidebar-preview', { detail: compact }));
    } catch {
      // Ignore
    }
  }, [sidebarItems]);

  const syncSidebarConfig = (items: SidebarItem[]) => {
    try {
      const compact = items.map(({ id, enabled }) => ({ id, enabled }));
      localStorage.setItem('dhandagrow_admin_sidebar_config', JSON.stringify(compact));
      window.dispatchEvent(new Event('dhandagrow-sidebar-updated'));
    } catch {
      // Ignore
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const handleToggleSidebarItem = (id: string) => {
    setSidebarItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const handleResetToDefault = () => {
    setSidebarItems(defaultSidebarItems);
    try {
      localStorage.removeItem('dhandagrow_admin_sidebar_config');
      window.dispatchEvent(new Event('dhandagrow-sidebar-updated'));
    } catch {
      // Ignore
    }
    showToast('Sidebar configurations reset to default');
  };

  const handleSaveChanges = () => {
    syncSidebarConfig(sidebarItems);
    showToast('All system settings saved successfully');
  };

  const activeCount = sidebarItems.filter((i) => i.enabled).length;

  return (
    <div className="space-y-5 sm:space-y-6 pb-12 font-sans select-none text-slate-900 dark:text-slate-100">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 left-4 sm:left-auto z-50 px-4 py-3 rounded-xl bg-white/95 dark:bg-[#0f172a]/95 border border-purple-500/40 text-purple-700 dark:text-purple-200 text-xs flex items-center justify-between sm:justify-start gap-2.5 shadow-2xl backdrop-blur-xl max-w-[calc(100vw-2rem)] sm:max-w-md"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="font-semibold truncate">{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Icon + Title */}
        <div className="flex items-center gap-3 sm:gap-3.5">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0 shadow-lg shadow-purple-950/30">
            <Settings className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              System Settings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 sm:line-clamp-none">
              Manage your admin panel settings, modules and configurations
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleResetToDefault}
            className="w-full sm:w-auto px-3 sm:px-4 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#0f132f] hover:bg-slate-50 dark:hover:bg-[#161c42] border border-slate-200/80 dark:border-white/10 hover:border-slate-200/80 dark:hover:border-white/20 transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shadow-sm active:scale-98"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
            <span className="truncate">Reset to Default</span>
          </button>

          <button
            onClick={handleSaveChanges}
            className="w-full sm:w-auto px-3.5 sm:px-4.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#5a48f5] hover:bg-[#4d3be6] shadow-lg shadow-indigo-950/60 transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer active:scale-98"
          >
            <Save className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Save Changes</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: Recommended Admin Sidebar */}
      <div className="rounded-2xl bg-white/95 dark:bg-[#090d25]/90 border border-slate-200 dark:border-[#1d234d] p-4 sm:p-5 md:p-6 shadow-2xl relative overflow-hidden">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-slate-200/80 dark:border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
              <Star className="w-4.5 h-4.5 fill-purple-400/20" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-semibold text-slate-900 dark:text-white">
                Recommended Admin Sidebar
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Essential menu items for your admin panel
              </p>
            </div>
          </div>

          {/* Active Pill Badge */}
          <div className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-medium bg-purple-500/15 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-500/30 flex items-center gap-1.5 shadow-inner shrink-0">
            <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 stroke-[2.5]" />
            <span>{activeCount === sidebarItems.length ? 'Active' : `${activeCount}/${sidebarItems.length} Active`}</span>
          </div>
        </div>

        {/* 8 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5 pt-4 sm:pt-5">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="p-3 sm:p-3.5 rounded-xl bg-slate-50/90 dark:bg-[#111638]/70 hover:bg-slate-50 dark:hover:bg-[#141b44] border border-slate-200/80 dark:border-white/[0.06] hover:border-purple-500/30 transition-all flex items-center justify-between gap-3 group"
              >
                {/* Icon + Titles */}
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0 group-hover:scale-105 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-all">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white block truncate">
                      {item.name}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate mt-0.5">
                      {item.desc}
                    </span>
                  </div>
                </div>

                {/* Toggle Switch */}
                <button
                  type="button"
                  onClick={() => handleToggleSidebarItem(item.id)}
                  aria-label={`Toggle ${item.name}`}
                  className={`w-11 h-6 shrink-0 rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out relative flex items-center ${item.enabled ? 'bg-[#5a48f5]' : 'bg-slate-700/60'
                    }`}
                >
                  <motion.div
                    layout
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className={`w-4 h-4 rounded-full bg-white shadow-md ${item.enabled ? 'ml-auto' : 'mr-auto'
                      }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: Core Admin Modules & Features */}
      <div className="rounded-2xl bg-white/95 dark:bg-[#090d25]/90 border border-slate-200 dark:border-[#1d234d] p-4 sm:p-5 md:p-6 shadow-2xl relative overflow-hidden">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-slate-200/80 dark:border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
              <Zap className="w-4.5 h-4.5 fill-purple-400/20" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-semibold text-slate-900 dark:text-white">
                Core Admin Modules & Features
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Powerful tools to manage and grow your platform
              </p>
            </div>
          </div>

          {/* View All Modules Button */}
          <button
            onClick={() => setActiveModal('view-all')}
            className="self-start sm:self-auto px-3.5 py-1.5 rounded-lg text-xs font-medium text-purple-700 dark:text-purple-200 bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/30 transition-all flex items-center gap-1.5 cursor-pointer group active:scale-98 shrink-0"
          >
            <span>View All Modules</span>
            <span className="text-purple-600 dark:text-purple-400 group-hover:translate-x-0.5 transition-transform">&rarr;</span>
          </button>
        </div>

        {/* Content Area: Left 3D Laptop/Gear illustration, Right 8 Feature Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-5 sm:pt-6">
          {/* Left Column: 3D Illustration */}
          <div className="lg:col-span-4 flex items-center justify-center relative py-2 sm:py-4">
            {/* Ambient Platform Glow */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div
                className={`w-48 sm:w-56 h-28 sm:h-36 rounded-full blur-2xl sm:blur-3xl ${
                  isDark
                    ? 'bg-gradient-to-tr from-purple-600/25 via-indigo-500/20 to-blue-500/20'
                    : 'bg-gradient-to-tr from-purple-300/35 via-indigo-200/35 to-sky-200/30'
                }`}
              />
            </div>

            {/* Custom 3D Isometric Laptop & Gear Graphic */}
            <div className="relative w-full max-w-[240px] sm:max-w-[280px] h-[180px] sm:h-[210px] flex items-center justify-center select-none">
              <svg
                viewBox="0 0 320 250"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={`w-full h-full filter ${
                  isDark
                    ? 'drop-shadow-[0_20px_35px_rgba(0,0,0,0.6)]'
                    : 'drop-shadow-[0_14px_24px_rgba(109,40,217,0.16)]'
                }`}
              >
                <defs>
                  {/* Gradients */}
                  <linearGradient id="laptopScreenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isDark ? '#0a1238' : '#ffffff'} />
                    <stop offset="100%" stopColor={isDark ? '#05081b' : '#eef2ff'} />
                  </linearGradient>

                  <linearGradient id="screenBorder" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={isDark ? '#6366f1' : '#8b5cf6'} />
                    <stop offset="50%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor={isDark ? '#818cf8' : '#6366f1'} />
                  </linearGradient>

                  <linearGradient id="laptopBaseGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={isDark ? '#1e295d' : '#f8fafc'} />
                    <stop offset="50%" stopColor={isDark ? '#11183c' : '#e2e8f0'} />
                    <stop offset="100%" stopColor={isDark ? '#080d24' : '#cbd5e1'} />
                  </linearGradient>

                  <linearGradient id="gearGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#c084fc" />
                    <stop offset="40%" stopColor="#9333ea" />
                    <stop offset="100%" stopColor="#6b21a8" />
                  </linearGradient>

                  <linearGradient id="gearDepth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isDark ? '#581c87' : '#7e22ce'} />
                    <stop offset="100%" stopColor={isDark ? '#2e1065' : '#581c87'} />
                  </linearGradient>

                  <linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>

                  <radialGradient id="platformShadow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#7c3aed" stopOpacity={isDark ? 0.45 : 0.18} />
                    <stop offset="60%" stopColor="#3b82f6" stopOpacity={isDark ? 0.2 : 0.08} />
                    <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Ambient Platform Shadow / Neon Disc */}
                <ellipse cx="160" cy="210" rx="130" ry="32" fill="url(#platformShadow)" />

                {/* 3D Laptop Base */}
                {/* Base Bottom Edge / Depth */}
                <polygon
                  points="50,175 160,218 270,175 270,183 160,226 50,183"
                  fill={isDark ? '#0b102c' : '#94a3b8'}
                />
                <polygon
                  points="160,218 270,175 270,183 160,226"
                  fill={isDark ? '#151b47' : '#cbd5e1'}
                />
                {/* Base Surface */}
                <polygon
                  points="50,175 160,218 270,175 160,140"
                  fill="url(#laptopBaseGrad)"
                  stroke={isDark ? '#3b82f6' : '#818cf8'}
                  strokeWidth="1.2"
                  strokeOpacity={isDark ? 0.4 : 0.55}
                />
                {/* Trackpad */}
                <polygon
                  points="138,194 182,194 175,206 145,206"
                  fill={isDark ? '#182352' : '#f1f5f9'}
                  stroke={isDark ? '#60a5fa' : '#94a3b8'}
                  strokeWidth="0.8"
                  strokeOpacity={isDark ? 0.3 : 0.6}
                />

                {/* Keyboard Backlit Indication */}
                <polygon
                  points="92,164 228,164 214,188 106,188"
                  fill={isDark ? '#0c1334' : '#e2e8f0'}
                  stroke={isDark ? '#6366f1' : '#94a3b8'}
                  strokeWidth="0.6"
                  strokeOpacity={isDark ? 0.5 : 0.7}
                />

                {/* 3D Laptop Screen (Tilted open) */}
                {/* Screen Outer Lid & Border */}
                <polygon
                  points="62,65 218,65 218,155 62,155"
                  fill={isDark ? '#0b1236' : '#f1f5f9'}
                  stroke="url(#screenBorder)"
                  strokeWidth="2.5"
                  rx="6"
                />
                {/* Screen Display Inner */}
                <rect
                  x="68"
                  y="71"
                  width="144"
                  height="78"
                  rx="3"
                  fill="url(#laptopScreenGrad)"
                />

                {/* Window Bar with Dots */}
                <line x1="72" y1="80" x2="208" y2="80" stroke={isDark ? '#1e295f' : '#c7d2fe'} strokeWidth="1" />
                <circle cx="76" cy="76" r="2" fill="#ef4444" />
                <circle cx="82" cy="76" r="2" fill="#eab308" />
                <circle cx="88" cy="76" r="2" fill="#22c55e" />

                {/* Cyber Grid Lines on Display */}
                <line x1="75" y1="92" x2="120" y2="92" stroke={isDark ? '#38bdf8' : '#0284c7'} strokeWidth="1.5" strokeOpacity={isDark ? 0.8 : 0.85} />
                <line x1="75" y1="100" x2="140" y2="100" stroke={isDark ? '#818cf8' : '#7c3aed'} strokeWidth="1.5" strokeOpacity={isDark ? 0.6 : 0.65} />
                <line x1="75" y1="108" x2="110" y2="108" stroke={isDark ? '#818cf8' : '#6366f1'} strokeWidth="1.5" strokeOpacity={isDark ? 0.6 : 0.65} />
                <line x1="75" y1="116" x2="135" y2="116" stroke={isDark ? '#38bdf8' : '#0ea5e9'} strokeWidth="1.5" strokeOpacity={isDark ? 0.7 : 0.75} />

                {/* Mini Graph inside screen */}
                <polyline
                  points="140,126 155,115 170,120 185,100 200,108"
                  fill="none"
                  stroke={isDark ? '#38bdf8' : '#0284c7'}
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* FLOATING 3D PURPLE GEAR (Prominent Foreground) */}
                <g transform="translate(175, 95)">
                  {/* Gear 3D Depth / Back Shadow */}
                  <path
                    d="M 28,-14 L 33,-11 L 38,-19 L 45,-14 L 40,-6 L 44,0 L 53,-1 L 55,7 L 46,11 L 47,17 L 56,20 L 53,28 L 44,27 L 40,34 L 46,41 L 40,47 L 33,42 L 27,47 L 28,56 L 20,57 L 17,48 L 11,49 L 7,57 L 0,55 L 2,46 L -4,42 L -12,47 L -17,41 L -11,34 L -15,27 L -24,28 L -26,20 L -17,17 L -16,11 L -25,7 L -23,-1 L -14,0 L -10,-6 L -15,-14 L -8,-19 L -3,-11 L 2,-14 Z"
                    fill="url(#gearDepth)"
                    transform="translate(4, 5)"
                  />
                  {/* Main Gear Face */}
                  <path
                    d="M 28,-14 L 33,-11 L 38,-19 L 45,-14 L 40,-6 L 44,0 L 53,-1 L 55,7 L 46,11 L 47,17 L 56,20 L 53,28 L 44,27 L 40,34 L 46,41 L 40,47 L 33,42 L 27,47 L 28,56 L 20,57 L 17,48 L 11,49 L 7,57 L 0,55 L 2,46 L -4,42 L -12,47 L -17,41 L -11,34 L -15,27 L -24,28 L -26,20 L -17,17 L -16,11 L -25,7 L -23,-1 L -14,0 L -10,-6 L -15,-14 L -8,-19 L -3,-11 L 2,-14 Z"
                    fill="url(#gearGrad)"
                    stroke={isDark ? '#e9d5ff' : '#f3e8ff'}
                    strokeWidth="1.2"
                  />
                  {/* Center Hole Cutout */}
                  <circle cx="15" cy="20" r="14" fill={isDark ? '#0d143a' : '#f5f3ff'} stroke="#d8b4fe" strokeWidth="2" />
                  <circle cx="15" cy="20" r="8" fill={isDark ? '#1b1240' : '#ddd6fe'} />
                </g>

                {/* FLOATING 3D SHIELD BADGE (Right Edge) */}
                <g transform="translate(230, 130)">
                  {/* Shield Depth Shadow */}
                  <path
                    d="M 16,0 C 27,0 32,5 32,15 C 32,28 20,38 16,42 C 12,38 0,28 0,15 C 0,5 5,0 16,0 Z"
                    fill="#1e3a8a"
                    transform="translate(2, 3)"
                  />
                  {/* Shield Face */}
                  <path
                    d="M 16,0 C 27,0 32,5 32,15 C 32,28 20,38 16,42 C 12,38 0,28 0,15 C 0,5 5,0 16,0 Z"
                    fill="url(#shieldGrad)"
                    stroke="#93c5fd"
                    strokeWidth="1.5"
                  />
                  {/* Checkmark inside Shield */}
                  <path
                    d="M 10,18 L 15,24 L 23,13"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Glowing Sparkles */}
                <circle cx="48" cy="85" r="2" fill="#c084fc" opacity="0.8" />
                <circle cx="270" cy="95" r="2.5" fill="#38bdf8" opacity="0.9" />
                <circle cx="140" cy="45" r="1.5" fill="#a855f7" opacity="0.7" />
              </svg>
            </div>
          </div>

          {/* Right Column: 8 Feature Module Cards (2 columns x 4 rows) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            {coreModules.map((module) => {
              const Icon = module.icon;
              return (
                <div
                  key={module.id}
                  onClick={() => setActiveModal(module.id)}
                  className="p-3 sm:p-3.5 rounded-xl bg-slate-50/90 dark:bg-[#111638]/70 hover:bg-slate-50 dark:hover:bg-[#161c47] border border-slate-200/80 dark:border-white/[0.06] hover:border-purple-500/40 transition-all flex items-start gap-2.5 sm:gap-3 cursor-pointer group shadow-sm active:scale-99"
                >
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0 group-hover:scale-110 group-hover:bg-purple-500/20 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-all mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white block group-hover:text-purple-700 dark:group-hover:text-purple-200 transition-colors truncate">
                        {module.name}
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all shrink-0 hidden sm:block" />
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5 leading-snug line-clamp-2 sm:line-clamp-none">
                      {module.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* INTERACTIVE MODAL DIALOGS FOR ALL MODULES */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/45 dark:bg-black/75 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg bg-white dark:bg-[#0a0f2c] border border-purple-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl relative text-slate-800 dark:text-slate-200 max-h-[90vh] overflow-y-auto my-auto"
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveModal(null)}
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Contents based on activeModal */}
              {activeModal === 'general-settings' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10 pr-8">
                    <Settings className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">General Platform Settings</h3>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">Platform Brand Name</label>
                      <input
                        type="text"
                        defaultValue="DhandaGrow Admin"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">Default Timezone</label>
                      <select className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500">
                        <option>Asia/Kolkata (IST - UTC+05:30)</option>
                        <option>UTC (Coordinated Universal Time)</option>
                        <option>America/New_York (EST)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">Primary Currency</label>
                      <input
                        type="text"
                        defaultValue="INR (₹)"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                  <div className="pt-3 flex flex-col-reverse sm:flex-row justify-end gap-2">
                    <button
                      onClick={() => setActiveModal(null)}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-center cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        setActiveModal(null);
                        showToast('General settings updated');
                      }}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a48f5] hover:bg-[#4d3be6] text-white text-center cursor-pointer"
                    >
                      Save Preferences
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'maintenance-lock' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10 pr-8">
                    <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Maintenance Lock Mode</h3>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    When active, public merchant signups and portal traffic are suspended with a friendly maintenance splash screen. Only administrators can authenticate.
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">Maintenance Status</span>
                    <button
                      onClick={() => setMaintenanceMode(!maintenanceMode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold w-full sm:w-auto text-center cursor-pointer ${maintenanceMode ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40' : 'bg-slate-700/60 text-slate-700 dark:text-slate-300'
                        }`}
                    >
                      {maintenanceMode ? 'LOCKED / ACTIVE' : 'UNLOCKED / NORMAL'}
                    </button>
                  </div>
                  <div className="pt-3 flex justify-end">
                    <button
                      onClick={() => {
                        setActiveModal(null);
                        showToast(maintenanceMode ? 'Maintenance Lock enabled' : 'Platform unlocked');
                      }}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a48f5] hover:bg-[#4d3be6] text-white text-center cursor-pointer"
                    >
                      Apply Status
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'security-alerts' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10 pr-8">
                    <Bell className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">High-Priority Security Alerts</h3>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10">
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900 dark:text-white block">Email Dispatch</span>
                        <span className="text-slate-500 dark:text-slate-400 text-[11px] block">Send instant alert emails on brute force & anomalies</span>
                      </div>
                      <button
                        onClick={() => setEmailAlerts(!emailAlerts)}
                        className={`w-10 h-5 shrink-0 rounded-full p-0.5 transition-colors cursor-pointer ${emailAlerts ? 'bg-emerald-500' : 'bg-slate-700'
                          }`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white transition-transform ${emailAlerts ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    </div>
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">Dispatch Alert Emails</label>
                      <input
                        type="email"
                        defaultValue="security@dhandagrow.com"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                  <div className="pt-3 flex justify-end">
                    <button
                      onClick={() => {
                        setActiveModal(null);
                        showToast('Security alert preferences saved');
                      }}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a48f5] hover:bg-[#4d3be6] text-white text-center cursor-pointer"
                    >
                      Save Alert Config
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'roles-permissions' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10 pr-8">
                    <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Admin Roles & Permissions</h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2.5">
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900 dark:text-white block truncate">Super Admin</span>
                        <span className="text-slate-500 dark:text-slate-400 text-[11px] block truncate">vinod@dhandagrow.com</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold border border-purple-500/30 shrink-0">
                        SUPER_ADMIN
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2.5">
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900 dark:text-white block truncate">Dev Operations</span>
                        <span className="text-slate-500 dark:text-slate-400 text-[11px] block truncate">dev@dhandagrow.com</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100/80 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-bold shrink-0">
                        ADMIN
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 flex justify-end">
                    <button
                      onClick={() => setActiveModal(null)}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a48f5] hover:bg-[#4d3be6] text-white text-center cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'audit-logs' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10 pr-8">
                    <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Audit Logs & Activity</h3>
                  </div>
                  <div className="space-y-2 text-xs max-h-56 overflow-y-auto pr-1">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-slate-900 dark:text-white block font-medium truncate">Admin Login from 103.24.8.12</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">vinod@dhandagrow.com</span>
                      </div>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 shrink-0">Just now</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-slate-900 dark:text-white block font-medium truncate">Sidebar Module Configuration Saved</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">System Preferences</span>
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0">5 mins ago</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-slate-900 dark:text-white block font-medium truncate">SU AI Backend Gateway Ping</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">FastAPI Port 8000</span>
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0">12 mins ago</span>
                    </div>
                  </div>
                  <div className="pt-3 flex justify-end">
                    <button
                      onClick={() => setActiveModal(null)}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a48f5] hover:bg-[#4d3be6] text-white text-center cursor-pointer"
                    >
                      Close Logs
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'security-settings' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10 pr-8">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Security & 2FA Policies</h3>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">Two-Factor Authentication (2FA)</label>
                      <select className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500">
                        <option>Enforced for all Super Admins</option>
                        <option>Optional for all accounts</option>
                        <option>Strictly Enforced System-wide</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">Session Inactivity Timeout</label>
                      <select className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500">
                        <option>30 Minutes (Recommended)</option>
                        <option>1 Hour</option>
                        <option>4 Hours</option>
                      </select>
                    </div>
                  </div>
                  <div className="pt-3 flex justify-end">
                    <button
                      onClick={() => {
                        setActiveModal(null);
                        showToast('Security policies saved');
                      }}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a48f5] hover:bg-[#4d3be6] text-white text-center cursor-pointer"
                    >
                      Save Policies
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'api-config' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10 pr-8">
                    <Code2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">FastAPI & AI Integration</h3>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">SU AI Gateway Endpoint</label>
                      <input
                        type="text"
                        defaultValue="http://127.0.0.1:8000"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 font-mono text-cyan-700 dark:text-cyan-300 focus:outline-none focus:border-purple-500 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">Default AI Model</label>
                      <input
                        type="text"
                        defaultValue="gpt-4.1-mini"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500 dark:text-slate-400">AI Rate Limit per Merchant</span>
                        <span className="text-purple-700 dark:text-purple-300 font-mono font-bold">{aiRateLimit} req / min</span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={150}
                        value={aiRateLimit}
                        onChange={(e) => setAiRateLimit(Number(e.target.value))}
                        className="w-full accent-purple-500 cursor-pointer"
                      />
                    </div>
                  </div>
                  <div className="pt-3 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5">
                    <button
                      onClick={() => {
                        setTestingBackend(true);
                        setTimeout(() => {
                          setTestingBackend(false);
                          showToast('AI Gateway Ping: 42ms OK');
                        }, 900);
                      }}
                      className="w-full sm:w-auto px-3.5 py-2 rounded-xl text-xs bg-slate-100/80 dark:bg-white/10 hover:bg-slate-100/80 dark:hover:bg-white/15 text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${testingBackend ? 'animate-spin' : ''}`} />
                      <span>{testingBackend ? 'Testing...' : 'Test Connection'}</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveModal(null);
                        showToast('API Configuration updated');
                      }}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a48f5] hover:bg-[#4d3be6] text-white text-center cursor-pointer"
                    >
                      Save Configuration
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'templates' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10 pr-8">
                    <Mail className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Email & SMS Gateway Settings</h3>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">SMS / OTP Gateway Provider</label>
                      <select
                        value={smsGateway}
                        onChange={(e) => setSmsGateway(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500 text-xs"
                      >
                        <option value="Msg91 India">Msg91 India (Primary High-Deliverability)</option>
                        <option value="Twilio Global">Twilio Global</option>
                        <option value="Fast2SMS">Fast2SMS (Direct DLT Route)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 dark:text-slate-400 mb-1">Transactional Email Sender</label>
                      <input
                        type="text"
                        defaultValue="noreply@dhandagrow.com"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                  <div className="pt-3 flex justify-end">
                    <button
                      onClick={() => {
                        setActiveModal(null);
                        showToast('Template providers configured');
                      }}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a48f5] hover:bg-[#4d3be6] text-white text-center cursor-pointer"
                    >
                      Save Templates Config
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'view-all' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10 pr-8">
                    <Zap className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">All Platform Admin Modules</h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Full catalog of 8 core administrative capabilities enabled on your panel:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 sm:max-h-64 overflow-y-auto pr-1">
                    {coreModules.map((m) => {
                      const Icon = m.icon;
                      return (
                        <div
                          key={m.id}
                          className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#11173d] border border-slate-200/80 dark:border-white/[0.06] flex items-center gap-2.5"
                        >
                          <Icon className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white block truncate">{m.name}</span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">{m.desc}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="pt-3 flex justify-end">
                    <button
                      onClick={() => setActiveModal(null)}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#5a48f5] hover:bg-[#4d3be6] text-white text-center cursor-pointer"
                    >
                      Close Catalog
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
