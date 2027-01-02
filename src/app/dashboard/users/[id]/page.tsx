'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building,
  Mail,
  Phone,
  Sparkles,
  ShieldCheck,
  Globe,
  Calendar,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  ExternalLink,
  Edit2,
  Trash2,
  AlertTriangle,
  Zap,
  TrendingUp,
  Share2,
  RefreshCw,
  Clock,
  Layers,
  ShoppingBag,
  Sliders,
  Lock,
  Bell,
  Send
} from 'lucide-react';
import { BusinessUser, BillingCycle, PLAN_PRICING } from '@/lib/types';
import { getSafeAvatarUrl } from '@/lib/userMapper';
import SendNotificationModal from '@/components/SendNotificationModal';
import UserLoginIntelligence from '@/components/UserLoginIntelligence';
import { cachedAdminFetch, peekAdminSnapshot } from '@/lib/adminFetch';

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params?.id as string;

  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'business' | 'ai' | 'security'>('profile');
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [sentHistory, setSentHistory] = useState<any[]>([]);
  const [notifToast, setNotifToast] = useState<string | null>(null);

  const loadSentHistory = (uid: string) => {
    fetch(`/api/admin/notifications/send?userId=${encodeURIComponent(uid)}&limit=20`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.notifications)) {
          setSentHistory(data.notifications);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!userId) return;
    let active = true;
    const url = `/api/admin/users/${userId}`;
    const snap = peekAdminSnapshot<{ user?: any }>(url, 30000);
    if (snap?.user) {
      setUser(snap.user);
      setLoading(false);
    }

    cachedAdminFetch<{ user?: any }>(url, 30000)
      .then((data) => {
        if (!active) return;
        if (data?.user) setUser(data.user);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        if (active) setLoading(false);
      });

    loadSentHistory(userId);
    return () => {
      active = false;
    };
  }, [userId]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-slate-500 dark:text-slate-400 text-sm">Loading user profile from MongoDB...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="glass-card p-12 text-center max-w-lg mx-auto border-slate-200/80 dark:border-white/10 space-y-4 my-12">
        <AlertTriangle className="w-12 h-12 text-amber-600 dark:text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Account Not Found</h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs">
          The requested user record could not be found in the live MongoDB directory.
        </p>
        <Link
          href="/dashboard/users"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Users</span>
        </Link>
      </div>
    );
  }

  const role = user.role || user.accountType || 'businessman';
  const isInfluencer = role === 'influencer' || role === 'creator';
  const isAdmin = role === 'admin' || user.accountType === 'admin';
  const displayName = user.businessName || user.business_name || user.name || user.fullName || 'Account Record';
  const ownerName = user.fullName || [user.firstName, user.lastName].filter(Boolean).join(' ') || user.name || 'Account Holder';
  const avatarUrl = user.profileImageUrl || user.image || user.avatar || user.business_logo || user.logo;
  const isEmailVerified = Boolean(user.email_verified);
  const isPhoneVerified = Boolean(user.phone_verified);
  const authProviders = Array.isArray(user.authProviders) ? user.authProviders : [];

  return (
    <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-300 pb-16 min-w-0">
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Link
          href="/dashboard/users"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition border border-slate-200/80 dark:border-white/5 hover:border-slate-200/80 dark:hover:border-white/20"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Directory</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSendModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition border border-purple-400/30 shadow-md shadow-purple-900/40 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Notification</span>
          </button>

          <button
            onClick={() => copyToClipboard(window.location.href)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs transition border border-slate-200/80 dark:border-white/5"
            title="Share Profile Link"
          >
            <Share2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>

      {/* Hero Header Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 border border-slate-200/80 dark:border-white/10 bg-gradient-to-br from-white dark:from-[#0c1938] via-slate-50 dark:via-[#081226] to-slate-100 dark:to-[#120f2e] shadow-2xl shadow-slate-200/60 dark:shadow-black/40">
        {/* Glow backdrop */}
        <div
          className={`absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-25 ${
            isAdmin ? 'bg-amber-500' : isInfluencer ? 'bg-fuchsia-500' : 'bg-purple-600'
          }`}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 min-w-0">
            {/* Avatar with Glow Ring */}
            <div className="relative shrink-0">
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden p-1 shadow-xl border ${
                  isAdmin
                    ? 'border-amber-500/50 bg-gradient-to-br from-amber-500/20 to-orange-500/10'
                    : isInfluencer
                    ? 'border-fuchsia-500/50 bg-gradient-to-br from-fuchsia-500/20 to-pink-500/10'
                    : 'border-purple-500/50 bg-gradient-to-br from-purple-500/20 to-indigo-500/10'
                }`}
              >
                <div className="w-full h-full rounded-xl overflow-hidden bg-white dark:bg-slate-900 flex items-center justify-center">
                  <img
                    src={getSafeAvatarUrl(avatarUrl, displayName, role)}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                        displayName
                      )}&backgroundColor=${isAdmin ? 'f59e0b' : isInfluencer ? 'd946ef' : '7c3aed'}`;
                    }}
                  />
                </div>
              </div>

              {/* Online indicator */}
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-200 dark:border-[#081226] shadow-sm flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              </span>
            </div>

            {/* Title & Metadata */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">{displayName}</h1>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                    isAdmin
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                      : isInfluencer
                      ? 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30'
                      : 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
                  }`}
                >
                  {isAdmin ? (
                    <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  ) : isInfluencer ? (
                    <Sparkles className="w-3 h-3 text-fuchsia-400" />
                  ) : (
                    <Building className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                  )}
                  <span>{isAdmin ? 'System Admin' : isInfluencer ? 'Influencer Creator' : 'Businessman'}</span>
                </span>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 font-medium flex items-center gap-2">
                <span>{ownerName}</span>
                {user.business_type && (
                  <>
                    <span className="text-slate-600">•</span>
                    <span className="text-xs text-purple-700 dark:text-purple-300 font-mono">{user.business_type}</span>
                  </>
                )}
              </p>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => copyToClipboard(user.id || user._id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-[11px] font-mono text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition border border-slate-200/80 dark:border-white/5"
                  title="Copy MongoDB ObjectId"
                >
                  {copiedId ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>ID: {(user.id || user._id).slice(0, 10)}...</span>
                    </>
                  )}
                </button>

                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Active</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Pills */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 shrink-0 w-full md:w-auto">
            <div className="flex-1 sm:flex-initial p-3 sm:p-4 rounded-2xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 text-center min-w-[100px]">
              <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Tier Plan</div>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {user.plan || (isAdmin ? 'Enterprise' : 'Free')}
              </div>
              <div className="text-[10px] text-purple-600 dark:text-purple-400 font-mono mt-0.5">
                {isAdmin ? 'Full Root' : `₹${(user.planAmount ?? 0).toLocaleString('en-IN')} / ${(user.billingCycle || 'mo').toLowerCase()}`}
              </div>
            </div>

            <div className="flex-1 sm:flex-initial p-3 sm:p-4 rounded-2xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 text-center min-w-[100px]">
              <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">AI Credits</div>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                {user.aiCreditsUsed ?? user.credits_used ?? 0} / {user.aiCreditsTotal ?? user.credits_total ?? 50}
              </div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5 font-semibold">Live Balance</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 border-b border-slate-200/80 dark:border-white/10 pb-2.5">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'profile'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/50'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Profile & Contact</span>
        </button>

        <button
          onClick={() => setActiveTab('business')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'business'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/50'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Business & Store</span>
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'ai'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/50'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Engine & Usage</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'security'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/50'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Security & Auth</span>
        </button>
      </div>

      {/* Tab 1: Profile & Contact */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-6 rounded-2xl border-slate-200/80 dark:border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Contact Coordinates</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Email Address</span>
                <div className="flex flex-wrap items-center gap-2 font-mono text-slate-900 dark:text-white break-all">
                  <span>{user.email || 'None registered'}</span>
                  {isEmailVerified ? (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-sans flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-700 dark:text-amber-300 font-sans">
                      Unverified
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Phone Number</span>
                <div className="flex items-center gap-2 font-mono text-slate-900 dark:text-white">
                  <span>{user.phone_number || user.phone || 'Not provided'}</span>
                  {isPhoneVerified ? (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-sans flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Account Role</span>
                <span className="text-slate-900 dark:text-white font-semibold uppercase font-mono">{role}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Account Type</span>
                <span className="text-slate-900 dark:text-white font-semibold font-mono">{user.accountType || 'business'}</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border-slate-200/80 dark:border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Timestamps & Activity</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Joined Date</span>
                <span className="font-mono text-slate-900 dark:text-white">
                  {user.created_at ? new Date(user.created_at).toLocaleString() : 'Not recorded'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Last Profile Update</span>
                <span className="font-mono text-slate-900 dark:text-white">
                  {user.updated_at ? new Date(user.updated_at).toLocaleString() : 'Not recorded'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Terms Accepted</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Authentication Method</span>
                <div className="flex items-center gap-1.5">
                  {authProviders.map((p: string) => (
                    <span
                      key={p}
                      className="px-2 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-700 dark:text-purple-300 font-semibold uppercase tracking-wider"
                    >
                      {p}
                    </span>
                  ))}
                  {authProviders.length === 0 && <span className="text-slate-500 font-mono">Password / Direct</span>}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border-slate-200/80 dark:border-white/10 md:col-span-2">
            <UserLoginIntelligence
              activeDevice={user.activeDevice || user.active_device}
              loginHistory={user.loginHistory || user.login_history}
              lastLoginAt={user.lastLoginAt || user.last_login_at}
              activeSessionId={user.activeSessionId || user.active_session_id}
              authProviders={authProviders}
            />
          </div>
        </div>
      )}

      {/* Tab 2: Business & Store */}
      {activeTab === 'business' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-6 rounded-2xl border-slate-200/80 dark:border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Building className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Business Profile</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Store / Business Name</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {user.business_name || user.businessName || displayName}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Selling Model</span>
                <span className="text-slate-900 dark:text-white font-mono">{user.selling_model || 'Direct / Retail'}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Online Presence Type</span>
                <span className="text-purple-700 dark:text-purple-300 font-mono capitalize">
                  {user.online_presence || user.presence || 'website'}
                </span>
              </div>

              {user.website && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                  <span className="text-slate-500 dark:text-slate-400">Website URL</span>
                  <a
                    href={user.website.startsWith('http') ? user.website : `https://${user.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-700 dark:text-purple-300 flex items-center gap-1 underline font-mono"
                  >
                    <span>{user.website}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border-slate-200/80 dark:border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Onboarding & Services</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Onboarding Stage</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/20 text-purple-700 dark:text-purple-300 font-mono">
                  Step {user.onboarding_step || 1} ({user.onboarding_status || 'In Progress'})
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-2">
                <span className="text-slate-500 dark:text-slate-400 block">Selected AI Services</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(user.selected_services || user.selectedServices || ['Marketing Video', 'Social Media Automation']).map(
                    (s: string) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20"
                      >
                        {s.replace(/_/g, ' ')}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: AI Engine & Usage */}
      {activeTab === 'ai' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-2xl border-slate-200/80 dark:border-white/10 space-y-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto text-purple-600 dark:text-purple-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">AI Credits Allocation</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">{user.aiCreditsTotal ?? user.credits_total ?? 50}</div>
            <p className="text-[11px] text-slate-500">Quota assigned to this subscription</p>
          </div>

          <div className="glass-card p-6 rounded-2xl border-slate-200/80 dark:border-white/10 space-y-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center mx-auto text-fuchsia-400">
              <Zap className="w-6 h-6" />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Credits Consumed</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">{user.aiCreditsUsed ?? user.credits_used ?? 0}</div>
            <p className="text-[11px] text-slate-500">Real usage tracked in credit_transactions</p>
          </div>

          <div className="glass-card p-6 rounded-2xl border-slate-200/80 dark:border-white/10 space-y-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Paid Revenue</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
              ₹{Number(user.revenueGenerated ?? user.revenue ?? 0).toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-slate-500">Verified successful payments</p>
          </div>
        </div>
      )}

      {/* Tab 4: Security & Auth */}
      {activeTab === 'security' && (
        <div className="glass-card p-6 rounded-2xl border-slate-200/80 dark:border-white/10 space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Account Security & Controls</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">Google OAuth Link</div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {user.googleId ? `Linked (Google ID: ${user.googleId})` : 'Not linked'}
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${user.googleId ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                {user.googleId ? 'Connected' : 'None'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">Password Protection</div>
                <div className="text-[11px] text-slate-500">Enterprise bcrypt-encrypted credentials</div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                Encrypted
              </span>
            </div>

            <div className="pt-2">
              <UserLoginIntelligence
                activeDevice={user.activeDevice || user.active_device}
                loginHistory={user.loginHistory || user.login_history}
                lastLoginAt={user.lastLoginAt || user.last_login_at}
                activeSessionId={user.activeSessionId || user.active_session_id}
                authProviders={authProviders}
              />
            </div>

            <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between">
              <div>
                <div className="font-semibold text-rose-600 dark:text-rose-400">Account Governance</div>
                <div className="text-[11px] text-slate-500">Suspend or reactivate access to DhandaGrow services</div>
              </div>
              <button
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30 transition cursor-pointer"
                onClick={() => alert(`Account state for ${displayName} is maintained in real MongoDB.`)}
              >
                Toggle Suspension
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {notifToast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-50/90 dark:bg-[#0e1f38]/95 border border-purple-500/40 text-purple-700 dark:text-purple-200 text-xs font-medium shadow-2xl flex items-center gap-2 backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <span>{notifToast}</span>
        </div>
      )}

      {/* Direct Notifications Sent History */}
      <div className="glass-card p-6 border-slate-200/80 dark:border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Direct Notifications Sent</h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10">
              {sentHistory.length}
            </span>
          </div>
          <button
            onClick={() => setShowSendModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/35 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-xs font-semibold transition cursor-pointer"
          >
            <Send className="w-3 h-3" />
            <span>New Message</span>
          </button>
        </div>

        {sentHistory.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">
            No direct notifications have been sent to this account yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {sentHistory.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">{item.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/25">
                      {item.messageTypeLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-white/10">
                      {item.moduleLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-[11px]">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      item.isRead
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25'
                    }`}
                  >
                    {item.isRead ? 'Read' : 'Unread'}
                  </span>
                  <span className="text-slate-500">{item.timestamp || 'Just now'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <SendNotificationModal
        isOpen={showSendModal}
        onClose={() => setShowSendModal(false)}
        initialUser={{
          id: String(user.id || user._id || userId),
          name: displayName,
          email: user.email,
          role,
        }}
        onSuccess={({ title }) => {
          setNotifToast(`Notification "${title}" sent to ${displayName}`);
          setTimeout(() => setNotifToast(null), 3500);
          loadSentHistory(String(user.id || user._id || userId));
        }}
      />
    </div>
  );
}
