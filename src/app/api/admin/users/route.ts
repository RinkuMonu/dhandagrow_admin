import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getBackendUsers, checkBackendHealth } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';
import { BusinessUser } from '@/lib/types';

export const dynamic = 'force-dynamic';

function mapMongoUserToBusinessUser(u: any, idx: number): BusinessUser {
  const uId = String(u.id || u._id || `user-${idx}`);

  // Determine role strictly from the MongoDB user document
  const rawRole = String(u.role || u.accountType || '').toLowerCase().trim();
  let role: 'businessman' | 'influencer' | 'admin' = 'businessman';
  if (rawRole === 'influencer' || rawRole === 'creator') {
    role = 'influencer';
  } else if (rawRole === 'admin' || rawRole === 'super_admin') {
    role = 'admin';
  } else {
    role = 'businessman';
  }

  // Business / Display Name
  const businessName =
    u.businessName ||
    u.business_name ||
    u.name ||
    u.fullName ||
    [u.firstName, u.lastName].filter(Boolean).join(' ') ||
    (role === 'influencer' ? 'Creator Account' : 'Business Account');

  // Owner Name
  const ownerName =
    u.fullName ||
    [u.firstName, u.lastName].filter(Boolean).join(' ') ||
    u.name ||
    (role === 'influencer' ? 'Content Creator' : (role === 'admin' ? 'Super Admin' : 'Business Owner'));

  // Email & Phone
  const email = u.email || 'No email';
  const phone = u.phone_number || u.phone || 'Not provided';

  // Profile Image / Avatar
  const avatar =
    u.profileImageUrl ||
    u.image ||
    u.avatar ||
    u.avatar_url ||
    u.business_logo ||
    u.logo ||
    u.logo_url;

  // Plan
  const plan = u.plan || u.subscription_plan || (role === 'influencer' ? 'Pro Plus' : (role === 'admin' ? 'Enterprise' : 'Pro'));

  // Status
  let status: 'active' | 'inactive' | 'suspended' = 'active';
  if (u.status === 'suspended' || u.status === 'inactive') {
    status = u.status;
  } else if (u.is_active === false) {
    status = 'suspended';
  }

  // Dates
  const joinedDate = u.created_at
    ? new Date(u.created_at).toISOString().split('T')[0]
    : '2026-11-13';

  return {
    id: uId,
    businessName,
    ownerName,
    email,
    phone,
    role,
    avatar: avatar || undefined,
    profileImage: avatar || undefined,
    category:
      u.business_category ||
      u.business_type ||
      u.category ||
      (role === 'influencer' ? 'Influencer / Creator' : (role === 'admin' ? 'System Administrator' : 'Business / Shop')),
    followerCount: u.follower_count || undefined,
    website: u.website || u.website_url || undefined,
    plan,
    billingCycle: u.billing_cycle || 'Monthly',
    planAmount: u.plan_amount || (role === 'influencer' ? 1499 : (role === 'admin' ? 0 : 799)),
    status,
    joinedDate,
    lastActive: 'Today',
    aiCreditsUsed: u.credits_used || (role === 'admin' ? 0 : 45),
    aiCreditsTotal: u.credits_total || (role === 'influencer' ? 1550 : 350),
    revenueGenerated: u.revenue || (role === 'influencer' ? 15000 : 25000),
    socialAccountsConnected: Array.isArray(u.authProviders)
      ? u.authProviders.length
      : (u.social_connections_count || 1)
  };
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

  // 1. Fetch directly from MongoDB users collection (fastest, 100% direct)
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const mongoUsers = await mongoDb.collection('users').find({}).toArray();
      if (Array.isArray(mongoUsers) && mongoUsers.length > 0) {
        rawUsers = mongoUsers;
      }
    }
  } catch (dbErr) {
    console.error('Error fetching directly from MongoDB users:', dbErr);
  }

  // 2. Fallback to SU_AI_Backend FastAPI service
  if (rawUsers.length === 0) {
    try {
      const health = await checkBackendHealth();
      if (health.connected) {
        const backendUsers = await getBackendUsers().catch(() => null);
        if (Array.isArray(backendUsers) && backendUsers.length > 0) {
          rawUsers = backendUsers;
        }
      }
    } catch (err) {
      console.error('Error fetching from backend service:', err);
    }
  }

  // Map to BusinessUser format strictly from db["users"]
  let users: BusinessUser[] = rawUsers.map((u, idx) => mapMongoUserToBusinessUser(u, idx));

  // Counts for tabs
  const totalAll = users.length;
  const totalBusinessmen = users.filter((u) => u.role === 'businessman' || u.role === 'admin').length;
  const totalInfluencers = users.filter((u) => u.role === 'influencer').length;

  // Filter by role
  if (roleFilter && roleFilter !== 'all') {
    if (roleFilter === 'businessman') {
      users = users.filter((u) => u.role === 'businessman' || u.role === 'admin');
    } else if (roleFilter === 'influencer') {
      users = users.filter((u) => u.role === 'influencer');
    } else {
      users = users.filter((u) => (u.role || '').toLowerCase() === roleFilter);
    }
  }

  // Filter by search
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
    }
  });
}
