'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Loader2,
  Send,
  Sparkles,
  User as UserIcon,
  Users,
  X,
  Search,
  AlertCircle,
} from 'lucide-react';

export interface NotificationRecipientUser {
  id: string;
  name: string;
  email?: string;
  role?: string;
}

interface SendNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialUser?: NotificationRecipientUser | null;
  onSuccess?: (result: { recipientCount: number; title: string; notification?: any }) => void;
}

export const MESSAGE_TYPE_OPTIONS = [
  { value: 'general', label: 'General Announcement' },
  { value: 'offers', label: 'Offers & Deals' },
  { value: 'discount', label: 'Discount / Promo Code' },
  { value: 'subscription', label: 'Subscription & Billing' },
  { value: 'new_feature', label: 'New Feature / Update' },
  { value: 'credits', label: 'Credits & Wallet' },
  { value: 'warning', label: 'Account / Warning' },
  { value: 'maintenance', label: 'System / Maintenance' },
] as const;

export const MODULE_OPTIONS = [
  { value: 'all', label: 'All / General Platform', defaultUrl: '' },
  { value: 'ppt_maker', label: 'PPT Maker', defaultUrl: '/ppt-maker' },
  { value: 'photo_studio', label: 'AI Photo Studio / Photoshoot', defaultUrl: '/ai-photoshoot' },
  { value: 'ai_content', label: 'AI Content & Copywriter', defaultUrl: '/ai-post' },
  { value: 'blog', label: 'Blog & SEO Writer', defaultUrl: '/content' },
  { value: 'website_builder', label: 'Website Builder / Storefront', defaultUrl: '/website-builder' },
  { value: 'campaigns', label: 'Marketing Campaigns', defaultUrl: '/campaigns' },
  { value: 'influencers', label: 'Influencer Hub', defaultUrl: '/influencers' },
  { value: 'billing', label: 'Subscription Plans & Billing', defaultUrl: '/subscription' },
  { value: 'credits', label: 'Credits & Wallet', defaultUrl: '/subscription/credits' },
  { value: 'support', label: 'Support & Tickets', defaultUrl: '/support' },
] as const;

type AudienceType = 'single_user' | 'all_users' | 'businessmen' | 'influencers';

