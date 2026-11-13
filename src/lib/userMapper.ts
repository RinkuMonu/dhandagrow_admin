import { BusinessUser } from './types';

export function mapMongoUserToBusinessUser(u: any, idx = 0): BusinessUser {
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
  const plan =
    u.plan ||
    u.subscription_plan ||
    (role === 'influencer' ? 'Pro Plus' : (role === 'admin' ? 'Enterprise' : 'Pro'));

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
      : (u.social_connections_count || 1),
    firstName: u.firstName || undefined,
    lastName: u.lastName || undefined,
    emailVerified: Boolean(u.email_verified),
    phoneVerified: Boolean(u.phone_verified),
    authProviders: Array.isArray(u.authProviders) ? u.authProviders : [],
    googleId: u.googleId || undefined,
    sellingModel: u.selling_model || undefined,
    selectedServices: Array.isArray(u.selected_services)
      ? u.selected_services
      : Array.isArray(u.selectedServices)
      ? u.selectedServices
      : [],
    onlinePresence: u.online_presence || u.presence || undefined,
    onboardingStep: typeof u.onboarding_step === 'number' ? u.onboarding_step : undefined,
    onboardingStatus: u.onboarding_status || undefined,
  };
}

/**
 * Returns a proxy URL for external avatar images to bypass browser referer checks and ad-blockers (e.g. Brave)
 */
export function getSafeAvatarUrl(rawUrl?: string, fallbackName?: string, role?: string): string {
  if (!rawUrl || rawUrl.trim() === '') {
    const seed = encodeURIComponent(fallbackName || 'User');
    const color = role === 'admin' ? 'f59e0b' : role === 'influencer' ? 'd946ef' : '7c3aed';
    return `https://api.dicebear.com/7.x/initials/svg?seed=${seed}&backgroundColor=${color}`;
  }

  // If already proxied
  if (rawUrl.startsWith('/api/proxy-image')) return rawUrl;

  // External URLs (Google CDN, Facebook, Unsplash, etc.)
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    // If it's Google user content, proxy it through our API to bypass 403 / 429 referer restrictions
    if (rawUrl.includes('googleusercontent.com') || rawUrl.includes('fbcdn.net')) {
      return `/api/proxy-image?url=${encodeURIComponent(rawUrl)}`;
    }
    return rawUrl;
  }

  // Relative backend path
  if (rawUrl.startsWith('/')) {
    return `http://127.0.0.1:8000${rawUrl}`;
  }

  return rawUrl;
}

