import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { fetchFromBackend } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';
import { createAdminNotification } from '@/lib/notifications';

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

function getSupportRangeStart(rangeParam: string | null): Date | null {
  const normalized = (rangeParam || 'All Time').trim().toLowerCase();
  if (!normalized || normalized === 'all time' || normalized === 'all') return null;

  const now = new Date();
  if (normalized === 'today') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  }
  if (normalized === 'last 7 days') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
  }
  if (normalized === 'last 30 days') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0, 0);
  }
  if (normalized === 'this month') {
    return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  }
  return null;
}

function computeAvgResponseTime(tickets: any[], backendStats?: any): string {
  if (backendStats?.avg_response_time) return String(backendStats.avg_response_time);
  if (tickets.length === 0) return '0 hrs';

  const diffsHours: number[] = [];
  for (const t of tickets) {
    const startRaw = t.createdAt || t.created_at;
    const msgs = Array.isArray(t.messages) ? t.messages : [];
    const firstReply = msgs.find((m: any) => m.sender === 'admin' || m.role === 'admin' || m.is_admin);
    const endRaw = firstReply?.timestamp || firstReply?.created_at || t.updatedAt || t.updated_at;
    if (!startRaw || !endRaw) continue;
    const s = new Date(startRaw).getTime();
    const e = new Date(endRaw).getTime();
    if (!Number.isNaN(s) && !Number.isNaN(e) && e > s) {
      diffsHours.push((e - s) / (1000 * 60 * 60));
    }
  }

  if (diffsHours.length === 0) return '0 hrs';
  const avg = diffsHours.reduce((a, b) => a + b, 0) / diffsHours.length;
  if (avg < 1) return `${Math.max(1, Math.round(avg * 60))} mins`;
  return `${avg.toFixed(1)} hrs`;
}

function computeTicketStats(tickets: any[], backendStats?: any) {
  const total = tickets.length;
  const open = tickets.filter((t) => t.status === 'Open').length;
  const inProgress = tickets.filter((t) => t.status === 'In Progress').length;
  const resolved = tickets.filter((t) => t.status === 'Resolved').length;
  const closed = tickets.filter((t) => t.status === 'Closed').length;
  const pending = tickets.filter(
    (t) => t.status === 'Open' || t.status === 'In Progress' || t.status === 'Pending Merchant'
  ).length;
  const slaBreached = tickets.filter((t) => Boolean(t.isSlaBreached || t.is_sla_breached)).length;
  return {
    total,
    open,
    inProgress,
    resolved,
    closed,
    pending,
    slaBreached,
    avgResponseTime: computeAvgResponseTime(tickets, backendStats)
  };
}

function trimInlineDataUrls(value: any): any {
  if (typeof value === 'string') {
    if (value.startsWith('data:image/') && value.length > 16000) {
      return null;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(trimInlineDataUrls);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = trimInlineDataUrls(v);
    }
    return out;
  }
  return value;
}

function filterTicketsByRange(tickets: any[], rangeStart: Date | null): any[] {
  if (!rangeStart) return tickets;
  return tickets.filter((t) => {
    const rawDate = t.createdAt || t.created_at;
    if (!rawDate) return false;
    const d = new Date(rawDate);
    if (Number.isNaN(d.getTime())) return false;
    return d >= rangeStart;
  });
}

function applyTicketFilters(tickets: any[], statusParam: string | null, searchParam: string | null): any[] {
  const statusVal = statusParam?.trim();
  const searchVal = searchParam?.trim().toLowerCase();
  return tickets.filter((t) => {
    if (statusVal && statusVal !== 'All' && t.status !== statusVal) {
      return false;
    }
    if (searchVal) {
      const fields = [
        t.id,
        t.ticket_number,
        t.customerName,
        t.customer_name,
        t.customerEmail,
        t.customer_email,
        t.subject,
        t.category,
        t.description,
      ];
      const matched = fields.some((f) => typeof f === 'string' && f.toLowerCase().includes(searchVal));
      if (!matched) return false;
    }
    return true;
  });
}

