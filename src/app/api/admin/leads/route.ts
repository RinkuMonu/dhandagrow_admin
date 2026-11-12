import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const leads = db.getLeads();
  return NextResponse.json({
    leads,
    summary: {
      total: leads.length,
      newLeads: leads.filter((l) => l.status === 'new').length,
      converted: leads.filter((l) => l.status === 'converted').length
    }
  });
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { id, status, notes } = body;

  if (!id || !status) return NextResponse.json({ error: 'ID and status required' }, { status: 400 });

  const updated = db.updateLeadStatus(id, status, notes);
  if (!updated) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Lead Status Updated: ${updated.name} -> ${status}`,
    'USER_MANAGEMENT',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true, lead: updated });
}

