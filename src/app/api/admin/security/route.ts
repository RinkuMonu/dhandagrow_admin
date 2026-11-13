import { NextRequest, NextResponse } from 'next/server';
import { isIP } from 'node:net';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { blockLoginIp, getAuditLogs, getBlockedLoginIps, logAuditEvent, unblockLoginIp } from '@/lib/security';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const auditLogs = getAuditLogs();
  const sessions = db.getSessions();
  const admins = db.getAllAdmins();
  const blockedLoginIps = getBlockedLoginIps();
  const last24Hours = Date.now() - 24 * 60 * 60 * 1000;
  const recentLogs = auditLogs.filter((log) => new Date(log.timestamp).getTime() >= last24Hours);
  const blockedAttemptsLast24h = recentLogs.filter((log) =>
    /rate limit|failed login|brute force|blocked/i.test(log.action)
  ).length;
  const criticalEvents = recentLogs.filter((log) => log.severity === 'CRITICAL').length;

  const securityStats = {
    loginBlocklistStatus: `${blockedLoginIps.length} IPs blocked`,
    totalAuditLogs: auditLogs.length,
    activeSessionsCount: sessions.length,
    twoFactorEnforcedRate: `${Math.round((admins.filter((a) => a.twoFactorEnabled).length / admins.length) * 100)}%`,
    blockedAttemptsLast24h,
    blockedLoginIpsCount: blockedLoginIps.length,
    threatLevel: criticalEvents > 0 ? 'Review required' : blockedAttemptsLast24h > 0 ? 'Monitor' : 'No recent alerts'
  };

  return NextResponse.json({
    auditLogs,
    sessions,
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

  if (action === 'revoke_session' && sessionId) {
    db.revokeSession(sessionId);
    logAuditEvent(
      admin?.name || 'Admin',
      admin?.email || 'admin@dhandagrow.com',
      `Removed Development Session Record: ${sessionId}`,
      'SECURITY',
      'WARNING',
      request.headers.get('x-forwarded-for') || '127.0.0.1',
      request.headers.get('user-agent') || 'Browser',
      'Removed a seeded session entry. JWT revocation is not connected to this demo store.'
    );
    return NextResponse.json({ success: true, message: 'Development session record removed' });
  }

  if (action === 'block_ip' && typeof ipToBlock === 'string' && isIP(ipToBlock.trim())) {
    const normalizedIp = ipToBlock.trim();
    const requestIp = request.headers.get('x-forwarded-for')?.split(',')[0].trim();
    if (requestIp === normalizedIp) {
      return NextResponse.json({ error: 'You cannot block the IP address used for this request.' }, { status: 400 });
    }
    blockLoginIp(normalizedIp);
    logAuditEvent(
      admin?.name || 'Admin',
      admin?.email || 'admin@dhandagrow.com',
      `Blocked admin sign-in from IP: ${normalizedIp}`,
      'SECURITY',
      'CRITICAL',
      request.headers.get('x-forwarded-for') || '127.0.0.1',
      request.headers.get('user-agent') || 'Browser',
      'Added to the in-process admin login blocklist. This does not block other application traffic.'
    );
    return NextResponse.json({ success: true, message: `IP ${normalizedIp} blocked from admin sign-in.` });
  }

  if (action === 'unblock_ip' && typeof ipToBlock === 'string' && isIP(ipToBlock.trim())) {
    const normalizedIp = ipToBlock.trim();
    unblockLoginIp(normalizedIp);
    logAuditEvent(
      admin?.name || 'Admin',
      admin?.email || 'admin@dhandagrow.com',
      `Removed admin sign-in block for IP: ${normalizedIp}`,
      'SECURITY',
      'INFO',
      request.headers.get('x-forwarded-for') || '127.0.0.1',
      request.headers.get('user-agent') || 'Browser',
      'Removed from the in-process admin login blocklist.'
    );
    return NextResponse.json({ success: true, message: `IP ${normalizedIp} can sign in again.` });
  }

  return NextResponse.json({ error: 'Invalid security action' }, { status: 400 });
}
