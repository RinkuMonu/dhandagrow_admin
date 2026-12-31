import { NextRequest, NextResponse } from 'next/server';
import { isIP } from 'node:net';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import {
  listAdminsForSecurityOverview,
  resolveAuthenticatedAdmin,
} from '@/lib/adminAuth';
import {
  blockLoginIpPersistent,
  getBlockedLoginIpsPersistent,
  getPersistedAuditLogs,
  logAuditEventPersistent,
  unblockLoginIpPersistent,
} from '@/lib/security';
import { getBackendSecurityOverview, recordBackendSecurityAudit } from '@/lib/suAiBackend';
import { createAdminNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const payload = await verifyAdminToken(token);
  if (!payload) return NextResponse.json({ error: 'Invalid session' }, { status: 401 });

  const [currentAdmin, admins, blockedLoginIps, persistedAuditLogs, backendSecurity] =
    await Promise.all([
      resolveAuthenticatedAdmin(payload),
      listAdminsForSecurityOverview(),
      getBlockedLoginIpsPersistent(),
      getPersistedAuditLogs(300),
      getBackendSecurityOverview().catch(() => null),
    ]);

  const backendEvents = Array.isArray(backendSecurity?.events) ? backendSecurity.events : [];

  const auditLogs = [...persistedAuditLogs, ...backendEvents]
    .filter((ev, idx, arr) => arr.findIndex((x) => x.id === ev.id) === idx)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const last24Hours = Date.now() - 24 * 60 * 60 * 1000;
  const recentLogs = auditLogs.filter((log) => new Date(log.timestamp).getTime() >= last24Hours);
  const blockedAttemptsLast24h = recentLogs.filter((log) =>
    /rate limit|failed|brute force|blocked|invalid 2fa/i.test(log.action)
  ).length;
  const criticalEvents = recentLogs.filter((log) => log.severity === 'CRITICAL').length;
  const warningEvents = recentLogs.filter((log) => log.severity === 'WARNING').length;

  const activeSessionsCount =
    typeof backendSecurity?.active_sessions === 'number'
      ? backendSecurity.active_sessions
      : db.getSessions().length;

  const twoFactorProtectedCount = admins.filter((a) => a.twoFactorEnabled).length;
  const twoFactorEnforcedRate = `${Math.round(
    (twoFactorProtectedCount / Math.max(1, admins.length)) * 100
  )}%`;

  const securityStats = {
    loginBlocklistStatus: `${blockedLoginIps.length} IPs blocked`,
    totalAuditLogs: auditLogs.length,
    activeSessionsCount,
    totalRefreshSessions: backendSecurity?.total_sessions ?? activeSessionsCount,
    revokedSessionsCount: backendSecurity?.revoked_sessions ?? 0,
    flaggedEventsCount: Math.max(
      Number(backendSecurity?.flagged_events_count || 0),
      criticalEvents + warningEvents
    ),
    twoFactorEnforcedRate,
    twoFactorProtectedCount,
    totalAdminAccounts: admins.length,
    blockedAttemptsLast24h,
    blockedLoginIpsCount: blockedLoginIps.length,
    threatLevel:
      criticalEvents > 0
        ? 'Review required'
        : blockedAttemptsLast24h > 0 || warningEvents > 0
        ? 'Monitor'
        : 'Healthy',
  };

  const url = new URL(request.url);
  const pageParam = url.searchParams.get('page');
  const limitParam = url.searchParams.get('limit');
  const categoryFilter = url.searchParams.get('category');
  const severityFilter = url.searchParams.get('severity');

  let filteredLogs = auditLogs;
  if (categoryFilter && categoryFilter !== 'ALL') {
    filteredLogs = filteredLogs.filter((l) => l.category === categoryFilter);
  }
  if (severityFilter && severityFilter !== 'ALL') {
    filteredLogs = filteredLogs.filter((l) => l.severity === severityFilter);
  }

  const totalLogs = filteredLogs.length;
  let pagedLogs = filteredLogs;
  let safePage = 1;
  let totalPages = 1;
  let limit = totalLogs;
  if (pageParam || limitParam) {
    const page = Math.max(1, Number(pageParam || 1));
    limit = Math.max(1, Math.min(200, Number(limitParam || 8)));
    totalPages = Math.max(1, Math.ceil(totalLogs / limit));
    safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    pagedLogs = filteredLogs.slice(start, start + limit);
  }

  return NextResponse.json({
    auditLogs: pagedLogs,
    totalLogs,
    page: safePage,
    limit,
    totalPages,
    blockedLoginIps,
    securityStats,
    admins,
    currentAdmin2FA: Boolean(currentAdmin?.twoFactorEnabled),
    hasConfigured2FACode: Boolean(process.env.ADMIN_2FA_CODE || process.env.NODE_ENV !== 'production'),
  });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const payload = await verifyAdminToken(token);
  if (!payload) return NextResponse.json({ error: 'Invalid session' }, { status: 401 });

  const admin = await resolveAuthenticatedAdmin(payload);
  const body = await request.json();
  const { action, sessionId, ipToBlock } = body;
  const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || 'Browser';

  if (action === 'revoke_session' && sessionId) {
    db.revokeSession(sessionId);
    const auditPayload = {
      adminName: admin?.name || payload.name || 'Admin',
      adminEmail: admin?.email || payload.email || 'admin@dhandagrow.com',
      action: `Removed Session Record: ${sessionId}`,
      category: 'SECURITY' as const,
      severity: 'WARNING' as const,
      ipAddress: clientIp,
      userAgent,
      details: 'Session record revoked from Admin Security Center.',
    };
    await logAuditEventPersistent(
      auditPayload.adminName,
      auditPayload.adminEmail,
      auditPayload.action,
      'SECURITY',
      'WARNING',
      clientIp,
      userAgent,
      auditPayload.details
    );
    await recordBackendSecurityAudit(auditPayload).catch(() => null);
    return NextResponse.json({ success: true, message: 'Session record removed' });
  }

  if (action === 'block_ip' && typeof ipToBlock === 'string' && isIP(ipToBlock.trim())) {
    const normalizedIp = ipToBlock.trim();
    if (clientIp === normalizedIp) {
      return NextResponse.json(
        { error: 'You cannot block the IP address used for this request.' },
        { status: 400 }
      );
    }
    const actorEmail = admin?.email || payload.email || 'admin@dhandagrow.com';
    const actorName = admin?.name || payload.name || 'Admin';
    await blockLoginIpPersistent(normalizedIp, actorEmail, 'Blocked from Admin Security Center');
    const auditPayload = {
      adminName: actorName,
      adminEmail: actorEmail,
      action: `Blocked admin sign-in from IP: ${normalizedIp}`,
      category: 'SECURITY' as const,
      severity: 'CRITICAL' as const,
      ipAddress: clientIp,
      userAgent,
      details: 'Added to persistent MongoDB admin login blocklist.',
    };
    await logAuditEventPersistent(
      auditPayload.adminName,
      auditPayload.adminEmail,
      auditPayload.action,
      'SECURITY',
      'CRITICAL',
      clientIp,
      userAgent,
      auditPayload.details
    );
    await recordBackendSecurityAudit(auditPayload).catch(() => null);
    await createAdminNotification({
      title: `Blocked IP from Admin Sign-in: ${normalizedIp}`,
      message: `${actorName} added ${normalizedIp} to the admin login blocklist.`,
      type: 'alert',
      category: 'Security',
      actionUrl: '/dashboard/security',
    });
    return NextResponse.json({
      success: true,
      message: `IP ${normalizedIp} blocked from admin sign-in.`,
    });
  }

  if (action === 'unblock_ip' && typeof ipToBlock === 'string' && isIP(ipToBlock.trim())) {
    const normalizedIp = ipToBlock.trim();
    await unblockLoginIpPersistent(normalizedIp);
    const auditPayload = {
      adminName: admin?.name || payload.name || 'Admin',
      adminEmail: admin?.email || payload.email || 'admin@dhandagrow.com',
      action: `Removed admin sign-in block for IP: ${normalizedIp}`,
      category: 'SECURITY' as const,
      severity: 'INFO' as const,
      ipAddress: clientIp,
      userAgent,
      details: 'Removed from MongoDB admin login blocklist.',
    };
    await logAuditEventPersistent(
      auditPayload.adminName,
      auditPayload.adminEmail,
      auditPayload.action,
      'SECURITY',
      'INFO',
      clientIp,
      userAgent,
      auditPayload.details
    );
    await recordBackendSecurityAudit(auditPayload).catch(() => null);
    await createAdminNotification({
      title: `Unblocked IP from Admin Sign-in: ${normalizedIp}`,
      message: `${auditPayload.adminName} removed ${normalizedIp} from the admin login blocklist.`,
      type: 'info',
      category: 'Security',
      actionUrl: '/dashboard/security',
    });
    return NextResponse.json({
      success: true,
      message: `IP ${normalizedIp} can sign in again.`,
    });
  }

  return NextResponse.json({ error: 'Invalid security action' }, { status: 400 });
}
