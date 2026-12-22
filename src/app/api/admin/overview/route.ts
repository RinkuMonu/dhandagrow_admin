import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import {
  checkBackendHealth,
  getBackendOverview,
} from '@/lib/suAiBackend';
import { getAuditLogs } from '@/lib/security';
import { getMongoDb } from '@/lib/mongo';

export const dynamic = 'force-dynamic';

const OVERVIEW_FRESH_TTL_MS = 15_000;
const OVERVIEW_STALE_TTL_MS = 180_000;

interface CachedOverviewEntry {
  payload: Record<string, any>;
  updatedAt: number;
}

let cachedOverview: CachedOverviewEntry | null = null;
let inflightOverviewRefresh: Promise<Record<string, any>> | null = null;

function mergeSecurityEvents(basePayload: Record<string, any>) {
  const localAuditLogs = getAuditLogs();
  const backendEvents = Array.isArray(basePayload.rawBackendSecurityEvents)
    ? basePayload.rawBackendSecurityEvents
    : Array.isArray(basePayload.securityEvents)
    ? basePayload.securityEvents
    : [];

  const mergedSecurityEvents = [...localAuditLogs, ...backendEvents]
    .filter((ev, idx, arr) => arr.findIndex((x) => x.id === ev.id) === idx)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 15);

  const localFlaggedCount = localAuditLogs.filter(
    (l) => l.severity === 'WARNING' || l.severity === 'CRITICAL'
  ).length;

  const { rawBackendSecurityEvents: _ignored, ...rest } = basePayload;
  return {
    ...rest,
    stats: {
      ...(rest.stats || {}),
      flagged_events_count: Math.max(
        Number(rest.stats?.flagged_events_count || 0),
        localFlaggedCount
      ),
    },
    securityEvents: mergedSecurityEvents,
  };
}