export default function SendNotificationModal({
  isOpen,
  onClose,
  initialUser = null,
  onSuccess,
}: SendNotificationModalProps) {
  const [target, setTarget] = useState<AudienceType>(initialUser ? 'single_user' : 'all_users');
  const [selectedUserId, setSelectedUserId] = useState<string>(initialUser?.id || '');
  const [userSearch, setUserSearch] = useState<string>('');
  const [userOptions, setUserOptions] = useState<NotificationRecipientUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [messageType, setMessageType] = useState<string>('general');
  const [module, setModule] = useState<string>('all');
  const [title, setTitle] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [actionUrl, setActionUrl] = useState<string>('/dashboard');
  const [actionUrlEdited, setActionUrlEdited] = useState(false);

  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setMessage('');
    setTitle('');
    setMessageType('general');
    setModule('all');
    setActionUrl('/dashboard');
    setActionUrlEdited(false);

    if (initialUser) {
      setTarget('single_user');
      setSelectedUserId(initialUser.id);
    } else {
      setTarget('all_users');
      setSelectedUserId('');
    }
  }, [isOpen, initialUser]);

  // Load users list when global modal chooses Specific User
  useEffect(() => {
    if (!isOpen || initialUser || target !== 'single_user' || userOptions.length > 0) return;
    setLoadingUsers(true);
    fetch('/api/admin/users?limit=200')
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data?.users) ? data.users : [];
        const mapped: NotificationRecipientUser[] = list.map((u: any) => ({
          id: String(u.id || u._id),
          name: u.businessName || u.ownerName || u.name || u.email || 'User',
          email: u.email,
          role: u.role || u.accountType || 'businessman',
        }));
        setUserOptions(mapped);
      })
      .catch(() => {})
      .finally(() => setLoadingUsers(false));
  }, [isOpen, initialUser, target, userOptions.length]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return userOptions.slice(0, 50);
    return userOptions
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q)
      )
      .slice(0, 50);
  }, [userOptions, userSearch]);

  const suggestedTitle = useMemo(() => {
    const typeLabel =
      MESSAGE_TYPE_OPTIONS.find((t) => t.value === messageType)?.label || 'Announcement';
    const modLabel = MODULE_OPTIONS.find((m) => m.value === module)?.label || '';
    return module === 'all' ? typeLabel : `${typeLabel} — ${modLabel}`;
  }, [messageType, module]);

  const handleModuleChange = (nextMod: string) => {
    setModule(nextMod);
    if (!actionUrlEdited) {
      const found = MODULE_OPTIONS.find((m) => m.value === nextMod);
      setActionUrl(found?.defaultUrl || '/dashboard');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (target === 'single_user' && !selectedUserId) {
      setError('Please select a recipient user.');
      return;
    }
    if (!message.trim()) {
      setError('Please enter a notification message.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/admin/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target,
          userId: target === 'single_user' ? selectedUserId : undefined,
          messageType,
          module,
          title: title.trim() || suggestedTitle,
          message: message.trim(),
          actionUrl: actionUrl.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || data?.detail || 'Failed to send notification');
        setSending(false);
        return;
      }

      onSuccess?.({
        recipientCount: data.recipientCount || 1,
        title: data?.notification?.title || title.trim() || suggestedTitle,
        notification: data?.notification,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Network error while sending notification');
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 dark:bg-black/75 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-purple-500/30 rounded-2xl shadow-2xl dark:shadow-black/70 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0d1526] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
              <Send className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight break-words">
                Send Notification
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                Dispatch targeted alerts, offers, or updates to user accounts
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 overflow-y-auto purple-scrollbar">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Recipient Section */}
          {initialUser ? (
            <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-purple-600/15 dark:bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-300 shrink-0">
                  <UserIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {initialUser.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono">
                    {initialUser.email || initialUser.id}
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 shrink-0">
                Direct User
              </span>
            </div>
          ) : (
            <div className="space-y-2.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Target Audience
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'all_users', label: 'All Users' },
                  { id: 'businessmen', label: 'Businessmen' },
                  { id: 'influencers', label: 'Influencers' },
                  { id: 'single_user', label: 'Specific User' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTarget(opt.id as AudienceType)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      target === opt.id
                        ? 'bg-purple-600 text-white border-purple-600 dark:bg-purple-600/25 dark:border-purple-500 dark:text-white shadow-sm shadow-purple-500/20 dark:shadow-purple-900/40'
                        : 'bg-slate-50 dark:bg-[#081020] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    {opt.id === 'single_user' ? (
                      <UserIcon className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Users className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </button>
                ))}
              </div>

              {target === 'single_user' && (
                <div className="space-y-2 pt-1">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search user by name, email or ID..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#070b14] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-purple-500/60"
                    />
                  </div>
                  <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#070b14] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                  >
                    <option value="">
                      {loadingUsers ? 'Loading users...' : '-- Select Recipient User --'}
                    </option>
                    {filteredUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} {u.email ? `(${u.email})` : ''} — {u.role}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Dropdowns Row: Message Type + Module/Feature */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Message Type
              </label>
              <select
                value={messageType}
                onChange={(e) => setMessageType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070b14] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
              >
                {MESSAGE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Feature / Module
              </label>
              <select
                value={module}
                onChange={(e) => handleModuleChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070b14] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60 cursor-pointer"
              >
                {MODULE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Title / Subject */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Title / Subject
              </label>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">Optional (auto-fills if empty)</span>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={suggestedTitle}
              maxLength={180}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070b14] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-purple-500/60"
            />
          </div>

          {/* Message Body */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Message <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">{message.length}/1000</span>
            </div>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              maxLength={1000}
              required
              placeholder="Write your notification message for the user..."
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070b14] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-purple-500/60 resize-none"
            />
          </div>

          {/* Action URL */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Deep Link / Action URL
              </label>
              <span className="text-[10px] text-purple-600 dark:text-purple-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Auto-mapped to module
              </span>
            </div>
            <input
              type="text"
              value={actionUrl}
              onChange={(e) => {
                setActionUrl(e.target.value);
                setActionUrlEdited(true);
              }}
              placeholder="/dashboard"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#070b14] border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300 font-mono placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-purple-500/60"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={sending}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer disabled:opacity-50 text-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending || !message.trim()}
              className="w-full sm:w-auto justify-center px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg shadow-purple-900/40 transition flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Notification</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
