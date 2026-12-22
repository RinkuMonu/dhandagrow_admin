import { NextRequest, NextResponse } from 'next/server';
import { isIP } from 'node:net';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { blockLoginIp, getAuditLogs, getBlockedLoginIps, logAuditEvent, unblockLoginIp } from '@/lib/security';
import { getBackendSecurityOverview, recordBackendSecurityAudit } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const localAuditLogs = getAuditLogs();
  const admins = db.getAllAdmins();
  const blockedLoginIps = getBlockedLoginIps();

  const backendSecurity = await getBackendSecurityOverview().catch(() => null);
  const backendEvents = Array.isArray(backendSecurity?.events) ? backendSecurity.events : [];

  const auditLogs = [...localAuditLogs, ...backendEvents]
    .filter((ev, idx, arr) => arr.findIndex((x) => x.id === ev.id) === idx)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const last24Hours = Date.now() - 24 * 60 * 60 * 1000;
  const recentLogs = auditLogs.filter((log) => new Date(log.timestamp).getTime() >= last24Hours);
  const blockedAttemptsLast24h = recentLogs.filter((log) =>
    /rate limit|failed login|brute force|blocked/i.test(log.action)
  ).length;
  const criticalEvents = recentLogs.filter((log) => log.severity === 'CRITICAL').length;
  const warningEvents = recentLogs.filter((log) => log.severity === 'WARNING').length;

  const activeSessionsCount =
    typeof backendSecurity?.active_sessions === 'number'
      ? backendSecurity.active_sessions
      : db.getSessions().length;

  const securityStats = {
    loginBlocklistStatus: `${blockedLoginIps.length} IPs blocked`,
    totalAuditLogs: auditLogs.length,
    activeSessionsCount,
    totalRefreshSessions: backendSecurity?.total_sessions ?? activeSessionsCount,
    revokedSessionsCount: backendSecurity?.revoked_sessions ?? 0,
    flaggedEventsCount: Math.max(Number(backendSecurity?.flagged_events_count || 0), criticalEvents + warningEvents),
    twoFactorEnforcedRate: `${Math.round((admins.filter((a) => a.twoFactorEnabled).length / Math.max(1, admins.length)) * 100)}%`,
    blockedAttemptsLast24h,
    blockedLoginIpsCount: blockedLoginIps.length,
    threatLevel: criticalEvents > 0 ? 'Review required' : blockedAttemptsLast24h > 0 || warningEvents > 0 ? 'Monitor' : 'Healthy'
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
    sessions: db.getSessions(),
    blockedLoginIps,
    securityStats,
    admins
  });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { action, sessionId, ipToBlock } = body;
  const clientIp = request.headers.get('x-forwarded-for') || '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || 'Browser';

  if (action === 'revoke_session' && sessionId) {
    db.revokeSession(sessionId);
    const payload = {
      adminName: admin?.name || 'Admin',
      adminEmail: admin?.email || 'admin@dhandagrow.com',
      action: `Removed Session Record: ${sessionId}`,
      category: 'SECURITY',
      severity: 'WARNING',
      ipAddress: clientIp,
      userAgent,
      details: 'Session record revoked from Admin Security Center.'
    };
    logAuditEvent(payload.adminName, payload.adminEmail, payload.action, 'SECURITY', 'WARNING', clientIp, userAgent, payload.details);
    await recordBackendSecurityAudit(payload).catch(() => null);
    return NextResponse.json({ success: true, message: 'Session record removed' });
  }

  if (action === 'block_ip' && typeof ipToBlock === 'string' && isIP(ipToBlock.trim())) {
    const normalizedIp = ipToBlock.trim();
    const requestIp = request.headers.get('x-forwarded-for')?.split(',')[0].trim();
    if (requestIp === normalizedIp) {
      return NextResponse.json({ error: 'You cannot block the IP address used for this request.' }, { status: 400 });
    }
    blockLoginIp(normalizedIp);
    const payload = {
      adminName: admin?.name || 'Admin',
      adminEmail: admin?.email || 'admin@dhandagrow.com',
      action: `Blocked admin sign-in from IP: ${normalizedIp}`,
      category: 'SECURITY',
      severity: 'CRITICAL',
      ipAddress: clientIp,
      userAgent,
      details: 'Added to admin login blocklist.'
    };
    logAuditEvent(payload.adminName, payload.adminEmail, payload.action, 'SECURITY', 'CRITICAL', clientIp, userAgent, payload.details);
    await recordBackendSecurityAudit(payload).catch(() => null);
    return NextResponse.json({ success: true, message: `IP ${normalizedIp} blocked from admin sign-in.` });
  }

  if (action === 'unblock_ip' && typeof ipToBlock === 'string' && isIP(ipToBlock.trim())) {
    const normalizedIp = ipToBlock.trim();
    unblockLoginIp(normalizedIp);
    const payload = {
      adminName: admin?.name || 'Admin',
      adminEmail: admin?.email || 'admin@dhandagrow.com',
      action: `Removed admin sign-in block for IP: ${normalizedIp}`,
      category: 'SECURITY',
      severity: 'INFO',
      ipAddress: clientIp,
      userAgent,
      details: 'Removed from admin login blocklist.'
    };
    logAuditEvent(payload.adminName, payload.adminEmail, payload.action, 'SECURITY', 'INFO', clientIp, userAgent, payload.details);
    await recordBackendSecurityAudit(payload).catch(() => null);
    return NextResponse.json({ success: true, message: `IP ${normalizedIp} can sign in again.` });
  }

  return NextResponse.json({ error: 'Invalid security action' }, { status: 400 });
}
