import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const posts = db.getBlogPosts();
  return NextResponse.json({ posts, total: posts.length });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { title, slug, excerpt, content, category, readTime, published } = body;

  if (!title || !excerpt || !content) {
    return NextResponse.json({ error: 'Title, excerpt, and content are required' }, { status: 400 });
  }

  const postSlug =
    slug ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

  const newPost = db.addBlogPost({
    title,
    slug: postSlug,
    excerpt,
    content,
    category: category || 'Business Growth',
    author: admin?.name || 'DhandaGrow Editorial',
    readTime: readTime || '5 min read',
    published: published ?? true
  });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Published Blog Post: ${title}`,
    'SETTINGS',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true, post: newPost }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const url = new URL(request.url);
  const id = url.searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });

  const ok = db.deleteBlogPost(id);
  if (!ok) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Deleted Blog Post ID: ${id}`,
    'SETTINGS',
    'WARNING',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true, message: 'Post deleted' });
}

