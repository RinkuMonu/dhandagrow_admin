import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';
import { ObjectId } from 'mongodb';
import { mapMongoUserToBusinessUser } from '@/lib/userMapper';
import { getBackendUsers, checkBackendHealth } from '@/lib/suAiBackend';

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

  // 1. Try Direct MongoDB Atlas Client
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      let query: any = { _id: id };
      if (ObjectId.isValid(id)) {
        query = { $or: [{ _id: new ObjectId(id) }, { _id: id }] };
      }
      userDoc = await mongoDb.collection('users').findOne(query);
    }
  } catch (err: any) {
    console.error('Direct MongoDB user lookup error:', err);
  }

  // 2. Fallback to SU_AI_Backend service
  if (!userDoc) {
    try {
      const health = await checkBackendHealth();
      if (health.connected) {
        const backendUsers = await getBackendUsers().catch(() => null);
        if (Array.isArray(backendUsers)) {
          userDoc = backendUsers.find(
            (u) => String(u.id || u._id) === String(id)
          );
        }
      }
    } catch (err: any) {
      console.error('Backend fallback lookup error:', err);
    }
  }

  if (!userDoc) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // Omit sensitive password hash
  if ('hashed_password' in userDoc) {
    delete userDoc.hashed_password;
  }
  userDoc.id = String(userDoc.id || userDoc._id);

  // Normalized business user object
  const businessUser = mapMongoUserToBusinessUser(userDoc);

  return NextResponse.json({
    user: {
      ...userDoc,
      ...businessUser,
    },
    raw: userDoc,
  });
}
