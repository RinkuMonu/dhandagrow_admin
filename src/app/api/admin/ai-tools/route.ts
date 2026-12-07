import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import {
  checkBackendHealth,
  getBackendAiAnalytics,
  getBackendAiConfig,
  testBackendAiConnectivity,
  BackendAiConfig
} from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';
import { AIToolMetric } from '@/lib/types';

export const dynamic = 'force-dynamic';

// In-memory admin status overrides for operational/maintenance toggles
const statusOverrides = new Map<string, AIToolMetric['status']>();

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const health = await checkBackendHealth();
  let backendAiConfig: BackendAiConfig | null = null;
  let aiAnalytics: any = null;

  if (health.connected) {
    const [cfg, analytics] = await Promise.all([
      getBackendAiConfig().catch(() => null),
      getBackendAiAnalytics().catch(() => null),
    ]);
    backendAiConfig = cfg;
    aiAnalytics = analytics;
  }

  // Fallback directly to MongoDB counts if backend analytics unavailable
  if (!aiAnalytics) {
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        const [contentsTotal, photoshootTotal, webAnalysisTotal, webProjectsTotal, reelTotal, firstPostTotal, gmapsTotal] =
          await Promise.all([
            mongoDb.collection('contents').countDocuments({}),
            mongoDb.collection('photoshoot_jobs').countDocuments({}),
            mongoDb.collection('website_analysis_jobs').countDocuments({}),
            mongoDb.collection('website_projects').countDocuments({}),
            mongoDb.collection('reel_jobs').countDocuments({}),
            mongoDb.collection('first_post_jobs').countDocuments({}),
            mongoDb.collection('google_maps_onboarding_jobs').countDocuments({}),
          ]);
        const webTotal = webAnalysisTotal + webProjectsTotal;
        const onboardingTotal = firstPostTotal + gmapsTotal;
        const maxCount = Math.max(1, contentsTotal, photoshootTotal, webTotal, reelTotal, onboardingTotal);
        aiAnalytics = {
          usage: {
            total_executions: contentsTotal + photoshootTotal + webTotal + reelTotal + onboardingTotal,
            requests_today: 0,
            requests_24h: 0,
            credits_consumed: 0,
          },
          tools_breakdown: [
            { id: 'ai-website', toolName: 'AI Website Builder & Brand Analyzer', category: 'Web & Onboarding', model: 'gpt-4.1-mini', requestsTotal: webTotal, requests24h: 0, creditsUsed: 0, subMetricLabel: `${webProjectsTotal} sites built`, status: 'operational', percentage: Math.max(8, Math.round((webTotal / maxCount) * 100)) },
            { id: 'ai-content', toolName: 'AI Post, Copy & Ad Studio', category: 'Text & Copy', model: 'gpt-4.1-mini', requestsTotal: contentsTotal, requests24h: 0, creditsUsed: 0, subMetricLabel: `${contentsTotal} posts`, status: 'operational', percentage: Math.max(8, Math.round((contentsTotal / maxCount) * 100)) },
            { id: 'ai-photoshoot', toolName: 'Product Photoshoot Studio', category: 'Vision AI', model: 'gpt-image-1-mini', requestsTotal: photoshootTotal, requests24h: 0, creditsUsed: 0, subMetricLabel: 'Studio renders', status: 'operational', percentage: Math.max(8, Math.round((photoshootTotal / maxCount) * 100)) },
            { id: 'ai-onboarding', toolName: 'Google Maps & First-Post AI', category: 'Automation', model: 'gpt-4.1-mini', requestsTotal: onboardingTotal, requests24h: 0, creditsUsed: 0, subMetricLabel: `${gmapsTotal} GMB scans`, status: 'operational', percentage: Math.max(8, Math.round((onboardingTotal / maxCount) * 100)) },
            { id: 'ai-reels', toolName: 'Instagram Reels & Video Engine', category: 'Video AI', model: 'gpt-4.1-mini', requestsTotal: reelTotal, requests24h: 0, creditsUsed: 0, subMetricLabel: `${reelTotal} video jobs`, status: 'operational', percentage: Math.max(5, Math.round((reelTotal / maxCount) * 100)) },
          ],
        };
      }
    } catch (err) {
      console.error('AI tools MongoDB fallback error:', err);
    }
  }

  const rawTools = Array.isArray(aiAnalytics?.tools_breakdown) ? aiAnalytics.tools_breakdown : [];
  const latency = health.connected && health.latencyMs > 0 ? health.latencyMs : 0;

  const aiTools: AIToolMetric[] = rawTools.map((t: any) => ({
    id: String(t.id),
    toolName: String(t.toolName),
    category: String(t.category),
    model: t.model || 'gpt-4.1-mini',
    requestsToday: Number(t.requestsTotal ?? t.requestsToday ?? 0),
    requests24h: Number(t.requests24h ?? 0),
    tokensUsed: Number(t.creditsUsed ?? 0),
    creditsUsed: Number(t.creditsUsed ?? 0),
    subMetricLabel: t.subMetricLabel || '',
    percentage: Number(t.percentage ?? 0),
    latencyMs: latency,
    status: statusOverrides.get(String(t.id)) || t.status || 'operational',
  }));

  const usage = aiAnalytics?.usage || {};

  return NextResponse.json({
    aiTools,
    backendConnected: health.connected,
    backendAiConfig: backendAiConfig || aiAnalytics?.config || null,
    generationTypes: aiAnalytics?.generation_types || {},
    summary: {
      totalTokens: Number(usage.credits_consumed ?? 0),
      totalCreditsConsumed: Number(usage.credits_consumed ?? 0),
      totalRequestsToday: Number(usage.total_executions ?? 0),
      requestsToday: Number(usage.requests_today ?? 0),
      requests24h: Number(usage.requests_24h ?? 0),
      activeModelsCount: aiTools.filter((tool) => tool.status === 'operational').length,
      averageLatencyMs: latency,
      status: health.connected
        ? 'SU AI Backend Online & Operational'
        : 'Direct MongoDB Telemetry Active'
    }
  });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const testResult = await testBackendAiConnectivity();
  return NextResponse.json({ success: true, testResult });
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { id, status } = body;

  if (!id || !status) return NextResponse.json({ error: 'ID and status required' }, { status: 400 });

  statusOverrides.set(String(id), status);

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `AI Model Status Changed: ${id} -> ${status}`,
    'SETTINGS',
    status === 'operational' ? 'INFO' : 'WARNING',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true, tool: { id, status } });
}
