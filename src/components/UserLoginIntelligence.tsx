'use client';

import React from 'react';
import {
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  MapPin,
  Clock,
  KeyRound,
  ShieldCheck,
  Wifi,
  History,
} from 'lucide-react';
import type { LoginDeviceInfo } from '@/lib/types';

interface UserLoginIntelligenceProps {
  activeDevice?: LoginDeviceInfo | null;
  loginHistory?: LoginDeviceInfo[];
  lastLoginAt?: string | null;
  activeSessionId?: string | null;
  authProviders?: string[];
  compact?: boolean;
}

export function formatLoginDateTime(raw?: string | null): string {
  if (!raw) return 'Not recorded';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  try {
    return `${new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(d)} IST`;
  } catch {
    return d.toLocaleString();
  }
}

function DeviceTypeIcon({ deviceType }: { deviceType?: string }) {
  const kind = (deviceType || '').toLowerCase();
  if (kind.includes('mobile')) {
    return <Smartphone className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />;
  }
  if (kind.includes('tablet')) {
    return <Tablet className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />;
  }
  return <Monitor className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />;
}

export default function UserLoginIntelligence({
  activeDevice,
  loginHistory = [],
  lastLoginAt,
  activeSessionId,
  authProviders = [],
  compact = false,
}: UserLoginIntelligenceProps) {
  const latestSession: LoginDeviceInfo | null =
    activeDevice || (Array.isArray(loginHistory) && loginHistory.length > 0 ? loginHistory[0] : null);

  const hasActiveSession = Boolean(activeSessionId || latestSession?.sessionId);
  const effectiveTime = latestSession?.loggedInAt || lastLoginAt || null;
  const fallbackMethod = authProviders.length > 0 ? authProviders.join(', ') : undefined;
  const loginMethodLabel = latestSession?.loginMethod || fallbackMethod || 'Not recorded';
  const historySlice = (Array.isArray(loginHistory) ? loginHistory : []).slice(0, compact ? 3 : 6);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Monitor className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
          <span>Login &amp; Device Intelligence</span>
        </h4>

        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
            hasActiveSession
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
              : effectiveTime
              ? 'bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300 border-slate-300/80 dark:border-white/15'
              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              hasActiveSession ? 'bg-emerald-500 animate-pulse' : effectiveTime ? 'bg-slate-400' : 'bg-amber-500'
            }`}
          />
          {hasActiveSession ? 'Active Session' : effectiveTime ? 'Last Recorded Login' : 'Awaiting Next Login'}
        </span>
      </div>

      {latestSession || effectiveTime ? (
        <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-2.5 text-xs">
          {/* Login Method */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Login Method</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/25 font-semibold text-[11px] w-fit capitalize">
              <ShieldCheck className="w-3 h-3 shrink-0" />
              {loginMethodLabel}
            </span>
          </div>

          {/* Browser / Device */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Browser / Client</span>
            </span>
            <span className="font-semibold text-slate-900 dark:text-white text-[11px] sm:text-xs">
              {latestSession?.browser || latestSession?.device || 'Not captured yet'}
            </span>
          </div>

          {/* OS & Device Type */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <DeviceTypeIcon deviceType={latestSession?.deviceType} />
              <span>OS / Device</span>
            </span>
            <span className="font-semibold text-slate-900 dark:text-white text-[11px] sm:text-xs">
              {latestSession?.os
                ? `${latestSession.os}${latestSession.deviceType ? ` · ${latestSession.deviceType}` : ''}`
                : 'Not captured yet'}
            </span>
          </div>

          {/* Location */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Location</span>
            </span>
            <span className="font-medium text-slate-900 dark:text-white text-[11px] sm:text-xs">
              {latestSession?.location || 'Not captured yet'}
            </span>
          </div>

          {/* IP Address */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>IP Address</span>
            </span>
            <span className="font-mono text-slate-900 dark:text-white text-[11px] sm:text-xs bg-white/80 dark:bg-white/5 px-2 py-0.5 rounded border border-slate-200/80 dark:border-white/10 w-fit">
              {latestSession?.ip || 'Not captured yet'}
            </span>
          </div>

          {/* Login Time */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Login Time</span>
            </span>
            <span className="font-mono text-slate-900 dark:text-white text-[11px] sm:text-xs">
              {formatLoginDateTime(effectiveTime)}
            </span>
          </div>

          {!compact && latestSession?.userAgent && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-white/10 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block">
                User-Agent Signature
              </span>
              <p className="font-mono text-[10.5px] text-slate-600 dark:text-slate-300 break-all leading-relaxed bg-white/70 dark:bg-black/20 p-2 rounded-lg border border-slate-200/70 dark:border-white/5">
                {latestSession.userAgent}
              </p>
            </div>
          )}

          {/* Recent Login History */}
          {historySlice.length > 1 && (
            <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <History className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                  <span>Recent Logins ({historySlice.length})</span>
                </span>
              </div>
              <div className="space-y-1.5">
                {historySlice.map((entry, idx) => (
                  <div
                    key={`${entry.sessionId || idx}-${entry.loggedInAt || idx}`}
                    className="p-2 rounded-lg bg-white/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]"
                  >
                    <div className="min-w-0 flex items-center gap-1.5 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-700 dark:text-purple-300 font-semibold text-[10px] capitalize">
                        {entry.loginMethod || 'Direct'}
                      </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {entry.browser || entry.device || 'Web Browser'}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-600 dark:text-slate-400 truncate">
                        {entry.os || 'Unknown OS'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-mono shrink-0">
                      <span>{entry.ip || '127.0.0.1'}</span>
                      <span>•</span>
                      <span>{formatLoginDateTime(entry.loggedInAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 text-xs text-slate-500 dark:text-slate-400 space-y-1">
          <p className="font-medium text-slate-700 dark:text-slate-300">No login session captured yet.</p>
          <p className="text-[11px] leading-relaxed">
            Jab yeh user next time login karega, login method, browser, OS, IP address, location aur login time yahan dynamically dikhai denge.
          </p>
        </div>
      )}
    </div>
  );
}
