import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';

export const dynamic = 'force-dynamic';

const DEFAULT_SERVICES = [
  { id: 'SRV-1', name: 'AI Product Photography Studio', category: 'Image & Video', provider: 'Flux 1.1 Pro & ComfyUI', model: 'flux-dev-product-v2.1', creditCost: 15, costUnit: 'Per High-Res Image Render', isActive: true, dailyUsageAvg: 0, iconType: 'camera' },
  { id: 'SRV-2', name: 'AI Avatar Studio Photoshoot', category: 'Image & Video', provider: 'Midjourney API / SDXL', model: 'indian-avatar-realism-v4', creditCost: 25, costUnit: 'Per 4 Model Poses', isActive: true, dailyUsageAvg: 0, iconType: 'wand' },
  { id: 'SRV-3', name: 'AI Website Builder (Full Store)', category: 'Document & Search', provider: 'OpenAI & Claude 3.7', model: 'claude-3.7-sonnet-webgen', creditCost: 100, costUnit: 'Per Multi-page Generation', isActive: true, dailyUsageAvg: 0, iconType: 'doc' },
  { id: 'SRV-4', name: 'Viral Reel & Video Script AI', category: 'Image & Video', provider: 'Runway Gen-3 & Sora', model: 'runway-gen3-alpha-turbo', creditCost: 45, costUnit: 'Per 15s HD Video', isActive: true, dailyUsageAvg: 0, iconType: 'camera' },
  { id: 'SRV-5', name: 'WhatsApp AI Sales Agent', category: 'Conversational', provider: 'Llama 3.3 70B Groq', model: 'llama-3.3-70b-versatile', creditCost: 1, costUnit: 'Per 5 Replies', isActive: true, dailyUsageAvg: 0, iconType: 'chat' },
  { id: 'SRV-6', name: 'SEO Blog & Product Copywriter', category: 'Text & Copy', provider: 'OpenAI GPT-4o', model: 'gpt-4o-mini-copy', creditCost: 5, costUnit: 'Per 1,500 Word Article', isActive: true, dailyUsageAvg: 0, iconType: 'doc' },
];

const DEFAULT_PACKAGES = [
  { id: 'PKG-1', name: 'Starter Mini Top-up', credits: 500, bonusCredits: 25, priceINR: 299, validityDays: 90, isActive: true, totalSold: 0 },
  { id: 'PKG-2', name: 'Growth Power Pack', credits: 2500, bonusCredits: 250, priceINR: 999, validityDays: 180, isActive: true, popularBadge: 'MOST POPULAR', totalSold: 0 },
  { id: 'PKG-3', name: 'Enterprise Bulk Pack', credits: 10000, bonusCredits: 1500, priceINR: 3499, validityDays: 365, isActive: true, popularBadge: 'BEST VALUE', totalSold: 0 },
];

const DEFAULT_REFUND_RULES = [
  { id: 'RULE-1', triggerEvent: 'GPU Render Timeout (> 120s)', description: 'Automatically refund credits if image/video generation fails due to GPU node timeout.', refundPercentage: 100, bonusCompensation: 5, autoApprove: true, maxRetries: 2, isActive: true },
  { id: 'RULE-2', triggerEvent: 'Upstream LLM API 5xx Error', description: 'Instant full credit rollback when OpenAI/Anthropic/Groq returns an internal server error.', refundPercentage: 100, bonusCompensation: 0, autoApprove: true, maxRetries: 3, isActive: true },
  { id: 'RULE-3', triggerEvent: 'NSFW / Safety False Positive', description: 'Refund 50% credits for blocked renders flagged for manual admin review.', refundPercentage: 50, bonusCompensation: 0, autoApprove: false, maxRetries: 1, isActive: false },
];

