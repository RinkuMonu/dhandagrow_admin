import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const res = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/ai-content${url.search}`
  );
  if (res.error || !res.data) {
    return NextResponse.json(
      { error: res.error || 'Failed to fetch AI content from backend' },
      { status: res.status || 502 }
    );
  }
  return NextResponse.json(res.data);
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/ai-content', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (res.error || !res.data) {
    return NextResponse.json(
      { error: res.error || 'Failed to create AI content' },
      { status: res.status || 502 }
    );
  }
  return NextResponse.json(res.data);
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/ai-content', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  if (res.error || !res.data) {
    return NextResponse.json(
      { error: res.error || 'Failed to update AI content' },
      { status: res.status || 502 }
    );
  }
  return NextResponse.json(res.data);
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Content ID is required' }, { status: 400 });

  const res = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/ai-content?id=${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
  if (res.error || !res.data) {
    return NextResponse.json(
      { error: res.error || 'Failed to delete AI content' },
      { status: res.status || 502 }
    );
  }
  return NextResponse.json(res.data);
}
