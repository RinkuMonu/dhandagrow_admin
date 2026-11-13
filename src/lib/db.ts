import {
  AdminUser,
  BusinessUser,
  PlanConfig,
  Transaction,
  AIToolMetric,
  Campaign,
  LeadInquiry,
  BlogPost,
  ActiveSession
} from './types';
import bcrypt from 'bcryptjs';

const initialAdminPassword =
  process.env.ADMIN_INITIAL_PASSWORD ||
  (process.env.NODE_ENV === 'production' ? '' : 'DhandaGrow@2026!');

if (!initialAdminPassword) {
  throw new Error('Set ADMIN_INITIAL_PASSWORD before starting the production admin app.');
}

const DEFAULT_HASH = bcrypt.hashSync(initialAdminPassword, 10);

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
      plan: 'Growth',
      status: 'active',
      aiCreditsUsed: 420,
      aiCreditsTotal: 1000,
      joinedDate: '2026-04-12',
      revenueGenerated: 24900,
      socialAccountsConnected: 3
    },
    {
      id: 'usr-102',
      businessName: 'Rajdhani Saree Mandir',
      ownerName: 'Vikas Jain',
      email: 'vikas@rajdhanisarees.com',
      phone: '+91 98765 43210',
      plan: 'Business',
      status: 'active',
      aiCreditsUsed: 2150,
      aiCreditsTotal: 5000,
      joinedDate: '2026-05-01',
      revenueGenerated: 145000,
      socialAccountsConnected: 5
    },
    {
      id: 'usr-103',
      businessName: 'Chai & Chaska Cafe Group',
      ownerName: 'Rohan Mehta',
      email: 'rohan@chaichaska.in',
      phone: '+91 99887 66554',
      plan: 'Business',
      status: 'active',
      aiCreditsUsed: 3890,
      aiCreditsTotal: 5000,
      joinedDate: '2026-03-15',
      revenueGenerated: 98000,
      socialAccountsConnected: 4
    },
    {
      id: 'usr-104',
      businessName: 'Agrawal Sweets & Namkeen',
      ownerName: 'Mahesh Agrawal',
      email: 'mahesh@agrawalsweets.com',
      phone: '+91 98260 99887',
      plan: 'Starter',
      status: 'active',
      aiCreditsUsed: 48,
      aiCreditsTotal: 50,
      joinedDate: '2026-07-20',
      revenueGenerated: 15400,
      socialAccountsConnected: 2
    },
    {
      id: 'usr-105',
      businessName: 'FitZone Elite Gym',
      ownerName: 'Kabir Oberoi',
      email: 'kabir@fitzoneindia.com',
      phone: '+91 97112 33445',
      plan: 'Growth',
      status: 'active',
      aiCreditsUsed: 680,
      aiCreditsTotal: 1000,
      joinedDate: '2026-06-18',
      revenueGenerated: 42000,
      socialAccountsConnected: 3
    },
    {
      id: 'usr-106',
      businessName: 'Vogue Couture & Boutique',
      ownerName: 'Ananya Singhania',
      email: 'ananya@voguecouture.in',
      phone: '+91 98200 44556',
      plan: 'Business',
      status: 'active',
      aiCreditsUsed: 4420,
      aiCreditsTotal: 5000,
      joinedDate: '2026-02-10',
      revenueGenerated: 210000,
      socialAccountsConnected: 6
    },
    {
      id: 'usr-107',
      businessName: 'Apex Medical Hall & Pharma',
      ownerName: 'Dr. Rakesh Gupta',
      email: 'rakesh@apexpharma.in',
      phone: '+91 94140 55667',
      plan: 'Starter',
      status: 'suspended',
      aiCreditsUsed: 50,
      aiCreditsTotal: 50,
      joinedDate: '2026-08-05',
      revenueGenerated: 4900,
      socialAccountsConnected: 1
    },
    {
      id: 'usr-108',
      businessName: 'Bharat Auto Spare Parts',
      ownerName: 'Harpreet Singh',
      email: 'harpreet@bharatauto.co.in',
      phone: '+91 98140 77889',
      plan: 'Growth',
      status: 'active',
      aiCreditsUsed: 890,
      aiCreditsTotal: 1000,
      joinedDate: '2026-05-24',
      revenueGenerated: 38000,
      socialAccountsConnected: 2
    }
  ],
  plans: [
    {
      id: 'plan-starter',
      name: 'Starter',
      price: 49,
      period: '/month',
      description: 'Perfect for small dukans and solo entrepreneurs starting with AI.',
      features: [
        '50 AI generations/month',
        '2 Social media integrations',
        'Basic business analytics',
        'Email support (24h SLA)',
        'WhatsApp basic templates'
      ],
      highlighted: false,
      activeSubscribers: 412
    },
    {
      id: 'plan-growth',
      name: 'Growth',
      price: 99,
      period: '/month',
      description: 'Everything you need to scale your local dhanda into a powerhouse brand.',
      features: [
        'Unlimited AI generations',
        'All social integrations (Insta, FB, WhatsApp)',
        'Advanced revenue & engagement analytics',
        'Automated ad campaign builder',
        'Priority 24/7 WhatsApp support',
        'AI Reels & Shorts Script Generator'
      ],
      highlighted: true,
      activeSubscribers: 1184
    },
    {
      id: 'plan-business',
      name: 'Business',
      price: 249,
      period: '/month',
      description: 'High-growth brands with multi-location teams and high marketing velocity.',
      features: [
        'Everything in Growth plan',
        'Custom Indian regional AI models (Hinglish/Hindi/Tamil)',
        'Dedicated growth account manager',
        'Full REST API & Webhook access',
        'Custom brand voice training',
        'Multi-user team workspace (up to 10 seats)'
      ],
      highlighted: false,
      activeSubscribers: 246
    }
  ],
  transactions: [
    {
      id: 'txn-901',
      invoiceNumber: 'DG-INV-2026-901',
      userName: 'Vikas Jain (Rajdhani Saree)',
      userEmail: 'vikas@rajdhanisarees.com',
      planName: 'Business Tier (Annual)',
      amount: 2988,
      tax: 537.84,
      date: '2026-11-12T11:20:00.000Z',
      status: 'paid',
      paymentMethod: 'UPI'
    },
    {
      id: 'txn-902',
      invoiceNumber: 'DG-INV-2026-902',
      userName: 'Sunil Sharma (Sharma Electronics)',
      userEmail: 'sunil@sharmaelectronics.in',
      planName: 'Growth Tier (Monthly)',
      amount: 99,
      tax: 17.82,
      date: '2026-11-12T09:45:00.000Z',
      status: 'paid',
      paymentMethod: 'Razorpay'
    },
    {
      id: 'txn-903',
      invoiceNumber: 'DG-INV-2026-903',
      userName: 'Ananya Singhania (Vogue Couture)',
      userEmail: 'ananya@voguecouture.in',
      planName: 'Business Tier (Monthly)',
      amount: 249,
      tax: 44.82,
      date: '2026-11-11T16:10:00.000Z',
      status: 'paid',
      paymentMethod: 'Credit Card'
    },
    {
      id: 'txn-904',
      invoiceNumber: 'DG-INV-2026-904',
      userName: 'Kabir Oberoi (FitZone Gym)',
      userEmail: 'kabir@fitzoneindia.com',
      planName: 'Growth Tier (Monthly)',
      amount: 99,
      tax: 17.82,
      date: '2026-11-11T13:00:00.000Z',
      status: 'paid',
      paymentMethod: 'UPI'
    },
    {
      id: 'txn-905',
      invoiceNumber: 'DG-INV-2026-905',
      userName: 'Mahesh Agrawal (Agrawal Sweets)',
      userEmail: 'mahesh@agrawalsweets.com',
      planName: 'Starter Tier (Monthly)',
      amount: 49,
      tax: 8.82,
      date: '2026-11-10T18:22:00.000Z',
      status: 'paid',
      paymentMethod: 'Razorpay'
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
      endDate: '2026-11-20'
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
      endDate: '2026-11-15'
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
      endDate: '2026-11-18'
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
      endDate: '2026-12-31'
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
    const newUser: BusinessUser = {
      ...user,
      id: `usr-${Date.now().toString().slice(-4)}`,
      joinedDate: new Date().toISOString().split('T')[0],
      revenueGenerated: 0,
      aiCreditsUsed: 0
    };
    this.state.users.unshift(newUser);
    return newUser;
  }

  updateUser(id: string, updates: Partial<BusinessUser>): BusinessUser | null {
    const index = this.state.users.findIndex((u) => u.id === id);
    if (index === -1) return null;
    this.state.users[index] = { ...this.state.users[index], ...updates };
    return this.state.users[index];
  }

  deleteUser(id: string): boolean {
    const initialLen = this.state.users.length;
    this.state.users = this.state.users.filter((u) => u.id !== id);
    return this.state.users.length < initialLen;
  }

  // Plans & Subscriptions
  getPlans(): PlanConfig[] {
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

  // Leads
  getLeads(): LeadInquiry[] {
    return this.state.leads;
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