function buildPaginatedSupportResponse(
  rangeFiltered: any[],
  searchParams: URLSearchParams,
  backendStats?: any
) {
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 5) || 5));
  const stats = computeTicketStats(rangeFiltered, backendStats);
  const matched = applyTicketFilters(
    rangeFiltered,
    searchParams.get('status'),
    searchParams.get('search')
  );
  const total = matched.length;
  const start = (page - 1) * limit;
  const paged = matched.slice(start, start + limit).map(trimInlineDataUrls);

  return NextResponse.json({
    tickets: paged,
    total,
    page,
    limit,
    stats,
    backendStats: backendStats || null,
  });
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  const { searchParams } = new URL(request.url);
  if (searchParams.get('summary') === '1') {
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        const openCount = await mongoDb.collection('support_tickets').countDocuments({ status: 'Open' });
        return NextResponse.json({ stats: { open: openCount } });
      }
    } catch {
      // Fall through to backend stats endpoint
    }
    const statsRes = await fetchFromBackend<any>('/api/v1/support/admin/stats');
    const openVal = Number(statsRes.data?.open ?? statsRes.data?.open_tickets ?? 0);
    return NextResponse.json({ stats: { open: Number.isFinite(openVal) ? openVal : 0 } });
  }

  const rangeParam = searchParams.get('range');
  const rangeStart = getSupportRangeStart(rangeParam);
  const query = new URLSearchParams();
  for (const key of ['priority', 'category', 'sla_breached']) {
    const val = searchParams.get(key);
    if (val && val !== 'All') query.set(key, val);
  }
  const qs = query.toString() ? `?${query.toString()}` : '';

  const [ticketsRes, statsRes] = await Promise.all([
    fetchFromBackend<any[]>(`/api/v1/support/admin/tickets${qs}`),
    fetchFromBackend<any>('/api/v1/support/admin/stats'),
  ]);

  if (!ticketsRes.error) {
    const rangeFiltered = filterTicketsByRange(ticketsRes.data || [], rangeStart);
    return buildPaginatedSupportResponse(rangeFiltered, searchParams, statsRes.data);
  }

  // Fallback: read support_tickets directly from MongoDB if backend auth/service fails
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const filter: Record<string, any> = {};
      const priorityVal = searchParams.get('priority');
      const categoryVal = searchParams.get('category');
      if (priorityVal && priorityVal !== 'All') filter.priority = priorityVal;
      if (categoryVal && categoryVal !== 'All') filter.category = categoryVal;

      const docs = await mongoDb
        .collection('support_tickets')
        .find(filter)
        .sort({ created_at: -1, createdAt: -1 })
        .limit(250)
        .toArray();

      const mapped = docs.map((d: any) =>
        trimInlineDataUrls({
          ...d,
          id: String(d.id || d.ticket_number || d._id),
        })
      );

      const rangeFiltered = filterTicketsByRange(mapped, rangeStart);
      return buildPaginatedSupportResponse(rangeFiltered, searchParams, statsRes.data);
    }
  } catch (err) {
    console.error('MongoDB support_tickets fallback error:', err);
  }

  return NextResponse.json(
    { error: ticketsRes.error },
    { status: ticketsRes.status || 502 }
  );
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
  if (!res.error) {
    await createAdminNotification({
      title: 'New Support Ticket Created',
      message: `${payload?.subject || 'Support inquiry'} (${payload?.priority || 'Medium'} priority).`,
      type: payload?.priority === 'Critical' || payload?.priority === 'High' ? 'warning' : 'info',
      category: 'Support',
      actionUrl: '/dashboard/support'
    });
  }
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
  if (!res.error && action !== 'read') {
    await createAdminNotification({
      title: action === 'refund' ? 'Support Refund Actioned' : 'Support Ticket Updated',
      message: `Ticket ${ticketId} ${action === 'refund' ? 'refund processed' : `updated (${payload?.status || 'modified'})`}.`,
      type: action === 'refund' ? 'warning' : 'info',
      category: 'Support',
      actionUrl: '/dashboard/support'
    });
  }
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
