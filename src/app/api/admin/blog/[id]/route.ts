import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';
import { ObjectId } from 'mongodb';
import { getBackendBlogById } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  if (!id) return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });

  let blogDoc: any = null;

  // 1. Direct Mongo
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      let query: any = { _id: id };
      if (ObjectId.isValid(id)) {
        query = { $or: [{ _id: new ObjectId(id) }, { _id: id }, { slug: id }] };
      }
      blogDoc = await mongoDb.collection('blogs').findOne(query);
    }
  } catch (err) {
    console.error('Direct MongoDB blog get error:', err);
  }

  // 2. SU_AI_Backend fallback
  if (!blogDoc) {
    try {
      blogDoc = await getBackendBlogById(id);
    } catch (err) {
      console.error('Backend single blog fallback error:', err);
    }
  }

  if (!blogDoc) {
    return NextResponse.json({ error: 'Blog post not found' }, { status: 404 });
  }

  blogDoc.id = String(blogDoc._id || blogDoc.id);
  delete blogDoc._id;

  return NextResponse.json({ post: blogDoc });
}

