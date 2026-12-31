import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken, hashPassword, verifyPassword } from '@/lib/auth';
import { resolveAuthenticatedAdmin, updateAdminPasswordEverywhere } from '@/lib/adminAuth';
import { validatePasswordStrength, logAuditEventPersistent } from '@/lib/security';
import { recordBackendSecurityAudit } from '@/lib/suAiBackend';
import { createAdminNotification } from '@/lib/notifications';

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const payload = await verifyAdminToken(token);
  if (!payload) return NextResponse.json({ error: 'Invalid session' }, { status: 401 });

  const body = await request.json();
  const { currentPassword, newPassword } = body;

  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
  }

  const admin = await resolveAuthenticatedAdmin(payload);
  if (!admin || !admin.passwordHash) {
    return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
  }

  const isCurrentValid = await verifyPassword(currentPassword, admin.passwordHash);

  if (!isCurrentValid) {
    return NextResponse.json({ error: 'Current password does not match' }, { status: 400 });
  }

  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    return NextResponse.json({ error: strength.errors.join(' ') }, { status: 400 });
  }

  const newHash = await hashPassword(newPassword);
  await updateAdminPasswordEverywhere(admin, newHash);

  const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || 'Browser';

  await logAuditEventPersistent(
    admin.name,
    admin.email,
    'Admin Password Changed',
    'SECURITY',
    'WARNING',
    ipAddress,
    userAgent,
    'Admin successfully updated account security credentials.'
  );

  await recordBackendSecurityAudit({
    adminName: admin.name,
    adminEmail: admin.email,
    action: 'Admin Password Changed',
    category: 'SECURITY',
    severity: 'WARNING',
    ipAddress,
    userAgent,
    details: 'Admin successfully updated account security credentials.',
  }).catch(() => null);

  await createAdminNotification({
    title: 'Admin Password Changed',
    message: `${admin.name} (${admin.email}) updated their admin security credentials.`,
    type: 'warning',
    category: 'Security',
    actionUrl: '/dashboard/security',
  });

  return NextResponse.json({ success: true, message: 'Password updated successfully' });
}
