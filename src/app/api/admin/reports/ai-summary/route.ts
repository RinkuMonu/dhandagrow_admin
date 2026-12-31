import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const backendRes = await fetchFromBackend<any>('/api/v1/admin/reports/ai-summary', {
      method: 'POST',
      body: JSON.stringify(body)
    });

    if (!backendRes.error && backendRes.data) {
      return NextResponse.json(backendRes.data);
    }

    // Fallback grounded strictly in the live report payload when SU_AI_Backend is unreachable
    const range = String(body.range || 'Last 30 Days');
    const category = String(body.category || 'Overview');
    const kpis = body.kpis || {};
    const topPlans = Array.isArray(body.topPlans) ? body.topPlans : [];
    const metaStats = body.metaStats || {};

    const topPlan = topPlans[0];
    const failedCount = Number(metaStats.failedCount) || 0;
    const pendingCount = Number(metaStats.pendingCount) || 0;

    return NextResponse.json({
      source: 'Live Report Analytics (Local Fallback)',
      generatedAt: new Date().toISOString(),
      headline: `${category} Summary — ${kpis.totalRevenue || '₹0'} (${range})`,
      healthStatus: String(kpis.usersTrend || '').startsWith('↑') ? 'Strong' : 'Moderate',
      highlights: [
        `Total Users: ${kpis.totalUsers || '0'} (${kpis.usersTrend || '0%'}) with ${kpis.activeSubscriptions || '0'} active paid subscriptions (${kpis.subsTrend || '0%'}).`,
        `Collected Revenue in ${range}: ${kpis.totalRevenue || '₹0'} (${kpis.revenueTrend || '0%'}); Current Month-to-Date Revenue: ${kpis.monthlyRevenue || '₹0'} (${kpis.mrrTrend || '0%'}).`,
        topPlan
          ? `Highest contributing tier: ${topPlan.title} at ${topPlan.revenue} (${topPlan.growth}, ${topPlan.users}).`
          : 'No paid plan revenue concentration recorded in this window.'
      ],
      recommendations: [
        failedCount + pendingCount > 0
          ? `Recover ${failedCount} failed and ${pendingCount} pending transactions in ${range} via automated UPI/payment follow-up.`
          : 'Transaction completion rate is clean in this range; focus on converting Free tier users.',
        'Promote Pro Plus and Business annual plans to active Pro subscribers.',
        'Export or schedule weekly CSV snapshots for ongoing trend tracking.'
      ]
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to generate AI summary' },
      { status: 500 }
    );
  }
}
