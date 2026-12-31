import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';

export const dynamic = 'force-dynamic';

function fmtFollowers(val: any): string {
  if (typeof val === 'string' && val.trim()) return val.trim();
  const n = Number(val || 0);
  if (Number.isNaN(n) || n <= 0) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.round(n));
}

function normPlatform(val: any): 'Instagram' | 'YouTube' | 'LinkedIn' | 'WhatsApp' {
  const v = String(val || 'Instagram').toLowerCase();
  if (v.includes('youtube')) return 'YouTube';
  if (v.includes('linkedin')) return 'LinkedIn';
  if (v.includes('whatsapp')) return 'WhatsApp';
  return 'Instagram';
}

function normCategory(val: any): string {
  const v = String(val || '').toLowerCase();
  if (v.includes('retail') || v.includes('dukan') || v.includes('fashion')) return 'Retail & Dukan';
  if (v.includes('ecom') || v.includes('e-com') || v.includes('shop')) return 'E-commerce';
  if (v.includes('food') || v.includes('cafe') || v.includes('restaur')) return 'Food & Cafe';
  if (v.includes('tech') || v.includes('ai') || v.includes('soft')) return 'Tech & AI';
  return 'Local Business';
}

function normStatus(val: any): 'Active' | 'Negotiation' | 'Outreach' | 'Completed' {
  const s = String(val || 'Active').toLowerCase();
  if (s.includes('outreach') || s.includes('pending')) return 'Outreach';
  if (s.includes('negot')) return 'Negotiation';
  if (s.includes('complet')) return 'Completed';
  return 'Active';
}

function parseFollowersNum(val: any): number {
  const s = String(val || '0').trim().toUpperCase().replace(/,/g, '');
  const n = parseFloat(s);
  if (Number.isNaN(n)) return 0;
  if (s.endsWith('M')) return Math.round(n * 1_000_000);
  if (s.endsWith('K')) return Math.round(n * 1_000);
  return Math.round(n);
}

