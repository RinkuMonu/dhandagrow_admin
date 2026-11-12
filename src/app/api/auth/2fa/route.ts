import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { logAuditEvent } from '@/lib/security';

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const payload = await verifyAdminToken(token);
  if (!payload) return NextResponse.json({ error: 'Invalid session' }, { status: 401 });

  const body = await request.json();
  const { enabled } = body;

  const admin = db.findAdminById(payload.id);
  if (!admin) return NextResponse.json({ error: 'Admin not found' }, { status: 404 });

  db.updateAdmin2FA(admin.id, !!enabled);

  logAuditEvent(
    admin.name,
    admin.email,
    `2FA ${enabled ? 'Enabled' : 'Disabled'}`,
    'SECURITY',
    enabled ? 'INFO' : 'CRITICAL',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser',
    `Two-Factor authentication was set to ${enabled}`
  );

  return NextResponse.json({
    success: true,
    twoFactorEnabled: !!enabled,
    message: `Two-Factor Authentication has been ${enabled ? 'activated' : 'deactivated'}.`
  });
}

