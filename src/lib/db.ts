import {
  AdminUser,
  BusinessUser,
  PlanConfig,
  Transaction,
  AIToolMetric,
  Campaign,
  LeadInquiry,
  BlogPost,
  ActiveSession,
  BillingCycle,
  PLAN_PRICING,
  PLAN_CREDITS
} from './types';
import bcrypt from 'bcryptjs';

const initialAdminPassword =
  process.env.ADMIN_INITIAL_PASSWORD || 'DhandaGrow@2026!';

const DEFAULT_HASH = bcrypt.hashSync(initialAdminPassword, 10);

function relativeDateIso(daysAgo: number, hour = 11, minute = 30): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export interface AdminWithCredentials extends AdminUser {
  passwordHash: string;
}

export interface DatabaseState {
  admins: AdminWithCredentials[];
  users: BusinessUser[];
  plans: PlanConfig[];
  transactions: Transaction[];
  aiTools: AIToolMetric[];
  campaigns: Campaign[];
  leads: LeadInquiry[];
  blogPosts: BlogPost[];
  sessions: ActiveSession[];
}

// Initial seed data
const initialDbState: DatabaseState = {
  admins: [
    {
      id: 'adm-001',
      name: 'Super Admin (DhandaGrow)',
      email: 'admin@dhandagrow.com',
      role: 'SUPER_ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      twoFactorEnabled: false,
      status: 'active',
      lastLogin: new Date().toISOString(),
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: DEFAULT_HASH
    },
    {
      id: 'adm-002',
      name: 'Priya Patel',
      email: 'priya@dhandagrow.com',
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      twoFactorEnabled: false,
      status: 'active',
      lastLogin: '2026-11-10T14:32:00.000Z',
      createdAt: '2026-02-15T00:00:00.000Z',
      passwordHash: DEFAULT_HASH
    },
    {
      id: 'adm-003',
      name: 'Rahul Verma',
      email: 'rahul@dhandagrow.com',
      role: 'MARKETING_MANAGER',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      twoFactorEnabled: false,
      status: 'active',
      lastLogin: '2026-11-11T09:15:00.000Z',
      createdAt: '2026-03-20T00:00:00.000Z',
      passwordHash: DEFAULT_HASH
    }
  ],
  users: [
    {
      id: 'usr-101',
      businessName: 'Sharma Electronics & Mobile Care',
      ownerName: 'Sunil Sharma',
      email: 'sunil@sharmaelectronics.in',
      phone: '+91 98290 12345',
      plan: 'Pro',
      billingCycle: 'Monthly',
      planAmount: 799,
      status: 'active',
      aiCreditsUsed: 120,
      aiCreditsTotal: 350,
      joinedDate: '2026-04-12',
      revenueGenerated: 9588,
      socialAccountsConnected: 3
    },
    {
      id: 'usr-102',
      businessName: 'Rajdhani Saree Mandir',
      ownerName: 'Vikas Jain',
      email: 'vikas@rajdhanisarees.com',
      phone: '+91 98765 43210',
      plan: 'Business',
      billingCycle: 'Yearly',
      planAmount: 47990,
      status: 'active',
      aiCreditsUsed: 2150,
      aiCreditsTotal: 2550,
      joinedDate: '2026-05-01',
      revenueGenerated: 47990,
      socialAccountsConnected: 5
    },
    {
      id: 'usr-103',
      businessName: 'Chai & Chaska Cafe Group',
      ownerName: 'Rohan Mehta',
      email: 'rohan@chaichaska.in',
      phone: '+91 99887 66554',
      plan: 'Pro Plus',
      billingCycle: 'Quarterly',
      planAmount: 8097,
      status: 'active',
      aiCreditsUsed: 1240,
      aiCreditsTotal: 1550,
      joinedDate: '2026-03-15',
      revenueGenerated: 24291,
      socialAccountsConnected: 4
    },
    {
      id: 'usr-104',
      businessName: 'Agrawal Sweets & Namkeen',
      ownerName: 'Mahesh Agrawal',
      email: 'mahesh@agrawalsweets.com',
      phone: '+91 98260 99887',
      plan: 'Pro',
      billingCycle: 'Quarterly',
      planAmount: 2157,
      status: 'active',
      aiCreditsUsed: 180,
      aiCreditsTotal: 350,
      joinedDate: '2026-07-20',
      revenueGenerated: 6471,
      socialAccountsConnected: 2
    },
    {
      id: 'usr-105',
      businessName: 'FitZone Elite Gym',
      ownerName: 'Kabir Oberoi',
      email: 'kabir@fitzoneindia.com',
      phone: '+91 97112 33445',
      plan: 'Pro Plus',
      billingCycle: 'Monthly',
      planAmount: 2999,
      status: 'active',
      aiCreditsUsed: 680,
      aiCreditsTotal: 1550,
      joinedDate: '2026-06-18',
      revenueGenerated: 17994,
      socialAccountsConnected: 3
    },
    {
      id: 'usr-106',
      businessName: 'Vogue Couture & Boutique',
      ownerName: 'Ananya Singhania',
      email: 'ananya@voguecouture.in',
      phone: '+91 98200 44556',
      plan: 'Business',
      billingCycle: 'Quarterly',
      planAmount: 13497,
      status: 'active',
      aiCreditsUsed: 1980,
      aiCreditsTotal: 2550,
      joinedDate: '2026-02-10',
      revenueGenerated: 40491,
      socialAccountsConnected: 6
    },
    {
      id: 'usr-107',
      businessName: 'Apex Medical Hall & Pharma',
      ownerName: 'Dr. Rakesh Gupta',
      email: 'rakesh@apexpharma.in',
      phone: '+91 94140 55667',
      plan: 'Free',
      billingCycle: 'Monthly',
      planAmount: 0,
      status: 'suspended',
      aiCreditsUsed: 50,
      aiCreditsTotal: 50,
      joinedDate: '2026-08-05',
      revenueGenerated: 0,
      socialAccountsConnected: 1
    },
    {
      id: 'usr-108',
      businessName: 'Bharat Auto Spare Parts',
      ownerName: 'Harpreet Singh',
      email: 'harpreet@bharatauto.co.in',
      phone: '+91 98140 77889',
      plan: 'Pro',
      billingCycle: 'Yearly',
      planAmount: 7670,
      status: 'active',
      aiCreditsUsed: 290,
      aiCreditsTotal: 350,
      joinedDate: '2026-05-24',
      revenueGenerated: 7670,
      socialAccountsConnected: 2
    }
  ],
  plans: [
    {
      id: 'plan-pro',
      planNumber: 'PLAN 1',
      bonusBadge: '300 monthly + 50 signup bonus',
      name: 'Pro',
      price: 799,
      period: '/month',
      description: 'AI creation, marketing, publishing and business tools.',
      features: [
        '300 monthly credits',
        '50 signup bonus credits (one time)',
        'AI creation, marketing and publishing tools'
      ],
      highlighted: false,
      activeSubscribers: 840
    },
    {
      id: 'plan-pro-plus',
      planNumber: 'PLAN 2',
      bonusBadge: '1,500 monthly + 50 signup bonus',
      name: 'Pro Plus',
      price: 2999,
      period: '/month',
      description: 'Everything in Pro, plus advanced intelligence and business tools.',
      features: [
        '1,500 monthly credits',
        '50 signup bonus credits (one time)',
        'Business analytics, CRM and AI intelligence'
      ],
      highlighted: true,
      activeSubscribers: 612
    },
    {
      id: 'plan-business',
      planNumber: 'PLAN 3',
      bonusBadge: '2,500 monthly + 50 signup bonus',
      name: 'Business',
      price: 4999,
      period: '/month',
      description: 'Everything in Pro Plus, with the complete business service suite.',
      features: [
        '2,500 monthly credits',
        '50 signup bonus credits (one time)',
        'Complete AI creation and business intelligence suite'
      ],
      highlighted: false,
      activeSubscribers: 236
    },
    {
      id: 'plan-business-premium',
      planNumber: 'PLAN 4',
      bonusBadge: '5,000 monthly + 50 signup bonus',
      name: 'Business Premium',
      price: 9999,
      period: '/month',
      description: 'Everything in Business, plus premium services and company brand kit.',
      features: [
        '5,000 monthly credits',
        '50 signup bonus credits (one time)',
        'Premium services and company brand kit'
      ],
      highlighted: false,
      activeSubscribers: 154
    }
  ],
  transactions: [
    {
      id: 'txn-901',
      invoiceNumber: 'DG-INV-2026-901',
      userName: 'Vikas Jain (Rajdhani Saree)',
      userEmail: 'vikas@rajdhanisarees.com',
      planName: 'Business Premium',
      amount: 9999,
      tax: 1799.82,
      date: relativeDateIso(0, 10, 15),
      status: 'paid',
      paymentMethod: 'UPI'
    },
    {
      id: 'txn-902',
      invoiceNumber: 'DG-INV-2026-902',
      userName: 'Sunil Sharma (Sharma Electronics)',
      userEmail: 'sunil@sharmaelectronics.in',
      planName: 'Pro Plus',
      amount: 2999,
      tax: 539.82,
      date: relativeDateIso(0, 9, 30),
      status: 'paid',
      paymentMethod: 'Razorpay'
    },
    {
      id: 'txn-903',
      invoiceNumber: 'DG-INV-2026-903',
      userName: 'Priya Patel (Surat Fashion Stories)',
      userEmail: 'priya@suratfashion.in',
      planName: 'Pro',
      amount: 799,
      tax: 143.82,
      date: relativeDateIso(0, 8, 45),
      status: 'pending',
      paymentMethod: 'UPI'
    },
    {
      id: 'txn-904',
      invoiceNumber: 'DG-INV-2026-904',
      userName: 'Ananya Singhania (Vogue Couture)',
      userEmail: 'ananya@voguecouture.in',
      planName: 'Business',
      amount: 4999,
      tax: 899.82,
      date: relativeDateIso(1, 16, 10),
      status: 'paid',
      paymentMethod: 'Credit Card'
    },
    {
      id: 'txn-905',
      invoiceNumber: 'DG-INV-2026-905',
      userName: 'Rohan Verma (Verma Traders)',
      userEmail: 'rohan@vermatraders.in',
      planName: 'Pro Plus',
      amount: 2999,
      tax: 539.82,
      date: relativeDateIso(1, 14, 20),
      status: 'failed',
      paymentMethod: 'Credit Card'
    },
    {
      id: 'txn-906',
      invoiceNumber: 'DG-INV-2026-906',
      userName: 'Kabir Oberoi (FitZone Gym)',
      userEmail: 'kabir@fitzoneindia.com',
      planName: 'Pro',
      amount: 799,
      tax: 143.82,
      date: relativeDateIso(2, 13, 0),
      status: 'paid',
      paymentMethod: 'UPI'
    },
    {
      id: 'txn-907',
      invoiceNumber: 'DG-INV-2026-907',
      userName: 'Mahesh Agrawal (Agrawal Sweets)',
      userEmail: 'mahesh@agrawalsweets.com',
      planName: 'Business',
      amount: 4999,
      tax: 899.82,
      date: relativeDateIso(3, 18, 22),
      status: 'paid',
      paymentMethod: 'Razorpay'
    },
    {
      id: 'txn-908',
      invoiceNumber: 'DG-INV-2026-908',
      userName: 'Neha Kapoor (NK Jewels)',
      userEmail: 'neha@nkjewels.in',
      planName: 'Business Premium',
      amount: 9999,
      tax: 1799.82,
      date: relativeDateIso(9, 15, 40),
      status: 'paid',
      paymentMethod: 'Razorpay'
    },
    {
      id: 'txn-909',
      invoiceNumber: 'DG-INV-2026-909',
      userName: 'Arjun Mehta (Mehta Motors)',
      userEmail: 'arjun@mehtamotors.in',
      planName: 'Pro',
      amount: 799,
      tax: 143.82,
      date: relativeDateIso(12, 11, 10),
      status: 'failed',
      paymentMethod: 'UPI'
    },
    {
      id: 'txn-910',
      invoiceNumber: 'DG-INV-2026-910',
      userName: 'Kiran Desai (Desai Textiles)',
      userEmail: 'kiran@desaitextiles.in',
      planName: 'Business',
      amount: 4999,
      tax: 899.82,
      date: relativeDateIso(32, 12, 15),
      status: 'paid',
      paymentMethod: 'Razorpay'
    },
    {
      id: 'txn-911',
      invoiceNumber: 'DG-INV-2026-911',
      userName: 'Pooja Nair (Nair Organics)',
      userEmail: 'pooja@nairorganics.in',
      planName: 'Pro Plus',
      amount: 2999,
      tax: 539.82,
      date: relativeDateIso(34, 17, 5),
      status: 'paid',
      paymentMethod: 'UPI'
    },
    {
      id: 'txn-912',
      invoiceNumber: 'DG-INV-2026-912',
      userName: 'Amit Gupta (Gupta Hardware)',
      userEmail: 'amit@guptahardware.in',
      planName: 'Pro',
      amount: 799,
      tax: 143.82,
      date: relativeDateIso(36, 10, 0),
      status: 'pending',
      paymentMethod: 'UPI'
    }
  ],
  aiTools: [
    {
      id: 'tool-1',
      toolName: 'Hinglish AI Copywriter & Caption Pro',
      category: 'Text',
      requestsToday: 12480,
      tokensUsed: 4892000,
      latencyMs: 380,
      status: 'operational'
    },
    {
      id: 'tool-2',
      toolName: 'WhatsApp Automated Sales & Chat Bot',
      category: 'Automation',
      requestsToday: 34120,
      tokensUsed: 11200000,
      latencyMs: 190,
      status: 'operational'
    },
    {
      id: 'tool-3',
      toolName: 'Instagram Reels & Viral Hook AI',
      category: 'Video',
      requestsToday: 8930,
      tokensUsed: 3120000,
      latencyMs: 520,
      status: 'operational'
    },
    {
      id: 'tool-4',
      toolName: 'Meta & Google Ad Creatives AI',
      category: 'Social',
      requestsToday: 6410,
      tokensUsed: 5940000,
      latencyMs: 640,
      status: 'operational'
    },
    {
      id: 'tool-5',
      toolName: 'Product Photo Background & Enhancer',
      category: 'Social',
      requestsToday: 4120,
      tokensUsed: 2200000,
      latencyMs: 890,
      status: 'operational'
    }
  ],
  campaigns: [
    {
      id: 'cmp-01',
      businessName: 'Rajdhani Saree Mandir',
      title: 'Wedding Silk Sarees Mega Sale 2026',
      platform: 'WhatsApp',
      status: 'active',
      reach: 28400,
      clicks: 3410,
      conversions: 248,
      spend: 4200,
      startDate: '2026-11-01',
      endDate: '2026-11-20',
      tag: 'Megasale',
      thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=160&auto=format&fit=crop&q=80'
    },
    {
      id: 'cmp-02',
      businessName: 'Chai & Chaska Cafe Group',
      title: 'Weekend Monsoon Combo 40% Off',
      platform: 'Instagram',
      status: 'active',
      reach: 45600,
      clicks: 4890,
      conversions: 412,
      spend: 5800,
      startDate: '2026-11-05',
      endDate: '2026-11-15',
      tag: 'Food & Bev',
      thumbnail: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=160&auto=format&fit=crop&q=80'
    },
    {
      id: 'cmp-03',
      businessName: 'Sharma Electronics',
      title: 'Smart TV & AC Festival Exchange Offer',
      platform: 'Facebook',
      status: 'active',
      reach: 19800,
      clicks: 1670,
      conversions: 89,
      spend: 3100,
      startDate: '2026-11-08',
      endDate: '2026-11-18',
      tag: 'Festive',
      thumbnail: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=160&auto=format&fit=crop&q=80'
    },
    {
      id: 'cmp-04',
      businessName: 'FitZone Elite Gym',
      title: 'New Year Transformation Early Bird',
      platform: 'Google Ads',
      status: 'scheduled',
      reach: 0,
      clicks: 0,
      conversions: 0,
      spend: 0,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      tag: 'New Year',
      thumbnail: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=160&auto=format&fit=crop&q=80'
    }
  ],
  leads: [
    {
      id: 'lead-1',
      name: 'Gaurav Singhal',
      businessName: 'Singhal Jewellers, Karol Bagh',
      phone: '+91 98110 99881',
      email: 'gaurav@singhaljewellers.com',
      source: 'Website Landing',
      status: 'new',
      notes: 'Interested in AI WhatsApp Catalog for 500+ gold and diamond designs.',
      submittedAt: '2026-11-12T14:15:00.000Z'
    },
    {
      id: 'lead-2',
      name: 'Pooja Verma',
      businessName: 'Aura Skin & Hair Clinic',
      phone: '+91 99201 22334',
      email: 'drpooja@auraclinic.in',
      source: 'Pricing Inquiry',
      status: 'contacted',
      notes: 'Needs demo for multi-doctor appointment booking via automated WhatsApp.',
      submittedAt: '2026-11-12T10:30:00.000Z'
    },
    {
      id: 'lead-3',
      name: 'Ramesh Kothari',
      businessName: 'Kothari Plywood & Hardware',
      phone: '+91 94141 88776',
      email: 'ramesh@kothariwood.com',
      source: 'Direct Referral',
      status: 'demo_scheduled',
      notes: 'Demo scheduled for Friday 4 PM with sales manager.',
      submittedAt: '2026-11-11T15:20:00.000Z'
    },
    {
      id: 'lead-4',
      name: 'Neha Chawla',
      businessName: 'Sweet Tooth Bakery & Cafe',
      phone: '+91 98711 00223',
      email: 'neha@sweettoothbakery.in',
      source: 'About Page',
      status: 'converted',
      notes: 'Purchased Growth Plan ₹99 with Instagram Reels module.',
      submittedAt: '2026-11-10T12:00:00.000Z'
    }
  ],
  blogPosts: [
    {
      id: 'blog-1',
      title: 'How Indian Retail Businesses Are Doubling Sales with AI in 2026',
      slug: 'how-indian-retail-businesses-double-sales-with-ai',
      excerpt: 'Discover the exact playbooks used by local kiranas, garment stores, and cafes to automate their marketing.',
      content: 'In 2026, business in India is moving at lightning speed. Small business owners no longer need to hire expensive marketing agencies. With DhandaGrow AI, creating festival banners, generating Hinglish WhatsApp broadcasts, and running hyper-local Facebook ads takes less than 60 seconds...',
      category: 'Business Growth',
      author: 'Sanjay Sharma',
      readTime: '4 min read',
      published: true,
      publishedAt: '2026-11-01',
      views: 3420
    },
    {
      id: 'blog-2',
      title: '5 WhatsApp Automation Hacks Every Dukan Owner Should Know',
      slug: 'whatsapp-automation-hacks-for-retail-shops',
      excerpt: 'Turn your WhatsApp into a 24/7 automated salesman that captures leads and accepts payments automatically.',
      content: 'WhatsApp is where Indian customers live. Learn how to set up automated catalog browsing, quick order replies, and instant UPI payment links directly in WhatsApp chat without coding...',
      category: 'WhatsApp Marketing',
      author: 'Priya Patel',
      readTime: '6 min read',
      published: true,
      publishedAt: '2026-11-05',
      views: 5190
    },
    {
      id: 'blog-3',
      title: 'The Ultimate Guide to Local Instagram Reels Marketing',
      slug: 'ultimate-guide-local-instagram-reels-marketing',
      excerpt: 'Step-by-step framework to get 10,000+ local views on your product videos without paid advertising.',
      content: 'Local retail thrives on visual appeal. Learn how our AI Reels Script Generator writes viral hooks in Hindi and Hinglish tailored for tier 2 and tier 3 Indian cities...',
      category: 'Social Media',
      author: 'Rahul Verma',
      readTime: '5 min read',
      published: false,
      publishedAt: '2026-11-10',
      views: 420
    }
  ],
  sessions: [
    {
      id: 'sess-1',
      adminId: 'adm-001',
      ipAddress: '103.21.124.90',
      browser: 'Chrome 128.0 (Windows 11)',
      os: 'Windows 11 64-bit',
      location: 'New Delhi, India',
      lastActive: 'Just now',
      current: true
    },
    {
      id: 'sess-2',
      adminId: 'adm-001',
      ipAddress: '122.161.49.20',
      browser: 'Mobile Safari (iPhone 15 Pro)',
      os: 'iOS 18.1',
      location: 'Jaipur, Rajasthan',
      lastActive: '4 hours ago',
      current: false
    }
  ]
};

