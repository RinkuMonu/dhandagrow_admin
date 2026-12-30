import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import { fetchFromBackend } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const backendRes = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/campaigns${url.search}`
  );
  if (!backendRes.error && backendRes.data) {
    return NextResponse.json(backendRes.data);
  }

  const campaigns = db.getCampaigns();
  const totalReach = campaigns.reduce((acc, c) => acc + c.reach, 0);
  const totalClicks = campaigns.reduce((acc, c) => acc + c.clicks, 0);
  const totalConversions = campaigns.reduce((acc, c) => acc + c.conversions, 0);
  const totalSpend = campaigns.reduce((acc, c) => acc + c.spend, 0);

  return NextResponse.json({
    campaigns,
    summary: {
      totalReach,
      totalClicks,
      totalConversions,
      totalSpend,
      averageConversionRate: totalClicks > 0 ? ((totalConversions / totalClicks) * 100).toFixed(1) + '%' : '0%'
    }
  });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { businessName, title, platform, status, spend, startDate, endDate, tag, thumbnail } = body;

  if (!businessName || !title || !platform) {
    return NextResponse.json({ error: 'Business name, title, and platform are required' }, { status: 400 });
  }

  const backendRes = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/campaigns', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!backendRes.error && backendRes.data) {
    return NextResponse.json(backendRes.data, { status: 201 });
  }

  const campaign = db.addCampaign({
    businessName,
    title,
    platform,
    status: status || 'scheduled',
    spend: Number(spend) || 0,
    startDate: startDate || new Date().toISOString().split('T')[0],
    endDate: endDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    tag: tag || 'Promotion',
    thumbnail: thumbnail || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=160&auto=format&fit=crop&q=80'
  });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `New Campaign Created: ${title} (${platform})`,
    'SETTINGS',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true, campaign }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { id, ...updates } = body;

  if (!id) {
    return NextResponse.json({ error: 'Campaign ID is required' }, { status: 400 });
  }

  const backendRes = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/campaigns', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  if (!backendRes.error && backendRes.data) {
    return NextResponse.json(backendRes.data);
  }

  const updated = db.updateCampaign(id, updates);
  if (!updated) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
  }

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Campaign Updated: ${updated.title}`,
    'SETTINGS',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true, campaign: updated });
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const url = new URL(request.url);
  let id = url.searchParams.get('id');
  if (!id) {
    try {
      const body = await request.json();
      id = body?.id;
    } catch {
      // ignore empty body
    }
  }

  if (!id) {
    return NextResponse.json({ error: 'Campaign ID is required' }, { status: 400 });
  }

  // 1. Try SU_AI_Backend delete endpoints
  let deletedFromBackend = false;
  try {
    const resByQuery = await fetchFromBackend<Record<string, unknown>>(
      `/api/v1/admin/campaigns?id=${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
    if (!resByQuery.error) {
      deletedFromBackend = true;
    } else if (resByQuery.status === 404 || resByQuery.status === 405) {
      const resByPath = await fetchFromBackend<Record<string, unknown>>(
        `/api/v1/admin/campaigns/${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      );
      if (!resByPath.error) {
        deletedFromBackend = true;
      }
    }
  } catch (err) {
    console.error('Backend campaign delete error:', err);
  }

  // 2. Direct MongoDB delete fallback if backend did not delete
  let deletedFromMongo = false;
  if (!deletedFromBackend) {
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        const query = ObjectId.isValid(id)
          ? { $or: [{ _id: new ObjectId(id) }, { _id: id as any }, { id }] }
          : { $or: [{ _id: id as any }, { id }] };
        const res1 = await mongoDb.collection('campaigns').deleteOne(query);
        const res2 = await mongoDb.collection('festival_campaigns').deleteOne(query);
        deletedFromMongo = res1.deletedCount > 0 || res2.deletedCount > 0;
      }
    } catch (err) {
      console.error('Direct MongoDB campaign delete error:', err);
    }
  }

  // 3. In-memory fallback cleanup
  const deletedLocal = db.deleteCampaign(id);

  if (!deletedFromBackend && !deletedFromMongo && !deletedLocal) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
  }

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Deleted Campaign ID: ${id}`,
    'SETTINGS',
    'WARNING',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true, id, message: 'Campaign deleted successfully' });
}

