import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getBackendUsers, checkBackendHealth } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';
import { BusinessUser } from '@/lib/types';
import { mapMongoUserToBusinessUser } from '@/lib/userMapper';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const search = url.searchParams.get('search')?.toLowerCase() || '';
  const plan = url.searchParams.get('plan') || '';
  const status = url.searchParams.get('status') || '';
  const roleFilter = url.searchParams.get('role')?.toLowerCase() || 'all';

  let rawUsers: any[] = [];

  // 1. Fetch directly from MongoDB users collection (fastest, 100% direct)
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const mongoUsers = await mongoDb.collection('users').find({}).toArray();
      if (Array.isArray(mongoUsers) && mongoUsers.length > 0) {
        rawUsers = mongoUsers;
      }
    }
  } catch (dbErr) {
    console.error('Error fetching directly from MongoDB users:', dbErr);
  }

  // 2. Fallback to SU_AI_Backend FastAPI service
  if (rawUsers.length === 0) {
    try {
      const health = await checkBackendHealth();
      if (health.connected) {
        const backendUsers = await getBackendUsers().catch(() => null);
        if (Array.isArray(backendUsers) && backendUsers.length > 0) {
          rawUsers = backendUsers;
        }
      }
    } catch (err) {
      console.error('Error fetching from backend service:', err);
    }
  }

  // Map to BusinessUser format strictly from db["users"]
  let users: BusinessUser[] = rawUsers.map((u, idx) => mapMongoUserToBusinessUser(u, idx));

  // Counts for tabs
  const totalAll = users.length;
  const totalBusinessmen = users.filter((u) => u.role === 'businessman' || u.role === 'admin').length;
  const totalInfluencers = users.filter((u) => u.role === 'influencer').length;

  // Filter by role
  if (roleFilter && roleFilter !== 'all') {
    if (roleFilter === 'businessman') {
      users = users.filter((u) => u.role === 'businessman' || u.role === 'admin');
    } else if (roleFilter === 'influencer') {
      users = users.filter((u) => u.role === 'influencer');
    } else {
      users = users.filter((u) => (u.role || '').toLowerCase() === roleFilter);
    }
  }

  // Filter by search
  if (search) {
    users = users.filter(
      (u) =>
        u.businessName.toLowerCase().includes(search) ||
        u.ownerName.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        u.phone.includes(search) ||
        (u.category && u.category.toLowerCase().includes(search))
    );
  }

  // Filter by plan
  if (plan && plan !== 'all') {
    const p = plan.toLowerCase();
    if (p === 'monthly' || p === 'quarterly' || p === 'yearly') {
      users = users.filter((u) => (u.billingCycle || 'Monthly').toLowerCase() === p);
    } else {
      users = users.filter(
        (u) =>
          u.plan.toLowerCase() === p ||
          (u.billingCycle && u.billingCycle.toLowerCase() === p)
      );
    }
  }

  // Filter by status
  if (status && status !== 'all') {
    users = users.filter((u) => u.status === status);
  }

  return NextResponse.json({
    users,
    total: users.length,
    counts: {
      all: totalAll,
      businessmen: totalBusinessmen,
      influencers: totalInfluencers
    }
  });
}