// Global in-memory instance
class Database {
  private state: DatabaseState;

  constructor() {
    this.state = initialDbState;
  }

  // Admin methods
  findAdminByEmail(email: string): AdminWithCredentials | undefined {
    return this.state.admins.find((a) => a.email.toLowerCase() === email.toLowerCase());
  }

  findAdminById(id: string): AdminWithCredentials | undefined {
    return this.state.admins.find((a) => a.id === id);
  }

  getAllAdmins(): AdminUser[] {
    return this.state.admins.map(({ passwordHash, ...safeAdmin }) => safeAdmin);
  }

  updateAdminPassword(adminId: string, newHash: string) {
    const admin = this.state.admins.find((a) => a.id === adminId);
    if (admin) {
      admin.passwordHash = newHash;
    }
  }

  updateAdmin2FA(adminId: string, enabled: boolean) {
    const admin = this.state.admins.find((a) => a.id === adminId);
    if (admin) {
      admin.twoFactorEnabled = enabled;
    }
  }

  // User management methods
  getUsers(): BusinessUser[] {
    return this.state.users;
  }

  addUser(user: Omit<BusinessUser, 'id' | 'joinedDate' | 'revenueGenerated' | 'aiCreditsUsed'>): BusinessUser {
    const billingCycle = (user.billingCycle || 'Monthly') as BillingCycle;
    const plan = user.plan || 'Pro';
    const calculatedAmount = PLAN_PRICING[plan]?.[billingCycle] ?? (billingCycle === 'Yearly' ? 47990 : billingCycle === 'Quarterly' ? 13497 : 4999);
    const planAmount = user.planAmount !== undefined ? user.planAmount : calculatedAmount;
    const credits = user.aiCreditsTotal || PLAN_CREDITS[plan] || 350;

    const newUser: BusinessUser = {
      ...user,
      plan,
      billingCycle,
      planAmount,
      aiCreditsTotal: credits,
      id: `usr-${Date.now().toString().slice(-4)}`,
      joinedDate: new Date().toISOString().split('T')[0],
      revenueGenerated: planAmount,
      aiCreditsUsed: 0
    };
    this.state.users.unshift(newUser);
    return newUser;
  }

