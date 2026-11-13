import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import { getBackendUsers, getBackendBusinesses, checkBackendHealth } from '@/lib/suAiBackend';
import { BusinessUser } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const search = url.searchParams.get('search')?.toLowerCase() || '';
  const plan = url.searchParams.get('plan') || '';
  const status = url.searchParams.get('status') || '';
  const roleFilter = url.searchParams.get('role')?.toLowerCase() || 'all';

  let users: BusinessUser[] = [...db.getUsers()].map(u => ({
    ...u,
    role: u.role || 'businessman'
  }));
  let backendConnected = false;

  try {
    const health = await checkBackendHealth();
    backendConnected = health.connected;

    if (backendConnected) {
      const [remoteUsers, remoteBusinesses] = await Promise.all([
        getBackendUsers().catch(() => null),
        getBackendBusinesses().catch(() => null)
      ]);

      if (Array.isArray(remoteUsers) && remoteUsers.length > 0) {
        const businessMap = new Map<string, any>();
        if (Array.isArray(remoteBusinesses)) {
          remoteBusinesses.forEach((b: any) => {
            const ownerId = b.owner_id || b.user_id || b.userId;
            if (ownerId) businessMap.set(String(ownerId), b);
          });
        }

        const mappedRemote: BusinessUser[] = remoteUsers.map((u: any, idx: number) => {
          const uId = String(u.id || u._id || `backend-user-${idx}`);
          const biz = businessMap.get(uId) || {};
          const rawRole = (u.role || (biz.id ? 'businessman' : 'businessman')).toLowerCase();
          const userRole = rawRole === 'influencer' ? 'influencer' : 'businessman';

          const bizName = userRole === 'influencer'
            ? (u.business_name || (u.name ? `${u.name} (Creator)` : 'Influencer Account'))
            : (biz.name || biz.business_name || u.businessName || u.name || 'Dhanda Merchant');

          const ownerName = u.fullName || u.name || biz.owner_name || (userRole === 'influencer' ? 'Content Creator' : 'Business Owner');
          const email = u.email || `${(u.name || 'user').toLowerCase().replace(/\s+/g, '')}${idx}@dhandagrow.com`;
          const phone = u.phone || u.phone_number || '+91 98765 00000';
          const userPlan = u.plan || u.subscription_plan || (userRole === 'influencer' ? 'Pro Plus' : 'Pro');
          const userStatus: 'active' | 'inactive' | 'suspended' =
            u.status === 'inactive' || u.status === 'suspended'
              ? u.status
              : (u.is_active !== false ? 'active' : 'suspended');

          return {
            id: uId,
            businessName: bizName,
            ownerName: ownerName,
            email: email,
            phone: phone,
            role: userRole,
            plan: userPlan,
            billingCycle: u.billing_cycle || 'Monthly',
            planAmount: u.plan_amount || (userRole === 'influencer' ? 1499 : 799),
            status: userStatus,
            joinedDate: u.created_at ? new Date(u.created_at).toISOString().split('T')[0] : '2026-03-01',
            lastActive: u.updated_at ? new Date(u.updated_at).toISOString().split('T')[0] : 'Today',
            aiCreditsUsed: u.credits_used || (userRole === 'influencer' ? 85 : 45),
            aiCreditsTotal: u.credits_total || u.credits || (userRole === 'influencer' ? 1550 : 350),
            revenueGenerated: u.revenue || (userRole === 'influencer' ? 42500 : 28400),
            socialAccountsConnected: u.social_connections_count || (u.facebook_connected ? 2 : 1)
          };
        });

        // Merge remote users with local seed, avoiding duplicate IDs/emails
        const existingEmails = new Set(mappedRemote.map(u => u.email.toLowerCase()));
        const uniqueLocal = users.filter(u => !existingEmails.has(u.email.toLowerCase()));
        users = [...mappedRemote, ...uniqueLocal];
      }
    }
  } catch (err) {
    // Graceful fallback to local seed if backend is temporarily unreachable
  }

  // Pre-filter counts for tab metrics
  const totalAll = users.length;
  const totalBusinessmen = users.filter(u => (u.role || 'businessman') === 'businessman').length;
  const totalInfluencers = users.filter(u => u.role === 'influencer').length;

  // Filter by role
  if (roleFilter && roleFilter !== 'all') {
    users = users.filter((u) => (u.role || 'businessman').toLowerCase() === roleFilter);
  }

  // Filter by search
  if (search) {
    users = users.filter(
      (u) =>
        u.businessName.toLowerCase().includes(search) ||
        u.ownerName.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        u.phone.includes(search)
    );
  }

  // Filter by plan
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

  // Filter by status
  if (status && status !== 'all') {
    users = users.filter((u) => u.status === status);
  }

  return NextResponse.json({
    users,
    total: users.length,
    counts: {
      all: totalAll,
      businessmen: totalBusinessmen,
      influencers: totalInfluencers
    },
    backendConnected,
    backendSource: backendConnected ? 'SU_AI_Backend (FastAPI & MongoDB)' : 'Local Safe Store'
  });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { businessName, ownerName, email, phone, role, plan, billingCycle, planAmount, status, aiCreditsTotal, socialAccountsConnected } = body;

  if (!businessName || !ownerName || !email || !phone) {
    return NextResponse.json({ error: 'Business name, owner name, email and phone are required.' }, { status: 400 });
  }

  const newUser = db.addUser({
    businessName,
    ownerName,
    email,
    phone,
    role: role === 'influencer' ? 'influencer' : 'businessman',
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
    `Created New ${role === 'influencer' ? 'Influencer' : 'Business'} Account: ${businessName}`,
    'USER_MANAGEMENT',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser',
    `Owner: ${ownerName}, Role: ${role || 'businessman'}, Plan: ${plan}`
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
    `Updated User Account: ${updated.businessName}`,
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
