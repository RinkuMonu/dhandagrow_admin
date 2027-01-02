export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'MARKETING_MANAGER' | 'SUPPORT_AGENT';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar?: string;
  twoFactorEnabled: boolean;
  status: 'active' | 'suspended';
  lastLogin?: string;
  createdAt: string;
}

export type BillingCycle = 'Monthly' | 'Quarterly' | 'Yearly';

export const PLAN_PRICING: Record<string, Record<BillingCycle, number>> = {
  Free: {
    Monthly: 0,
    Quarterly: 0,
    Yearly: 0,
  },
  Pro: {
    Monthly: 799,
    Quarterly: 2157,
    Yearly: 7670,
  },
  'Pro Plus': {
    Monthly: 2999,
    Quarterly: 8097,
    Yearly: 28790,
  },
  Business: {
    Monthly: 4999,
    Quarterly: 13497,
    Yearly: 47990,
  },
  'Business Premium': {
    Monthly: 9999,
    Quarterly: 26997,
    Yearly: 95990,
  },
};

export const PLAN_CREDITS: Record<string, number> = {
  Free: 50,
  Pro: 350, // 300 monthly + 50 signup bonus
  'Pro Plus': 1550, // 1500 monthly + 50 signup bonus
  Business: 2550, // 2500 monthly + 50 signup bonus
  'Business Premium': 5050, // 5000 monthly + 50 signup bonus
};

export interface LoginDeviceInfo {
  sessionId?: string;
  device?: string;
  browser?: string;
  deviceType?: string;
  os?: string;
  ip?: string;
  location?: string;
  loginMethod?: string;
  userAgent?: string;
  loggedInAt?: string;
}

export interface BusinessUser {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  role?: 'businessman' | 'influencer' | 'admin' | string;
  avatar?: string;
  profileImage?: string;
  category?: string;
  followerCount?: number;
  website?: string;
  lastActive?: string;
  lastLoginAt?: string;
  activeSessionId?: string | null;
  activeDevice?: LoginDeviceInfo | null;
  loginHistory?: LoginDeviceInfo[];
  firstName?: string;
  lastName?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  authProviders?: string[];
  googleId?: string;
  sellingModel?: string;
  selectedServices?: string[];
  onlinePresence?: string;
  onboardingStep?: number;
  onboardingStatus?: string;
  plan: 'Free' | 'Pro' | 'Pro Plus' | 'Business' | 'Starter' | 'Growth' | 'Enterprise' | string;
  billingCycle?: BillingCycle;
  planAmount?: number;
  status: 'active' | 'inactive' | 'suspended';
  aiCreditsUsed: number;
  aiCreditsTotal: number;
  joinedDate: string;
  revenueGenerated: number;
  socialAccountsConnected: number;
}

export interface PlanConfig {
  id: string;
  name: string;
  planNumber?: string;
  bonusBadge?: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  allFeatures?: string[];
  highlighted: boolean;
  activeSubscribers: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  userName: string;
  userEmail: string;
  planName: string;
  amount: number;
  tax: number;
  date: string;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  paymentMethod: 'UPI' | 'Credit Card' | 'Net Banking' | 'Razorpay';
}

export interface AIToolMetric {
  id: string;
  toolName: string;
  category: 'Text' | 'Social' | 'Video' | 'Automation' | string;
  model?: string;
  requestsToday: number;
  requests24h?: number;
  tokensUsed: number;
  creditsUsed?: number;
  subMetricLabel?: string;
  percentage?: number;
  latencyMs: number;
  status: 'operational' | 'degraded' | 'maintenance';
}

export interface Campaign {
  id: string;
  businessName: string;
  title: string;
  platform: 'WhatsApp' | 'Instagram' | 'Facebook' | 'Google Ads';
  status: 'active' | 'scheduled' | 'completed' | 'paused';
  reach: number;
  clicks: number;
  conversions: number;
  spend: number;
  startDate: string;
  endDate: string;
  tag?: string;
  tagColor?: string;
  thumbnail?: string;
  performanceBreakdown?: {
    reachGrowthPct: string;
    deliveryHealthPct: number;
    deliveryStatus: string;
    inquiriesPct: number;
    viewsPct: number;
    cartAddsPct: number;
  };
}

export interface LeadInquiry {
  id: string;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  source: 'Website Landing' | 'About Page' | 'Pricing Inquiry' | 'Direct Referral';
  status: 'new' | 'contacted' | 'demo_scheduled' | 'converted' | 'lost';
  notes: string;
  submittedAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  authorRole?: string;
  author_role?: string;
  readTime: string;
  read_time?: string;
  published: boolean;
  publishedAt?: string;
  created_at?: string;
  updated_at?: string;
  views: number;
  likes?: number;
  coverImage?: string;
  cover_image?: string;
  tags?: string[];
  featured?: boolean;
  seoTitle?: string;
  seo_title?: string;
  seoDescription?: string;
  seo_description?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  adminName: string;
  adminEmail: string;
  action: string;
  category: 'AUTH' | 'USER_MANAGEMENT' | 'BILLING' | 'SETTINGS' | 'SECURITY';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  ipAddress: string;
  device: string;
  details?: string;
}

export interface ActiveSession {
  id: string;
  adminId: string;
  ipAddress: string;
  browser: string;
  os: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  category: 'System' | 'Billing' | 'Security' | 'AI Engine' | 'Leads' | 'Campaigns';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface InfluencerRecord {
  id: string;
  name: string;
  handle: string;
  platform: 'Instagram' | 'YouTube' | 'LinkedIn' | 'WhatsApp';
  category: 'Local Business' | 'Retail & Dukan' | 'E-commerce' | 'Food & Cafe' | 'Tech & AI';
  followers: string;
  engagementRate: string;
  location: string;
  status: 'Active' | 'Outreach' | 'Negotiation' | 'Completed';
  dealsClosed: number;
  revenueGenerated: string;
  contactEmail: string;
  contactPhone: string;
}


