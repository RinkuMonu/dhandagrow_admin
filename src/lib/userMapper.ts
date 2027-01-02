import { BusinessUser, LoginDeviceInfo } from './types';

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

  // Plan (normalize strictly from backend/MongoDB subscription data; never invent Pro or paid tiers)
  const rawPlan = String(
    u.raw_plan_id ||
    u.plan_id ||
    u.active_plan_id ||
    u.subscription_plan ||
    u.plan ||
    ''
  ).trim();
  const planUp = rawPlan.toUpperCase();
  let plan = 'Free';
  if (role === 'admin' && !rawPlan) {
    plan = 'Enterprise';
  } else if (!rawPlan || planUp === 'FREE' || planUp === 'NONE' || planUp === 'NULL') {
    plan = 'Free';
  } else if (['PRO_STARTER', 'STARTER', 'BASIC', 'PRO_MONTHLY'].includes(planUp)) {
    plan = 'Pro';
  } else if (['PRO_PLUS', 'PRO PLUS', 'GROWTH', 'PRO', 'PRO_ANNUAL'].includes(planUp)) {
    // Preserve already-formatted 'Pro' from backend subscription_plan when raw_plan_id was STARTER
    plan = u.subscription_plan === 'Pro' && rawPlan === 'Pro' ? 'Pro' : 'Pro Plus';
  } else if (['BUSINESS', 'BUSINESS_PRO'].includes(planUp)) {
    plan = 'Business';
  } else if (['BUSINESS_PREMIUM', 'BUSINESS PREMIUM', 'ENTERPRISE', 'INFLUENCER'].includes(planUp)) {
    plan = 'Business Premium';
  } else if (['TEST_PLAN', 'TEST', 'TEST PLAN'].includes(planUp)) {
    plan = 'Test Plan';
  } else {
    plan = rawPlan;
  }

  // Billing Cycle
  const rawCycle = String(u.billing_cycle || u.billingCycle || 'Monthly').toLowerCase();
  const billingCycle =
    rawCycle === 'yearly' || rawCycle === 'annual'
      ? 'Yearly'
      : rawCycle === 'quarterly'
      ? 'Quarterly'
      : 'Monthly';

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
    : 'Not recorded';

  const lastActive = u.last_login_at
    ? new Date(u.last_login_at).toISOString().split('T')[0]
    : u.updated_at
    ? new Date(u.updated_at).toISOString().split('T')[0]
    : 'N/A';

  const creditsTotal =
    typeof u.credits_total === 'number'
      ? u.credits_total
      : role === 'admin'
      ? 0
      : 50;
  const creditsUsed =
    typeof u.credits_used === 'number'
      ? u.credits_used
      : typeof u.credits_remaining === 'number'
      ? Math.max(0, creditsTotal - u.credits_remaining)
      : 0;

  const toIso = (val: any): string | undefined => {
    if (!val) return undefined;
    try {
      const d = val instanceof Date ? val : new Date(val);
      return Number.isNaN(d.getTime()) ? String(val) : d.toISOString();
    } catch {
      return String(val);
    }
  };

  const mapLoginEntry = (raw: any): LoginDeviceInfo | null => {
    if (!raw || typeof raw !== 'object') return null;
    return {
      sessionId: raw.sessionId ? String(raw.sessionId) : undefined,
      device: raw.device || raw.browser || undefined,
      browser: raw.browser || raw.device || undefined,
      deviceType: raw.deviceType || undefined,
      os: raw.os || undefined,
      ip: raw.ip || raw.ipAddress || undefined,
      location: raw.location || raw.deviceLocation || undefined,
      loginMethod: raw.loginMethod || raw.login_method || undefined,
      userAgent: raw.userAgent || raw.user_agent || undefined,
      loggedInAt: toIso(raw.loggedInAt || raw.logged_in_at),
    };
  };

  const loginHistory: LoginDeviceInfo[] = Array.isArray(u.login_history)
    ? u.login_history.map(mapLoginEntry).filter((item: LoginDeviceInfo | null): item is LoginDeviceInfo => Boolean(item))
    : Array.isArray(u.loginHistory)
    ? u.loginHistory.map(mapLoginEntry).filter((item: LoginDeviceInfo | null): item is LoginDeviceInfo => Boolean(item))
    : [];

  const activeDevice =
    mapLoginEntry(u.active_device || u.activeDevice) ||
    (loginHistory.length > 0 ? loginHistory[0] : null);

  const lastLoginAt = toIso(u.last_login_at || u.lastLoginAt || activeDevice?.loggedInAt);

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
    billingCycle,
    planAmount: typeof u.plan_amount === 'number' ? u.plan_amount : 0,
    status,
    joinedDate,
    lastActive,
    lastLoginAt,
    activeSessionId: u.active_session_id || u.activeSessionId || null,
    activeDevice,
    loginHistory,
    aiCreditsUsed: creditsUsed,
    aiCreditsTotal: creditsTotal,
    revenueGenerated: typeof u.revenue === 'number' ? u.revenue : 0,
    socialAccountsConnected: Array.isArray(u.authProviders)
      ? u.authProviders.length
      : (u.social_connections_count || 0),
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