async function buildOverviewPayload(): Promise<Record<string, any>> {
  const [health, backendOverview] = await Promise.all([
    checkBackendHealth(),
    getBackendOverview().catch(() => null),
  ]);

  if (backendOverview && backendOverview.stats) {
    const backendSecEvents = Array.isArray(backendOverview.security_events)
      ? backendOverview.security_events
      : [];

    const payload = {
      source: 'su_ai_backend',
      health,
      stats: backendOverview.stats,
      aiUsage: backendOverview.ai_usage || {},
      aiToolsBreakdown: backendOverview.ai_tools_breakdown || [],
      revenueTrend: backendOverview.revenue_trend || [],
      revenueFlow: backendOverview.revenue_flow || null,
      recentRegistrations: backendOverview.recent_registrations || [],
      recentBusinesses: backendOverview.recent_businesses || [],
      rawBackendSecurityEvents: backendSecEvents,
      creditAnalytics: backendOverview.credit_analytics || null,
    };

    cachedOverview = { payload, updatedAt: Date.now() };
    return payload;
  }

  // Fallback directly to MongoDB Atlas if FastAPI backend is unavailable
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const [
        totalUsers,
        activeUsers,
        totalBusinesses,
        paidTxAgg,
        contentsCount,
        photoshootCount,
        webAnalysisCount,
        webProjectsCount,
        reelJobsCount,
        creditDeductAgg,
        recentBusinessesDocs,
        activeSessionsCount,
        failedTxCount,
      ] = await Promise.all([
        mongoDb.collection('users').countDocuments({}),
        mongoDb.collection('users').countDocuments({ is_active: { $ne: false } }),
        mongoDb.collection('businesses').countDocuments({}),
        mongoDb
          .collection('payment_transactions')
          .aggregate([
            { $match: { status: 'success' } },
            {
              $group: {
                _id: null,
                count: { $sum: 1 },
                gross: { $sum: { $ifNull: ['$amount', 0] } },
                gst: { $sum: { $ifNull: ['$gst_amount', 0] } },
              },
            },
          ])
          .toArray(),
        mongoDb.collection('contents').countDocuments({}),
        mongoDb.collection('photoshoot_jobs').countDocuments({}),
        mongoDb.collection('website_analysis_jobs').countDocuments({}),
        mongoDb.collection('website_projects').countDocuments({}),
        mongoDb.collection('reel_jobs').countDocuments({}),
        mongoDb
          .collection('credit_transactions')
          .aggregate([
            { $match: { transaction_type: 'deduction' } },
            { $group: { _id: null, credits: { $sum: { $abs: { $ifNull: ['$amount', 0] } } } } },
          ])
          .toArray(),
        mongoDb
          .collection('businesses')
          .find({ name: { $nin: [null, '', 'Unknown'] } })
          .sort({ _id: -1 })
          .limit(10)
          .toArray(),
        mongoDb.collection('refresh_sessions').countDocuments({ isRevoked: { $ne: true } }),
        mongoDb.collection('payment_transactions').countDocuments({ status: 'failed' }),
      ]);

      const txStats = paidTxAgg[0] || { count: 0, gross: 0, gst: 0 };
      const grossRev = Number(txStats.gross || 0);
      const gstTotal = Number(txStats.gst || 0);
      const baseRev = Math.max(0, grossRev - gstTotal);
      const creditsUsed = Number(creditDeductAgg[0]?.credits || 0);
      const aiExecutions =
        contentsCount + photoshootCount + webAnalysisCount + webProjectsCount + reelJobsCount;

      const payload = {
        source: 'mongodb_direct_fallback',
        health,
        stats: {
          total_users: totalUsers,
          active_users: activeUsers,
          total_businesses: totalBusinesses,
          active_businesses: activeUsers,
          total_revenue: Math.round(grossRev * 100) / 100,
          total_base_revenue: Math.round(baseRev * 100) / 100,
          total_gst_collected: Math.round(gstTotal * 100) / 100,
          successful_transactions: Number(txStats.count || 0),
          credits_used: creditsUsed,
          active_sessions: activeSessionsCount,
          flagged_events_count: failedTxCount,
        },
        aiUsage: {
          total_executions: aiExecutions,
          credits_consumed: creditsUsed,
          requests_today: 0,
          requests_24h: 0,
        },
        aiToolsBreakdown: [],
        revenueTrend: [],
        revenueFlow: null,
        recentBusinesses: recentBusinessesDocs.map((b: any) => ({
          id: String(b._id),
          name: b.name || 'Merchant Account',
          owner_id: String(b.owner_id || b.ownerId || ''),
          category: b.category || 'General',
          location: b.location || 'India',
          plan: b.active_plan_id || 'Free',
          status: 'active',
          revenue: 0,
          created_at: b.created_at || null,
        })),
        rawBackendSecurityEvents: [],
      };

      cachedOverview = { payload, updatedAt: Date.now() };
      return payload;
    }
  } catch (err) {
    console.error('Overview fallback MongoDB error:', err);
  }

  return {
    source: 'unavailable',
    health,
    stats: {
      total_users: 0,
      active_users: 0,
      total_businesses: 0,
      active_businesses: 0,
      total_revenue: 0,
      total_base_revenue: 0,
      total_gst_collected: 0,
      successful_transactions: 0,
      credits_used: 0,
      active_sessions: 0,
      flagged_events_count: 0,
    },
    aiUsage: { total_executions: 0, credits_consumed: 0, requests_today: 0, requests_24h: 0 },
    aiToolsBreakdown: [],
    revenueTrend: [],
    revenueFlow: null,
    recentBusinesses: [],
    rawBackendSecurityEvents: [],
  };
}

function triggerOverviewRefresh(): Promise<Record<string, any>> {
  if (inflightOverviewRefresh) return inflightOverviewRefresh;
  inflightOverviewRefresh = buildOverviewPayload().finally(() => {
    inflightOverviewRefresh = null;
  });
  return inflightOverviewRefresh;
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const forceRefresh = request.nextUrl.searchParams.get('refresh') === '1';
  const now = Date.now();

  if (!forceRefresh && cachedOverview) {
    const age = now - cachedOverview.updatedAt;
    if (age <= OVERVIEW_FRESH_TTL_MS) {
      return NextResponse.json(mergeSecurityEvents(cachedOverview.payload));
    }
    if (age <= OVERVIEW_STALE_TTL_MS) {
      // Return cached data immediately while revalidating in background
      void triggerOverviewRefresh();
      return NextResponse.json(mergeSecurityEvents(cachedOverview.payload));
    }
  }

  const payload = await triggerOverviewRefresh();
  return NextResponse.json(mergeSecurityEvents(payload));
}