  updateUser(id: string, updates: Partial<BusinessUser>): BusinessUser | null {
    const index = this.state.users.findIndex((u) => u.id === id);
    if (index === -1) return null;
    const existing = this.state.users[index];
    const plan = updates.plan || existing.plan;
    const billingCycle = (updates.billingCycle || existing.billingCycle || 'Monthly') as BillingCycle;
    let planAmount = updates.planAmount;
    if (planAmount === undefined && (updates.plan || updates.billingCycle)) {
      planAmount = PLAN_PRICING[plan]?.[billingCycle] ?? existing.planAmount;
    }
    this.state.users[index] = {
      ...existing,
      ...updates,
      plan,
      billingCycle,
      planAmount: planAmount !== undefined ? planAmount : existing.planAmount
    };
    return this.state.users[index];
  }

  deleteUser(id: string): boolean {
    const initialLen = this.state.users.length;
    this.state.users = this.state.users.filter((u) => u.id !== id);
    return this.state.users.length < initialLen;
  }

  // Plans & Subscriptions
  getPlans(): PlanConfig[] {
    // Ensure only the 4 official paid tiers (Pro, Pro Plus, Business, Business Premium) are present
    if (!this.state.plans.some((p) => p.id === 'plan-business-premium') || this.state.plans.some((p) => p.id === 'plan-free')) {
      this.state.plans = initialDbState.plans.filter((p) => p.id !== 'plan-free');
    }
    return this.state.plans;
  }

