import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import { checkBackendHealth, getBackendAiConfig, testBackendAiConnectivity, BackendAiConfig, fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const backendRes = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/ai-tools');
  if (!backendRes.error && backendRes.data) {
    return NextResponse.json(backendRes.data);
  }

  let aiTools = db.getAITools();
  const health = await checkBackendHealth();
  let backendAiConfig: BackendAiConfig | null = null;

  if (health.connected) {
    backendAiConfig = await getBackendAiConfig().catch(() => null);

    // If backend reports live configured models, sync the AI tools model names
    if (backendAiConfig?.models) {
      aiTools = aiTools.map(t => {
        if (t.id === 'ai-1' && backendAiConfig?.models?.text) {
          return { ...t, model: backendAiConfig.models.text, latencyMs: health.latencyMs || t.latencyMs };
        }
        if (t.id === 'ai-2' && backendAiConfig?.models?.image) {
          return { ...t, model: backendAiConfig.models.image, latencyMs: health.latencyMs || t.latencyMs };
        }
        return t;
      });
    }
  }

  const totalTokens = aiTools.reduce((acc, curr) => acc + curr.tokensUsed, 0);
  const totalRequestsToday = aiTools.reduce((acc, curr) => acc + curr.requestsToday, 0);

  return NextResponse.json({
    aiTools,
    backendConnected: health.connected,
    backendAiConfig,
    summary: {
      totalTokens,
      totalRequestsToday,
      activeModelsCount: aiTools.filter((tool) => tool.status === 'operational').length,
      averageLatencyMs: health.connected && health.latencyMs > 0 ? health.latencyMs : 280,
      status: health.connected
        ? 'SU AI Backend Online & Operational'
        : 'Running on Local Security Sandbox'
    }
  });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Test live backend AI connectivity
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

  const backendRes = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/ai-tools', {
    method: 'PATCH',
    body: JSON.stringify({ id, status }),
  });
  if (!backendRes.error && backendRes.data) {
    return NextResponse.json(backendRes.data);
  }

  const updated = db.updateAIToolStatus(id, status);
  if (!updated) return NextResponse.json({ error: 'AI Tool not found' }, { status: 404 });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `AI Model Status Changed: ${updated.toolName} -> ${status}`,
    'SETTINGS',
    status === 'operational' ? 'INFO' : 'WARNING',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true, tool: updated });
}
