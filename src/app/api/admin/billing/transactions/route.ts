import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const res = await fetchFromBackend<{ transactions: unknown[]; total: number }>(
    `/api/v1/admin/billing/transactions${url.search}`
  );

  if (res.error || !res.data) {
    return NextResponse.json(
      { error: res.error || 'Failed to fetch transactions from backend', transactions: [] },
      { status: res.status || 502 }
    );
  }

  return NextResponse.json(res.data);
}
