import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import { createAdminNotification } from '@/lib/notifications';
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

  await createAdminNotification({
    title: `Lead Status: ${status}`,
    message: `${updated.name} (${updated.businessName}) moved to ${status}.`,
    type: status === 'converted' ? 'success' : 'info',
    category: 'Leads',
    actionUrl: '/dashboard/leads'
  });

  return NextResponse.json({ success: true, lead: updated });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { name, businessName, phone, email, source, notes, status } = body;

  if (!name || !phone) {
    return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 });
  }

  const newLead = db.addLead({
    name: name.trim(),
    businessName: businessName?.trim() || 'Local Enterprise',
    phone: phone.trim(),
    email: email?.trim() || 'inquiry@dhandagrow.com',
    source: source || 'Direct Referral',
    status: status || 'new',
    notes: notes?.trim() || 'Direct inquiry submitted via admin CRM'
  });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `New Lead Added: ${newLead.name} (${newLead.businessName})`,
    'USER_MANAGEMENT',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  await createAdminNotification({
    title: 'New Business Lead Added',
    message: `${newLead.name} (${newLead.businessName}) — Source: ${newLead.source}.`,
    type: 'info',
    category: 'Leads',
    actionUrl: '/dashboard/leads'
  });

  return NextResponse.json({ success: true, lead: newLead }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'Lead ID required' }, { status: 400 });

  const deleted = db.deleteLead(id);
  if (!deleted) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Lead Deleted: ID ${id}`,
    'USER_MANAGEMENT',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser'
  );

  return NextResponse.json({ success: true });
}
