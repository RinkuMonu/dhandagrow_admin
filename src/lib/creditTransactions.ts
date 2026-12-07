export interface CreditTransaction {
  id: string;
  timestamp: string;
  merchantName: string;
  merchantEmail: string;
  businessName: string;
  businessTier: 'Starter' | 'Growth' | 'Enterprise' | 'Pro';
  avatar: string;
  type:
    | 'AI Generation'
    | 'Plan Allocation'
    | 'Pack Purchase'
    | 'Manual Grant'
    | 'Manual Deduction'
    | 'Failed Job Refund'
    | 'Expired'
    | 'Purchase'
    | 'Usage';
  serviceName?: string;
  credits: number; // positive for addition, negative for deduction
  balanceBefore: number;
  balanceAfter: number;
  adminActor?: string;
  reason?: string;
  ticketRef?: string;
  status: 'Completed' | 'Pending' | 'Rolled Back' | 'Success' | 'Info';
  amount?: number;
}

export const INITIAL_CREDIT_TRANSACTIONS: CreditTransaction[] = [
  {
    id: 'CRD-2026-1123',
    timestamp: '17 Nov 2026, 11:30 AM',
    merchantName: 'Priya Sharma',
    merchantEmail: 'priya@email.com',
    businessName: 'Sharma Sarees Hub',
    businessTier: 'Pro',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    type: 'Purchase',
    serviceName: 'Pro Plan Credits Top-up',
    credits: 5000,
    amount: 499,
    balanceBefore: 12500,
    balanceAfter: 17500,
    status: 'Success'
  },
  {
    id: 'CRD-2026-1122',
    timestamp: '17 Nov 2026, 10:45 AM',
    merchantName: 'Rahul Mehta',
    merchantEmail: 'rahul@email.com',
    businessName: 'Mehta Electronics',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    type: 'Usage',
    serviceName: 'AI Reel Generation Batch',
    credits: -1000,
    amount: 0,
    balanceBefore: 8500,
    balanceAfter: 7500,
    status: 'Info'
  },
  {
    id: 'CRD-2026-1121',
    timestamp: '16 Nov 2026, 05:20 PM',
    merchantName: 'Neha Gupta',
    merchantEmail: 'neha@email.com',
    businessName: 'Gupta Organics',
    businessTier: 'Enterprise',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    type: 'Purchase',
    serviceName: 'Enterprise Mega Pack',
    credits: 10000,
    amount: 999,
    balanceBefore: 24000,
    balanceAfter: 34000,
    status: 'Success'
  },
  {
    id: 'CRD-2026-1120',
    timestamp: '16 Nov 2026, 02:15 PM',
    merchantName: 'Amit Kumar',
    merchantEmail: 'amit@email.com',
    businessName: 'Kumar Traders',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    type: 'Usage',
    serviceName: 'AI Product Photography 4K',
    credits: -2500,
    amount: 0,
    balanceBefore: 15000,
    balanceAfter: 12500,
    status: 'Info'
  },
  {
    id: 'CRD-2026-1119',
    timestamp: '15 Nov 2026, 08:30 PM',
    merchantName: 'Sneha Verma',
    merchantEmail: 'sneha@email.com',
    businessName: 'Verma Handcrafts',
    businessTier: 'Starter',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
    type: 'Purchase',
    serviceName: 'Power Pack Top-up',
    credits: 25000,
    amount: 1999,
    balanceBefore: 4500,
    balanceAfter: 29500,
    status: 'Success'
  },
  {
    id: 'TXN-CR-9041',
    timestamp: 'Just now',
    merchantName: 'Vikramaditya Roy',
    merchantEmail: 'vikram@roysilkfabrics.com',
    businessName: 'Roy Silk Emporium',
    businessTier: 'Enterprise',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    type: 'AI Generation',
    serviceName: 'AI Avatar Studio Photoshoot',
    credits: -25,
    balanceBefore: 8450,
    balanceAfter: 8425,
    status: 'Completed'
  },
  {
    id: 'TXN-CR-9040',
    timestamp: '12 mins ago',
    merchantName: 'Kavita Menon',
    merchantEmail: 'kavita@spicehaven.in',
    businessName: 'Spice Haven Organics',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    type: 'Failed Job Refund',
    serviceName: 'AI Product Photography (Timeout)',
    credits: 30,
    balanceBefore: 3120,
    balanceAfter: 3150,
    adminActor: 'System (Auto-Rollback Rule #1)',
    reason: 'Generation timed out after 30s. Full refund + 5 bonus compensation granted.',
    ticketRef: 'TKT-8902',
    status: 'Completed'
  },
  {
    id: 'TXN-CR-9039',
    timestamp: '45 mins ago',
    merchantName: 'Gaurav Khandelwal',
    merchantEmail: 'gaurav@jaipurpottery.org',
    businessName: 'Jaipur Blue Pottery',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
    type: 'Manual Grant',
    serviceName: 'Customer Support Adjustment',
    credits: 500,
    balanceBefore: 1250,
    balanceAfter: 1750,
    adminActor: 'Super Admin (You)',
    reason: 'Goodwill compensation for WhatsApp Cloud API delay inquiry.',
    ticketRef: 'TKT-8907',
    status: 'Completed'
  },
  {
    id: 'TXN-CR-9038',
    timestamp: '2 hours ago',
    merchantName: 'Sunita Rao',
    merchantEmail: 'sunita@mumbaizayka.com',
    businessName: 'Mumbai Culinary Co.',
    businessTier: 'Starter',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    type: 'Pack Purchase',
    serviceName: 'Business Pro Growth Pack (₹1,499)',
    credits: 22000,
    balanceBefore: 45,
    balanceAfter: 22045,
    status: 'Completed'
  },
  {
    id: 'TXN-CR-9037',
    timestamp: '4 hours ago',
    merchantName: 'Arjun Nambiar',
    merchantEmail: 'arjun@malabartraders.com',
    businessName: 'Malabar Spices & Cashews',
    businessTier: 'Enterprise',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    type: 'Plan Allocation',
    serviceName: 'Monthly Enterprise Plan Credit Grant',
    credits: 50000,
    balanceBefore: 4210,
    balanceAfter: 54210,
    status: 'Completed'
  },
  {
    id: 'TXN-CR-9036',
    timestamp: '5 hours ago',
    merchantName: 'Rohit Singhania',
    merchantEmail: 'rohit@delhispiceco.com',
    businessName: 'Delhi Spice Traders',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&auto=format&fit=crop&q=80',
    type: 'AI Generation',
    serviceName: 'AI Ad Copy Generation (Meta & Google)',
    credits: -2,
    balanceBefore: 1840,
    balanceAfter: 1838,
    status: 'Completed'
  },
  {
    id: 'TXN-CR-9035',
    timestamp: '1 day ago',
    merchantName: 'Priya Sharma',
    merchantEmail: 'priya@kanchipuramsilks.in',
    businessName: 'Kanchipuram Heritage Sarees',
    businessTier: 'Starter',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    type: 'Expired',
    serviceName: 'Monthly Free Trial Quota Lapse',
    credits: -150,
    balanceBefore: 150,
    balanceAfter: 0,
    adminActor: 'System (Cron Reclaim)',
    reason: 'Trial period 30-day lifecycle lapsed without paid plan upgrade.',
    status: 'Completed'
  },
  {
    id: 'TXN-CR-9034',
    timestamp: '1 day ago',
    merchantName: 'Harish Mehta',
    merchantEmail: 'harish@suratfabrics.com',
    businessName: 'Surat Textile Hub',
    businessTier: 'Enterprise',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&auto=format&fit=crop&q=80',
    type: 'Manual Deduction',
    serviceName: 'Chargeback Adjustment',
    credits: -10000,
    balanceBefore: 14500,
    balanceAfter: 4500,
    adminActor: 'Super Admin (You)',
    reason: 'Bank chargeback dispute received for top-up pack transaction #ORD-9812.',
    ticketRef: 'TKT-8841',
    status: 'Completed'
  }
];
