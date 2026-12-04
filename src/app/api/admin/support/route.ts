import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  const { searchParams } = new URL(request.url);
  const query = new URLSearchParams();
  for (const key of ['status', 'priority', 'category', 'search', 'sla_breached']) {
    const val = searchParams.get(key);
    if (val && val !== 'All') query.set(key, val);
  }
  const qs = query.toString() ? `?${query.toString()}` : '';

  const [ticketsRes, statsRes] = await Promise.all([
    fetchFromBackend<any[]>(`/api/v1/support/admin/tickets${qs}`),
    fetchFromBackend<any>('/api/v1/support/admin/stats'),
  ]);

  if (ticketsRes.error) {
    return NextResponse.json(
      { error: ticketsRes.error },
      { status: ticketsRes.status || 502 }
    );
  }

  return NextResponse.json({
    tickets: ticketsRes.data || [],
    stats: statsRes.data || null,
  });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  const body = await request.json();
  const { action, ticketId, ...payload } = body;

  if (action === 'reply' && ticketId) {
    const res = await fetchFromBackend<any>(
      `/api/v1/support/admin/tickets/${encodeURIComponent(ticketId)}/reply`,
      { method: 'POST', body: JSON.stringify(payload) }
    );
    return NextResponse.json(res.data || { error: res.error }, { status: res.status || 200 });
  }

  if (action === 'note' && ticketId) {
    const res = await fetchFromBackend<any>(
      `/api/v1/support/admin/tickets/${encodeURIComponent(ticketId)}/notes`,
      { method: 'POST', body: JSON.stringify(payload) }
    );
    return NextResponse.json(res.data || { error: res.error }, { status: res.status || 200 });
  }

  // Default: create a ticket via backend
  const res = await fetchFromBackend<any>('/api/v1/support/tickets', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return NextResponse.json(res.data || { error: res.error }, { status: res.status || 201 });
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  const body = await request.json();
  const { action, ticketId, ...payload } = body;

  if (!ticketId) {
    return NextResponse.json({ error: 'ticketId is required' }, { status: 400 });
  }

  const endpoint =
    action === 'refund'
      ? `/api/v1/support/admin/tickets/${encodeURIComponent(ticketId)}/refund`
      : action === 'read'
        ? `/api/v1/support/admin/tickets/${encodeURIComponent(ticketId)}/read`
        : `/api/v1/support/admin/tickets/${encodeURIComponent(ticketId)}`;

  const res = await fetchFromBackend<any>(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return NextResponse.json(res.data || { error: res.error }, { status: res.status || 200 });
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  const { searchParams } = new URL(request.url);
  const ticketId = searchParams.get('id');
  if (!ticketId) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }

  const res = await fetchFromBackend<any>(
    `/api/v1/support/admin/tickets/${encodeURIComponent(ticketId)}`,
    { method: 'DELETE' }
  );
  return NextResponse.json(res.data || { error: res.error }, { status: res.status || 200 });
}
