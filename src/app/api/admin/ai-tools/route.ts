import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const aiTools = db.getAITools();
  const totalTokens = aiTools.reduce((acc, curr) => acc + curr.tokensUsed, 0);
  const totalRequestsToday = aiTools.reduce((acc, curr) => acc + curr.requestsToday, 0);

  return NextResponse.json({
    aiTools,
    summary: {
      totalTokens,
      totalRequestsToday,
      activeModelsCount: aiTools.filter((tool) => tool.status === 'operational').length,
      averageLatencyMs: aiTools.length
        ? Math.round(aiTools.reduce((total, tool) => total + tool.latencyMs, 0) / aiTools.length)
        : 0,
      status: aiTools.every((tool) => tool.status === 'operational')
        ? 'All AI Systems Operational'
        : 'AI System Attention Required'
    }
  });
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { id, status } = body;

  if (!id || !status) return NextResponse.json({ error: 'ID and status required' }, { status: 400 });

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
