'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { cachedAdminFetch, prefetchAdminFetch } from '@/lib/adminFetch';
import { PaginationBar } from '@/components/PaginationBar';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Lock,
  KeyRound,
  Laptop,
  Smartphone,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Download,
  Ban,
  UserX,
  Eye,
  EyeOff
} from 'lucide-react';
import { AuditLog, ActiveSession } from '@/lib/types';
import { StatsCard } from '@/components/StatsCard';

export default function SecurityCenterPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [securityStats, setSecurityStats] = useState<{
    loginBlocklistStatus: string;
    totalAuditLogs: number;
    activeSessionsCount: number;
    twoFactorEnforcedRate: string;
    blockedAttemptsLast24h: number;
    blockedLoginIpsCount: number;
    threatLevel: string;
  } | null>(null);
  const [blockedLoginIps, setBlockedLoginIps] = useState<string[]>([]);

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  // IP Block state
  const [ipToBlock, setIpToBlock] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [totalLogs, setTotalLogs] = useState(0);
  const PAGE_SIZE = 8;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, severityFilter]);

  const fetchSecurityData = async () => {
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });
      if (categoryFilter !== 'ALL') params.set('category', categoryFilter);
      if (severityFilter !== 'ALL') params.set('severity', severityFilter);

      const data = await cachedAdminFetch<any>(`/api/admin/security?${params.toString()}`, 30000);
      if (data) {
        setAuditLogs(data.auditLogs || []);
        const totalVal = typeof data.totalLogs === 'number' ? data.totalLogs : (data.auditLogs || []).length;
        setTotalLogs(totalVal);
        setSessions(data.sessions || []);
        setSecurityStats(data.securityStats || null);
        setBlockedLoginIps(data.blockedLoginIps || []);
        if (currentPage * PAGE_SIZE < totalVal) {
          const nextParams = new URLSearchParams(params);
          nextParams.set('page', String(currentPage + 1));
          prefetchAdminFetch(`/api/admin/security?${nextParams.toString()}`, 30000);
        }
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchSecurityData();
  }, [currentPage, categoryFilter, severityFilter]);

  const handleToggle2FA = async () => {
    try {
      const nextState = !twoFactorEnabled;
      const res = await fetch('/api/auth/2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: nextState })
      });
      if (res.ok) {
        setTwoFactorEnabled(nextState);
        setToastMessage(`Two-Factor Authentication ${nextState ? 'Activated' : 'Deactivated'}`);
        fetchSecurityData();
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch {
      // ignore
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    if (!confirm('Remove this development session record? This demo does not revoke the stateless JWT token.')) return;
    try {
      const res = await fetch('/api/admin/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'revoke_session', sessionId })
      });
      if (res.ok) {
        setToastMessage('Development session record removed');
        fetchSecurityData();
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch {
      // ignore
    }
  };

  const handleBlockIp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipToBlock) return;
    try {
      const res = await fetch('/api/admin/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'block_ip', ipToBlock })
      });
      if (res.ok) {
        setToastMessage(`IP ${ipToBlock} blocked from admin sign-in`);
        setIpToBlock('');
        fetchSecurityData();
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch {
      // ignore
    }
  };

  const handleUnblockIp = async (ip: string) => {
    try {
      const res = await fetch('/api/admin/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unblock_ip', ipToBlock: ip })
      });
      if (res.ok) {
        setToastMessage(`Sign-in block removed for ${ip}`);
        fetchSecurityData();
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch {
      // ignore
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error || 'Password update failed.');
      } else {
        setPasswordSuccess('Password successfully updated and audited.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        fetchSecurityData();
      }
    } catch {
      setPasswordError('Network error while updating password.');
    }
  };

  // Server-paginated audit logs
  const filteredLogs = auditLogs;
  const totalPages = Math.max(1, Math.ceil(totalLogs / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLogs = auditLogs;

  const exportAuditLogs = async () => {
    let exportLogs = auditLogs;
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'ALL') params.set('category', categoryFilter);
      if (severityFilter !== 'ALL') params.set('severity', severityFilter);
      const qs = params.toString();
      const res = await fetch(`/api/admin/security${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.auditLogs) && data.auditLogs.length > 0) {
          exportLogs = data.auditLogs;
        }
      }
    } catch {
      // fallback to currently loaded logs
    }

    const blob = new Blob([JSON.stringify(exportLogs, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', url);
    downloadAnchor.setAttribute('download', `dhandagrow-security-audit-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  // Password strength check
  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const strengthScore = [hasMinLength, hasUppercase, hasNumber, hasSpecial].filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Shield className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">Security & Audit Intelligence Center</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Application login rate limits, security events and development session records
          </p>
        </div>

        <button
          onClick={exportAuditLogs}
          className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100/80 dark:bg-white/[0.05] hover:bg-slate-100/80 dark:hover:bg-white/[0.1] border border-slate-200/80 dark:border-white/10 transition flex items-center gap-1.5 self-start sm:self-auto shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit Trail (JSON)</span>
        </button>
      </div>

      {/* Security Health KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
        <StatsCard
          title="Admin Login Blocks"
          value={String(securityStats?.blockedLoginIpsCount ?? 0)}
          icon={Lock}
          description="In-process sign-in blocklist"
          accentColor="brand"
        />
        <StatsCard
          title="Threat Level"
          value={securityStats?.threatLevel || 'Monitor'}
          icon={AlertTriangle}
          description="Based on recent audit events"
          accentColor="blue"
        />
        <StatsCard
          title="Flagged Sign-ins (24h)"
          value={String(securityStats?.blockedAttemptsLast24h ?? 0)}
          icon={UserX}
          description="Matched audit records"
          accentColor="purple"
        />
        <StatsCard
          title="2FA Enforcement"
          value={securityStats?.twoFactorEnforcedRate || '0%'}
          icon={KeyRound}
          description="Admin accounts protected"
          accentColor="green"
        />
      </div>

      {/* 2FA & Password Management Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Two-Factor Authentication & Account Hardening */}
        <div className="lg:col-span-6 glass-card p-4 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <KeyRound className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <h2 className="text-base font-medium text-slate-900 dark:text-white">Two-Factor Authentication (2FA)</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Add a mandatory layer of defense by requiring an OTP security token alongside password on login.
            </p>

            <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-medium text-slate-900 dark:text-white block">Configured OTP check</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Status:{' '}
                    <span className={twoFactorEnabled ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-amber-600 dark:text-amber-400 font-medium'}>
                      {twoFactorEnabled ? 'Enabled & Required' : 'Disabled'}
                    </span>
                  </span>
                </div>
                <button
                  onClick={handleToggle2FA}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition shrink-0 self-start sm:self-auto cursor-pointer ${
                    twoFactorEnabled
                      ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                  }`}
                >
                  {twoFactorEnabled ? 'Deactivate 2FA' : 'Activate 2FA'}
                </button>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/80 dark:border-white/5 space-y-1">
                {process.env.NODE_ENV !== 'production' && <div>• Development OTP code: <code className="text-emerald-600 dark:text-emerald-400 font-medium font-mono">654321</code></div>}
                <div>• This scaffold uses a fixed code; connect a real TOTP or OTP provider before production.</div>
                <div>• Login rate limit: 5 failed attempts locks the key for 15 minutes.</div>
              </div>
            </div>
          </div>

          {/* Quick IP Firewall Block Form */}
          <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-white/10">
            <span className="text-xs font-medium text-slate-900 dark:text-white uppercase tracking-wider block mb-2 flex items-center gap-1.5">
              <Ban className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              Block IP from admin sign-in
            </span>
            <form onSubmit={handleBlockIp} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={ipToBlock}
                onChange={(e) => setIpToBlock(e.target.value)}
                placeholder="IPv4 or IPv6 address"
                className="glass-input flex-1 px-3 py-2 rounded-xl text-xs font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-500/20 border border-rose-500/30 hover:bg-rose-500/30 transition shrink-0 cursor-pointer"
              >
                Block sign-in
              </button>
            </form>
            {blockedLoginIps.length > 0 && (
              <div className="mt-3 space-y-2">
                {blockedLoginIps.map((ip) => (
                  <div key={ip} className="flex items-center justify-between rounded-lg border border-slate-200/80 dark:border-white/5 bg-slate-100/80 dark:bg-white/[0.02] px-3 py-2">
                    <code className="text-[11px] font-mono text-slate-700 dark:text-slate-300">{ip}</code>
                    <button type="button" onClick={() => handleUnblockIp(ip)} className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300 hover:text-emerald-700 dark:hover:text-emerald-200 cursor-pointer">Unblock</button>
                  </div>
                ))}
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Blocks apply to admin sign-in only and reset when the server restarts.</p>
              </div>
            )}
          </div>
        </div>

        {/* Change Admin Password */}
        <div className="lg:col-span-6 glass-card p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h2 className="text-base font-medium text-slate-900 dark:text-white">Update Admin Credentials</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Passwords must contain uppercase, numbers, symbols and minimum 8 characters.
          </p>

          {passwordError && (
            <div className="p-3 mb-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div className="p-3 mb-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Current Passcode</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="glass-input w-full px-3 pr-10 py-2.5 rounded-xl text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">New Passcode</label>
                <input
                  type="password"
                  required
                  placeholder="Min 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="glass-input w-full px-3 py-2.5 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Confirm New</label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="glass-input w-full px-3 py-2.5 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

            {/* Strength Meter */}
            {newPassword && (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span>Passcode Strength</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">
                    {strengthScore === 4 ? 'Very Strong' : strengthScore >= 2 ? 'Moderate' : 'Weak'}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1 h-1.5">
                  <div className={`rounded-full ${strengthScore >= 1 ? 'bg-red-400' : 'bg-slate-100/80 dark:bg-white/10'}`} />
                  <div className={`rounded-full ${strengthScore >= 2 ? 'bg-amber-400' : 'bg-slate-100/80 dark:bg-white/10'}`} />
                  <div className={`rounded-full ${strengthScore >= 3 ? 'bg-blue-400' : 'bg-slate-100/80 dark:bg-white/10'}`} />
                  <div className={`rounded-full ${strengthScore >= 4 ? 'bg-emerald-400' : 'bg-slate-100/80 dark:bg-white/10'}`} />
                </div>
              </div>
            )}

            <div className="pt-3 flex justify-center">
              <button
                type="submit"
                style={{
                  background: 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)',
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-medium text-white hover:brightness-110 transition shadow-lg shadow-[#fc9a5d]/20 cursor-pointer inline-flex items-center justify-center"
              >
                Update Passcode & Re-encrypt
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Active Sessions Grid */}
      <div className="glass-card p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-start sm:items-center gap-2.5">
            <Laptop className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <h2 className="text-base font-medium text-slate-900 dark:text-white">Active Device Sessions</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Seeded session records; JWT revocation is not connected in this demo.
              </p>
            </div>
          </div>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-medium self-start sm:self-auto shrink-0 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            {sessions.length} Active Devices
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          {sessions.map((sess) => (
            <div
              key={sess.id}
              className="p-4 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-medium text-slate-900 dark:text-white">{sess.browser}</span>
                  {sess.current && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                      CURRENT DEVICE
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
                  {sess.os} • {sess.location}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  IP: {sess.ipAddress} • Last active: {sess.lastActive}
                </div>
              </div>

              {!sess.current && (
                <button
                  onClick={() => handleRevokeSession(sess.id)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 border border-rose-500/30 transition shrink-0 self-start sm:self-auto cursor-pointer"
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Complete Audit Trail Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h2 className="text-sm font-medium text-slate-900 dark:text-white">Security Audit Events</h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="glass-input px-2.5 py-1.5 rounded-xl text-xs text-slate-800 dark:text-slate-200 flex-1 sm:flex-initial"
            >
              <option value="ALL">All Categories</option>
              <option value="AUTH">Authentication</option>
              <option value="USER_MANAGEMENT">User Management</option>
              <option value="BILLING">Billing</option>
              <option value="SETTINGS">Settings</option>
              <option value="SECURITY">Security</option>
            </select>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="glass-input px-2.5 py-1.5 rounded-xl text-xs text-slate-800 dark:text-slate-200 flex-1 sm:flex-initial"
            >
              <option value="ALL">All Severity</option>
              <option value="INFO">INFO</option>
              <option value="WARNING">WARNING</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto lg:overflow-x-visible purple-scrollbar">
          <table className="w-full text-left text-xs min-w-[740px] lg:min-w-0 lg:table-fixed">
            <thead className="bg-slate-100/80 dark:bg-white/[0.02] border-b border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-3 pl-4 pr-2.5 w-[124px] whitespace-nowrap">Timestamp</th>
                <th className="py-3 px-2.5 whitespace-nowrap">Administrator</th>
                <th className="py-3 px-2.5 whitespace-nowrap">Action &amp; Details</th>
                <th className="py-3 px-2 w-[98px] whitespace-nowrap">Category</th>
                <th className="py-3 px-2 w-[88px] whitespace-nowrap">Severity</th>
                <th className="py-3 pl-2 pr-4 w-[138px] whitespace-nowrap">IP &amp; Device</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 font-normal">
              {paginatedLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-100/80 dark:hover:bg-white/[0.02] transition">
                  <td className="py-3.5 pl-4 pr-2.5 font-mono text-slate-500 dark:text-slate-400 text-[11px] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </td>
                  <td className="py-3.5 px-2.5">
                    <div title={log.adminName} className="text-slate-900 dark:text-white font-semibold truncate">{log.adminName}</div>
                    <div title={log.adminEmail} className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">{log.adminEmail}</div>
                  </td>
                  <td className="py-3.5 px-2.5">
                    <span title={log.action} className="text-slate-900 dark:text-white block font-medium truncate">{log.action}</span>
                    {log.details && (
                      <span title={log.details} className="text-[11px] text-slate-500 dark:text-slate-400 font-normal truncate block">{log.details}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-2">
                    <span title={log.category} className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 inline-block max-w-full truncate">
                      {log.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-2 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold inline-block ${
                        log.severity === 'CRITICAL'
                          ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                          : log.severity === 'WARNING'
                          ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {log.severity}
                    </span>
                  </td>
                  <td className="py-3.5 pl-2 pr-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    <div title={log.ipAddress} className="truncate">{log.ipAddress}</div>
                    <div title={log.device} className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{log.device}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 8-per-page Pagination Bar */}
        <PaginationBar
          currentPage={safePage}
          totalItems={totalLogs}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          itemLabel="events"
          variant="inline"
        />
      </div>
    </div>
  );
}

