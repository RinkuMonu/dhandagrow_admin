'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Coins,
  Zap,
  Wallet,
  Clock,
  Search,
  Filter,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Sliders,
  DollarSign,
  User,
  Building2,
  Layers,
  Sparkles,
  RotateCcw,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Info,
  History,
  FileText,
  BadgeAlert,
  Send,
  Lock,
  Tag,
  Camera,
  Wand2,
  MessageSquare,
  Mic,
  FileCode,
  Globe,
  Settings,
  AlertCircle,
  CreditCard,
  Flame,
  TrendingUp,
  Cpu,
  BarChart2,
  Calendar,
  ArrowRight,
  Activity,
  Download,
} from 'lucide-react';

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

export interface CreditTransaction {
  id: string;
  timestamp: string;
  merchantName: string;
  merchantEmail: string;
  businessName: string;
  businessTier: 'Starter' | 'Growth' | 'Enterprise' | 'Pro';
  avatar: string;
  type: 'AI Generation' | 'Plan Allocation' | 'Pack Purchase' | 'Manual Grant' | 'Manual Deduction' | 'Failed Job Refund' | 'Expired' | 'Purchase' | 'Usage';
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

export interface ServiceCreditRate {
  id: string;
  name: string;
  category: 'Image & Video' | 'Text & Copy' | 'Conversational' | 'Document & Search';
  provider: string;
  model: string;
  creditCost: number;
  costUnit: string;
  isActive: boolean;
  dailyUsageAvg: number;
  iconType: 'camera' | 'wand' | 'chat' | 'mic' | 'doc' | 'search';
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  bonusCredits: number;
  priceINR: number;
  validityDays: number;
  isActive: boolean;
  popularBadge?: string;
  totalSold: number;
}

export interface RefundRule {
  id: string;
  triggerEvent: string;
  description: string;
  refundPercentage: number;
  bonusCompensation: number;
  autoApprove: boolean;
  maxRetries: number;
  isActive: boolean;
}

const INITIAL_TRANSACTIONS: CreditTransaction[] = [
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
    status: 'Success',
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
    status: 'Info',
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
    status: 'Success',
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
    status: 'Info',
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
    status: 'Success',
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
    status: 'Completed',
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
    credits: +30,
    balanceBefore: 3120,
    balanceAfter: 3150,
    adminActor: 'System (Auto-Rollback Rule #1)',
    reason: 'Generation timed out after 30s. Full refund + 5 bonus compensation granted.',
    ticketRef: 'TKT-8902',
    status: 'Completed',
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
    credits: +500,
    balanceBefore: 1250,
    balanceAfter: 1750,
    adminActor: 'Super Admin (You)',
    reason: 'Goodwill compensation for WhatsApp Cloud API delay inquiry.',
    ticketRef: 'TKT-8907',
    status: 'Completed',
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
    credits: +22000,
    balanceBefore: 45,
    balanceAfter: 22045,
    status: 'Completed',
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
    credits: +50000,
    balanceBefore: 4210,
    balanceAfter: 54210,
    status: 'Completed',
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
    status: 'Completed',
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
    status: 'Completed',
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
    status: 'Completed',
  }
];

const INITIAL_SERVICES: ServiceCreditRate[] = [
  {
    id: 'SRV-1',
    name: 'AI Product Photography Studio',
    category: 'Image & Video',
    provider: 'Flux 1.1 Pro & ComfyUI',
    model: 'flux-dev-product-v2.1',
    creditCost: 15,
    costUnit: 'Per High-Res Image Render',
    isActive: true,
    dailyUsageAvg: 12450,
    iconType: 'camera',
  },
  {
    id: 'SRV-2',
    name: 'AI Avatar Studio Photoshoot',
    category: 'Image & Video',
    provider: 'Midjourney API / SDXL',
    model: 'indian-avatar-realism-v4',
    creditCost: 25,
    costUnit: 'Per 4 Model Poses',
    isActive: true,
    dailyUsageAvg: 8320,
    iconType: 'camera',
  },
  {
    id: 'SRV-3',
    name: 'AI Product Description Writer',
    category: 'Text & Copy',
    provider: 'OpenAI',
    model: 'gpt-4o-mini',
    creditCost: 2,
    costUnit: 'Per 500-Word SEO Description',
    isActive: true,
    dailyUsageAvg: 19400,
    iconType: 'wand',
  },
  {
    id: 'SRV-4',
    name: 'AI Social Media Caption & Hooks',
    category: 'Text & Copy',
    provider: 'Llama 3.3',
    model: 'meta-llama-70b-instruct',
    creditCost: 1,
    costUnit: 'Per Caption & Post',
    isActive: true,
    dailyUsageAvg: 6810,
    iconType: 'wand',
  },
  {
    id: 'SRV-5',
    name: 'AI Viral Hashtags & SEO Tags',
    category: 'Text & Copy',
    provider: 'DhandaNLP Engine',
    model: 'dhanda-tags-v1.4',
    creditCost: 1,
    costUnit: 'Per 20 Hashtags',
    isActive: true,
    dailyUsageAvg: 4120,
    iconType: 'wand',
  },
  {
    id: 'SRV-6',
    name: 'AI WhatsApp & Storefront Chatbot',
    category: 'Conversational',
    provider: 'OpenAI',
    model: 'gpt-4o-realtime-rag',
    creditCost: 1,
    costUnit: 'Per 5 Messages',
    isActive: true,
    dailyUsageAvg: 8900,
    iconType: 'chat',
  },
  {
    id: 'SRV-7',
    name: 'AI Voiceover & Hindi Audio Ads',
    category: 'Image & Video',
    provider: 'ElevenLabs Multi',
    model: 'eleven_multilingual_v2',
    creditCost: 10,
    costUnit: 'Per 60 Seconds Audio',
    isActive: true,
    dailyUsageAvg: 380,
    iconType: 'mic',
  },
  {
    id: 'SRV-8',
    name: 'AI Document & Invoice Scanner',
    category: 'Document & Search',
    provider: 'Google Gemini Pro',
    model: 'gemini-1.5-flash-ocr',
    creditCost: 5,
    costUnit: 'Per PDF / Image Document',
    isActive: true,
    dailyUsageAvg: 740,
    iconType: 'doc',
  },
  {
    id: 'SRV-9',
    name: 'AI Business Strategy Advisor',
    category: 'Conversational',
    provider: 'Anthropic Claude',
    model: 'claude-3-5-sonnet',
    creditCost: 8,
    costUnit: 'Per Deep Analysis',
    isActive: true,
    dailyUsageAvg: 510,
    iconType: 'chat',
  },
  {
    id: 'SRV-10',
    name: 'AI Knowledge Search & Semantic Vector',
    category: 'Document & Search',
    provider: 'OpenAI Embedding',
    model: 'text-embedding-3-large',
    creditCost: 2,
    costUnit: 'Per Search Query',
    isActive: true,
    dailyUsageAvg: 1950,
    iconType: 'search',
  }
];

