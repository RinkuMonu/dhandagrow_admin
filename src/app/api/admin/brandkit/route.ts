import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';
import { formatRelativeTime } from '@/lib/notifications';
import { fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

const DEFAULT_LOGO_URL =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=80';

function safeAssetUrl(val: unknown, fallback: string | null = null): string | null {
  if (typeof val !== 'string' || !val.trim()) return fallback;
  if (val.startsWith('data:image/') && val.length > 16000) return fallback;
  return val;
}

function mapMongoBrandKit(doc: any) {
  const id = String(doc._id || doc.id);
  const completion =
    typeof doc.completion_percentage === 'number'
      ? doc.completion_percentage
      : doc.brand_kit_completed
      ? 100
      : 40;

  let status: 'Complete' | 'In Progress' | 'Draft' = 'Draft';
  if (
    doc.status === 'Complete' ||
    doc.brand_kit_completed === true ||
    doc.brand_kit_status === 'completed' ||
    completion === 100
  ) {
    status = 'Complete';
  } else if (
    doc.status === 'In Progress' ||
    doc.brand_kit_status === 'in_progress' ||
    completion > 20
  ) {
    status = 'In Progress';
  }

  return {
    id,
    businessName: doc.businessName || doc.business_name || doc.brand_name || 'Untitled Business',
    userName: doc.userName || doc.owner_name || 'Account Owner',
    tradeName: doc.tradeName || doc.brand_name || doc.business_name || 'Brand',
    industry: doc.industry || doc.business_category || doc.business_type || 'Retail & Supermarket',
    tagline: doc.tagline || '',
    description: doc.description || doc.business_description || '',
    website: doc.website || '',
    contactEmail: doc.contactEmail || doc.contact_email || '',
    contactPhone: doc.contactPhone || doc.contact_phone || '',
    socialHandle: doc.socialHandle || doc.social_handle || '',
    completionPercentage: completion,
    stepsCompleted:
      typeof doc.stepsCompleted === 'number'
        ? doc.stepsCompleted
        : Math.max(1, Math.min(5, Math.round(completion / 20))),
    status,
    lastUpdated: doc.updated_at ? formatRelativeTime(doc.updated_at) : doc.lastUpdated || 'Recently',
    aiSynced: Boolean(doc.aiSynced ?? doc.brand_kit_completed ?? true),
    logoUrl: safeAssetUrl(doc.logoUrl || doc.logo_url, DEFAULT_LOGO_URL) as string,
    bannerUrl: safeAssetUrl(doc.bannerUrl, null),
    watermarkOpacity: typeof doc.watermarkOpacity === 'number' ? doc.watermarkOpacity : 30,
    colors: doc.colors || {
      primary: doc.primary_color || '#7d36fa',
      secondary: doc.secondary_color || '#f0449b',
      accent: doc.accent_color || '#fc9a5d',
      darkNeutral: '#081226',
      lightNeutral: '#f8fafc'
    },
    typography: doc.typography || {
      headingFont: doc.heading_font || doc.font || 'Outfit',
      bodyFont: doc.body_font || 'Inter'
    },
    slogans: Array.isArray(doc.slogans) ? doc.slogans : doc.tagline ? [doc.tagline] : [],
    toneOfVoice:
      doc.toneOfVoice ||
      doc.brand_voice ||
      (Array.isArray(doc.tones) && doc.tones.length > 0 ? doc.tones.join(', ') : 'Helpful & Trustworthy'),
    targetAudience: doc.targetAudience || doc.target_audience || doc.target_audience_summary || '',
    language: doc.language || 'Hinglish (Hindi + English)',
    pricePosition: doc.pricePosition || 'Mid-Tier Value',
    coverage: doc.coverage || doc.location_focus || 'Pan-India'
  };
}

function buildMongoPayload(body: any) {
  const requestedStatus =
    body?.status === 'Complete' || body?.status === 'In Progress' || body?.status === 'Draft'
      ? (body.status as 'Complete' | 'In Progress' | 'Draft')
      : null;

  const stepsCompleted =
    requestedStatus === 'Complete'
      ? 5
      : requestedStatus === 'Draft'
      ? 1
      : Math.max(1, Math.min(5, Number(body?.stepsCompleted) || 1));

  const completionPercentage =
    requestedStatus === 'Complete'
      ? 100
      : requestedStatus === 'Draft'
      ? 20
      : stepsCompleted === 5
      ? 100
      : Math.min(100, stepsCompleted * 20);

  const status =
    requestedStatus || (stepsCompleted === 5 ? 'Complete' : stepsCompleted <= 1 ? 'Draft' : 'In Progress');

  return {
    businessName: String(body?.businessName || '').trim(),
    business_name: String(body?.businessName || '').trim(),
    brand_name: String(body?.tradeName || body?.businessName || '').trim(),
    userName: String(body?.userName || 'Account Owner').trim(),
    tradeName: String(body?.tradeName || body?.businessName || '').trim(),
    industry: String(body?.industry || 'Retail & Supermarket').trim(),
    business_category: String(body?.industry || 'Retail & Supermarket').trim(),
    tagline: String(body?.tagline || '').trim(),
    description: String(body?.description || '').trim(),
    business_description: String(body?.description || '').trim(),
    website: String(body?.website || '').trim(),
    contactEmail: String(body?.contactEmail || '').trim(),
    contactPhone: String(body?.contactPhone || '').trim(),
    socialHandle: String(body?.socialHandle || '').trim(),
    completion_percentage: completionPercentage,
    stepsCompleted,
    status,
    brand_kit_status: status === 'Complete' ? 'completed' : 'in_progress',
    brand_kit_completed: status === 'Complete',
    aiSynced: Boolean(body?.aiSynced ?? true),
    logoUrl: String(body?.logoUrl || '').trim(),
    logo_url: String(body?.logoUrl || '').trim(),
    bannerUrl: String(body?.bannerUrl || '').trim() || null,
    watermarkOpacity: Number(body?.watermarkOpacity ?? 30),
    colors: body?.colors || {
      primary: '#7d36fa',
      secondary: '#f0449b',
      accent: '#fc9a5d',
      darkNeutral: '#081226',
      lightNeutral: '#f8fafc'
    },
    primary_color: body?.colors?.primary || '#7d36fa',
    secondary_color: body?.colors?.secondary || '#f0449b',
    accent_color: body?.colors?.accent || '#fc9a5d',
    typography: body?.typography || { headingFont: 'Outfit', bodyFont: 'Inter' },
    heading_font: body?.typography?.headingFont || 'Outfit',
    body_font: body?.typography?.bodyFont || 'Inter',
    slogans: Array.isArray(body?.slogans) ? body.slogans : [],
    toneOfVoice: String(body?.toneOfVoice || 'Helpful & Trustworthy').trim(),
    brand_voice: String(body?.toneOfVoice || 'Helpful & Trustworthy').trim(),
    targetAudience: String(body?.targetAudience || '').trim(),
    target_audience: String(body?.targetAudience || '').trim(),
    language: String(body?.language || 'Hinglish (Hindi + English)').trim(),
    pricePosition: String(body?.pricePosition || 'Mid-Tier Value').trim(),
    coverage: String(body?.coverage || 'Pan-India').trim(),
    updated_at: new Date()
  };
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const backendRes = await fetchFromBackend<any>(`/api/v1/admin/brand-kits${url.search}`);
  if (!backendRes.error && Array.isArray(backendRes.data?.brandKits)) {
    return NextResponse.json({
      brandKits: backendRes.data.brandKits.map(mapMongoBrandKit),
      total: backendRes.data.total ?? backendRes.data.brandKits.length,
      page: backendRes.data.page ?? 1,
      limit: backendRes.data.limit ?? backendRes.data.brandKits.length,
      totalPages: backendRes.data.totalPages ?? 1,
      stats: backendRes.data.stats,
      source: 'su_ai_backend'
    });
  }

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ brandKits: [], source: 'fallback' });
    }

    const docs = await mongoDb
      .collection('brand_kits')
      .find({})
      .sort({ updated_at: -1, created_at: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json({
      brandKits: docs.map(mapMongoBrandKit),
      total: docs.length,
      source: 'mongodb'
    });
  } catch (err: any) {
    console.error('Error fetching brand kits:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to fetch brand kits' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  if (!String(body?.businessName || '').trim()) {
    return NextResponse.json({ error: 'Business Name is required' }, { status: 400 });
  }

  try {
    const mongoPayload = {
      ...buildMongoPayload(body),
      business_id: String(body?.business_id || `admin-bk-${Date.now()}`),
    };

    const backendRes = await fetchFromBackend<any>('/api/v1/admin/brand-kits', {
      method: 'POST',
      body: JSON.stringify(mongoPayload),
    });
    if (!backendRes.error && backendRes.data?.brandKit) {
      return NextResponse.json(
        { brandKit: mapMongoBrandKit(backendRes.data.brandKit) },
        { status: 201 }
      );
    }

    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    const doc = {
      ...mongoPayload,
      created_at: new Date()
    };

    const result = await mongoDb.collection('brand_kits').insertOne(doc);
    return NextResponse.json(
      { brandKit: mapMongoBrandKit({ ...doc, _id: result.insertedId }) },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Error creating brand kit:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to create brand kit' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const id = String(body?.id || '').trim();
  if (!id) {
    return NextResponse.json({ error: 'Brand Kit ID is required' }, { status: 400 });
  }

  try {
    const updateFields = buildMongoPayload(body);

    const backendRes = await fetchFromBackend<any>('/api/v1/admin/brand-kits', {
      method: 'PATCH',
      body: JSON.stringify({ ...updateFields, id }),
    });
    if (!backendRes.error && backendRes.data?.brandKit) {
      return NextResponse.json({
        brandKit: mapMongoBrandKit(backendRes.data.brandKit)
      });
    }

    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    const col = mongoDb.collection('brand_kits');
    const idQuery: any = ObjectId.isValid(id)
      ? { $or: [{ _id: new ObjectId(id) }, { _id: id }, { id }] }
      : { $or: [{ _id: id }, { id }] };

    const existing = await col.findOne(idQuery);

    if (!existing) {
      // Upsert if editing a seeded item for the first time
      const newDoc = { ...updateFields, id, created_at: new Date() };
      const res = await col.insertOne(newDoc);
      return NextResponse.json({
        brandKit: mapMongoBrandKit({ ...newDoc, _id: res.insertedId })
      });
    }

    await col.updateOne({ _id: existing._id }, { $set: updateFields });
    const updated = await col.findOne({ _id: existing._id });
    return NextResponse.json({
      brandKit: mapMongoBrandKit(updated || { ...existing, ...updateFields })
    });
  } catch (err: any) {
    console.error('Error updating brand kit:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to update brand kit' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = new URL(request.url).searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ error: 'Brand Kit ID is required' }, { status: 400 });
  }

  try {
    const backendRes = await fetchFromBackend<any>(
      `/api/v1/admin/brand-kits?id=${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
    if (!backendRes.error && backendRes.data?.deleted) {
      return NextResponse.json({ deleted: true, id });
    }

    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    const col = mongoDb.collection('brand_kits');
    const idQuery: any = ObjectId.isValid(id)
      ? { $or: [{ _id: new ObjectId(id) }, { _id: id }, { id }] }
      : { $or: [{ _id: id }, { id }] };

    await col.deleteOne(idQuery);
    return NextResponse.json({ deleted: true, id });
  } catch (err: any) {
    console.error('Error deleting brand kit:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to delete brand kit' },
      { status: 500 }
    );
  }
}
