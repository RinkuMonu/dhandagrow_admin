import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (token) {
    const payload = await verifyAdminToken(token);
    if (payload) {
      logAuditEvent(
        payload.name || 'Admin',
        payload.email || 'unknown',
        'Admin Logout',
        'AUTH',
        'INFO',
        request.headers.get('x-forwarded-for') || '127.0.0.1',
        request.headers.get('user-agent') || 'Browser',
        'Session ended and cookie invalidated.'
      );
    }
  }

  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  response.cookies.delete(AUTH_COOKIE_NAME);
  return response;
}

