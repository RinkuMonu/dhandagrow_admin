import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import { getBackendLeads } from '@/lib/suAiBackend';
import { LeadInquiry } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let leads: LeadInquiry[] = [...db.getLeads()];
  let backendConnected = false;

  try {
    const remoteLeads = await getBackendLeads();
    if (Array.isArray(remoteLeads) && remoteLeads.length > 0) {
      backendConnected = true;
      const mappedRemote: LeadInquiry[] = remoteLeads.map((r: any, idx: number) => ({
        id: String(r.id || r._id || `lead-backend-${idx}`),
        name: r.name || r.fullName || 'Prospective Merchant',
        businessName: r.business_name || r.company || 'Retail Shop',
        phone: r.phone || r.phone_number || '+91 98765 00000',
        email: r.email || 'lead@example.com',
        source: 'Website Landing' as const,
        status: (r.status === 'contacted' || r.status === 'converted' ? r.status : 'new') as any,
        notes: r.message || r.notes || 'Inquired via SU AI Platform',
        submittedAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
      }));

      const existingPhones = new Set(mappedRemote.map(l => l.phone));
      const uniqueLocal = leads.filter(l => !existingPhones.has(l.phone));
      leads = [...mappedRemote, ...uniqueLocal];
    }
  } catch (err) {
    // Fallback cleanly
  }

  return NextResponse.json({
    leads,
    backendConnected,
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
