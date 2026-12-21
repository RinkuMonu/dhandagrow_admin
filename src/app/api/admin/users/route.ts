import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getBackendUsers, checkBackendHealth } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';
import { BusinessUser, BillingCycle, PLAN_PRICING, PLAN_CREDITS } from '@/lib/types';
import { mapMongoUserToBusinessUser } from '@/lib/userMapper';
import { createAdminNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

async function enrichUsersDirectlyFromMongo(mongoDb: any): Promise<any[]> {
  const [mongoUsers, businesses, subs, paidAggs, creditAggs] = await Promise.all([
    mongoDb.collection('users').find({}, { projection: { hashed_password: 0 } }).sort({ _id: -1 }).toArray(),
    mongoDb.collection('businesses').find({}).toArray(),
    mongoDb.collection('subscriptions').find({}).sort({ _id: -1 }).toArray(),
    mongoDb
      .collection('payment_transactions')
      .aggregate([
        { $match: { status: 'success' } },
        { $group: { _id: '$user_id', total_revenue: { $sum: { $ifNull: ['$amount', 0] } } } },
      ])
      .toArray(),
    mongoDb
      .collection('credit_transactions')
      .aggregate([
        { $match: { transaction_type: 'deduction' } },
        { $group: { _id: '$user_id', credits_deducted: { $sum: { $abs: { $ifNull: ['$amount', 0] } } } } },
      ])
      .toArray(),
  ]);

  const bizByOwner = new Map<string, any>();
  for (const b of businesses) {
    const ownerId = String(b.owner_id || b.ownerId || b.user_id || b.userId || '');
    if (!ownerId) continue;
    const prev = bizByOwner.get(ownerId);
    if (!prev || (!prev.name && b.name)) {
      bizByOwner.set(ownerId, b);
    }
  }

  const subByUser = new Map<string, any>();
  for (const s of subs) {
    const uid = String(s.user_id || '');
    if (uid && !subByUser.has(uid)) {
      subByUser.set(uid, s);
    }
  }

  const revByUser = new Map<string, number>();
  for (const p of paidAggs) {
    if (p._id) revByUser.set(String(p._id), Number(p.total_revenue || 0));
  }

  const deductedByUser = new Map<string, number>();
  for (const c of creditAggs) {
    if (c._id) deductedByUser.set(String(c._id), Number(c.credits_deducted || 0));
  }

  return mongoUsers.map((u: any) => {
    const uid = String(u._id);
    const biz = bizByOwner.get(uid) || {};
    const sub = subByUser.get(uid) || {};
    const totalRev = revByUser.get(uid) || 0;
    const deducted = deductedByUser.get(uid) || 0;
    const creditsTotal = sub.credits_total ?? 50;
    const creditsRemaining = sub.credits_remaining ?? Math.max(0, creditsTotal - deducted);

    return {
      ...u,
      id: uid,
      business_name: u.business_name || biz.name || biz.business_name,
      business_category: u.business_category || biz.category,
      website: u.website || biz.website,
      subscription_plan: sub.plan_id || sub.plan || biz.active_plan_id || u.plan || 'FREE',
      billing_cycle: sub.billing_cycle || biz.billing_cycle || 'monthly',
      credits_total: creditsTotal,
      credits_remaining: creditsRemaining,
      credits_used: Math.max(0, creditsTotal - creditsRemaining, deducted),
      revenue: totalRev,
    };
  });
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const search = url.searchParams.get('search')?.toLowerCase() || '';
  const plan = url.searchParams.get('plan') || '';
  const status = url.searchParams.get('status') || '';
  const roleFilter = url.searchParams.get('role')?.toLowerCase() || 'all';

  let rawUsers: any[] = [];

  // 1. Prefer enriched live users directly from SU_AI_Backend service (joined with subscriptions, businesses, payments)
  try {
    const health = await checkBackendHealth();
    if (health.connected) {
      const backendUsers = await getBackendUsers().catch(() => null);
      if (Array.isArray(backendUsers) && backendUsers.length > 0) {
        rawUsers = backendUsers;
      }
    }
  } catch (err) {
    console.error('Error fetching enriched users from SU_AI_Backend:', err);
  }

  // 2. Fallback to direct MongoDB join if FastAPI backend is temporarily unreachable
  if (rawUsers.length === 0) {
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        rawUsers = await enrichUsersDirectlyFromMongo(mongoDb);
      }
    } catch (dbErr) {
      console.error('Error fetching directly from MongoDB users:', dbErr);
    }
  }

  let users: BusinessUser[] = rawUsers.map((u, idx) => mapMongoUserToBusinessUser(u, idx));

  const totalAll = users.length;
  const totalBusinessmen = users.filter((u) => u.role === 'businessman' || u.role === 'admin').length;
  const totalInfluencers = users.filter((u) => u.role === 'influencer').length;

  if (roleFilter && roleFilter !== 'all') {
    if (roleFilter === 'businessman') {
      users = users.filter((u) => u.role === 'businessman' || u.role === 'admin');
    } else if (roleFilter === 'influencer') {
      users = users.filter((u) => u.role === 'influencer');
    } else {
      users = users.filter((u) => (u.role || '').toLowerCase() === roleFilter);
    }
  }

  if (search) {
    users = users.filter(
      (u) =>
        u.businessName.toLowerCase().includes(search) ||
        u.ownerName.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        u.phone.includes(search) ||
        (u.category && u.category.toLowerCase().includes(search))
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

  const filteredTotal = users.length;
  const pageParam = url.searchParams.get('page');
  const limitParam = url.searchParams.get('limit');
  const shouldPaginate = pageParam !== null || limitParam !== null;
  const limit = Math.max(1, Math.min(100, Number(limitParam || 10) || 10));
  const totalPages = Math.max(1, Math.ceil(filteredTotal / limit));
  const page = Math.max(1, Math.min(totalPages, Number(pageParam || 1) || 1));
  const pagedUsers = shouldPaginate
    ? users.slice((page - 1) * limit, page * limit)
    : users;

  return NextResponse.json({
    users: pagedUsers,
    total: filteredTotal,
    page,
    limit,
    totalPages,
    counts: {
      all: totalAll,
      businessmen: totalBusinessmen,
      influencers: totalInfluencers
    }
  });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const businessName = String(body?.businessName || '').trim();
  const ownerName = String(body?.ownerName || '').trim();
  const email = String(body?.email || '').trim().toLowerCase();
  const phone = String(body?.phone || '').trim();
  const role = body?.role === 'influencer' ? 'influencer' : 'businessman';
  const plan = String(body?.plan || 'Pro').trim() || 'Pro';
  const billingCycle = (['Monthly', 'Quarterly', 'Yearly'].includes(body?.billingCycle)
    ? body.billingCycle
    : 'Monthly') as BillingCycle;
  const status = (['active', 'inactive', 'suspended'].includes(body?.status)
    ? body.status
    : 'active') as 'active' | 'inactive' | 'suspended';

  if (!businessName || !ownerName || !email || !phone) {
    return NextResponse.json(
      { error: 'Business name, owner name, email, and phone are required' },
      { status: 400 }
    );
  }

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json(
        { error: 'Database connection unavailable' },
        { status: 503 }
      );
    }

    const usersCol = mongoDb.collection('users');
    const existing = await usersCol.findOne({
      $or: [{ email }, { phone_number: phone }, { phone }]
    });
    if (existing) {
      const isEmailDup = String(existing.email || '').toLowerCase() === email;
      return NextResponse.json(
        {
          error: isEmailDup
            ? 'An account with this email already exists'
            : 'An account with this phone number already exists'
        },
        { status: 409 }
      );
    }

    const [firstName, ...restName] = ownerName.split(/\s+/);
    const lastName = restName.join(' ');
    const planAmount = PLAN_PRICING[plan]?.[billingCycle] ?? 0;
    const creditsTotal = Number(body?.aiCreditsTotal) || PLAN_CREDITS[plan] || 350;
    const now = new Date();

    const newUserDoc = {
      businessName,
      business_name: businessName,
      fullName: ownerName,
      name: ownerName,
      firstName: firstName || ownerName,
      lastName,
      email,
      phone,
      phone_number: phone,
      role,
      accountType: role,
      plan,
      subscription_plan: plan,
      billing_cycle: billingCycle,
      plan_amount: planAmount,
      status,
      is_active: status === 'active',
      credits_used: 0,
      credits_total: creditsTotal,
      social_connections_count: Number(body?.socialAccountsConnected) || 0,
      email_verified: false,
      phone_verified: false,
      authProviders: ['admin_created'],
      created_at: now,
      updated_at: now,
    };

    const result = await usersCol.insertOne(newUserDoc);
    const createdUser = mapMongoUserToBusinessUser({
      ...newUserDoc,
      _id: result.insertedId,
    });

    await createAdminNotification({
      title: `New ${role === 'influencer' ? 'Influencer' : 'Business'} Account Created`,
      message: `${businessName} (${ownerName}) registered on the ${plan} plan.`,
      type: 'success',
      category: 'Users',
      actionUrl: '/dashboard/users'
    });

    return NextResponse.json({ user: createdUser }, { status: 201 });
  } catch (err: any) {
    console.error('Error creating user in MongoDB:', err);
    if (err?.code === 11000) {
      const dupField = Object.keys(err?.keyPattern || {})[0] || 'field';
      const friendlyField = dupField === 'phone_number' ? 'phone number' : dupField;
      return NextResponse.json(
        { error: `An account with this ${friendlyField} already exists` },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: err?.message || 'Failed to create account' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const id = String(body?.id || '').trim();
  if (!id) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  const businessName = String(body?.businessName || '').trim();
  const ownerName = String(body?.ownerName || '').trim();
  const email = body?.email ? String(body.email).trim().toLowerCase() : '';
  const phone = body?.phone ? String(body.phone).trim() : '';
  const role =
    body?.role === 'influencer'
      ? 'influencer'
      : body?.role === 'admin'
      ? 'admin'
      : 'businessman';
  const plan = String(body?.plan || 'Pro').trim() || 'Pro';
  const billingCycle = (['Monthly', 'Quarterly', 'Yearly'].includes(body?.billingCycle)
    ? body.billingCycle
    : 'Monthly') as BillingCycle;
  const status = (['active', 'inactive', 'suspended'].includes(body?.status)
    ? body.status
    : 'active') as 'active' | 'inactive' | 'suspended';

  if (!businessName || !ownerName) {
    return NextResponse.json(
      { error: 'Account / Brand name and Owner / Creator name are required' },
      { status: 400 }
    );
  }

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json(
        { error: 'Database connection unavailable' },
        { status: 503 }
      );
    }

    const usersCol = mongoDb.collection('users');
    const idQuery: any = ObjectId.isValid(id)
      ? { $or: [{ _id: new ObjectId(id) }, { _id: id }] }
      : { _id: id };

    const existingUser = await usersCol.findOne(idQuery);
    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check email/phone uniqueness against other accounts
    const conflictConditions: any[] = [];
    if (email && email !== 'no email') conflictConditions.push({ email });
    if (phone && phone !== 'Not provided') {
      conflictConditions.push({ phone_number: phone }, { phone });
    }
    if (conflictConditions.length > 0) {
      const conflict = await usersCol.findOne({
        _id: { $ne: existingUser._id },
        $or: conflictConditions
      });
      if (conflict) {
        const isEmailDup = email && String(conflict.email || '').toLowerCase() === email;
        return NextResponse.json(
          {
            error: isEmailDup
              ? 'Another account with this email already exists'
              : 'Another account with this phone number already exists'
          },
          { status: 409 }
        );
      }
    }

    const [firstName, ...restName] = ownerName.split(/\s+/);
    const lastName = restName.join(' ');
    const planAmount = PLAN_PRICING[plan]?.[billingCycle] ?? 0;
    const creditsTotal = Number(body?.aiCreditsTotal) || PLAN_CREDITS[plan] || 350;

    const updateFields: Record<string, any> = {
      businessName,
      business_name: businessName,
      fullName: ownerName,
      name: ownerName,
      firstName: firstName || ownerName,
      lastName,
      role,
      accountType: role,
      plan,
      subscription_plan: plan,
      billing_cycle: billingCycle,
      plan_amount: planAmount,
      status,
      is_active: status === 'active',
      credits_total: creditsTotal,
      updated_at: new Date()
    };

    if (email && email !== 'no email') updateFields.email = email;
    if (phone && phone !== 'Not provided') {
      updateFields.phone = phone;
      updateFields.phone_number = phone;
    }

    await usersCol.updateOne({ _id: existingUser._id }, { $set: updateFields });
    const updatedDoc = await usersCol.findOne({ _id: existingUser._id });
    const mappedUser = mapMongoUserToBusinessUser(updatedDoc || { ...existingUser, ...updateFields });

    await createAdminNotification({
      title: status === 'suspended' ? 'Account Suspended' : 'Account Updated',
      message: `${businessName} (${role}) updated — Status: ${status}, Plan: ${plan}.`,
      type: status === 'suspended' ? 'warning' : 'info',
      category: 'Users',
      actionUrl: '/dashboard/users'
    });

    return NextResponse.json({ user: mappedUser }, { status: 200 });
  } catch (err: any) {
    console.error('Error updating user in MongoDB:', err);
    if (err?.code === 11000) {
      const dupField = Object.keys(err?.keyPattern || {})[0] || 'field';
      const friendlyField = dupField === 'phone_number' ? 'phone number' : dupField;
      return NextResponse.json(
        { error: `Another account with this ${friendlyField} already exists` },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: err?.message || 'Failed to update account' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const id = String(url.searchParams.get('id') || '').trim();
  if (!id) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  try {
    const mongoDb = await getMongoDb();
    if (!mongoDb) {
      return NextResponse.json(
        { error: 'Database connection unavailable' },
        { status: 503 }
      );
    }

    const usersCol = mongoDb.collection('users');
    const idQuery: any = ObjectId.isValid(id)
      ? { $or: [{ _id: new ObjectId(id) }, { _id: id }] }
      : { _id: id };

    const result = await usersCol.deleteOne(idQuery);
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    await createAdminNotification({
      title: 'Account Deleted',
      message: `Account ID ${id} was permanently removed from MongoDB.`,
      type: 'alert',
      category: 'Users',
      actionUrl: '/dashboard/users'
    });

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (err: any) {
    console.error('Error deleting user in MongoDB:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to delete account' },
      { status: 500 }
    );
  }
}
