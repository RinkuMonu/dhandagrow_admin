'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  CheckCircle2,
} from 'lucide-react';

interface SidebarItem {
  id: string;
  name: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  enabled: boolean;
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

  const [sidebarItems, setSidebarItems] = useState<SidebarItem[]>(defaultSidebarItems);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

        {/* Sidebar Items List */}
        <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06] pt-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="py-3.5 sm:py-4 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-xl hover:bg-slate-50/90 dark:hover:bg-[#111638]/60 transition-colors flex items-center justify-between gap-4 group"
              >
                {/* Icon + Titles */}
                <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0 group-hover:scale-105 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-all">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white block">
                      {item.name}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      {item.desc}
                    </span>
                  </div>
                </div>

                {/* Right: Status Label + Toggle Switch */}
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                      item.enabled
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                        : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-white/5 dark:text-slate-400 dark:border-white/10'
                    }`}
                  >
                    {item.enabled ? 'Enabled' : 'Hidden'}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleToggleSidebarItem(item.id)}
                    aria-label={`Toggle ${item.name}`}
                    className={`w-11 h-6 shrink-0 rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out relative flex items-center ${
                      item.enabled ? 'bg-[#5a48f5]' : 'bg-slate-300 dark:bg-slate-700/60'
                    }`}
                  >
                    <motion.div
                      layout
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      className={`w-4 h-4 rounded-full bg-white shadow-md ${
                        item.enabled ? 'ml-auto' : 'mr-auto'
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
