import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { resolveAuthenticatedAdmin, updateAdmin2FAEverywhere } from '@/lib/adminAuth';
import { logAuditEventPersistent } from '@/lib/security';
import { recordBackendSecurityAudit } from '@/lib/suAiBackend';
import { createAdminNotification } from '@/lib/notifications';

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const payload = await verifyAdminToken(token);
  if (!payload) return NextResponse.json({ error: 'Invalid session' }, { status: 401 });

  const body = await request.json();
  const enabled = Boolean(body?.enabled);

  const admin = await resolveAuthenticatedAdmin(payload);
  if (!admin) return NextResponse.json({ error: 'Admin not found' }, { status: 404 });

  await updateAdmin2FAEverywhere(admin, enabled);

  const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || 'Browser';
  const details = `Two-Factor Authentication was ${enabled ? 'enabled' : 'disabled'} for ${admin.email}.`;

  await logAuditEventPersistent(
    admin.name,
    admin.email,
    `2FA ${enabled ? 'Enabled' : 'Disabled'}`,
    'SECURITY',
    enabled ? 'INFO' : 'CRITICAL',
    ipAddress,
    userAgent,
    details
  );

  await recordBackendSecurityAudit({
    adminName: admin.name,
    adminEmail: admin.email,
    action: `2FA ${enabled ? 'Enabled' : 'Disabled'}`,
    category: 'SECURITY',
    severity: enabled ? 'INFO' : 'CRITICAL',
    ipAddress,
    userAgent,
    details,
  }).catch(() => null);

  await createAdminNotification({
    title: `Admin 2FA ${enabled ? 'Activated' : 'Deactivated'}`,
    message: details,
    type: enabled ? 'info' : 'warning',
    category: 'Security',
    actionUrl: '/dashboard/security',
  });

  return NextResponse.json({
    success: true,
    twoFactorEnabled: enabled,
    message: `Two-Factor Authentication has been ${enabled ? 'activated' : 'deactivated'}.`,
  });
}