  updatePlan(id: string, updates: Partial<PlanConfig>): PlanConfig | null {
    const index = this.state.plans.findIndex((p) => p.id === id);
    if (index === -1) return null;
    this.state.plans[index] = { ...this.state.plans[index], ...updates };
    return this.state.plans[index];
  }

  getTransactions(): Transaction[] {
    return this.state.transactions;
  }

  // AI Tools
  getAITools(): AIToolMetric[] {
    return this.state.aiTools;
  }

  updateAIToolStatus(id: string, status: AIToolMetric['status']): AIToolMetric | null {
    const tool = this.state.aiTools.find((t) => t.id === id);
    if (!tool) return null;
    tool.status = status;
    return tool;
  }

  // Campaigns
  getCampaigns(): Campaign[] {
    return this.state.campaigns;
  }

  addCampaign(campaign: Omit<Campaign, 'id' | 'reach' | 'clicks' | 'conversions'>): Campaign {
    const newCampaign: Campaign = {
      ...campaign,
      id: `cmp-${Date.now().toString().slice(-4)}`,
      reach: 0,
      clicks: 0,
      conversions: 0
    };
    this.state.campaigns.unshift(newCampaign);
    return newCampaign;
  }

  updateCampaign(id: string, updates: Partial<Campaign>): Campaign | null {
    const index = this.state.campaigns.findIndex((c) => c.id === id);
    if (index === -1) return null;
    this.state.campaigns[index] = { ...this.state.campaigns[index], ...updates };
    return this.state.campaigns[index];
  }

