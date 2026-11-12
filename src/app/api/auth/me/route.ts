import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const payload = await verifyAdminToken(token);
  if (!payload || !payload.id) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }

  const admin = db.findAdminById(payload.id);
  if (!admin) {
    return NextResponse.json({ error: 'Admin account not found' }, { status: 404 });
  }

  return NextResponse.json({
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      avatar: admin.avatar,
      twoFactorEnabled: admin.twoFactorEnabled,
      createdAt: admin.createdAt,
      lastLogin: admin.lastLogin
    }
  });
}

