import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const search = url.searchParams.get('search')?.toLowerCase() || '';
  const plan = url.searchParams.get('plan') || '';
  const status = url.searchParams.get('status') || '';

  let users = db.getUsers();

  if (search) {
    users = users.filter(
      (u) =>
        u.businessName.toLowerCase().includes(search) ||
        u.ownerName.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        u.phone.includes(search)
    );
  }

  if (plan && plan !== 'all') {
    const p = plan.toLowerCase();
    if (p === 'monthly' || p === 'quarterly' || p === 'yearly') {
      users = users.filter((u) => (u.billingCycle || 'Monthly').toLowerCase() === p);
    } else {
      users = users.filter(
        (u) =>
          u.plan.toLowerCase() === p ||
          (u.billingCycle && u.billingCycle.toLowerCase() === p)
      );
    }
  }

  if (status && status !== 'all') {
    users = users.filter((u) => u.status === status);
  }

  return NextResponse.json({ users, total: users.length });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { businessName, ownerName, email, phone, plan, billingCycle, planAmount, status, aiCreditsTotal, socialAccountsConnected } = body;

  if (!businessName || !ownerName || !email || !phone) {
    return NextResponse.json({ error: 'Business name, owner name, email and phone are required.' }, { status: 400 });
  }

  const newUser = db.addUser({
    businessName,
    ownerName,
    email,
    phone,
    plan: plan || 'Pro',
    billingCycle: billingCycle || 'Monthly',
    planAmount: planAmount !== undefined ? Number(planAmount) : undefined,
    status: status || 'active',
    aiCreditsTotal: Number(aiCreditsTotal) || 350,
    socialAccountsConnected: Number(socialAccountsConnected) || 1
  });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Created New Business Account: ${businessName}`,
    'USER_MANAGEMENT',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser',
    `Owner: ${ownerName}, Plan: ${plan}`
  );

  return NextResponse.json({ success: true, user: newUser }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { id, ...updates } = body;

  if (!id) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  const updated = db.updateUser(id, updates);
  if (!updated) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Updated Business User ${updated.businessName}`,
    'USER_MANAGEMENT',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser',
    `Fields updated: ${Object.keys(updates).join(', ')}`
  );

  return NextResponse.json({ success: true, user: updated });
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const url = new URL(request.url);
  const id = url.searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  const ok = db.deleteUser(id);
  if (!ok) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Deleted User Account: ${id}`,
    'USER_MANAGEMENT',
    'WARNING',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser',
    `User ID ${id} was deleted.`
  );

  return NextResponse.json({ success: true, message: 'User deleted' });
}