const INITIAL_PACKAGES: CreditPackage[] = [
  {
    id: 'PKG-1',
    name: 'Starter Booster Pack',
    credits: 5000,
    bonusCredits: 500,
    priceINR: 499,
    validityDays: 30,
    isActive: true,
    totalSold: 342,
  },
  {
    id: 'PKG-2',
    name: 'Business Pro Growth Pack',
    credits: 20000,
    bonusCredits: 2000,
    priceINR: 1499,
    validityDays: 60,
    isActive: true,
    popularBadge: 'Most Popular',
    totalSold: 618,
  },
  {
    id: 'PKG-3',
    name: 'Agency Scale Pack',
    credits: 75000,
    bonusCredits: 10000,
    priceINR: 4999,
    validityDays: 90,
    isActive: true,
    popularBadge: 'Best Value',
    totalSold: 184,
  },
  {
    id: 'PKG-4',
    name: 'Enterprise Bulk Reserve',
    credits: 200000,
    bonusCredits: 35000,
    priceINR: 12499,
    validityDays: 365,
    isActive: true,
    totalSold: 59,
  }
];

const INITIAL_REFUND_RULES: RefundRule[] = [
  {
    id: 'RULE-1',
    triggerEvent: 'Engine Timeout (> 25 Seconds)',
    description: 'When an AI generation request exceeds the SLA threshold without completing, credits are rolled back instantly.',
    refundPercentage: 100,
    bonusCompensation: 5,
    autoApprove: true,
    maxRetries: 2,
    isActive: true,
  },
  {
    id: 'RULE-2',
    triggerEvent: 'Provider 5xx / API Gateway Outage',
    description: 'When third-party provider (OpenAI, Flux, ElevenLabs) returns server failure or connection reset.',
    refundPercentage: 100,
    bonusCompensation: 0,
    autoApprove: true,
    maxRetries: 3,
    isActive: true,
  },
  {
    id: 'RULE-3',
    triggerEvent: 'Content Moderation False Positive',
    description: 'When merchant input is incorrectly flagged by safety filters and no output is produced.',
    refundPercentage: 100,
    bonusCompensation: 2,
    autoApprove: true,
    maxRetries: 1,
    isActive: true,
  },
  {
    id: 'RULE-4',
    triggerEvent: 'Distorted Visual / Bad Generation Quality Flag',
    description: 'Merchant reports broken hands, blurred product label, or heavy artifacts within 15 minutes of generation.',
    refundPercentage: 100,
    bonusCompensation: 0,
    autoApprove: false,
    maxRetries: 1,
    isActive: true,
  },
  {
    id: 'RULE-5',
    triggerEvent: 'Background Removal Artifacts Re-shoot',
    description: 'Permits 1 free instant re-render of product photography if cut-out boundary has clipping issues.',
    refundPercentage: 100,
    bonusCompensation: 0,
    autoApprove: true,
    maxRetries: 2,
    isActive: true,
  }
];

