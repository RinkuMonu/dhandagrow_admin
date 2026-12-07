import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const limit = searchParams.get('limit') || '50';

  const qs = new URLSearchParams();
  if (userId) qs.set('userId', userId);
  qs.set('limit', limit);

  const backendRes = await fetchFromBackend<any>(`/api/v1/admin/notifications/sent?${qs.toString()}`);
  if (backendRes.error) {
    return NextResponse.json(
      { error: backendRes.error, notifications: [] },
      { status: backendRes.status || 502 }
    );
  }

  return NextResponse.json(backendRes.data || { notifications: [], total: 0 });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const backendRes = await fetchFromBackend<any>('/api/v1/admin/notifications/send', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (backendRes.error) {
      return NextResponse.json(
        { error: backendRes.error },
        { status: backendRes.status || 500 }
      );
    }

    return NextResponse.json(backendRes.data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Invalid request payload' },
      { status: 400 }
    );
  }
}
