import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { resolveAuthenticatedAdmin } from '@/lib/adminAuth';
import { db } from '@/lib/db';
import { getMongoDb } from '@/lib/mongo';

const profileCache = new Map<string, { data: any; expiresAt: number }>();
const PROFILE_CACHE_TTL_MS = 60_000;

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const payload = await verifyAdminToken(token);
  if (!payload || !payload.id) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }

  const admin = await resolveAuthenticatedAdmin(payload);
  if (!admin) {
    return NextResponse.json({ error: 'Admin account not found' }, { status: 404 });
  }

  const cached = profileCache.get(admin.id);
  let savedProfile: any = cached && Date.now() < cached.expiresAt ? cached.data : null;

  if (!savedProfile) {
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        savedProfile = await mongoDb
          .collection('admin_profiles')
          .findOne({ $or: [{ adminId: admin.id }, { email: admin.email }] });
        profileCache.set(admin.id, {
          data: savedProfile || {},
          expiresAt: Date.now() + PROFILE_CACHE_TTL_MS,
        });
      }
    } catch {
      // Fallback to resolved admin record
    }
  }

  return NextResponse.json({
    admin: {
      id: admin.id,
      name: savedProfile?.name || admin.name,
      email: savedProfile?.email || admin.email,
      phone: savedProfile?.phone || '+91 98765 43210',
      role: admin.role,
      avatar: admin.avatar,
      twoFactorEnabled: admin.twoFactorEnabled,
      createdAt: admin.createdAt,
      lastLogin: admin.lastLogin,
    },
  });
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const payload = await verifyAdminToken(token);
  if (!payload || !payload.id) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }

  const admin = await resolveAuthenticatedAdmin(payload);
  if (!admin) {
    return NextResponse.json({ error: 'Admin account not found' }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim() : admin.name;
  const email = typeof body.email === 'string' && body.email.trim() ? body.email.trim() : admin.email;
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';

  const localAdmin = db.findAdminById(admin.id) || db.findAdminByEmail(admin.email);
  if (localAdmin) {
    localAdmin.name = name;
    localAdmin.email = email;
  }

  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      await mongoDb.collection('admin_profiles').updateOne(
        { adminId: admin.id },
        {
          $set: {
            adminId: admin.id,
            name,
            email,
            phone,
            updatedAt: new Date().toISOString(),
          },
        },
        { upsert: true }
      );
      profileCache.set(admin.id, {
        data: { adminId: admin.id, name, email, phone },
        expiresAt: Date.now() + PROFILE_CACHE_TTL_MS,
      });
    }
  } catch {
    return NextResponse.json({ error: 'Failed to persist profile' }, { status: 500 });
  }

  return NextResponse.json({
    admin: {
      id: admin.id,
      name,
      email,
      phone,
      role: admin.role,
      avatar: admin.avatar,
    },
  });
}