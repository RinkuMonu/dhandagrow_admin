import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';
import { ObjectId } from 'mongodb';
import { mapMongoUserToBusinessUser } from '@/lib/userMapper';
import { getBackendUserDetail, getBackendUsers, checkBackendHealth } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  if (!id) return NextResponse.json({ error: 'User ID is required' }, { status: 400 });

  let userDoc: any = null;

  // 1. Prefer enriched single-user lookup from SU_AI_Backend
  try {
    const health = await checkBackendHealth();
    if (health.connected) {
      userDoc = await getBackendUserDetail(id).catch(() => null);
      if (!userDoc) {
        const backendUsers = await getBackendUsers().catch(() => null);
        if (Array.isArray(backendUsers)) {
          userDoc = backendUsers.find((u) => String(u.id || u._id) === String(id));
        }
      }
    }
  } catch (err: any) {
    console.error('Backend user detail lookup error:', err);
  }

  // 2. Fallback to Direct MongoDB Atlas Client
  if (!userDoc) {
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        let query: any = { _id: id };
        if (ObjectId.isValid(id)) {
          query = { $or: [{ _id: new ObjectId(id) }, { _id: id }] };
        }
        const rawUser = await mongoDb.collection('users').findOne(query);
        if (rawUser) {
          const [sub, paidAgg, biz] = await Promise.all([
            mongoDb.collection('subscriptions').findOne({ user_id: id }, { sort: { _id: -1 } }),
            mongoDb
              .collection('payment_transactions')
              .aggregate([
                { $match: { user_id: id, status: 'success' } },
                { $group: { _id: null, total: { $sum: { $ifNull: ['$amount', 0] } } } },
              ])
              .toArray(),
            mongoDb.collection('businesses').findOne({
              $or: [{ owner_id: id }, { ownerId: id }, { user_id: id }, { userId: id }],
            }),
          ]);
          userDoc = {
            ...rawUser,
            subscription_plan: sub?.plan_id || sub?.plan || biz?.active_plan_id || rawUser.plan || 'FREE',
            billing_cycle: sub?.billing_cycle || biz?.billing_cycle || 'monthly',
            credits_total: sub?.credits_total ?? 50,
            credits_remaining: sub?.credits_remaining ?? 50,
            credits_used: sub ? Math.max(0, (sub.credits_total ?? 50) - (sub.credits_remaining ?? 50)) : 0,
            revenue: Number(paidAgg[0]?.total || 0),
          };
        }
      }
    } catch (err: any) {
      console.error('Direct MongoDB user lookup error:', err);
    }
  }

  if (!userDoc) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  if ('hashed_password' in userDoc) {
    delete userDoc.hashed_password;
  }
  userDoc.id = String(userDoc.id || userDoc._id);

  const businessUser = mapMongoUserToBusinessUser(userDoc);

  return NextResponse.json({
    user: {
      ...userDoc,
      ...businessUser,
    },
    raw: userDoc,
  });
}
