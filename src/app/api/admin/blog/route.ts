import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import { getMongoDb } from '@/lib/mongo';
import { ObjectId } from 'mongodb';
import {
  getBackendAdminBlogs,
  createBackendBlog,
  updateBackendBlog,
  deleteBackendBlog,
  toggleBackendBlogStatus,
  checkBackendHealth
} from '@/lib/suAiBackend';
import { db } from '@/lib/db';
import { BlogPost } from '@/lib/types';
import { createAdminNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

function cleanMongoBlog(b: any): BlogPost {
  const bId = String(b._id || b.id || `blog-${Date.now()}`);
  const publishedAt = b.published_at || b.publishedAt || (b.created_at ? new Date(b.created_at).toISOString() : new Date().toISOString());

  return {
    id: bId,
    title: b.title || 'Untitled Post',
    slug: b.slug || bId,
    category: b.category || 'Business Growth',
    excerpt: b.excerpt || '',
    content: b.content || '',
    coverImage: b.cover_image || b.coverImage || undefined,
    cover_image: b.cover_image || b.coverImage || undefined,
    author: b.author || 'DhandaGrow Editorial',
    authorRole: b.author_role || b.authorRole || 'Growth Specialist',
    author_role: b.author_role || b.authorRole || 'Growth Specialist',
    readTime: b.read_time || b.readTime || '5 min read',
    read_time: b.read_time || b.readTime || '5 min read',
    published: b.published !== false,
    publishedAt,
    created_at: b.created_at ? new Date(b.created_at).toISOString() : publishedAt,
    updated_at: b.updated_at ? new Date(b.updated_at).toISOString() : publishedAt,
    views: typeof b.views === 'number' ? b.views : 0,
    likes: typeof b.likes === 'number' ? b.likes : 0,
    tags: Array.isArray(b.tags) ? b.tags : [],
    featured: Boolean(b.featured),
    seoTitle: b.seo_title || b.seoTitle || undefined,
    seo_title: b.seo_title || b.seoTitle || undefined,
    seoDescription: b.seo_description || b.seoDescription || undefined,
    seo_description: b.seo_description || b.seoDescription || undefined,
  };
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const statusFilter = url.searchParams.get('status')?.toLowerCase() || 'all';
  const categoryFilter = url.searchParams.get('category')?.toLowerCase() || 'all';
  const search = url.searchParams.get('search')?.toLowerCase() || '';

  let rawPosts: any[] = [];
  let stats = {
    total: 0,
    published: 0,
    drafts: 0,
    total_views: 0
  };

  // 1. Try SU_AI_Backend FastAPI endpoint first
  try {
    const backendRes = await getBackendAdminBlogs({
      status: statusFilter,
      category: categoryFilter,
      search: search
    });
    if (backendRes?.posts && Array.isArray(backendRes.posts)) {
      rawPosts = backendRes.posts;
      if (backendRes.stats) {
        stats = backendRes.stats;
      }
    }
  } catch (err) {
    console.error('Backend blogs fetch error:', err);
  }

  // 2. Fallback to Direct MongoDB Atlas Fetch only if SU_AI_Backend returned nothing
  if (rawPosts.length === 0) {
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        let query: any = {};
        if (statusFilter !== 'all') {
          query.published = statusFilter === 'published';
        }
        if (categoryFilter !== 'all') {
          query.category = { $regex: new RegExp(`^${categoryFilter}$`, 'i') };
        }
        if (search) {
          query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { excerpt: { $regex: search, $options: 'i' } },
            { author: { $regex: search, $options: 'i' } }
          ];
        }

        const docs = await mongoDb.collection('blogs').find(query).sort({ created_at: -1 }).toArray();
        if (Array.isArray(docs) && docs.length > 0) {
          rawPosts = docs;

          // Calculate global stats
          const total = await mongoDb.collection('blogs').countDocuments({});
          const published = await mongoDb.collection('blogs').countDocuments({ published: true });
          const drafts = await mongoDb.collection('blogs').countDocuments({ published: false });
          const viewsRes = await mongoDb.collection('blogs').aggregate([{ $group: { _id: null, sum: { $sum: '$views' } } }]).toArray();
          const total_views = viewsRes[0]?.sum || 0;

          stats = { total, published, drafts, total_views };
        }
      }
    } catch (err) {
      console.error('Direct MongoDB blog fetch error:', err);
    }
  }

  // 3. Fallback to in-memory local DB
  if (rawPosts.length === 0) {
    const localPosts = db.getBlogPosts();
    rawPosts = localPosts;
    stats = {
      total: localPosts.length,
      published: localPosts.filter((p) => p.published).length,
      drafts: localPosts.filter((p) => !p.published).length,
      total_views: localPosts.reduce((acc, p) => acc + (p.views || 0), 0)
    };
  }

  const posts = rawPosts.map(cleanMongoBlog);
  const pageParam = request.nextUrl.searchParams.get('page');
  const limitParam = request.nextUrl.searchParams.get('limit');
  const total = posts.length;

  if (pageParam || limitParam) {
    const page = Math.max(1, Number(pageParam || 1));
    const limit = Math.max(1, Math.min(200, Number(limitParam || 9)));
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    return NextResponse.json({
      posts: posts.slice(start, start + limit),
      stats,
      total,
      page: safePage,
      limit,
      totalPages
    });
  }

  return NextResponse.json({
    posts,
    stats,
    total
  });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  try {
    const body = await request.json();
    const {
      title,
      slug,
      excerpt,
      content,
      category,
      coverImage,
      cover_image,
      author,
      authorRole,
      author_role,
      readTime,
      read_time,
      published,
      featured,
      tags,
      seoTitle,
      seo_title,
      seoDescription,
      seo_description
    } = body;

    if (!title || !excerpt || !content) {
      return NextResponse.json({ error: 'Title, excerpt, and content are required' }, { status: 400 });
    }

    const postSlug =
      slug?.trim() ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

    const now = new Date();
    const blogDoc = {
      title,
      slug: postSlug,
      excerpt,
      content,
      category: category || 'Business Growth',
      cover_image: cover_image || coverImage || 'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=1200&auto=format&fit=crop&q=80',
      author: author || admin?.name || 'DhandaGrow Editorial',
      author_role: author_role || authorRole || 'Growth Specialist',
      read_time: read_time || readTime || '5 min read',
      published: published !== false,
      featured: Boolean(featured),
      tags: Array.isArray(tags) ? tags : (typeof tags === 'string' ? tags.split(',').map((t: string) => t.trim()) : []),
      seo_title: seo_title || seoTitle || title,
      seo_description: seo_description || seoDescription || excerpt,
      views: 0,
      likes: 0,
      created_at: now,
      updated_at: now
    };

    let insertedId = `blog-${Date.now()}`;
    let createdFromBackend: any = null;

    // 1. Try SU_AI_Backend first (which writes to MongoDB `blogs` collection)
    try {
      createdFromBackend = await createBackendBlog(blogDoc);
      if (createdFromBackend) {
        const b = createdFromBackend.post || createdFromBackend;
        if (b?._id || b?.id) {
          insertedId = String(b._id || b.id);
        }
      }
    } catch (backendErr) {
      console.error('Backend blog create error:', backendErr);
    }

    // 2. Fallback to direct MongoDB insertion ONLY if SU_AI_Backend did not create it
    if (!createdFromBackend) {
      try {
        const mongoDb = await getMongoDb();
        if (mongoDb) {
          const res = await mongoDb.collection('blogs').insertOne(blogDoc);
          insertedId = String(res.insertedId);
        }
      } catch (dbErr) {
        console.error('Direct MongoDB blog insert error:', dbErr);
      }
    }

    // 3. Keep in-memory sync
    db.addBlogPost({
      title,
      slug: postSlug,
      excerpt,
      content,
      category: blogDoc.category,
      author: blogDoc.author,
      readTime: blogDoc.read_time,
      published: blogDoc.published
    });

    logAuditEvent(
      admin?.name || 'Admin',
      admin?.email || 'admin@dhandagrow.com',
      `Created Blog Post: ${title}`,
      'SETTINGS',
      'INFO',
      request.headers.get('x-forwarded-for') || '127.0.0.1',
      request.headers.get('user-agent') || 'Browser'
    );

    await createAdminNotification({
      title: blogDoc.published ? 'New Blog Article Published' : 'New Blog Draft Saved',
      message: `"${title}" (${blogDoc.category}) by ${blogDoc.author}.`,
      type: 'info',
      category: 'Blog',
      actionUrl: '/dashboard/blog'
    });

    return NextResponse.json(
      {
        success: true,
        post: cleanMongoBlog({ _id: insertedId, ...blogDoc })
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Create blog failed:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  try {
    const body = await request.json();
    const { id, ...updateFields } = body;

    if (!id) {
      return NextResponse.json({ error: 'Blog post ID is required' }, { status: 400 });
    }

    const now = new Date();
    const sanitizedFields: any = {
      updated_at: now
    };

    if (updateFields.title) sanitizedFields.title = updateFields.title;
    if (updateFields.slug) sanitizedFields.slug = updateFields.slug;
    if (updateFields.category) sanitizedFields.category = updateFields.category;
    if (updateFields.excerpt) sanitizedFields.excerpt = updateFields.excerpt;
    if (updateFields.content) sanitizedFields.content = updateFields.content;
    if (updateFields.coverImage || updateFields.cover_image) {
      sanitizedFields.cover_image = updateFields.cover_image || updateFields.coverImage;
    }
    if (updateFields.author) sanitizedFields.author = updateFields.author;
    if (updateFields.authorRole || updateFields.author_role) {
      sanitizedFields.author_role = updateFields.author_role || updateFields.authorRole;
    }
    if (updateFields.readTime || updateFields.read_time) {
      sanitizedFields.read_time = updateFields.read_time || updateFields.readTime;
    }
    if (typeof updateFields.published === 'boolean') {
      sanitizedFields.published = updateFields.published;
    }
    if (typeof updateFields.featured === 'boolean') {
      sanitizedFields.featured = updateFields.featured;
    }
    if (Array.isArray(updateFields.tags)) {
      sanitizedFields.tags = updateFields.tags;
    }
    if (updateFields.seoTitle || updateFields.seo_title) {
      sanitizedFields.seo_title = updateFields.seo_title || updateFields.seoTitle;
    }
    if (updateFields.seoDescription || updateFields.seo_description) {
      sanitizedFields.seo_description = updateFields.seo_description || updateFields.seoDescription;
    }

    // 1. Direct MongoDB Atlas update
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        let query: any = { _id: id };
        if (ObjectId.isValid(id)) {
          query = { $or: [{ _id: new ObjectId(id) }, { _id: id }] };
        }
        await mongoDb.collection('blogs').updateOne(query, { $set: sanitizedFields });
      }
    } catch (err) {
      console.error('Direct MongoDB blog update error:', err);
    }

    // 2. SU_AI_Backend update
    try {
      await updateBackendBlog(id, sanitizedFields);
    } catch (backendErr) {
      console.error('Backend update blog error:', backendErr);
    }

    logAuditEvent(
      admin?.name || 'Admin',
      admin?.email || 'admin@dhandagrow.com',
      `Updated Blog Post ID: ${id}`,
      'SETTINGS',
      'INFO',
      request.headers.get('x-forwarded-for') || '127.0.0.1',
      request.headers.get('user-agent') || 'Browser'
    );

    return NextResponse.json({ success: true, message: 'Blog post updated successfully' });
  } catch (err: any) {
    console.error('Update blog error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Blog post ID is required' }, { status: 400 });

  let newPublishedStatus = true;

  // 1. Direct MongoDB Atlas Toggle
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      let query: any = { _id: id };
      if (ObjectId.isValid(id)) {
        query = { $or: [{ _id: new ObjectId(id) }, { _id: id }] };
      }
      const existing = await mongoDb.collection('blogs').findOne(query);
      if (existing) {
        newPublishedStatus = !Boolean(existing.published);
        await mongoDb.collection('blogs').updateOne(query, {
          $set: { published: newPublishedStatus, updated_at: new Date() }
        });
      }
    }
  } catch (err) {
    console.error('Direct MongoDB blog toggle error:', err);
  }

  // 2. Backend toggle
  try {
    const backendToggle = await toggleBackendBlogStatus(id);
    if (backendToggle && typeof backendToggle.published === 'boolean') {
      newPublishedStatus = backendToggle.published;
    }
  } catch (backendErr) {
    console.error('Backend blog toggle error:', backendErr);
  }

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Toggled Blog Publish Status ID: ${id} to ${newPublishedStatus ? 'Published' : 'Draft'}`,
    'SETTINGS',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({
    success: true,
    published: newPublishedStatus,
    message: `Blog status updated to ${newPublishedStatus ? 'Published' : 'Draft'}`
  });
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const url = new URL(request.url);
  const id = url.searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });

  // 1. Direct MongoDB Delete
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      let query: any = { _id: id };
      if (ObjectId.isValid(id)) {
        query = { $or: [{ _id: new ObjectId(id) }, { _id: id }] };
      }
      await mongoDb.collection('blogs').deleteOne(query);
    }
  } catch (err) {
    console.error('Direct MongoDB blog delete error:', err);
  }

  // 2. SU_AI_Backend Delete
  try {
    await deleteBackendBlog(id);
  } catch (backendErr) {
    console.error('Backend blog delete error:', backendErr);
  }

  // 3. In-memory local DB delete
  db.deleteBlogPost(id);

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Deleted Blog Post ID: ${id}`,
    'SETTINGS',
    'WARNING',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true, message: 'Post deleted successfully', id });
}
