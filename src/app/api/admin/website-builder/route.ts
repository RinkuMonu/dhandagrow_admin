import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';

export const dynamic = 'force-dynamic';

function fmtDt(raw: any): string {
  if (raw instanceof Date) {
    return raw.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  if (typeof raw === 'string' && raw.trim()) {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    }
    return raw.slice(0, 10);
  }
  return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function mapIndustry(raw: any): string {
  const v = String(raw || '').toLowerCase();
  if (v.includes('fashion') || v.includes('cloth') || v.includes('apparel') || v.includes('saree')) return 'Fashion & Apparel';
  if (v.includes('food') || v.includes('dining') || v.includes('cafe') || v.includes('restaur')) return 'Food & Dining';
  if (v.includes('jewel') || v.includes('gold') || v.includes('luxury')) return 'Jewellery & Luxury';
  if (v.includes('electr') || v.includes('mobile') || v.includes('tech')) return 'Electronics';
  if (v.includes('organic')) return 'Organic & Grocery';
  if (v.includes('retail') || v.includes('grocery') || v.includes('mart')) return 'Retail & Grocery';
  return 'Services';
}

function mapStatus(raw: any): 'Live' | 'Draft' | 'Maintenance' | 'Suspended' | 'Deploying' {
  const s = String(raw || 'Live').toLowerCase();
  if (s.includes('draft')) return 'Draft';
  if (s.includes('maint')) return 'Maintenance';
  if (s.includes('suspend')) return 'Suspended';
  if (s.includes('deploy')) return 'Deploying';
  return 'Live';
}

function parseVisitors(val: any): number {
  if (val == null) return 0;
  if (typeof val === 'number') return Math.max(0, Math.round(val));
  const s = String(val).trim().toUpperCase().replace(/,/g, '');
  const n = parseFloat(s);
  if (Number.isNaN(n)) return 0;
  if (s.endsWith('M')) return Math.round(n * 1_000_000);
  if (s.endsWith('K')) return Math.round(n * 1_000);
  return Math.max(0, Math.round(n));
}

function fmtVisitors(num: number): string {
  if (num <= 0) return '0';
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return num.toLocaleString('en-IN');
}

function buildIdQuery(siteId: string): Record<string, any> {
  if (ObjectId.isValid(siteId)) {
    return { $or: [{ id: siteId }, { _id: new ObjectId(siteId) }] };
  }
  return { id: siteId };
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const res = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/website-builder${url.search}`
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

    const singleId = (url.searchParams.get('id') || '').trim();
    if (singleId) {
      const proj: any = await mongoDb.collection('website_projects').findOne(buildIdQuery(singleId));
      if (!proj) {
        return NextResponse.json({ error: 'Website project not found' }, { status: 404 });
      }
      const wdata = proj.website_data && typeof proj.website_data === 'object' ? proj.website_data : {};
      const pages = Array.isArray(proj.pages)
        ? proj.pages
        : Array.isArray(wdata.pages)
        ? wdata.pages
        : [];
      const theme =
        proj.theme && typeof proj.theme === 'object'
          ? proj.theme
          : wdata.theme && typeof wdata.theme === 'object'
          ? wdata.theme
          : {};
      return NextResponse.json({
        success: true,
        site: {
          id: String(proj.id || proj._id),
          business_name: proj.business_name || wdata.business_name || 'Storefront',
          business_category: proj.business_category || proj.industry || wdata.business_category || '',
          template_id: proj.template_id || wdata.template_id || '',
          template_name: proj.template_name || wdata.template_name || '',
          language: proj.language || wdata.language || 'en',
          status: proj.status || 'draft',
          logo: proj.logo || wdata.logo || null,
          theme,
          pages,
          subdomain: proj.subdomain || null,
          custom_domain: proj.custom_domain || null,
        },
      });
    }

    const [projects, usersDocs] = await Promise.all([
      mongoDb.collection('website_projects').find({}).sort({ created_at: -1 }).limit(200).toArray(),
      mongoDb
        .collection('users')
        .find({}, { projection: { email: 1, name: 1, full_name: 1, business_name: 1, avatar: 1, phone: 1 } })
        .toArray(),
    ]);

    const usersById: Record<string, any> = {};
    for (const u of usersDocs as any[]) {
      if (u._id) usersById[String(u._id)] = u;
    }

    const defaultThumb =
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80';
    const monthCutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    let recent30dCount = 0;
    let totalTrafficNum = 0;

    const websites = (projects as any[]).map((p, idx) => {
      const uid = String(p.user_id || '');
      const userDoc = usersById[uid] || {};
      const userName = String(userDoc.full_name || userDoc.name || 'Business Owner');
      const bizName = String(p.business_name || userDoc.business_name || `${userName} Store`);
      const wdata = p.website_data && typeof p.website_data === 'object' ? p.website_data : {};
      const pages: any[] = Array.isArray(p.pages)
        ? p.pages
        : Array.isArray(wdata.pages)
        ? wdata.pages
        : [];

      let hero: any = null;
      const previewItems: Array<{ title: string; subtitle: string; price: string; tag: string; imageUrl: string }> = [];
      const pageNames: string[] = [];

      for (const pg of pages) {
        if (!pg || typeof pg !== 'object') continue;
        const pgName = String(pg.name || pg.title || '').trim();
        if (pgName) pageNames.push(pgName);
        const secs: any[] = Array.isArray(pg.sections) ? pg.sections : [];
        for (const sec of secs) {
          if (!sec || typeof sec !== 'object') continue;
          const sType = String(sec.type || '').toLowerCase();
          if (sType === 'hero' && !hero) hero = sec;
          if ((sType === 'products' || sType === 'services' || sType === 'features') && Array.isArray(sec.items)) {
            for (const it of sec.items) {
              if (previewItems.length >= 6) break;
              if (it && typeof it === 'object') {
                previewItems.push({
                  title: String(it.title || it.name || 'Featured Offering'),
                  subtitle: String(it.description || it.subtitle || ''),
                  price: String(it.price || ''),
                  tag: String(it.badge || it.tag || sType),
                  imageUrl: String(it.image_url || ''),
                });
              }
            }
          }
        }
      }

      if (!hero && pages[0]?.sections?.[0]) {
        hero = pages[0].sections[0];
      }

      const storeTitle = String(p.store_title || hero?.title || `${bizName} Storefront`);
      const tagline = String(p.tagline || hero?.subtitle || 'Modern AI-Powered Storefront');
      const slug =
        bizName
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '')
          .replace(/^-+|-+$/g, '') || `store-${idx + 1}`;
      const subdomain = String(p.subdomain || `${slug}.dhandagrow.site`);
      const theme =
        p.theme && typeof p.theme === 'object'
          ? p.theme
          : wdata.theme && typeof wdata.theme === 'object'
          ? wdata.theme
          : {};
      const visNum = parseVisitors(p.monthly_visitors);
      totalTrafficNum += visNum;

      if (p.created_at) {
        const dtC = new Date(p.created_at);
        if (!Number.isNaN(dtC.getTime()) && dtC >= monthCutoff) recent30dCount += 1;
      }

      return {
        id: String(p.id || p._id || `ws-${idx + 1}`),
        businessName: bizName,
        userName,
        userAvatar: String(
          userDoc.avatar ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=7d36fa&color=fff`
        ),
        storeTitle,
        tagline,
        subdomain,
        customDomain: p.custom_domain || undefined,
        hasSSL: p.has_ssl !== false,
        industry: mapIndustry(p.industry || p.business_category || wdata.business_category || bizName),
        templateName: String(p.template_name || p.template_id || wdata.template_name || 'Modern Storefront'),
        themeColor: String(theme.primary || p.theme_color || '#7d36fa'),
        thumbnailUrl: String(hero?.image_url || p.thumbnail_url || defaultThumb),
        pagesCount: Math.max(1, pages.length),
        pageNames: pageNames.slice(0, 6),
        previewItems: previewItems.slice(0, 6),
        monthlyVisitors: fmtVisitors(visNum),
        totalOrders: Number(p.total_orders) || 0,
        whatsAppNumber: String(p.whatsapp_number || userDoc.phone || '+91 98000 00000'),
        status: mapStatus(p.status),
        createdAt: fmtDt(p.created_at),
        lastUpdated: fmtDt(p.updated_at || p.created_at),
      };
    });

    const stats = {
      totalWebsites: websites.length,
      liveCount: websites.filter((w) => w.status === 'Live').length,
      draftCount: websites.filter((w) => w.status === 'Draft').length,
      customDomainCount: websites.filter((w) => Boolean(w.customDomain)).length,
      sslCount: websites.filter((w) => w.hasSSL).length,
      totalOrders: websites.reduce((s, w) => s + w.totalOrders, 0),
      totalTraffic: fmtVisitors(totalTrafficNum),
      recent30dCount,
      industries: Array.from(new Set(websites.map((w) => w.industry))).sort(),
    };

    const statusParam = url.searchParams.get('status');
    const industryParam = url.searchParams.get('industry');
    const searchParam = (url.searchParams.get('search') || '').trim().toLowerCase();

    let filtered = websites;
    if (statusParam && statusParam !== 'All') {
      filtered = filtered.filter((w) => w.status === statusParam);
    }
    if (industryParam && industryParam !== 'All') {
      filtered = filtered.filter((w) => w.industry === industryParam);
    }
    if (searchParam) {
      filtered = filtered.filter(
        (w) =>
          w.storeTitle.toLowerCase().includes(searchParam) ||
          w.businessName.toLowerCase().includes(searchParam) ||
          w.subdomain.toLowerCase().includes(searchParam) ||
          String(w.customDomain || '').toLowerCase().includes(searchParam) ||
          w.userName.toLowerCase().includes(searchParam)
      );
    }

    const total = filtered.length;
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
    const limit = Math.max(1, parseInt(url.searchParams.get('limit') || '8', 10) || 8);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const pagedWebsites = filtered.slice(startIdx, startIdx + limit);

    return NextResponse.json({
      websites: pagedWebsites,
      total,
      page: safePage,
      limit,
      totalPages,
      stats,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to fetch websites' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/website-builder', {
    method: 'POST',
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
    const storeTitle = String(body.storeTitle || '').trim();
    const subdomain = String(body.subdomain || '').trim();
    if (!storeTitle || !subdomain) {
      return NextResponse.json({ error: 'storeTitle and subdomain are required' }, { status: 400 });
    }
    const bizName = String(body.businessName || 'DhandaGrow Store').trim();
    const siteId = `ws-${Date.now()}`;
    const now = new Date();
    const doc = {
      id: siteId,
      business_name: bizName,
      store_title: storeTitle,
      tagline: String(body.tagline || 'Modern AI-Powered Storefront'),
      subdomain,
      custom_domain: body.customDomain || null,
      has_ssl: true,
      industry: String(body.industry || 'Retail & Grocery'),
      template_name: String(body.templateName || 'Modern Storefront'),
      theme_color: String(body.themeColor || '#7d36fa'),
      thumbnail_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80',
      status: String(body.status || 'Live'),
      pages: [{ name: 'Home', sections: [{ type: 'hero', title: storeTitle }] }],
      created_at: now,
      updated_at: now,
    };
    await mongoDb.collection('website_projects').insertOne({ ...doc });
    return NextResponse.json({
      success: true,
      website: {
        id: siteId,
        businessName: bizName,
        userName: 'Super Admin',
        storeTitle,
        tagline: doc.tagline,
        subdomain,
        customDomain: doc.custom_domain || undefined,
        hasSSL: true,
        industry: doc.industry,
        templateName: doc.template_name,
        themeColor: doc.theme_color,
        thumbnailUrl: doc.thumbnail_url,
        pagesCount: 1,
        pageNames: ['Home'],
        previewItems: [],
        monthlyVisitors: '0',
        totalOrders: 0,
        whatsAppNumber: '+91 98000 00000',
        status: doc.status,
        createdAt: 'Just now',
        lastUpdated: 'Just now',
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to deploy website' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/website-builder', {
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
    const siteId = String(body.id || '').trim();
    if (!siteId) return NextResponse.json({ error: 'Website ID is required' }, { status: 400 });

    const updateFields: Record<string, any> = { updated_at: new Date() };
    const fieldMap: Array<[string, string]> = [
      ['storeTitle', 'store_title'],
      ['tagline', 'tagline'],
      ['subdomain', 'subdomain'],
      ['customDomain', 'custom_domain'],
      ['industry', 'industry'],
      ['templateName', 'template_name'],
      ['status', 'status'],
      ['whatsAppNumber', 'whatsapp_number'],
    ];
    for (const [src, dst] of fieldMap) {
      if (body[src] !== undefined) updateFields[dst] = body[src];
    }

    const upd = await mongoDb
      .collection('website_projects')
      .updateOne(buildIdQuery(siteId), { $set: updateFields });
    if (upd.matchedCount === 0) {
      return NextResponse.json({ error: 'Website project not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to update website' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) return NextResponse.json({ error: 'Website ID is required' }, { status: 400 });

  const res = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/website-builder?id=${encodeURIComponent(id)}`,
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
    const del = await mongoDb.collection('website_projects').deleteOne(buildIdQuery(id));
    if (del.deletedCount === 0) {
      return NextResponse.json({ error: 'Website project not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to delete website' }, { status: 500 });
  }
}
