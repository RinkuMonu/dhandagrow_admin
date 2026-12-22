'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Users,
  CreditCard,
  Sparkles,
  Megaphone,
  Shield,
  FileText,
  BarChart3,
  ArrowRight,
  X
} from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickLinks = [
    { title: 'User Management', category: 'Pages', href: '/dashboard/users', icon: Users },
    { title: 'Plans & Revenue Analytics', category: 'Pages', href: '/dashboard/billing', icon: CreditCard },
    { title: 'AI Copywriter & WhatsApp Bot', category: 'AI Engine', href: '/dashboard/ai-engine', icon: Sparkles },
    { title: 'Active Marketing Campaigns', category: 'Marketing', href: '/dashboard/campaigns', icon: Megaphone },
    { title: 'Security Audit Logs & 2FA', category: 'Security', href: '/dashboard/security', icon: Shield },
    { title: 'Reports ', category: 'Analytics', href: '/dashboard/reports', icon: BarChart3 },
    { title: 'Website Blog & Content CMS', category: 'CMS', href: '/dashboard/blog', icon: FileText },
  ];

  const filtered = query.trim() === ''
    ? quickLinks
    : quickLinks.filter(item => item.title.toLowerCase().includes(query.toLowerCase()) || item.category.toLowerCase().includes(query.toLowerCase()));

  const handleSelect = (href: string) => {
    router.push(href);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/40 dark:bg-black/70 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl glass-card border border-slate-200 dark:border-white/15 p-4 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 pb-3">
          <Search className="w-5 h-5 text-[#fc9a5d]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            placeholder="Search businesses, plans, AI tools, audit logs..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 max-h-80 overflow-y-auto space-y-1">
          <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Quick Navigation
          </div>
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              No matching records found for &quot;{query}&quot;
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  onClick={() => handleSelect(item.href)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 group-hover:border-[#fc9a5d]/40 group-hover:text-[#fc9a5d] transition">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">{item.title}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{item.category}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all text-[#fc9a5d]" />
                </button>
              );
            })
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
          <span>Use &uarr; &darr; to navigate, Esc to close</span>
          <span className="font-mono bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded border border-slate-200 dark:border-white/10">Esc</span>
        </div>
      </div>
    </div>
  );
}