export default function CreditsManagementPage() {
  const [transactions, setTransactions] = useState<CreditTransaction[]>(INITIAL_TRANSACTIONS);
  const [services, setServices] = useState<ServiceCreditRate[]>(INITIAL_SERVICES);
  const [packages, setPackages] = useState<CreditPackage[]>(INITIAL_PACKAGES);
  const [refundRules, setRefundRules] = useState<RefundRule[]>(INITIAL_REFUND_RULES);

  const [activeTab, setActiveTab] = useState<'ledger' | 'pricing' | 'packages' | 'refund-rules' | 'adjustments'>('ledger');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [tierFilter, setTierFilter] = useState<string>('All');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Category Tabs Horizontal Scrolling & Middle Sliding Bar
  const categoryTabsRef = useRef<HTMLDivElement>(null);
  const [canScrollTabs, setCanScrollTabs] = useState(false);
  const [tabsScrollRatio, setTabsScrollRatio] = useState(0);

  const handleTabsScroll = () => {
    if (!categoryTabsRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = categoryTabsRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 1) {
      setCanScrollTabs(true);
      setTabsScrollRatio(Math.min(1, Math.max(0, scrollLeft / maxScroll)));
    } else {
      setCanScrollTabs(false);
      setTabsScrollRatio(0);
    }
  };

  useEffect(() => {
    handleTabsScroll();
    window.addEventListener('resize', handleTabsScroll);
    return () => window.removeEventListener('resize', handleTabsScroll);
  }, []);

  const slideTabsLeft = () => {
    if (categoryTabsRef.current) {
      categoryTabsRef.current.scrollBy({ left: -220, behavior: 'smooth' });
    }
  };

  const slideTabsRight = () => {
    if (categoryTabsRef.current) {
      categoryTabsRef.current.scrollBy({ left: 220, behavior: 'smooth' });
    }
  };

  // Modals
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [isEditServiceModalOpen, setIsEditServiceModalOpen] = useState(false);
  const [selectedServiceToEdit, setSelectedServiceToEdit] = useState<ServiceCreditRate | null>(null);
  const [isAddPackageModalOpen, setIsAddPackageModalOpen] = useState(false);
  const [selectedTxnDetails, setSelectedTxnDetails] = useState<CreditTransaction | null>(null);
  const [chartTimeframe, setChartTimeframe] = useState<'7D' | '30D' | '90D' | '1Y'>('30D');
  const [hoveredChartIdx, setHoveredChartIdx] = useState<number | null>(null);

  // Form States for Adjustment
  const [adjustMerchant, setAdjustMerchant] = useState('Roy Silk Emporium (vikram@roysilkfabrics.com)');
  const [adjustAction, setAdjustAction] = useState<'Grant' | 'Deduct'>('Grant');
  const [adjustAmount, setAdjustAmount] = useState<number>(500);
  const [adjustReasonType, setAdjustReasonType] = useState('Customer Support Goodwill');
  const [adjustDescription, setAdjustDescription] = useState('');
  const [adjustTicketRef, setAdjustTicketRef] = useState('TKT-8908');

  // Form States for New Package
  const [newPkgName, setNewPkgName] = useState('');
  const [newPkgCredits, setNewPkgCredits] = useState<number>(10000);
  const [newPkgBonus, setNewPkgBonus] = useState<number>(1000);
  const [newPkgPrice, setNewPkgPrice] = useState<number>(999);
  const [newPkgValidity, setNewPkgValidity] = useState<number>(45);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleExportCsv = () => {
    const headers = ['Transaction ID', 'Merchant', 'Email', 'Business', 'Type', 'Credits', 'Amount (INR)', 'Status', 'Date'];
    const rows = transactions.map(t => [
      t.id,
      `"${t.merchantName}"`,
      `"${t.merchantEmail}"`,
      `"${t.businessName}"`,
      t.type,
      t.credits,
      t.amount ?? 0,
      t.status,
      `"${t.timestamp}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `credits_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Plan distribution & transactions CSV downloaded successfully');
  };

  // Summary Metrics
  const totalIssuedLifetime = 1420000;
  const totalConsumed = 1180450;
  const totalInCirculation = 215550;
  const totalExpired = 24000;

  // Dynamic Chart Data keyed by timeframe (equal 7-point arrays for smooth SVG path morphing)
  const chartDataMap = useMemo(() => ({
    '7D': {
      labels: ['Nov 11', 'Nov 12', 'Nov 13', 'Nov 14', 'Nov 15', 'Nov 16', 'Nov 17'],
      issued:    [75, 118, 92, 138, 108, 152, 134],
      consumed:  [42, 78, 56, 94, 68, 108, 92],
      available: [18, 30, 22, 36, 26, 40, 34],
    },
    '30D': {
      labels: ['Nov 1', 'Nov 5', 'Nov 10', 'Nov 15', 'Nov 20', 'Nov 25', 'Nov 30'],
      issued:    [55, 88, 132, 102, 154, 174, 192],
      consumed:  [28, 54, 88, 66, 112, 132, 150],
      available: [14, 22, 32, 24, 36, 42, 46],
    },
    '90D': {
      labels: ['Sep 1', 'Sep 15', 'Oct 1', 'Oct 15', 'Nov 1', 'Nov 15', 'Nov 30'],
      issued:    [118, 158, 94, 168, 126, 186, 164],
      consumed:  [82, 118, 60, 128, 88, 146, 122],
      available: [28, 38, 20, 42, 28, 48, 40],
    },
    '1Y': {
      labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Oct', 'Nov'],
      issued:    [34, 72, 130, 88, 148, 182, 198],
      consumed:  [16, 44, 92, 58, 108, 142, 162],
      available: [9, 20, 34, 22, 38, 46, 54],
    },
  }), []);

  const activeChartData = chartDataMap[chartTimeframe];

  // Convert data points to SVG coordinates
  const toSvgCoords = (values: number[], maxVal: number) => {
    const padX = 60;
    const chartW = 580;
    const padY = 20;
    const chartH = 180;
    return values.map((v, i) => ({
      x: padX + (i / (values.length - 1)) * chartW,
      y: padY + chartH - (v / maxVal) * chartH,
    }));
  };

  // Generate smooth cubic bezier path from points
  const toSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length < 2) return '';
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cpx1 = prev.x + (curr.x - prev.x) * 0.42;
      const cpx2 = curr.x - (curr.x - prev.x) * 0.42;
      d += ` C ${cpx1} ${prev.y}, ${cpx2} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    return d;
  };

  const toAreaPath = (pts: { x: number; y: number }[]) => {
    const line = toSmoothPath(pts);
    return `${line} L ${pts[pts.length - 1].x} 200 L ${pts[0].x} 200 Z`;
  };

  const chartMaxVal = 200;
  const issuedPts   = toSvgCoords(activeChartData.issued, chartMaxVal);
  const consumedPts = toSvgCoords(activeChartData.consumed, chartMaxVal);
  const availPts    = toSvgCoords(activeChartData.available, chartMaxVal);

  const issuedLinePath   = toSmoothPath(issuedPts);
  const consumedLinePath = toSmoothPath(consumedPts);
  const availLinePath    = toSmoothPath(availPts);
  const issuedAreaPath   = toAreaPath(issuedPts);
  const consumedAreaPath = toAreaPath(consumedPts);

  // X-axis label positions
  const xLabels = activeChartData.labels.map((label, i) => ({
    label,
    x: 60 + (i / (activeChartData.labels.length - 1)) * 580,
  }));

  // Glowing highlight dots (intermediate points per series)
  const highlightDots = useMemo(() => {
    const pickNodes = (pts: { x: number; y: number }[], color: string) => {
      if (pts.length < 5) return [];
      return [
        { cx: pts[1].x, cy: pts[1].y, color },
        { cx: pts[3].x, cy: pts[3].y, color },
        { cx: pts[5].x, cy: pts[5].y, color },
      ];
    };
    return [
      ...pickNodes(issuedPts, '#a855f7'),
      ...pickNodes(consumedPts, '#06b6d4'),
      ...pickNodes(availPts, '#10b981'),
    ];
  }, [issuedPts, consumedPts, availPts]);

  // Glowing endpoint rings (last coordinate of each curve)
  const endNodes = useMemo(() => [
    { cx: issuedPts[issuedPts.length - 1].x, cy: issuedPts[issuedPts.length - 1].y, color: '#a855f7' },
    { cx: consumedPts[consumedPts.length - 1].x, cy: consumedPts[consumedPts.length - 1].y, color: '#06b6d4' },
    { cx: availPts[availPts.length - 1].x, cy: availPts[availPts.length - 1].y, color: '#10b981' },
  ], [issuedPts, consumedPts, availPts]);

  // Filtered Ledger Transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (typeFilter !== 'All') {
        if (typeFilter === 'AI Generation' && t.type !== 'AI Generation') return false;
        if (typeFilter === 'Refunds' && t.type !== 'Failed Job Refund') return false;
        if (typeFilter === 'Manual' && t.type !== 'Manual Grant' && t.type !== 'Manual Deduction') return false;
        if (typeFilter === 'Purchases' && t.type !== 'Pack Purchase' && t.type !== 'Plan Allocation') return false;
        if (typeFilter === 'Expired' && t.type !== 'Expired') return false;
      }
      if (tierFilter !== 'All' && t.businessTier !== tierFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = t.id.toLowerCase().includes(q);
        const matchesName = t.merchantName.toLowerCase().includes(q);
        const matchesBiz = t.businessName.toLowerCase().includes(q);
        const matchesSrv = t.serviceName?.toLowerCase().includes(q) || false;
        const matchesRef = t.ticketRef?.toLowerCase().includes(q) || false;
        if (!matchesId && !matchesName && !matchesBiz && !matchesSrv && !matchesRef) return false;
      }

      return true;
    });
  }, [transactions, typeFilter, tierFilter, searchQuery]);

  // Handle Manual Adjustment Submit
  const handleExecuteAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustAmount || adjustAmount <= 0) return;

    const isGrant = adjustAction === 'Grant';
    const creditDelta = isGrant ? adjustAmount : -adjustAmount;

    const newTxn: CreditTransaction = {
      id: `TXN-CR-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: 'Just now',
      merchantName: adjustMerchant.split(' (')[0],
      merchantEmail: adjustMerchant.includes('(') ? adjustMerchant.split('(')[1].replace(')', '') : 'merchant@dhandagrow.in',
      businessName: adjustMerchant.split(' (')[0],
      businessTier: 'Growth',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      type: isGrant ? 'Manual Grant' : 'Manual Deduction',
      serviceName: `Manual Admin Adjustment: ${adjustReasonType}`,
      credits: creditDelta,
      balanceBefore: 3500,
      balanceAfter: 3500 + creditDelta,
      adminActor: 'Super Admin (You)',
      reason: adjustDescription || `${adjustReasonType} applied by administrator.`,
      ticketRef: adjustTicketRef || undefined,
      status: 'Completed',
    };

    setTransactions(prev => [newTxn, ...prev]);
    setIsAdjustModalOpen(false);
    setAdjustDescription('');
    showToast(`Successfully ${isGrant ? 'granted' : 'deducted'} ${adjustAmount.toLocaleString()} credits for ${newTxn.businessName}.`);
  };

  // Handle Edit Service Rate
  const handleSaveServiceRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServiceToEdit) return;

    setServices(prev => prev.map(s => s.id === selectedServiceToEdit.id ? selectedServiceToEdit : s));
    setIsEditServiceModalOpen(false);
    showToast(`Updated pricing for ${selectedServiceToEdit.name} to ${selectedServiceToEdit.creditCost} credits.`);
  };

  // Toggle Service Active
  const handleToggleService = (srvId: string) => {
    setServices(prev => prev.map(s => {
      if (s.id === srvId) {
        const nextState = !s.isActive;
        showToast(`${s.name} is now ${nextState ? 'Active' : 'Disabled'}.`);
        return { ...s, isActive: nextState };
      }
      return s;
    }));
  };

  // Toggle Refund Rule Active
  const handleToggleRule = (ruleId: string) => {
    setRefundRules(prev => prev.map(r => {
      if (r.id === ruleId) {
        const nextState = !r.isActive;
        showToast(`Rule #${r.id} is now ${nextState ? 'Active' : 'Paused'}.`);
        return { ...r, isActive: nextState };
      }
      return r;
    }));
  };

  // Handle Add Package
  const handleCreatePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkgName.trim() || newPkgCredits <= 0) return;

    const newPkg: CreditPackage = {
      id: `PKG-${packages.length + 1}`,
      name: newPkgName.trim(),
      credits: newPkgCredits,
      bonusCredits: newPkgBonus || 0,
      priceINR: newPkgPrice,
      validityDays: newPkgValidity,
      isActive: true,
      totalSold: 0,
    };

    setPackages(prev => [...prev, newPkg]);
    setIsAddPackageModalOpen(false);
    setNewPkgName('');
    showToast(`New credit top-up package "${newPkg.name}" published successfully.`);
  };

  return (
    <div className="relative min-h-screen bg-[#081226] text-slate-100 pt-2 sm:pt-3 lg:pt-3 px-3 sm:px-5 lg:px-6 pb-14 font-normal space-y-5 overflow-hidden">
      
      {/* Background Ambient Glow Accents */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[350px] bg-purple-600/[0.07] rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-48 right-1/4 w-[450px] h-[350px] bg-blue-600/[0.06] rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#081226] border border-purple-500/80 shadow-[0_0_25px_rgba(125,54,250,0.4)] text-white text-xs font-light !font-light animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span style={{ fontWeight: 300 }}>{toastMessage}</span>
        </div>
      )}

            {/* Hero Header Banner */}
      <div 
        style={{ backgroundColor: '#081226' }}
        className="rounded-2xl sm:rounded-3xl border border-purple-500/35 px-5 sm:px-8 py-5 sm:py-6 shadow-[0_0_35px_rgba(125,54,250,0.15)] flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden"
      >
        <div className="space-y-1.5 relative z-10">
          {/* Pill Tag */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-purple-500/15 border border-purple-500/30 text-purple-300">
            <CreditCard className="w-3.5 h-3.5 text-purple-400" />
            <span style={{ fontWeight: 300 }} className="font-light tracking-wide text-white">Credits Management</span>
          </div>

          {/* Title - Pure White */}
          <h1 
            style={{ fontWeight: 300 }} 
            className="text-2xl sm:text-3xl text-white font-light !font-light tracking-wide"
          >
            Credits Management
          </h1>

          {/* Subtitle - Clean White */}
          <p 
            style={{ fontWeight: 300 }} 
            className="text-xs sm:text-sm text-white/90 font-light !font-light max-w-2xl leading-relaxed"
          >
            Monitor credit usage, manage purchases and track transactions effortlessly.
          </p>
        </div>

        {/* Action Button: Manual Credit Adjustment with #081226 Background and Purple Border Line */}
        <div className="flex items-center sm:self-center shrink-0 relative z-10">
          <button
            onClick={() => setIsAdjustModalOpen(true)}
            style={{ 
              backgroundColor: '#081226',
              fontWeight: 300 
            }}
            className="px-6 py-2.5 rounded-full bg-[#081226] border border-purple-500 hover:border-purple-400 text-white text-sm font-light !font-light shadow-[0_0_16px_rgba(168,85,247,0.4)] hover:shadow-[0_0_22px_rgba(168,85,247,0.6)] hover:bg-[#0c1b38] flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wallet className="w-4 h-4 text-purple-400" />
            <span style={{ fontWeight: 300 }} className="font-light !font-light text-white">Manual Credit Adjustment</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards with Glowing Wave Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {/* Card 1: Total Credits Issued */}
        <div className="rounded-2xl bg-[#0c1329] border border-purple-500/30 p-5 relative overflow-hidden flex flex-col justify-between hover:border-purple-500/60 transition-all group shadow-lg">
          <div>
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-400 font-light block">
              TOTAL CREDITS ISSUED
            </span>
            <div className="mt-2 text-2xl sm:text-3xl text-white font-light font-mono tracking-tight" style={{ fontWeight: 300 }}>
              1,420,000
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-light" style={{ fontWeight: 300 }}>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              <span>+18.4% this month</span>
            </div>
          </div>
          {/* Purple Sparkline SVG */}
          <div className="mt-3 w-full h-12 overflow-hidden">
            <svg viewBox="0 0 200 48" className="w-full h-full" fill="none">
              <defs>
                <linearGradient id="purpleSparkGrad" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#a855f7" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 38 Q 30 20, 60 28 T 120 18 T 160 12 T 200 6 L 200 48 L 0 48 Z" fill="url(#purpleSparkGrad)" />
              <path d="M0 38 Q 30 20, 60 28 T 120 18 T 160 12 T 200 6" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 2: Credits Consumed */}
        <div className="rounded-2xl bg-[#0c1329] border border-emerald-500/30 p-5 relative overflow-hidden flex flex-col justify-between hover:border-emerald-500/60 transition-all group shadow-lg">
          <div>
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-400 font-light block">
              CREDITS CONSUMED
            </span>
            <div className="mt-2 text-2xl sm:text-3xl text-white font-light font-mono tracking-tight" style={{ fontWeight: 300 }}>
              1,180,450
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-light" style={{ fontWeight: 300 }}>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              <span>+12.6% this month</span>
            </div>
          </div>
          {/* Emerald Sparkline SVG */}
          <div className="mt-3 w-full h-12 overflow-hidden">
            <svg viewBox="0 0 200 48" className="w-full h-full" fill="none">
              <defs>
                <linearGradient id="emeraldSparkGrad" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#10b981" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 34 Q 35 30, 70 20 T 130 22 T 170 14 T 200 8 L 200 48 L 0 48 Z" fill="url(#emeraldSparkGrad)" />
              <path d="M0 34 Q 35 30, 70 20 T 130 22 T 170 14 T 200 8" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 3: Available in Circulation */}
        <div className="rounded-2xl bg-[#0c1329] border border-amber-500/30 p-5 relative overflow-hidden flex flex-col justify-between hover:border-amber-500/60 transition-all group shadow-lg">
          <div>
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-400 font-light block">
              AVAILABLE IN CIRCULATION
            </span>
            <div className="mt-2 text-2xl sm:text-3xl text-white font-light font-mono tracking-tight" style={{ fontWeight: 300 }}>
              215,550
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-light" style={{ fontWeight: 300 }}>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              <span>+8.1% this month</span>
            </div>
          </div>
          {/* Amber Sparkline SVG */}
          <div className="mt-3 w-full h-12 overflow-hidden">
            <svg viewBox="0 0 200 48" className="w-full h-full" fill="none">
              <defs>
                <linearGradient id="amberSparkGrad" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#f59e0b" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 26 Q 40 38, 80 24 T 140 28 T 180 16 T 200 12 L 200 48 L 0 48 Z" fill="url(#amberSparkGrad)" />
              <path d="M0 26 Q 40 38, 80 24 T 140 28 T 180 16 T 200 12" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 4: Expired & Reclaimed */}
        <div className="rounded-2xl bg-[#0c1329] border border-indigo-500/30 p-5 relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/60 transition-all group shadow-lg">
          <div>
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-400 font-light block">
              EXPIRED & RECLAIMED
            </span>
            <div className="mt-2 text-2xl sm:text-3xl text-white font-light font-mono tracking-tight" style={{ fontWeight: 300 }}>
              24,000
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-light" style={{ fontWeight: 300 }}>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              <span>+5.3% this month</span>
            </div>
          </div>
          {/* Blue/Indigo Sparkline SVG */}
          <div className="mt-3 w-full h-12 overflow-hidden">
            <svg viewBox="0 0 200 48" className="w-full h-full" fill="none">
              <defs>
                <linearGradient id="indigoSparkGrad" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6366f1" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 36 Q 45 18, 90 28 T 150 16 T 185 22 T 200 14 L 200 48 L 0 48 Z" fill="url(#indigoSparkGrad)" />
              <path d="M0 36 Q 45 18, 90 28 T 150 16 T 185 22 T 200 14" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* Middle Section: Credits Overview Chart + Credit Distribution Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
        {/* Left Card: Credits Overview (Multi-line Area Chart) */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0c1329] border border-purple-500/25 p-5 sm:p-6 shadow-xl flex flex-col justify-between overflow-hidden">
          <div>
            {/* Chart Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 style={{ fontWeight: 300 }} className="text-lg text-white font-light !font-light flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-400" />
                  Credits Overview
                </h3>
                <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light mt-0.5">
                  Daily tracking of credits issuance and consumption
                </p>
              </div>

              {/* Timeframe Pill Selector */}
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#080d1f] border border-white/10 self-start sm:self-auto">
                {(['7D', '30D', '90D', '1Y'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setChartTimeframe(tf)}
                    style={{ fontWeight: 300 }}
                    className={`px-3 py-1 rounded-full text-xs font-light transition-all cursor-pointer ${
                      chartTimeframe === tf
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.4)]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Legend row */}
            <div className="mt-4 flex items-center gap-5 text-xs font-light" style={{ fontWeight: 300 }}>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#a855f7]" />
                <span className="text-slate-300">Issued</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#06b6d4]" />
                <span className="text-slate-300">Consumed</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
                <span className="text-slate-300">Available</span>
              </div>
            </div>

            {/* SVG Multi-Line Area Wave Chart - Dynamic Morphing & Glowing Flow */}
            <div
              className="mt-6 w-full h-64 relative select-none"
              onMouseLeave={() => setHoveredChartIdx(null)}
            >
              <style>{`
                @keyframes creditsFlowPulse {
                  0% {
                    stroke-dashoffset: 720;
                  }
                  100% {
                    stroke-dashoffset: 0;
                  }
                }
                .credits-flow-streak {
                  animation: creditsFlowPulse 3.6s linear infinite;
                }
                .credits-flow-streak-slow {
                  animation: creditsFlowPulse 4.4s linear infinite;
                  animation-delay: -1.4s;
                }
                .credits-flow-streak-mid {
                  animation: creditsFlowPulse 4s linear infinite;
                  animation-delay: -2.6s;
                }
              `}</style>

              {/* Floating Hover Tooltip */}
              {hoveredChartIdx !== null && issuedPts[hoveredChartIdx] && (
                <div
                  className="absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-full transition-all duration-150"
                  style={{
                    left: `${(issuedPts[hoveredChartIdx].x / 650) * 100}%`,
                    top: `${Math.max(16, ((issuedPts[hoveredChartIdx].y - 10) / 220) * 100)}%`,
                  }}
                >
                  <div className="rounded-xl bg-[#081226]/95 border border-purple-500/50 px-3 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.6),0_0_16px_rgba(168,85,247,0.3)] backdrop-blur-md text-[11px] space-y-1 whitespace-nowrap">
                    <div className="text-slate-300 font-light border-b border-white/10 pb-1">
                      {activeChartData.labels[hoveredChartIdx]} ({chartTimeframe})
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-purple-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#a855f7]" /> Issued
                      </span>
                      <span className="font-mono text-white">{activeChartData.issued[hoveredChartIdx]}K</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-cyan-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4]" /> Consumed
                      </span>
                      <span className="font-mono text-white">{activeChartData.consumed[hoveredChartIdx]}K</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-emerald-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" /> Available
                      </span>
                      <span className="font-mono text-white">{activeChartData.available[hoveredChartIdx]}K</span>
                    </div>
                  </div>
                </div>
              )}

              <svg viewBox="0 0 650 220" className="w-full h-full overflow-visible" fill="none">
                <defs>
                  <linearGradient id="purpleAreaGrad" x1="0" y1="0" x2="0" y2="200" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#a855f7" stopOpacity="0.28" />
                    <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="cyanAreaGrad" x1="0" y1="0" x2="0" y2="200" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#06b6d4" stopOpacity="0.22" />
                    <stop offset="1" stopColor="#06b6d4" stopOpacity="0" />
                  </linearGradient>
                  <filter id="creditsLineGlow" x="-15%" y="-25%" width="130%" height="150%">
                    <feGaussianBlur stdDeviation="2.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Horizontal Gridlines & Y-Axis Labels */}
                {[
                  { val: '200K', y: 20 },
                  { val: '150K', y: 65 },
                  { val: '100K', y: 110 },
                  { val: '50K', y: 155 },
                  { val: '0', y: 200 },
                ].map((grid, i) => (
                  <g key={i}>
                    <line x1="45" y1={grid.y} x2="640" y2={grid.y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                    <text x="35" y={grid.y + 4} textAnchor="end" fill="#64748b" fontSize="10" fontWeight="300" fontFamily="sans-serif">
                      {grid.val}
                    </text>
                  </g>
                ))}

                {/* Subtle Vertical Gridlines */}
                {xLabels.map((item, idx) => (
                  <line
                    key={`vgrid-${idx}`}
                    x1={item.x}
                    y1={20}
                    x2={item.x}
                    y2={200}
                    stroke={hoveredChartIdx === idx ? 'rgba(168,85,247,0.35)' : 'rgba(255,255,255,0.03)'}
                    strokeDasharray={hoveredChartIdx === idx ? '0' : '3 3'}
                    className="transition-colors duration-200"
                  />
                ))}

                {/* Area Fills with Smooth Path Morphing */}
                <motion.path
                  initial={false}
                  animate={{ d: issuedAreaPath }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  fill="url(#purpleAreaGrad)"
                />
                <motion.path
                  initial={false}
                  animate={{ d: consumedAreaPath }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  fill="url(#cyanAreaGrad)"
                />

                {/* Line 1: Issued (Purple) */}
                <motion.path
                  initial={false}
                  animate={{ d: issuedLinePath }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  stroke="#a855f7"
                  strokeWidth="3"
                  strokeLinecap="round"
                  filter="url(#creditsLineGlow)"
                />
                {/* Animated Flow Streak on Issued */}
                <motion.path
                  initial={false}
                  animate={{ d: issuedLinePath }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  stroke="#ffffff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="48 672"
                  opacity="0.88"
                  className="credits-flow-streak pointer-events-none"
                />

                {/* Line 2: Consumed (Cyan) */}
                <motion.path
                  initial={false}
                  animate={{ d: consumedLinePath }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  stroke="#06b6d4"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  filter="url(#creditsLineGlow)"
                />
                {/* Animated Flow Streak on Consumed */}
                <motion.path
                  initial={false}
                  animate={{ d: consumedLinePath }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="42 678"
                  opacity="0.85"
                  className="credits-flow-streak-slow pointer-events-none"
                />

                {/* Line 3: Available (Emerald) */}
                <motion.path
                  initial={false}
                  animate={{ d: availLinePath }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  stroke="#10b981"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  filter="url(#creditsLineGlow)"
                />
                {/* Animated Flow Streak on Available */}
                <motion.path
                  initial={false}
                  animate={{ d: availLinePath }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray="36 684"
                  opacity="0.8"
                  className="credits-flow-streak-mid pointer-events-none"
                />

                {/* Glowing Intermediate Nodes */}
                {highlightDots.map((dot, idx) => (
                  <motion.g
                    key={idx}
                    initial={false}
                    animate={{ x: dot.cx, y: dot.cy }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <circle cx={0} cy={0} r="5.5" fill={dot.color} opacity="0.28" />
                    <circle cx={0} cy={0} r="3" fill={dot.color} stroke="#ffffff" strokeWidth="1.5" />
                  </motion.g>
                ))}

                {/* Glowing Endpoint Rings */}
                {endNodes.map((node, idx) => (
                  <motion.g
                    key={`end-${idx}`}
                    initial={false}
                    animate={{ x: node.cx, y: node.cy }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <circle cx={0} cy={0} r="10" fill={node.color} opacity="0.16" />
                    <circle cx={0} cy={0} r="6.5" fill="none" stroke={node.color} strokeOpacity="0.45" strokeWidth="1.2" />
                    <circle cx={0} cy={0} r="4" fill={node.color} stroke="#ffffff" strokeWidth="1.8" />
                  </motion.g>
                ))}

                {/* Active Hover Highlight Circles */}
                {hoveredChartIdx !== null && issuedPts[hoveredChartIdx] && (
                  <g className="pointer-events-none">
                    <circle cx={issuedPts[hoveredChartIdx].x} cy={issuedPts[hoveredChartIdx].y} r="5" fill="#a855f7" stroke="#ffffff" strokeWidth="2" />
                    <circle cx={consumedPts[hoveredChartIdx].x} cy={consumedPts[hoveredChartIdx].y} r="4.5" fill="#06b6d4" stroke="#ffffff" strokeWidth="2" />
                    <circle cx={availPts[hoveredChartIdx].x} cy={availPts[hoveredChartIdx].y} r="4" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                  </g>
                )}

                {/* Invisible Interactive Hover Columns */}
                {xLabels.map((item, idx) => (
                  <rect
                    key={`hit-${idx}`}
                    x={item.x - 42}
                    y={10}
                    width={84}
                    height={195}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredChartIdx(idx)}
                  />
                ))}

                {/* X-Axis Labels - Dynamic */}
                {xLabels.map((item, idx) => (
                  <text
                    key={idx}
                    x={item.x}
                    y="218"
                    textAnchor="middle"
                    fill={hoveredChartIdx === idx || idx === xLabels.length - 1 ? '#e2e8f0' : '#64748b'}
                    fontSize="10"
                    fontWeight="300"
                    fontFamily="sans-serif"
                    className="transition-colors duration-200"
                  >
                    {item.label}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Right Card: Plan Distribution Donut Chart (Matches Image 5 1:1) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0c1329] border border-purple-500/25 p-5 sm:p-6 shadow-xl flex flex-col justify-between overflow-hidden">
          <div>
            {/* Card Header with Icon Box & Download Action */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light !font-light">
                    Plan Distribution
                  </h3>
                  <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                    Active subscriber volume breakdown
                  </p>
                </div>
              </div>
              <button 
                title="Export Plan Breakdown"
                onClick={handleExportCsv}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>

            {/* Donut Chart & Legend Stack */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5">
              {/* Donut SVG */}
              <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  {/* Background Track */}
                  <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                  {/* Basic Plan (68% - Purple #a855f7) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="12"
                    strokeDasharray="162.36 238.76"
                    strokeDashoffset="0"
                    strokeLinecap="round"
                  />
                  {/* Pro Plan (22% - Cyan #06b6d4) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="12"
                    strokeDasharray="52.52 238.76"
                    strokeDashoffset="-162.36"
                    strokeLinecap="round"
                  />
                  {/* Business Plan (10% - Orange #f97316) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="12"
                    strokeDasharray="23.88 238.76"
                    strokeDashoffset="-214.88"
                    strokeLinecap="round"
                  />
                </svg>
                {/* Center Value */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span style={{ fontWeight: 300 }} className="text-2xl text-white font-light !font-light">
                    68%
                  </span>
                  <span style={{ fontWeight: 300 }} className="text-[10px] text-slate-400 font-light">
                    Total Users
                  </span>
                </div>
              </div>

              {/* Legends with Values */}
              <div className="space-y-2.5 w-full flex-1 min-w-0">
                <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#090f22] border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#a855f7] shrink-0" />
                    <span style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light whitespace-nowrap truncate">Basic Plan</span>
                  </div>
                  <span style={{ fontWeight: 300 }} className="text-xs text-white font-light font-mono shrink-0 ml-1">68%</span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#090f22] border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#06b6d4] shrink-0" />
                    <span style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light whitespace-nowrap truncate">Pro Plan</span>
                  </div>
                  <span style={{ fontWeight: 300 }} className="text-xs text-white font-light font-mono shrink-0 ml-1">22%</span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#090f22] border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f97316] shrink-0" />
                    <span style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light whitespace-nowrap truncate">Business Plan</span>
                  </div>
                  <span style={{ fontWeight: 300 }} className="text-xs text-white font-light font-mono shrink-0 ml-1">10%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Alert Banner: Most Popular Plan */}
          <div className="mt-6 p-3 rounded-xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex items-center justify-center gap-2 text-amber-300 text-xs font-light shadow-[0_0_15px_rgba(245,158,11,0.1)]">
            <Flame className="w-4 h-4 text-amber-400 shrink-0" />
            <span style={{ fontWeight: 300 }} className="font-light">
              Pro Plan is the most popular plan!
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Transactions */}
      <div className="rounded-2xl bg-[#0c1329] border border-purple-500/25 p-5 sm:p-6 shadow-xl">
        {/* Header with Title and View All */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light !font-light">
                Recent Transactions
              </h3>
              <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                Latest credit allocations and consumptions
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('ledger')}
            style={{ fontWeight: 300 }}
            className="text-xs text-purple-400 hover:text-purple-300 font-light flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 uppercase tracking-wider text-[11px]">
                <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">Transaction ID</th>
                <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">User</th>
                <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">Type</th>
                <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">Credits</th>
                <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">Amount</th>
                <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">Status</th>
                <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions.slice(0, 5).map((txn) => {
                const isPurchase = txn.type === 'Purchase' || txn.credits > 0;
                return (
                  <tr key={txn.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Transaction ID */}
                    <td style={{ fontWeight: 300 }} className="py-3.5 px-4 text-purple-300 font-mono font-light">
                      {txn.id}
                    </td>

                    {/* User */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={txn.avatar}
                          alt={txn.merchantName}
                          className="w-8 h-8 rounded-full object-cover border border-purple-500/30"
                        />
                        <div>
                          <div style={{ fontWeight: 300 }} className="text-white font-light text-xs">
                            {txn.merchantName}
                          </div>
                          <div style={{ fontWeight: 300 }} className="text-slate-400 font-light text-[11px]">
                            {txn.businessName}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="py-3.5 px-4">
                      <span
                        style={{ fontWeight: 300 }}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-light ${
                          isPurchase
                            ? 'bg-purple-500/15 border border-purple-500/30 text-purple-300'
                            : 'bg-blue-500/15 border border-blue-500/30 text-blue-300'
                        }`}
                      >
                        {txn.type}
                      </span>
                    </td>

                    {/* Credits */}
                    <td className="py-3.5 px-4">
                      <span
                        style={{ fontWeight: 300 }}
                        className={`font-mono text-xs font-light ${
                          txn.credits > 0 ? 'text-emerald-400' : 'text-slate-300'
                        }`}
                      >
                        {txn.credits > 0 ? `+${txn.credits.toLocaleString()}` : txn.credits.toLocaleString()}
                      </span>
                    </td>

                    {/* Amount */}
                    <td style={{ fontWeight: 300 }} className="py-3.5 px-4 text-slate-300 font-mono font-light">
                      {txn.amount !== undefined && txn.amount > 0 ? `₹${txn.amount.toLocaleString()}` : '—'}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span
                        style={{ fontWeight: 300 }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-light ${
                          txn.status === 'Success' || txn.status === 'Completed'
                            ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                            : 'bg-blue-500/15 border border-blue-500/30 text-blue-300'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            txn.status === 'Success' || txn.status === 'Completed'
                              ? 'bg-emerald-400'
                              : 'bg-blue-400'
                          }`}
                        />
                        {txn.status}
                      </span>
                    </td>

                    {/* Date */}
                    <td style={{ fontWeight: 300 }} className="py-3.5 px-4 text-slate-400 font-light text-[11px]">
                      {txn.timestamp}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>


      {/* MODAL 1: Manual Credit Adjustment Modal */}
      {isAdjustModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-2xl w-full max-w-xl overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Coins className="w-4 h-4" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light !font-light">
                    Manual Credit Adjustment
                  </h3>
                  <p style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light">
                    Grant or deduct credits with an immutable admin audit record
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAdjustModalOpen(false)}
                className="cursor-pointer p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body - Balanced Compact Spacing */}
            <form onSubmit={handleExecuteAdjustment} className="p-5 sm:p-6 space-y-4">
              {/* Target Merchant */}
              <div className="space-y-1.5">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1">
                  Select Target Merchant / Business *
                </label>
                <select
                  value={adjustMerchant}
                  onChange={e => setAdjustMerchant(e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors cursor-pointer"
                >
                  <option value="Roy Silk Emporium (vikram@roysilkfabrics.com)">Roy Silk Emporium (Vikramaditya Roy)</option>
                  <option value="Spice Haven Organics (kavita@spicehaven.in)">Spice Haven Organics (Kavita Menon)</option>
                  <option value="Jaipur Blue Pottery (gaurav@jaipurpottery.org)">Jaipur Blue Pottery (Gaurav Khandelwal)</option>
                  <option value="Mumbai Culinary Co. (sunita@mumbaizayka.com)">Mumbai Culinary Co. (Sunita Rao)</option>
                  <option value="Malabar Spices & Cashews (arjun@malabartraders.com)">Malabar Spices & Cashews (Arjun Nambiar)</option>
                  <option value="Delhi Spice Traders (rohit@delhispiceco.com)">Delhi Spice Traders (Rohit Singhania)</option>
                </select>
              </div>

              {/* Action Type & Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1">
                    Adjustment Action *
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAdjustAction('Grant')}
                      style={{ fontWeight: 300 }}
                      className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-light transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        adjustAction === 'Grant'
                          ? 'bg-emerald-500/20 text-emerald-300 border-2 border-emerald-500/60 shadow-lg shadow-emerald-500/20'
                          : 'bg-[#081226] text-slate-400 border border-white/10 hover:text-white'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Credits (+)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustAction('Deduct')}
                      style={{ fontWeight: 300 }}
                      className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-light transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        adjustAction === 'Deduct'
                          ? 'bg-rose-500/20 text-rose-300 border-2 border-rose-500/60 shadow-lg shadow-rose-500/20'
                          : 'bg-[#081226] text-slate-400 border border-white/10 hover:text-white'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Deduct (-)</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1">
                    Credit Amount *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={adjustAmount}
                    onChange={e => setAdjustAmount(parseInt(e.target.value) || 0)}
                    placeholder="e.g. 500"
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              {/* Reason Category & Ticket Reference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1">
                    Reason Category *
                  </label>
                  <select
                    value={adjustReasonType}
                    onChange={e => setAdjustReasonType(e.target.value)}
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors cursor-pointer"
                  >
                    <option value="Customer Support Goodwill">Customer Support Goodwill</option>
                    <option value="Failed AI Job Compensation">Failed AI Job Compensation</option>
                    <option value="Promotional Marketing Bonus">Promotional Marketing Bonus</option>
                    <option value="Billing / Renewal Dispute">Billing / Renewal Dispute</option>
                    <option value="Admin Error Correction">Admin Error Correction</option>
                    <option value="Fraud / Abusive Activity Reversal">Fraud Reversal (Deduction)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1">
                    Linked Support Ticket Ref (Optional)
                  </label>
                  <input
                    type="text"
                    value={adjustTicketRef}
                    onChange={e => setAdjustTicketRef(e.target.value)}
                    placeholder="e.g. TKT-8908"
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              {/* Detailed Justification */}
              <div className="space-y-1.5">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1">
                  Detailed Justification / Internal Note *
                </label>
                <textarea
                  rows={2}
                  required
                  value={adjustDescription}
                  onChange={e => setAdjustDescription(e.target.value)}
                  placeholder="Explain why this adjustment is granted or deducted for audit compliance..."
                  style={{ fontWeight: 300 }}
                  className="w-full p-3 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 leading-relaxed transition-colors"
                />
              </div>

              {/* Admin Signoff Footnote */}
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                <span style={{ fontWeight: 300 }} className="font-light leading-relaxed">
                  Executing as <strong>Super Admin (You)</strong>. This action is permanently committed to the immutable credit audit ledger.
                </span>
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  style={{ fontWeight: 300 }}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-white/10 text-white hover:bg-white/20 text-xs font-light transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ 
                    background: SIGNATURE_GRADIENT,
                    fontWeight: 300
                  }}
                  className="cursor-pointer px-6 py-2 rounded-xl text-white text-xs font-light !font-light shadow-lg shadow-purple-500/20 hover:opacity-95 flex items-center gap-2 transition-transform active:scale-[0.98]"
                >
                  <Coins className="w-4 h-4" />
                  <span>Execute Credit Adjustment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Edit Service Credit Rate */}
      {isEditServiceModalOpen && selectedServiceToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-md overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4 text-purple-400" />
                <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light">
                  Configure Credit Pricing Rate
                </h3>
              </div>
              <button
                onClick={() => setIsEditServiceModalOpen(false)}
                className="cursor-pointer p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveServiceRate} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs text-slate-400 font-light block">Service Name</span>
                <span style={{ fontWeight: 300 }} className="text-sm text-white font-light block">
                  {selectedServiceToEdit.name}
                </span>
              </div>

              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Credit Cost *
                </label>
                <input
                  type="number"
                  min={1}
                  value={selectedServiceToEdit.creditCost}
                  onChange={e => setSelectedServiceToEdit({
                    ...selectedServiceToEdit,
                    creditCost: parseInt(e.target.value) || 1
                  })}
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Charging Unit
                </label>
                <input
                  type="text"
                  value={selectedServiceToEdit.costUnit}
                  onChange={e => setSelectedServiceToEdit({
                    ...selectedServiceToEdit,
                    costUnit: e.target.value
                  })}
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditServiceModalOpen(false)}
                  style={{ fontWeight: 300 }}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-white/10 text-white hover:bg-white/20 text-xs font-light"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ 
                    background: SIGNATURE_GRADIENT,
                    fontWeight: 300
                  }}
                  className="cursor-pointer px-5 py-2 rounded-xl text-white text-xs font-light shadow-lg shadow-purple-500/20"
                >
                  Save Rate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Create New Credit Package */}
      {isAddPackageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-lg overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <Wallet className="w-4 h-4 text-purple-400" />
                <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light">
                  Publish New Top-Up Credit Package
                </h3>
              </div>
              <button
                onClick={() => setIsAddPackageModalOpen(false)}
                className="cursor-pointer p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePackage} className="p-6 space-y-4">
              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Package Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPkgName}
                  onChange={e => setNewPkgName(e.target.value)}
                  placeholder="e.g. Festival Super Saver Pack"
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Credits Allotment *
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={newPkgCredits}
                    onChange={e => setNewPkgCredits(parseInt(e.target.value) || 0)}
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Bonus Extra Credits
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newPkgBonus}
                    onChange={e => setNewPkgBonus(parseInt(e.target.value) || 0)}
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Price in INR (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPkgPrice}
                    onChange={e => setNewPkgPrice(parseInt(e.target.value) || 0)}
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Validity (Days) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPkgValidity}
                    onChange={e => setNewPkgValidity(parseInt(e.target.value) || 30)}
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddPackageModalOpen(false)}
                  style={{ fontWeight: 300 }}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-white/10 text-white hover:bg-white/20 text-xs font-light"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ 
                    background: SIGNATURE_GRADIENT,
                    fontWeight: 300
                  }}
                  className="cursor-pointer px-5 py-2 rounded-xl text-white text-xs font-light shadow-lg shadow-purple-500/20"
                >
                  Publish Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Transaction Details Inspector Modal */}
      {selectedTxnDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-lg overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <History className="w-4 h-4 text-purple-400" />
                <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light">
                  Credit Audit Record • {selectedTxnDetails.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTxnDetails(null)}
                className="cursor-pointer p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#081226] border border-white/5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Timestamp:</span>
                  <span style={{ fontWeight: 300 }} className="text-slate-200 font-light">{selectedTxnDetails.timestamp}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Target Merchant:</span>
                  <span style={{ fontWeight: 300 }} className="text-white font-light">{selectedTxnDetails.merchantName} ({selectedTxnDetails.businessName})</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Transaction Type:</span>
                  <span style={{ fontWeight: 300 }} className="text-purple-300 font-light">{selectedTxnDetails.type}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Service / Context:</span>
                  <span style={{ fontWeight: 300 }} className="text-slate-200 font-light">{selectedTxnDetails.serviceName || 'Direct Adjustment'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Delta Amount:</span>
                  <span style={{ fontWeight: 300 }} className={`font-mono text-sm font-light ${
                    selectedTxnDetails.credits > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {selectedTxnDetails.credits > 0 ? `+${selectedTxnDetails.credits.toLocaleString()}` : `${selectedTxnDetails.credits.toLocaleString()}`} Credits
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Ledger Balance Impact:</span>
                  <span style={{ fontWeight: 300 }} className="text-white font-mono font-light">
                    {selectedTxnDetails.balanceBefore.toLocaleString()} → {selectedTxnDetails.balanceAfter.toLocaleString()}
                  </span>
                </div>
                {selectedTxnDetails.adminActor && (
                  <div className="flex items-center justify-between">
                    <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Dispatched By:</span>
                    <span style={{ fontWeight: 300 }} className="text-purple-300 font-light">{selectedTxnDetails.adminActor}</span>
                  </div>
                )}
                {selectedTxnDetails.ticketRef && (
                  <div className="flex items-center justify-between">
                    <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Associated Ticket:</span>
                    <span style={{ fontWeight: 300 }} className="text-purple-400 font-mono font-light">#{selectedTxnDetails.ticketRef}</span>
                  </div>
                )}
              </div>

              {selectedTxnDetails.reason && (
                <div className="space-y-1">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Recorded Reason / Description:</span>
                  <p style={{ fontWeight: 300 }} className="p-3 rounded-xl bg-[#081226] border border-white/5 text-slate-300 font-light leading-relaxed">
                    {selectedTxnDetails.reason}
                  </p>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedTxnDetails(null)}
                  style={{ fontWeight: 300 }}
                  className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-light"
                >
                  Close Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
