import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const res = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/leads${url.search}`
  );
  if (res.error || !res.data) {
    return NextResponse.json(
      { error: res.error || 'Failed to fetch leads from backend', leads: [], backendConnected: false },
      { status: res.status || 502 }
    );
  }
  return NextResponse.json(res.data);
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/leads', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  if (res.error || !res.data) {
    return NextResponse.json(
      { error: res.error || 'Failed to update lead' },
      { status: res.status || 502 }
    );
  }
  return NextResponse.json(res.data);
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const res = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/leads', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (res.error || !res.data) {
    return NextResponse.json(
      { error: res.error || 'Failed to create lead' },
      { status: res.status || 502 }
    );
  }
  return NextResponse.json(res.data, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Lead ID required' }, { status: 400 });

  const res = await fetchFromBackend<Record<string, unknown>>(
    `/api/v1/admin/leads?id=${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
  if (res.error || !res.data) {
    return NextResponse.json(
      { error: res.error || 'Failed to delete lead' },
      { status: res.status || 502 }
    );
  }
  return NextResponse.json(res.data);
}