function mapTxType(rawType: any, feature: any, amount: number): string {
  const t = String(rawType || '').toLowerCase();
  if (t.includes('manual_grant') || t.includes('grant')) return 'Manual Grant';
  if (t.includes('manual_deduct') || (t.includes('deduct') && !t.includes('usage') && !feature)) return 'Manual Deduction';
  if (t.includes('refund')) return 'Failed Job Refund';
  if (t.includes('expir')) return 'Expired';
  if (t.includes('purchase') || t.includes('topup') || t.includes('pack')) return 'Pack Purchase';
  if (t.includes('plan') || t.includes('allocation')) return 'Plan Allocation';
  if (amount < 0 || t === 'deduction') return 'AI Generation';
  return 'Plan Allocation';
}

function mapTier(planVal: any): string {
  const p = String(planVal || '').toLowerCase();
  if (p.includes('business') || p.includes('enterprise')) return 'Enterprise';
  if (p.includes('pro')) return 'Pro';
  if (p.includes('growth')) return 'Growth';
  return 'Starter';
}

function fmtDateLabel(dt: Date, includeYear = false): string {
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: includeYear ? undefined : '2-digit',
    year: includeYear ? '2-digit' : undefined,
  });
}

function fmtTimestamp(dt: Date): string {
  const d = dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const t = dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${d}, ${t}`;
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const res = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/credits${url.search}`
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

    const now = new Date();
    const [rawTxs, usersDocs, rawServices, rawPackages, rawRules] = await Promise.all([
      mongoDb.collection('credit_transactions').find({}).sort({ created_at: -1 }).limit(1000).toArray(),
      mongoDb
        .collection('users')
        .find(
          {},
          {
            projection: {
              email: 1,
              name: 1,
              full_name: 1,
              business_name: 1,
              plan: 1,
              subscription_plan: 1,
              credits: 1,
              credit_balance: 1,
              avatar: 1,
            },
          }
        )
        .toArray(),
      mongoDb.collection('credit_services').find({}).limit(50).toArray(),
      mongoDb.collection('credit_packages').find({}).limit(50).toArray(),
      mongoDb.collection('credit_refund_rules').find({}).limit(50).toArray(),
    ]);

    const usersById: Record<string, any> = {};
    const usersByEmail: Record<string, any> = {};
    for (const u of usersDocs as any[]) {
      if (u._id) usersById[String(u._id)] = u;
      if (u.email) usersByEmail[String(u.email).toLowerCase()] = u;
    }

    let totalIssued = 0;
    let totalConsumed = 0;
    let expiredReclaimed = 0;

    const txItems = (rawTxs as any[]).map((t, idx) => {
      const dtRaw = t.created_at;
      const dt = dtRaw ? new Date(dtRaw) : now;
      const validDt = Number.isNaN(dt.getTime()) ? now : dt;
      const uid = String(t.user_id || '');
      const uEmail = String(t.user_email || t.email || '').trim();
      const userDoc = usersById[uid] || usersByEmail[uEmail.toLowerCase()] || {};

      const merchantName = String(
        t.merchant_name || userDoc.full_name || userDoc.name || 'Active Merchant'
      );
      const merchantEmail = uEmail || String(userDoc.email || 'merchant@dhandagrow.in');
      const businessName = String(
        t.business_name || userDoc.business_name || `${merchantName} Enterprise`
      );
      const planName = String(userDoc.plan || userDoc.subscription_plan || 'Free');

      const rawAmt = Math.round(Number(t.amount) || 0);
      const txTypeRaw = String(t.transaction_type || '').toLowerCase();
      const isDeduction =
        rawAmt < 0 || ['deduction', 'usage', 'manual_deduction', 'expired'].includes(txTypeRaw);
      const signedCredits = isDeduction ? -Math.abs(rawAmt) : Math.abs(rawAmt);

      if (signedCredits > 0) {
        totalIssued += signedCredits;
      } else if (txTypeRaw.includes('expir')) {
        expiredReclaimed += Math.abs(signedCredits);
      } else {
        totalConsumed += Math.abs(signedCredits);
      }

      const feature = t.feature || t.service_name || 'AI Credit Activity';
      const rawAvatar = String(userDoc.avatar || '');
      const safeAvatar =
        rawAvatar && !(rawAvatar.startsWith('data:image/') && rawAvatar.length > 16000)
          ? rawAvatar
          : `https://ui-avatars.com/api/?name=${encodeURIComponent(merchantName)}&background=7d36fa&color=fff`;

      return {
        id: String(t.id || t._id || `CRD-${idx + 1}`),
        timestamp: fmtTimestamp(validDt),
        _dt: validDt,
        merchantName,
        merchantEmail,
        businessName,
        businessTier: mapTier(planName),
        avatar: safeAvatar,
        type: mapTxType(t.transaction_type, t.feature, signedCredits),
        serviceName: String(feature)
          .replace(/_/g, ' ')
          .replace(/\b\w/g, (ch) => ch.toUpperCase()),
        credits: signedCredits,
        balanceBefore: Number(t.balance_before) || 0,
        balanceAfter: Number(t.balance_after) || 0,
        adminActor: t.admin_actor || undefined,
        reason: t.reason || undefined,
        ticketRef: t.ticket_ref || undefined,
        status: String(t.status || 'Completed'),
        amount: Number(t.price_inr) || 0,
      };
    });

    let availableCirculation = (usersDocs as any[]).reduce((sum, u) => {
      const bal = u.credits != null ? Number(u.credits) : Number(u.credit_balance || 0);
      return sum + (Number.isNaN(bal) ? 0 : bal);
    }, 0);
    if (availableCirculation === 0 && totalIssued > totalConsumed) {
      availableCirculation = Math.max(0, totalIssued - totalConsumed - expiredReclaimed);
    }

    let servicesList: any[] = rawServices;
    if (servicesList.length === 0) {
      await mongoDb.collection('credit_services').insertMany(DEFAULT_SERVICES.map((s) => ({ ...s })));
      servicesList = DEFAULT_SERVICES.map((s) => ({ ...s }));
    }
    const d30Cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const txs30d = txItems.filter((t) => t._dt >= d30Cutoff && t.credits < 0);
    const serviceKeywords: Record<string, string[]> = {
      photoshoot: ['photoshoot', 'product_photo', 'image', 'product photography'],
      avatar: ['avatar', 'model_pose', 'portrait'],
      website: ['website', 'storefront', 'webgen'],
      video: ['video', 'reel', 'script'],
      whatsapp: ['whatsapp', 'chat', 'bot'],
      blog: ['blog', 'copy', 'description', 'seo', 'article'],
    };
    const services = servicesList.map(({ _id, ...s }) => {
      const sNameLow = String(s.name || '').toLowerCase();
      const matchedKeys: string[] = [];
      for (const kws of Object.values(serviceKeywords)) {
        if (kws.some((kw) => sNameLow.includes(kw))) matchedKeys.push(...kws);
      }
      const used30d =
        matchedKeys.length > 0
          ? txs30d
              .filter((t) => matchedKeys.some((kw) => t.serviceName.toLowerCase().includes(kw)))
              .reduce((sum, t) => sum + Math.abs(t.credits), 0)
          : 0;
      return { ...s, dailyUsageAvg: used30d > 0 ? Math.round(used30d / 30) : 0 };
    });

    let packagesList: any[] = rawPackages;
    if (packagesList.length === 0) {
      await mongoDb.collection('credit_packages').insertMany(DEFAULT_PACKAGES.map((p) => ({ ...p })));
      packagesList = DEFAULT_PACKAGES.map((p) => ({ ...p }));
    }
    const packTxs = txItems.filter(
      (t) =>
        t.credits > 0 &&
        (t.type.toLowerCase().includes('pack') || t.type.toLowerCase().includes('purchase'))
    );
    const packages = packagesList.map(({ _id, ...p }) => {
      const pNameLow = String(p.name || '').toLowerCase();
      const pPrice = Number(p.priceINR) || 0;
      const pCredits = Number(p.credits) || 0;
      const totalSold = packTxs.filter(
        (t) =>
          (pNameLow && t.serviceName.toLowerCase().includes(pNameLow)) ||
          (pPrice > 0 && t.amount === pPrice) ||
          (pCredits > 0 && t.credits === pCredits)
      ).length;
      return { ...p, totalSold };
    });

    let rulesList: any[] = rawRules;
    if (rulesList.length === 0) {
      await mongoDb.collection('credit_refund_rules').insertMany(DEFAULT_REFUND_RULES.map((r) => ({ ...r })));
      rulesList = DEFAULT_REFUND_RULES.map((r) => ({ ...r }));
    }
    const refundRules = rulesList.map(({ _id, ...r }) => r);

    const merchants = (usersDocs as any[])
      .filter((u) => Boolean(u.email))
      .map((u) => ({
        email: String(u.email),
        name: String(u.full_name || u.name || u.email),
        businessName: String(u.business_name || u.full_name || u.name || 'Merchant'),
      }));

    const buildBuckets = (daysSpan: number, count = 7, includeYear = false) => {
      const labels: string[] = [];
      const issued: number[] = [];
      const consumed: number[] = [];
      const available: number[] = [];
      const expired: number[] = [];
      const stepDays = Math.max(1, Math.floor(daysSpan / count));
      for (let i = count - 1; i >= 0; i--) {
        const bEnd = new Date(now.getTime() - i * stepDays * 86400_000);
        const bStart = new Date(bEnd.getTime() - stepDays * 86400_000);
        labels.push(fmtDateLabel(bEnd, includeYear));
        const iss = txItems
          .filter((t) => t.credits > 0 && t._dt > bStart && t._dt <= bEnd)
          .reduce((s, t) => s + t.credits, 0);
        const con = txItems
          .filter((t) => t.credits < 0 && t.type !== 'Expired' && t._dt > bStart && t._dt <= bEnd)
          .reduce((s, t) => s + Math.abs(t.credits), 0);
        const exp = txItems
          .filter((t) => t.type === 'Expired' && t._dt > bStart && t._dt <= bEnd)
          .reduce((s, t) => s + Math.abs(t.credits), 0);
        issued.push(iss);
        consumed.push(con);
        available.push(Math.max(0, iss - con - exp));
        expired.push(exp);
      }
      return { labels, issued, consumed, available, expired };
    };

    const chartDataMap = {
      '7D': buildBuckets(7, 7, false),
      '30D': buildBuckets(30, 7, false),
      '90D': buildBuckets(90, 7, false),
      '1Y': buildBuckets(365, 7, true),
    };

    const planCounts: Record<string, number> = {};
    for (const u of usersDocs as any[]) {
      const p = String(u.plan || u.subscription_plan || 'Free').trim() || 'Free';
      planCounts[p] = (planCounts[p] || 0) + 1;
    }
    const totalUsersCnt = Math.max(1, usersDocs.length);
    const palette = ['#a855f7', '#06b6d4', '#f97316', '#10b981', '#ec4899'];
    const planDistItems = Object.entries(planCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count], idx) => ({
        name,
        count,
        percentage: Math.round((count / totalUsersCnt) * 100),
        color: palette[idx % palette.length],
      }));

    const d30Start = new Date(now.getTime() - 30 * 86400_000);
    const d60Start = new Date(now.getTime() - 60 * 86400_000);
    const iss30 = txItems.filter((t) => t.credits > 0 && t._dt >= d30Start).reduce((s, t) => s + t.credits, 0);
    const issPrev = txItems
      .filter((t) => t.credits > 0 && t._dt >= d60Start && t._dt < d30Start)
      .reduce((s, t) => s + t.credits, 0);
    const con30 = txItems
      .filter((t) => t.credits < 0 && t._dt >= d30Start)
      .reduce((s, t) => s + Math.abs(t.credits), 0);
    const conPrev = txItems
      .filter((t) => t.credits < 0 && t._dt >= d60Start && t._dt < d30Start)
      .reduce((s, t) => s + Math.abs(t.credits), 0);

    const pctLbl = (cur: number, prv: number) => {
      if (prv === 0) return cur === 0 ? '0% this month' : '+100% this month';
      const pct = Math.round(((cur - prv) / prv) * 1000) / 10;
      return `${pct >= 0 ? '+' : ''}${pct}% this month`;
    };

    const kpis = {
      totalIssued,
      totalConsumed,
      availableCirculation,
      expiredReclaimed,
      activeWallets: usersDocs.length,
      issuedTrend: pctLbl(iss30, issPrev),
      consumedTrend: pctLbl(con30, conPrev),
      circulationTrend: `${Math.round((availableCirculation / Math.max(1, totalIssued)) * 1000) / 10}% of issued active`,
      expiredTrend: `${Math.round((expiredReclaimed / Math.max(1, totalIssued)) * 1000) / 10}% reclaimed rate`,
    };

    const cleanTxs = txItems.map(({ _dt, ...rest }) => rest);
    const ledgerStats = {
      totalCount: cleanTxs.length,
      totalAdded: cleanTxs.filter((t) => t.credits > 0).reduce((s, t) => s + t.credits, 0),
      totalConsumed: cleanTxs.filter((t) => t.credits < 0).reduce((s, t) => s + Math.abs(t.credits), 0),
      totalRevenue: cleanTxs.reduce((s, t) => s + (t.amount || 0), 0),
    };

    let filteredTxs = cleanTxs;
    const txTypeParam = url.searchParams.get('tx_type');
    const tierParam = url.searchParams.get('tier');
    const searchParam = (url.searchParams.get('search') || '').trim().toLowerCase();

    if (txTypeParam && txTypeParam !== 'ALL') {
      if (txTypeParam === 'CREDITS_IN') filteredTxs = filteredTxs.filter((t) => t.credits > 0);
      else if (txTypeParam === 'CREDITS_OUT') filteredTxs = filteredTxs.filter((t) => t.credits < 0);
      else filteredTxs = filteredTxs.filter((t) => t.type === txTypeParam);
    }
    if (tierParam && tierParam !== 'ALL') {
      filteredTxs = filteredTxs.filter((t) => t.businessTier === tierParam);
    }
    if (searchParam) {
      filteredTxs = filteredTxs.filter(
        (t) =>
          t.id.toLowerCase().includes(searchParam) ||
          t.merchantName.toLowerCase().includes(searchParam) ||
          t.businessName.toLowerCase().includes(searchParam) ||
          t.merchantEmail.toLowerCase().includes(searchParam) ||
          t.serviceName.toLowerCase().includes(searchParam)
      );
    }

    const total = filteredTxs.length;
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
    const limit = Math.max(1, parseInt(url.searchParams.get('limit') || '10', 10) || 10);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const pagedTxs = filteredTxs.slice(startIdx, startIdx + limit);

    return NextResponse.json({
      transactions: pagedTxs,
      total,
      page: safePage,
      limit,
      totalPages,
      ledgerStats,
      kpis,
      chartDataMap,
      planDistribution: {
        totalUsers: usersDocs.length,
        items: planDistItems,
      },
      services,
      packages,
      refundRules,
      merchants,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to fetch credits data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/credits/adjust', {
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
    const amount = Math.round(Number(body.amount) || 0);
    if (amount <= 0) {
      return NextResponse.json({ error: 'Amount must be greater than 0' }, { status: 400 });
    }
    const action = String(body.action || 'Grant');
    const isGrant = action.toLowerCase() === 'grant';
    const delta = isGrant ? amount : -amount;
    const email = String(body.merchantEmail || '').trim().toLowerCase();
    const merchantName = String(body.merchantName || 'Merchant').trim();
    const businessName = String(body.businessName || merchantName).trim();
    const reasonType = String(body.reasonType || 'Admin Adjustment').trim();
    const description = String(body.description || `${reasonType} applied by admin.`).trim();
    const ticketRef = body.ticketRef || undefined;

    const userDoc: any = email ? await mongoDb.collection('users').findOne({ email }) : null;
    const balBefore = Number(
      userDoc?.credits != null ? userDoc.credits : userDoc?.credit_balance || 0
    );
    const balAfter = Math.max(0, balBefore + delta);
    const now = new Date();

    if (userDoc?._id) {
      await mongoDb.collection('users').updateOne(
        { _id: userDoc._id },
        { $set: { credits: balAfter, credit_balance: balAfter, updated_at: now } }
      );
    }

    const txId = `TXN-CR-${Date.now().toString(36).toUpperCase()}`;
    const doc = {
      id: txId,
      user_id: userDoc?._id ? String(userDoc._id) : '',
      user_email: email,
      merchant_name: userDoc?.full_name || userDoc?.name || merchantName,
      business_name: userDoc?.business_name || businessName,
      transaction_type: isGrant ? 'manual_grant' : 'manual_deduction',
      amount,
      feature: `Manual Admin Adjustment: ${reasonType}`,
      balance_before: balBefore,
      balance_after: balAfter,
      admin_actor: 'Super Admin',
      reason: description,
      ticket_ref: ticketRef,
      status: 'Completed',
      created_at: now,
    };

    await mongoDb.collection('credit_transactions').insertOne({ ...doc });

    return NextResponse.json({
      success: true,
      transaction: {
        id: txId,
        timestamp: fmtTimestamp(now),
        merchantName: doc.merchant_name,
        merchantEmail: email || 'merchant@dhandagrow.in',
        businessName: doc.business_name,
        businessTier: mapTier(userDoc?.plan || userDoc?.subscription_plan),
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.merchant_name)}&background=7d36fa&color=fff`,
        type: isGrant ? 'Manual Grant' : 'Manual Deduction',
        serviceName: doc.feature,
        credits: delta,
        balanceBefore: balBefore,
        balanceAfter: balAfter,
        adminActor: doc.admin_actor,
        reason: description,
        ticketRef,
        status: 'Completed',
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to adjust credits' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/credits/config', {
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
    const kind = String(body.kind || '').trim();

    if (kind === 'service_update') {
      const srv = body.service || {};
      const srvId = String(srv.id || '').trim();
      if (!srvId) return NextResponse.json({ error: 'Service ID is required' }, { status: 400 });
      await mongoDb.collection('credit_services').updateOne(
        { id: srvId },
        {
          $set: {
            creditCost: Number(srv.creditCost) || 1,
            costUnit: String(srv.costUnit || ''),
            isActive: srv.isActive !== false,
          },
        }
      );
      return NextResponse.json({ success: true });
    }

    if (kind === 'service_toggle') {
      const srvId = String(body.id || '').trim();
      const isActive = Boolean(body.isActive);
      await mongoDb.collection('credit_services').updateOne({ id: srvId }, { $set: { isActive } });
      return NextResponse.json({ success: true });
    }

    if (kind === 'rule_toggle') {
      const ruleId = String(body.id || '').trim();
      const isActive = Boolean(body.isActive);
      await mongoDb.collection('credit_refund_rules').updateOne({ id: ruleId }, { $set: { isActive } });
      return NextResponse.json({ success: true });
    }

    if (kind === 'package_create') {
      const pkg = body.package || {};
      const pkgId = String(pkg.id || `PKG-${Date.now().toString(36).toUpperCase()}`);
      const doc = {
        id: pkgId,
        name: String(pkg.name || 'New Pack').trim(),
        credits: Number(pkg.credits) || 0,
        bonusCredits: Number(pkg.bonusCredits) || 0,
        priceINR: Number(pkg.priceINR) || 0,
        validityDays: Number(pkg.validityDays) || 90,
        isActive: pkg.isActive !== false,
        totalSold: 0,
      };
      await mongoDb.collection('credit_packages').insertOne({ ...doc });
      return NextResponse.json({ success: true, package: doc });
    }

    return NextResponse.json({ error: 'Unsupported config kind' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to update config' }, { status: 500 });
  }
}
