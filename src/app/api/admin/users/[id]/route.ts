import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';
import { ObjectId } from 'mongodb';
import { mapMongoUserToBusinessUser } from '@/lib/userMapper';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  if (!id) return NextResponse.json({ error: 'User ID is required' }, { status: 400 });

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: 'Database connection unavailable' }, { status: 503 });
    }

    let query: any = { _id: id };
    if (ObjectId.isValid(id)) {
      query = { $or: [{ _id: new ObjectId(id) }, { _id: id }] };
    }

    const userDoc = await mongoDb.collection('users').findOne(query);
    if (!userDoc) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Omit sensitive password hash
    if ('hashed_password' in userDoc) {
      delete userDoc.hashed_password;
    }
    userDoc.id = String(userDoc._id);

    // Normalized business user object
    const businessUser = mapMongoUserToBusinessUser(userDoc);

    return NextResponse.json({
      user: {
        ...userDoc,
        ...businessUser,
      },
      raw: userDoc,
    });
  } catch (err: any) {
    console.error('Error fetching user detail:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