  // Leads
  getLeads(): LeadInquiry[] {
    return this.state.leads;
  }

  addLead(lead: Omit<LeadInquiry, 'id' | 'submittedAt'>): LeadInquiry {
    const newLead: LeadInquiry = {
      ...lead,
      id: `lead-${Date.now().toString().slice(-4)}`,
      submittedAt: new Date().toISOString()
    };
    this.state.leads.unshift(newLead);
    return newLead;
  }

  deleteLead(id: string): boolean {
    const initialLen = this.state.leads.length;
    this.state.leads = this.state.leads.filter((l) => l.id !== id);
    return this.state.leads.length < initialLen;
  }

  updateLeadStatus(id: string, status: LeadInquiry['status'], notes?: string): LeadInquiry | null {
    const lead = this.state.leads.find((l) => l.id === id);
    if (!lead) return null;
    lead.status = status;
    if (notes !== undefined) lead.notes = notes;
    return lead;
  }

  // Blog Posts
  getBlogPosts(): BlogPost[] {
    return this.state.blogPosts;
  }

  addBlogPost(post: Omit<BlogPost, 'id' | 'publishedAt' | 'views'>): BlogPost {
    const newPost: BlogPost = {
      ...post,
      id: `blog-${Date.now().toString().slice(-4)}`,
      publishedAt: new Date().toISOString().split('T')[0],
      views: 0
    };
    this.state.blogPosts.unshift(newPost);
    return newPost;
  }

  deleteBlogPost(id: string): boolean {
    const len = this.state.blogPosts.length;
    this.state.blogPosts = this.state.blogPosts.filter((b) => b.id !== id);
    return this.state.blogPosts.length < len;
  }

  // Sessions
  getSessions(): ActiveSession[] {
    return this.state.sessions;
  }

  revokeSession(id: string): boolean {
    const len = this.state.sessions.length;
    this.state.sessions = this.state.sessions.filter((s) => s.id !== id);
    return this.state.sessions.length < len;
  }
}

// Singleton global db instance across hot-reloads
declare global {
  // eslint-disable-next-line no-var
  var __dhandagrow_db: Database | undefined;
}

export const db: Database = global.__dhandagrow_db || (global.__dhandagrow_db = new Database());