function buildIdQuery(infId: string): Record<string, any> {
  if (ObjectId.isValid(infId)) {
    return { $or: [{ id: infId }, { _id: new ObjectId(infId) }] };
  }
  return { id: infId };
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const res = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/influencers${url.search}`
  );
  if (!res.error && res.data) {
    return NextResponse.json(res.data);
  }

  // MongoDB fallback when SU_AI_Backend is unreachable
  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json(
        { error: res.error || 'Database unavailable' },
        { status: res.status || 503 }
      );
    }

    const [profiles, hiringReqs, agreements, payments, connections] = await Promise.all([
      mongoDb.collection('influencer_profiles').find({}).sort({ created_at: -1 }).limit(200).toArray(),
      mongoDb
        .collection('hiring_requests')
        .find({}, { projection: { hiring_request_id: 1, influencer_id: 1, influencer_user_id: 1 } })
        .toArray(),
      mongoDb.collection('marketplace_agreements').find({}).toArray(),
      mongoDb.collection('marketplace_payments').find({}).toArray(),
      mongoDb.collection('influencer_social_connections').find({}).toArray(),
    ]);

    const hrToUid: Record<string, string> = {};
    for (const hr of hiringReqs as any[]) {
      const hid = String(hr.hiring_request_id || '');
      const iuid = String(hr.influencer_user_id || hr.influencer_id || '');
      if (hid && iuid) hrToUid[hid] = iuid;
    }

    const dealsByUid: Record<string, number> = {};
    for (const ag of agreements as any[]) {
      const uid = String(
        ag.influencer_id || ag.creator_id || ag.user_id || hrToUid[String(ag.hiring_request_id || '')] || ''
      );
      if (uid) dealsByUid[uid] = (dealsByUid[uid] || 0) + 1;
    }

    const revByUid: Record<string, number> = {};
    for (const pay of payments as any[]) {
      const uid = String(
        pay.influencer_id || pay.creator_id || pay.payee_id || hrToUid[String(pay.hiring_request_id || '')] || ''
      );
      const amt = Number(pay.amount_inr || pay.amount) || 0;
      if (uid) revByUid[uid] = (revByUid[uid] || 0) + amt;
    }

    const platByUid: Record<string, string> = {};
    for (const conn of connections as any[]) {
      const uid = String(conn.user_id || conn.influencer_id || '');
      if (uid && conn.platform) platByUid[uid] = String(conn.platform);
    }

    let items = (profiles as any[]).map((p, idx) => {
      const uid = String(p.user_id || '');
      const rawHandle = String(p.handle || p.username || `creator_${idx + 1}`).trim();
      const handle = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;
      let engVal = p.engagementRate;
      if (engVal == null) {
        const engRaw = Number(p.engagement_rate) || 0;
        engVal = engRaw > 0 ? `${engRaw.toFixed(1)}%` : '0%';
      }
      const dealsClosed = Number(p.dealsClosed ?? dealsByUid[uid] ?? 0);
      const revNum = revByUid[uid] || 0;
      const revenueGenerated = String(p.revenueGenerated || (revNum > 0 ? `₹${Math.round(revNum).toLocaleString('en-IN')}` : '₹0'));

      return {
        id: String(p.id || p._id || `inf-${idx + 1}`),
        name: String(p.fullName || p.name || 'Creator'),
        handle,
        platform: normPlatform(p.platform || platByUid[uid]),
        category: normCategory(p.category || p.niche),
        followers: fmtFollowers(p.followers ?? p.follower_count),
        engagementRate: String(engVal),
        location: String(p.location || 'India'),
        status: normStatus(p.status),
        dealsClosed,
        revenueGenerated,
        contactEmail: String(p.contactEmail || p.email || 'creator@dhandagrow.com'),
        contactPhone: String(p.contactPhone || p.phone || '+91 98000 00000'),
      };
    });

    const totalCreatorsAll = items.length;
    const activeCountAll = items.filter((i) => i.status === 'Active').length;
    const totalReachNum = items.reduce((sum, x) => sum + parseFollowersNum(x.followers), 0);
    const totalRevNum = (payments as any[]).reduce(
      (sum, p) => sum + (Number(p.amount_inr || p.amount) || 0),
      0
    );
    const reachStr =
      totalReachNum >= 1_000_000
        ? `${(totalReachNum / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`
        : totalReachNum >= 1_000
        ? `${(totalReachNum / 1_000).toFixed(1).replace(/\.0$/, '')}K`
        : totalReachNum.toLocaleString('en-IN');
    const revStrSum =
      totalRevNum >= 100_000
        ? `₹${(totalRevNum / 100_000).toFixed(1)} Lakhs`
        : `₹${Math.round(totalRevNum).toLocaleString('en-IN')}`;

    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const platform = (url.searchParams.get('platform') || '').trim().toLowerCase();
    const status = (url.searchParams.get('status') || '').trim().toLowerCase();

    if (platform && platform !== 'all') {
      items = items.filter((i) => i.platform.toLowerCase() === platform);
    }
    if (status && status !== 'all') {
      items = items.filter((i) => i.status.toLowerCase() === status);
    }
    if (search) {
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(search) ||
          i.handle.toLowerCase().includes(search) ||
          i.location.toLowerCase().includes(search) ||
          i.category.toLowerCase().includes(search)
      );
    }

    const total = items.length;
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
    const limit = Math.max(1, parseInt(url.searchParams.get('limit') || '9', 10) || 9);
    const startIdx = (page - 1) * limit;
    const paged = items.slice(startIdx, startIdx + limit);

    return NextResponse.json({
      influencers: paged,
      total,
      page,
      limit,
      summary: {
        totalCreators: totalCreatorsAll,
        activeCount: activeCountAll,
        audienceReach: reachStr,
        attributedRevenue: revStrSum,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to fetch influencers' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/influencers', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!res.error && res.data) {
    return NextResponse.json(res.data, { status: 201 });
  }

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: res.error || 'Database unavailable' }, { status: 503 });
    }
    const name = String(body.name || '').trim();
    if (!name) return NextResponse.json({ error: 'Creator name is required' }, { status: 400 });

    const now = new Date();
    const infId = `inf-${Date.now()}`;
    const rawHandle = String(body.handle || 'creator').trim();
    const handle = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;

    const doc = {
      id: infId,
      fullName: name,
      username: handle.replace(/^@/, ''),
      handle,
      platform: String(body.platform || 'Instagram'),
      category: String(body.category || 'Local Business'),
      followers: String(body.followers || '150K'),
      engagementRate: String(body.engagementRate || '5.2%'),
      location: String(body.location || 'India'),
      status: String(body.status || 'Outreach'),
      dealsClosed: 0,
      revenueGenerated: '₹0',
      email: String(body.contactEmail || 'creator@domain.com'),
      phone: String(body.contactPhone || '+91 98765 43210'),
      created_at: now,
      updated_at: now,
    };

    await mongoDb.collection('influencer_profiles').insertOne({ ...doc });
    return NextResponse.json(
      {
        success: true,
        influencer: {
          id: infId,
          name,
          handle,
          platform: doc.platform,
          category: doc.category,
          followers: doc.followers,
          engagementRate: doc.engagementRate,
          location: doc.location,
          status: doc.status,
          dealsClosed: 0,
          revenueGenerated: '₹0',
          contactEmail: doc.email,
          contactPhone: doc.phone,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to create influencer' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/influencers', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  if (!res.error && res.data) {
    return NextResponse.json(res.data);
  }

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: res.error || 'Database unavailable' }, { status: 503 });
    }
    const infId = String(body.id || '').trim();
    if (!infId) return NextResponse.json({ error: 'Influencer ID is required' }, { status: 400 });

    const updateFields: Record<string, any> = { updated_at: new Date() };
    if (body.status !== undefined) updateFields.status = String(body.status);
    if (body.name !== undefined) {
      updateFields.fullName = String(body.name).trim();
      updateFields.name = String(body.name).trim();
    }
    if (body.handle !== undefined) {
      const rawH = String(body.handle).trim();
      const h = rawH.startsWith('@') ? rawH : `@${rawH}`;
      updateFields.handle = h;
      updateFields.username = h.replace(/^@/, '');
    }
    if (body.platform !== undefined) updateFields.platform = String(body.platform);
    if (body.category !== undefined) updateFields.category = String(body.category);
    if (body.followers !== undefined) updateFields.followers = String(body.followers);
    if (body.engagementRate !== undefined) updateFields.engagementRate = String(body.engagementRate);
    if (body.location !== undefined) updateFields.location = String(body.location);
    if (body.contactEmail !== undefined) {
      updateFields.contactEmail = String(body.contactEmail);
      updateFields.email = String(body.contactEmail);
    }
    if (body.contactPhone !== undefined) {
      updateFields.contactPhone = String(body.contactPhone);
      updateFields.phone = String(body.contactPhone);
    }

    const upd = await mongoDb
      .collection('influencer_profiles')
      .updateOne(buildIdQuery(infId), { $set: updateFields });
    if (upd.matchedCount === 0) {
      return NextResponse.json({ error: 'Influencer not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to update influencer' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const infId = (url.searchParams.get('id') || '').trim();
  if (!infId) {
    return NextResponse.json({ error: 'Influencer ID is required' }, { status: 400 });
  }

  const res = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/influencers?id=${encodeURIComponent(infId)}`,
    { method: 'DELETE' }
  );
  if (!res.error && res.data) {
    return NextResponse.json(res.data);
  }

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: res.error || 'Database unavailable' }, { status: 503 });
    }
    const del = await mongoDb.collection('influencer_profiles').deleteOne(buildIdQuery(infId));
    if (del.deletedCount === 0) {
      return NextResponse.json({ error: 'Influencer not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, id: infId });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to delete influencer' }, { status: 500 });
  }
}
