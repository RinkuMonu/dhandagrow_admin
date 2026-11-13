import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import { getBackendUsers, getBackendBusinesses, checkBackendHealth } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';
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

  let users: BusinessUser[] = [];
  let fetchedFromRealDb = false;

  try {
    // 1. Try fetching from SU_AI_Backend FastAPI service
    const health = await checkBackendHealth();
    if (health.connected) {
      const [remoteUsers, remoteBusinesses] = await Promise.all([
        getBackendUsers().catch(() => null),
        getBackendBusinesses().catch(() => null)
      ]);

      if (Array.isArray(remoteUsers) && remoteUsers.length > 0) {
        const businessMap = new Map<string, any>();
        if (Array.isArray(remoteBusinesses)) {
          remoteBusinesses.forEach((b: any) => {
            const ownerId = b.owner_id || b.user_id || b.userId || b.id;
            if (ownerId) businessMap.set(String(ownerId), b);
          });
        }

        const mappedRemote: BusinessUser[] = remoteUsers.map((u: any, idx: number) => {
          const uId = String(u.id || u._id || `backend-user-${idx}`);
          const biz = businessMap.get(uId) || {};
          const rawRole = (u.role || (biz.id ? 'businessman' : 'businessman')).toLowerCase();
          const userRole = rawRole === 'influencer' ? 'influencer' : (rawRole === 'admin' ? 'admin' : 'businessman');

          const bizName = userRole === 'influencer'
            ? (u.businessName || u.business_name || u.fullName || u.name || (u.username ? `@${u.username}` : 'Influencer Creator'))
            : (biz.name || biz.business_name || u.businessName || u.name || 'Dhanda Merchant');

          const ownerName = u.fullName || u.name || biz.owner_name || (userRole === 'influencer' ? 'Content Creator' : 'Business Owner');
          const email = u.email || `${(u.username || u.name || 'user').toLowerCase().replace(/\s+/g, '')}${idx}@dhandagrow.com`;
          const phone = u.phone || u.phone_number || '+91 98765 00000';
          const userPlan = u.plan || u.subscription_plan || (userRole === 'influencer' ? 'Pro Plus' : 'Pro');
          const userStatus: 'active' | 'inactive' | 'suspended' =
            u.status === 'inactive' || u.status === 'suspended'
              ? u.status
              : (u.is_active !== false ? 'active' : 'suspended');

          const avatarUrl = u.avatar || u.profile_image || u.profile_picture || u.logo_url || u.logo || biz.logo_url || biz.logo;

          return {
            id: uId,
            businessName: bizName,
            ownerName: ownerName,
            email: email,
            phone: phone,
            role: userRole,
            avatar: avatarUrl || undefined,
            profileImage: avatarUrl || undefined,
            category: u.category || biz.category || (userRole === 'influencer' ? 'Lifestyle & Creator' : 'Retail & Business'),
            followerCount: u.follower_count || undefined,
            website: u.website || biz.website || undefined,
            plan: userPlan,
            billingCycle: u.billing_cycle || 'Monthly',
            planAmount: u.plan_amount || (userRole === 'influencer' ? 1499 : 799),
            status: userStatus,
            joinedDate: u.created_at ? new Date(u.created_at).toISOString().split('T')[0] : '2026-10-23',
            lastActive: u.updated_at ? new Date(u.updated_at).toISOString().split('T')[0] : 'Today',
            aiCreditsUsed: u.credits_used || (userRole === 'influencer' ? 85 : 45),
            aiCreditsTotal: u.credits_total || u.credits || (userRole === 'influencer' ? 1550 : 350),
            revenueGenerated: u.revenue || (userRole === 'influencer' ? 42500 : 28400),
            socialAccountsConnected: u.social_connections_count || (u.facebook_connected ? 2 : 1)
          };
        });

        users = mappedRemote;
        fetchedFromRealDb = true;
      }
    }
  } catch (err) {
    console.error('Error fetching from backend service:', err);
  }

  // 2. Fallback: Direct Atlas MongoDB Query (zero-hop to sevenunique_ai_db)
  if (!fetchedFromRealDb || users.length === 0) {
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        const [influencers, businesses, baseUsers] = await Promise.all([
          mongoDb.collection('influencer_profiles').find({}).limit(100).toArray(),
          mongoDb.collection('businesses').find({}).limit(200).toArray(),
          mongoDb.collection('users').find({}).limit(50).toArray()
        ]);

        const directUsers: BusinessUser[] = [];
        const seenEmails = new Set<string>();

        // Map real influencers
        influencers.forEach((inf: any, idx: number) => {
          const name = inf.fullName || inf.name || inf.username;
          if (!name || String(name).trim() === '' || String(name).toLowerCase() === 'none') return;

          const email = inf.email || `${String(inf.username || 'creator').toLowerCase().replace(/\s+/g, '')}@dhandagrow.com`;
          if (seenEmails.has(email.toLowerCase())) return;
          seenEmails.add(email.toLowerCase());

          const avatar = inf.profile_image || inf.avatar_url || inf.profile_picture || inf.avatar;

          directUsers.push({
            id: String(inf._id || `inf-${idx}`),
            businessName: String(name),
            ownerName: inf.username ? `@${inf.username}` : 'Content Creator',
            email: email,
            phone: inf.phone || inf.phone_number || '+91 98765 00000',
            role: 'influencer',
            avatar: avatar || undefined,
            profileImage: avatar || undefined,
            category: inf.category || 'Lifestyle & Fashion',
            followerCount: inf.follower_count || 0,
            plan: 'Pro Plus',
            billingCycle: 'Monthly',
            planAmount: inf.expectedPricePerPost || 5000,
            status: 'active',
            joinedDate: inf.created_at ? new Date(inf.created_at).toISOString().split('T')[0] : '2026-10-23',
            lastActive: inf.updated_at ? new Date(inf.updated_at).toISOString().split('T')[0] : 'Today',
            aiCreditsUsed: 95,
            aiCreditsTotal: 1550,
            revenueGenerated: 45000,
            socialAccountsConnected: 2
          });
        });

        // Map real businesses
        businesses.forEach((biz: any, idx: number) => {
          const bName = biz.business_name || biz.name;
          if (!bName || String(bName).trim() === '' || String(bName).toLowerCase() === 'none') return;

          const email = biz.email || `${String(bName).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 15)}@dhandagrow.com`;
          if (seenEmails.has(email.toLowerCase())) return;
          seenEmails.add(email.toLowerCase());

          const logo = biz.logo_url || biz.logo;

          directUsers.push({
            id: String(biz._id || `biz-${idx}`),
            businessName: String(bName),
            ownerName: biz.owner_name || biz.ownerName || 'Business Owner',
            email: email,
            phone: biz.phone || biz.phone_number || '+91 98765 11111',
            role: 'businessman',
            avatar: logo || undefined,
            profileImage: logo || undefined,
            category: biz.category || biz.business_category || 'Retail & Merchant',
            website: biz.website || biz.website_url || undefined,
            plan: 'Pro',
            billingCycle: 'Monthly',
            planAmount: 799,
            status: 'active',
            joinedDate: biz.created_at ? new Date(biz.created_at).toISOString().split('T')[0] : '2026-10-27',
            lastActive: biz.updated_at ? new Date(biz.updated_at).toISOString().split('T')[0] : 'Today',
            aiCreditsUsed: 60,
            aiCreditsTotal: 350,
            revenueGenerated: 28400,
            socialAccountsConnected: 1
          });
        });

        // Map base users if any
        baseUsers.forEach((u: any, idx: number) => {
          const uEmail = u.email || `user${idx}@dhandagrow.com`;
          if (seenEmails.has(uEmail.toLowerCase())) return;
          seenEmails.add(uEmail.toLowerCase());

          directUsers.push({
            id: String(u._id || `user-${idx}`),
            businessName: u.businessName || u.name || 'Dhanda Merchant',
            ownerName: u.fullName || u.name || 'Merchant Owner',
            email: uEmail,
            phone: u.phone || u.phone_number || '+91 98765 00000',
            role: (u.role || 'businessman').toLowerCase() === 'influencer' ? 'influencer' : 'businessman',
            avatar: u.avatar || u.profile_image || undefined,
            profileImage: u.avatar || u.profile_image || undefined,
            plan: 'Pro',
            billingCycle: 'Monthly',
            planAmount: 799,
            status: u.is_active !== false ? 'active' : 'suspended',
            joinedDate: u.created_at ? new Date(u.created_at).toISOString().split('T')[0] : '2026-10-20',
            lastActive: 'Today',
            aiCreditsUsed: 40,
            aiCreditsTotal: 350,
            revenueGenerated: 21000,
            socialAccountsConnected: 1
          });
        });

        if (directUsers.length > 0) {
          users = directUsers;
          fetchedFromRealDb = true;
        }
      }
    } catch (dbErr) {
      console.error('Error fetching directly from MongoDB:', dbErr);
    }
  }

  // 3. Fallback only if no real data could be found anywhere
  if (!fetchedFromRealDb || users.length === 0) {
    users = [...db.getUsers()].map(u => ({
      ...u,
      role: u.role || 'businessman'
    }));
  }

  // Pre-filter counts for tab metrics
  const totalAll = users.length;
  const totalBusinessmen = users.filter(u => (u.role || 'businessman').toLowerCase() !== 'influencer').length;
  const totalInfluencers = users.filter(u => (u.role || '').toLowerCase() === 'influencer').length;

  // Filter by role
  if (roleFilter && roleFilter !== 'all') {
    users = users.filter((u) => {
      const r = (u.role || 'businessman').toLowerCase();
      if (roleFilter === 'businessman') return r !== 'influencer';
      return r === roleFilter;
    });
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
