import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getBackendUsers, checkBackendHealth } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';
import { BusinessUser } from '@/lib/types';
import { mapMongoUserToBusinessUser } from '@/lib/userMapper';

export const dynamic = 'force-dynamic';

async function enrichUsersDirectlyFromMongo(mongoDb: any): Promise<any[]> {
  const [mongoUsers, businesses, subs, paidAggs, creditAggs] = await Promise.all([
    mongoDb.collection('users').find({}, { projection: { hashed_password: 0 } }).sort({ _id: -1 }).toArray(),
    mongoDb.collection('businesses').find({}).toArray(),
    mongoDb.collection('subscriptions').find({}).sort({ _id: -1 }).toArray(),
    mongoDb
      .collection('payment_transactions')
      .aggregate([
        { $match: { status: 'success' } },
        { $group: { _id: '$user_id', total_revenue: { $sum: { $ifNull: ['$amount', 0] } } } },
      ])
      .toArray(),
    mongoDb
      .collection('credit_transactions')
      .aggregate([
        { $match: { transaction_type: 'deduction' } },
        { $group: { _id: '$user_id', credits_deducted: { $sum: { $abs: { $ifNull: ['$amount', 0] } } } } },
      ])
      .toArray(),
  ]);

  const bizByOwner = new Map<string, any>();
  for (const b of businesses) {
    const ownerId = String(b.owner_id || b.ownerId || b.user_id || b.userId || '');
    if (!ownerId) continue;
    const prev = bizByOwner.get(ownerId);
    if (!prev || (!prev.name && b.name)) {
      bizByOwner.set(ownerId, b);
    }
  }

  const subByUser = new Map<string, any>();
  for (const s of subs) {
    const uid = String(s.user_id || '');
    if (uid && !subByUser.has(uid)) {
      subByUser.set(uid, s);
    }
  }

  const revByUser = new Map<string, number>();
  for (const p of paidAggs) {
    if (p._id) revByUser.set(String(p._id), Number(p.total_revenue || 0));
  }

  const deductedByUser = new Map<string, number>();
  for (const c of creditAggs) {
    if (c._id) deductedByUser.set(String(c._id), Number(c.credits_deducted || 0));
  }

  return mongoUsers.map((u: any) => {
    const uid = String(u._id);
    const biz = bizByOwner.get(uid) || {};
    const sub = subByUser.get(uid) || {};
    const totalRev = revByUser.get(uid) || 0;
    const deducted = deductedByUser.get(uid) || 0;
    const creditsTotal = sub.credits_total ?? 50;
    const creditsRemaining = sub.credits_remaining ?? Math.max(0, creditsTotal - deducted);

    return {
      ...u,
      id: uid,
      business_name: u.business_name || biz.name || biz.business_name,
      business_category: u.business_category || biz.category,
      website: u.website || biz.website,
      subscription_plan: sub.plan_id || sub.plan || biz.active_plan_id || u.plan || 'FREE',
      billing_cycle: sub.billing_cycle || biz.billing_cycle || 'monthly',
      credits_total: creditsTotal,
      credits_remaining: creditsRemaining,
      credits_used: Math.max(0, creditsTotal - creditsRemaining, deducted),
      revenue: totalRev,
    };
  });
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const search = url.searchParams.get('search')?.toLowerCase() || '';
  const plan = url.searchParams.get('plan') || '';
  const status = url.searchParams.get('status') || '';
  const roleFilter = url.searchParams.get('role')?.toLowerCase() || 'all';

  let rawUsers: any[] = [];

  // 1. Prefer enriched live users directly from SU_AI_Backend service (joined with subscriptions, businesses, payments)
  try {
    const health = await checkBackendHealth();
    if (health.connected) {
      const backendUsers = await getBackendUsers().catch(() => null);
      if (Array.isArray(backendUsers) && backendUsers.length > 0) {
        rawUsers = backendUsers;
      }
    }
  } catch (err) {
    console.error('Error fetching enriched users from SU_AI_Backend:', err);
  }

  // 2. Fallback to direct MongoDB join if FastAPI backend is temporarily unreachable
  if (rawUsers.length === 0) {
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        rawUsers = await enrichUsersDirectlyFromMongo(mongoDb);
      }
    } catch (dbErr) {
      console.error('Error fetching directly from MongoDB users:', dbErr);
    }
  }

  let users: BusinessUser[] = rawUsers.map((u, idx) => mapMongoUserToBusinessUser(u, idx));

  const totalAll = users.length;
  const totalBusinessmen = users.filter((u) => u.role === 'businessman' || u.role === 'admin').length;
  const totalInfluencers = users.filter((u) => u.role === 'influencer').length;

  if (roleFilter && roleFilter !== 'all') {
    if (roleFilter === 'businessman') {
      users = users.filter((u) => u.role === 'businessman' || u.role === 'admin');
    } else if (roleFilter === 'influencer') {
      users = users.filter((u) => u.role === 'influencer');
    } else {
      users = users.filter((u) => (u.role || '').toLowerCase() === roleFilter);
    }
  }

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
