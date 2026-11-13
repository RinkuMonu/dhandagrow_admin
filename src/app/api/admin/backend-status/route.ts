import { NextResponse } from 'next/server';
import { checkBackendHealth, getBackendAiConfig, testBackendAiConnectivity } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET() {
  const health = await checkBackendHealth();
  let aiConfig: any = null;
  if (health.connected) {
    aiConfig = await getBackendAiConfig().catch(() => null);
  }

  return NextResponse.json({
    health,
    aiConfig,
    timestamp: new Date().toISOString()
  });
}

export async function POST() {
  // Test AI connectivity through SU_AI_Backend
  const testResult = await testBackendAiConnectivity().catch((err) => ({
    success: false,
    error: err.message
  }));

  return NextResponse.json({
    testResult,
    timestamp: new Date().toISOString()
  });
}

