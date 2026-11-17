'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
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
  Cpu
} from 'lucide-react';

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

export interface CreditTransaction {
  id: string;
  timestamp: string;
  merchantName: string;
  merchantEmail: string;
  businessName: string;
  businessTier: 'Starter' | 'Growth' | 'Enterprise';
  avatar: string;
  type: 'AI Generation' | 'Plan Allocation' | 'Pack Purchase' | 'Manual Grant' | 'Manual Deduction' | 'Failed Job Refund' | 'Expired';
  serviceName?: string;
  credits: number; // positive for addition, negative for deduction
  balanceBefore: number;
  balanceAfter: number;
  adminActor?: string;
  reason?: string;
  ticketRef?: string;
  status: 'Completed' | 'Pending' | 'Rolled Back';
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

  // Summary Metrics
  const totalIssuedLifetime = 1420000;
  const totalConsumed = 1180450;
  const totalInCirculation = 215550;
  const totalExpired = 24000;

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
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-purple-950/40 via-[#0e172e] to-[#081226] border border-purple-500/35 px-5 sm:px-8 py-4 sm:py-5 shadow-[0_0_35px_rgba(125,54,250,0.18)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span style={{ fontWeight: 300 }} className="text-slate-400 font-light !font-light">
                Customer Monetization
              </span>
              <span className="text-slate-600">›</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] bg-purple-500/15 border border-purple-500/30 text-purple-300">
                <Coins className="w-3 h-3 text-purple-400" />
                <span style={{ fontWeight: 300 }} className="font-light !font-light">CREDITS &amp; BALANCE ENGINE</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span style={{ fontWeight: 300 }} className="font-light">Live Sync v2.4</span>
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h1 
                style={{ fontWeight: 300 }} 
                className="text-2xl sm:text-3xl text-white font-light !font-light tracking-wide flex items-center gap-3"
              >
                Credits Management
              </h1>
              <span style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light hidden sm:inline">
                • Real-time allocation, consumption &amp; ledger control
              </span>
            </div>

            {/* Quick Live Telemetry Chips */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-0.5">
              <span className="flex items-center gap-1.5 font-light">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>Reserve Value: <strong style={{ fontWeight: 400 }} className="text-slate-200">₹10.7 Lakhs</strong></span>
              </span>
              <span className="text-slate-700 hidden sm:inline">•</span>
              <span className="flex items-center gap-1.5 font-light">
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                <span>Avg Daily Burn: <strong style={{ fontWeight: 400 }} className="text-emerald-300">34,500 credits</strong></span>
              </span>
              <span className="text-slate-700 hidden sm:inline">•</span>
              <span className="flex items-center gap-1.5 font-light">
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>Auto-Refund SLA: <strong style={{ fontWeight: 400 }} className="text-amber-300">&lt; 1.2s</strong></span>
              </span>
            </div>
          </div>

          {/* Action Button: Manual Credit Adjustment with 4-Color Signature Gradient */}
          <div className="flex items-center gap-3 sm:self-center shrink-0">
            <button
              onClick={() => setIsAdjustModalOpen(true)}
              style={{ 
                background: SIGNATURE_GRADIENT,
                fontWeight: 300
              }}
              className="px-7 py-3.5 rounded-2xl text-white text-xs sm:text-sm font-light !font-light hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-purple-500/30 flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Coins className="w-4 h-4" />
              <span style={{ fontWeight: 300 }} className="font-light !font-light">Manual Credit Adjustment</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards: Horizontally Expanded & Beautiful Glowing Theme Accents */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 w-full">
        {/* Card 1: Credits Issued */}
        <div className="rounded-2xl bg-gradient-to-br from-[#121c3b]/90 via-[#0a152e] to-[#081226] border border-purple-500/40 border-t-2 border-t-purple-400 shadow-[0_0_20px_rgba(125,54,250,0.14)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-purple-400/90 hover:shadow-[0_0_30px_rgba(125,54,250,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              TOTAL CREDITS ISSUED
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0 group-hover:scale-110 transition-transform">
              <Coins className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-2xl sm:text-3xl text-white font-light !font-light font-mono tracking-tight">
              {totalIssuedLifetime.toLocaleString()}
            </span>
            <span className="text-[10px] text-purple-200 bg-purple-500/20 border border-purple-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-light shrink-0">
              Lifetime Grants
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-purple-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 w-full" />
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
            <p className="text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <ArrowUpRight className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="text-emerald-400 font-light" style={{ fontWeight: 300 }}>+18.4% grants this month</span>
            </p>
            <span className="text-slate-500 font-light text-[10px]">Verified</span>
          </div>
        </div>

        {/* Card 2: Credits Consumed */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0c2438]/90 via-[#0a172e] to-[#081226] border border-emerald-500/40 border-t-2 border-t-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.12)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-emerald-400/90 hover:shadow-[0_0_30px_rgba(16,185,129,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              CREDITS CONSUMED
            </span>
            <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0 group-hover:scale-110 transition-transform">
              <Zap className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-2xl sm:text-3xl text-white font-light !font-light font-mono tracking-tight">
              {totalConsumed.toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-200 bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-light shrink-0">
              83.1% Used
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-emerald-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 w-[83.1%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
            <p className="text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="text-slate-300 font-light" style={{ fontWeight: 300 }}>Across 10 AI services</span>
            </p>
            <span className="text-emerald-400/80 font-light text-[10px]">High Velocity</span>
          </div>
        </div>

        {/* Card 3: In Circulation (Available) */}
        <div className="rounded-2xl bg-gradient-to-br from-[#241c2e]/90 via-[#0d162e] to-[#081226] border border-amber-500/40 border-t-2 border-t-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.12)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-amber-400/90 hover:shadow-[0_0_30px_rgba(245,158,11,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              AVAILABLE IN CIRCULATION
            </span>
            <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0 group-hover:scale-110 transition-transform">
              <Wallet className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-2xl sm:text-3xl text-white font-light !font-light font-mono tracking-tight">
              {totalInCirculation.toLocaleString()}
            </span>
            <span className="text-[10px] text-amber-200 bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-light shrink-0">
              Active Balances
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-amber-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 w-[15.3%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
            <p className="text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <ShieldCheck className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="text-amber-300 font-light" style={{ fontWeight: 300 }}>₹10.7 Lakhs reserve</span>
            </p>
            <span className="text-amber-400/80 font-light text-[10px]">15.3% Reserve</span>
          </div>
        </div>

        {/* Card 4: Expired / Reclaimed */}
        <div className="rounded-2xl bg-gradient-to-br from-[#251325]/90 via-[#0d142b] to-[#081226] border border-rose-500/40 border-t-2 border-t-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.12)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-rose-400/90 hover:shadow-[0_0_30px_rgba(244,63,94,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              EXPIRED &amp; RECLAIMED
            </span>
            <div className="w-7 h-7 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-300 shrink-0 group-hover:scale-110 transition-transform">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-2xl sm:text-3xl text-white font-light !font-light font-mono tracking-tight">
              {totalExpired.toLocaleString()}
            </span>
            <span className="text-[10px] text-rose-200 bg-rose-500/20 border border-rose-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-light shrink-0">
              1.6% Expired
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-rose-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500 w-[1.6%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
            <p className="text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <RotateCcw className="w-3 h-3 text-rose-400 shrink-0" />
              <span className="text-rose-400 font-light" style={{ fontWeight: 300 }}>Trial &amp; lapse reclaims</span>
            </p>
            <span className="text-rose-400/80 font-light text-[10px]">Auto-reclaimed</span>
          </div>
        </div>
      </div>

      {/* Control Box: Category Tabs, Middle Sliding Bar, & Modern Filter Row */}
      <div className="bg-[#081226] p-4 sm:p-5 rounded-2xl border border-purple-500/40 space-y-3.5 shadow-[0_0_25px_rgba(125,54,250,0.15)]">
        {/* Category Tabs: Sleek Pill Style matching Tickets Panel */}
        <div 
          ref={categoryTabsRef}
          onScroll={handleTabsScroll}
          className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto scroll-smooth scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-1"
        >
          {[
            { key: 'ledger', label: 'Credit Ledger & History', count: transactions.length },
            { key: 'pricing', label: 'Service-Wise Pricing', count: services.length },
            { key: 'packages', label: 'Top-up Packages', count: packages.length },
            { key: 'refund-rules', label: 'Failed AI Refund Rules', count: refundRules.length },
            { key: 'adjustments', label: 'Admin Adjustments Log', count: transactions.filter(t => t.type.includes('Manual')).length },
          ].map(tab => {
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                style={{ fontWeight: 300 }}
                className={`cursor-pointer shrink-0 px-4 py-2 rounded-xl text-xs font-light !font-light transition-all flex items-center gap-2.5 ${
                  isSelected
                    ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-[0_0_18px_rgba(37,99,235,0.45)] border border-blue-400/50'
                    : 'bg-[#081226] text-slate-300 hover:text-white border border-purple-500/40 hover:border-purple-400 shadow-[0_0_10px_rgba(125,54,250,0.1)] hover:bg-[#0c1a36]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                  isSelected 
                    ? 'bg-white/25 text-white font-normal' 
                    : 'bg-purple-950/70 text-purple-300 border border-purple-800/50'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Middle Sliding Bar (Scroll / Slide bar with elegant glowing gradient) */}
        <div className="flex items-center gap-2 px-1 w-full select-none pt-0.5">
          <button
            type="button"
            onClick={slideTabsLeft}
            title="Slide left"
            aria-label="Slide Left"
            className="w-5 h-5 rounded-full bg-[#081226] border border-purple-500/40 hover:border-purple-400 flex items-center justify-center text-purple-400 hover:text-purple-200 transition-colors shrink-0 cursor-pointer shadow-sm"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>
          
          <div
            className="flex-1 h-1.5 rounded-full bg-[#040915] border border-purple-500/30 relative cursor-pointer overflow-hidden"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              if (categoryTabsRef.current) {
                const maxScroll = categoryTabsRef.current.scrollWidth - categoryTabsRef.current.clientWidth;
                categoryTabsRef.current.scrollTo({ left: clickRatio * maxScroll, behavior: 'smooth' });
              }
            }}
          >
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: canScrollTabs ? `${Math.max(25, (categoryTabsRef.current ? categoryTabsRef.current.clientWidth / categoryTabsRef.current.scrollWidth : 0.4) * 100)}%` : '100%',
                marginLeft: canScrollTabs ? `${tabsScrollRatio * (100 - Math.max(25, (categoryTabsRef.current ? categoryTabsRef.current.clientWidth / categoryTabsRef.current.scrollWidth : 0.4) * 100))}%` : '0%',
                background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 50%, #7d36fa 100%)',
                boxShadow: '0 0 10px rgba(125,54,250,0.6)',
              }}
            />
          </div>

          <button
            type="button"
            onClick={slideTabsRight}
            title="Slide right"
            aria-label="Slide Right"
            className="w-5 h-5 rounded-full bg-[#081226] border border-purple-500/40 hover:border-purple-400 flex items-center justify-center text-purple-400 hover:text-purple-200 transition-colors shrink-0 cursor-pointer shadow-sm"
          >
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Subtle Horizontal Divider */}
        <div className="h-px bg-purple-500/20 w-full" />

        {/* Search & Select Filters (Styled like the User Reference Image 1) */}
        {(activeTab === 'ledger' || activeTab === 'adjustments') && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            {/* Search Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by Txn ID, customer, business, service..."
                style={{ fontWeight: 300 }}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#081226] border border-purple-500/40 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-400 shadow-[0_0_12px_rgba(125,54,250,0.1)] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Dropdown Filters with Dark Blue Background & Purple Labels */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Type Filter */}
              <div className="flex items-center gap-2 bg-[#081226] border border-purple-500/40 hover:border-purple-400 rounded-xl px-3.5 py-2 text-xs shadow-[0_0_10px_rgba(125,54,250,0.1)] transition-colors">
                <span style={{ fontWeight: 300 }} className="text-purple-400 font-light">Type:</span>
                <select
                  value={typeFilter}
                  onChange={e => setTypeFilter(e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="bg-transparent text-white font-light !font-light text-xs focus:outline-none cursor-pointer"
                >
                  <option value="All" className="bg-[#081226]">All Transactions</option>
                  <option value="AI Generation" className="bg-[#081226]">AI Deductions</option>
                  <option value="Refunds" className="bg-[#081226]">Refund Reversals</option>
                  <option value="Manual" className="bg-[#081226]">Manual Adjustments</option>
                  <option value="Purchases" className="bg-[#081226]">Packs &amp; Plans</option>
                  <option value="Expired" className="bg-[#081226]">Expiries</option>
                </select>
              </div>

              {/* Tier Filter */}
              <div className="flex items-center gap-2 bg-[#081226] border border-purple-500/40 hover:border-purple-400 rounded-xl px-3.5 py-2 text-xs shadow-[0_0_10px_rgba(125,54,250,0.1)] transition-colors">
                <span style={{ fontWeight: 300 }} className="text-purple-400 font-light">Tier:</span>
                <select
                  value={tierFilter}
                  onChange={e => setTierFilter(e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="bg-transparent text-white font-light !font-light text-xs focus:outline-none cursor-pointer"
                >
                  <option value="All" className="bg-[#081226]">All Tiers</option>
                  <option value="Enterprise" className="bg-[#081226]">Enterprise</option>
                  <option value="Growth" className="bg-[#081226]">Growth</option>
                  <option value="Starter" className="bg-[#081226]">Starter</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* TAB CONTENT 1: Credit Ledger & Transaction History */}
      {activeTab === 'ledger' && (
        <div className="bg-[#081226] rounded-2xl border border-purple-500/35 overflow-hidden shadow-[0_0_25px_rgba(125,54,250,0.12)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-purple-500/20 bg-[#060e20] text-slate-400 uppercase tracking-wider text-[11px]">
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">TXN ID &amp; TIME</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">MERCHANT &amp; BUSINESS</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">TYPE &amp; DETAILS</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">CREDIT DELTA</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">BALANCE (BEFORE → AFTER)</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light text-right">AUDIT / ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-light">
                      No credit transactions found matching the filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map(txn => {
                    const isCreditAdd = txn.credits > 0;
                    return (
                      <tr 
                        key={txn.id}
                        className="hover:bg-purple-500/[0.05] transition-colors cursor-pointer group"
                        onClick={() => setSelectedTxnDetails(txn)}
                      >
                        {/* ID & Time */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span style={{ fontWeight: 300 }} className="font-mono text-purple-300 font-light block">
                            {txn.id}
                          </span>
                          <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-500 font-light">
                            {txn.timestamp}
                          </span>
                        </td>

                        {/* Merchant & Business */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full overflow-hidden bg-purple-900/40 relative shrink-0 border border-purple-500/30">
                              <Image 
                                src={txn.avatar} 
                                alt={txn.merchantName} 
                                fill 
                                sizes="32px" 
                                className="object-cover" 
                              />
                            </div>
                            <div className="min-w-0">
                              <p style={{ fontWeight: 300 }} className="text-white font-light truncate">
                                {txn.merchantName}
                              </p>
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                                <span className="truncate">{txn.businessName}</span>
                                <span className={`px-1.5 py-0.2 rounded text-[10px] ${
                                  txn.businessTier === 'Enterprise'
                                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                    : txn.businessTier === 'Growth'
                                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                    : 'bg-slate-700/40 text-slate-300'
                                }`}>
                                  {txn.businessTier}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Type & Details with Micro-Icon Pills */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${
                              txn.type === 'AI Generation'
                                ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                                : txn.type === 'Failed Job Refund'
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : txn.type === 'Manual Grant'
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                                : txn.type === 'Manual Deduction'
                                ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                                : txn.type === 'Pack Purchase'
                                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}>
                              {txn.type === 'AI Generation' && <Wand2 className="w-2.5 h-2.5" />}
                              {txn.type === 'Failed Job Refund' && <RotateCcw className="w-2.5 h-2.5" />}
                              {txn.type === 'Manual Grant' && <Coins className="w-2.5 h-2.5" />}
                              {txn.type === 'Manual Deduction' && <ArrowDownRight className="w-2.5 h-2.5" />}
                              {txn.type === 'Pack Purchase' && <Wallet className="w-2.5 h-2.5" />}
                              <span>{txn.type}</span>
                            </span>
                            {txn.ticketRef && (
                              <span className="text-[10px] text-purple-400 font-mono">
                                #{txn.ticketRef}
                              </span>
                            )}
                          </div>
                          <p style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light truncate max-w-xs mt-1">
                            {txn.serviceName || txn.reason}
                          </p>
                        </td>

                        {/* Credit Delta with Glowing Badge */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-xs ${
                            isCreditAdd 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                          }`}>
                            {isCreditAdd ? (
                              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <ArrowDownRight className="w-3.5 h-3.5 text-rose-400" />
                            )}
                            <span style={{ fontWeight: 300 }} className="font-light">
                              {isCreditAdd ? `+${txn.credits.toLocaleString()}` : `${txn.credits.toLocaleString()}`}
                            </span>
                          </div>
                        </td>

                        {/* Balance Before -> After */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-300 font-mono text-[11px]">
                          <span className="text-slate-500">{txn.balanceBefore.toLocaleString()}</span>
                          <span className="text-slate-600 mx-1.5">→</span>
                          <span style={{ fontWeight: 300 }} className="text-white font-light">
                            {txn.balanceAfter.toLocaleString()}
                          </span>
                        </td>

                        {/* Audit / Actions */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTxnDetails(txn);
                            }}
                            style={{ fontWeight: 300 }}
                            className="px-3 py-1 rounded-xl bg-purple-500/15 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 text-[11px] font-light transition-all hover:scale-105"
                          >
                            Inspect Audit
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: Service-Wise Pricing & Consumption Rules */}
      {activeTab === 'pricing' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
              Configure real-time credit consumption rates across AI engines. Changes deploy to merchant storefronts instantly.
            </p>
            <span className="text-xs text-purple-400 font-light flex items-center gap-1.5 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
              <span>Global Server-side Rate Limiter Active</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map(srv => (
              <div 
                key={srv.id}
                className="rounded-2xl bg-[#0b1528] border border-purple-500/30 p-4.5 space-y-4 hover:border-purple-500/70 transition shadow-[0_0_20px_rgba(125,54,250,0.1)] relative group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-purple-500/20 to-indigo-500/10 border border-purple-500/40 flex items-center justify-center text-purple-400 shrink-0 group-hover:scale-105 transition-transform">
                        {srv.iconType === 'camera' && <Camera className="w-4 h-4" />}
                        {srv.iconType === 'wand' && <Wand2 className="w-4 h-4" />}
                        {srv.iconType === 'chat' && <MessageSquare className="w-4 h-4" />}
                        {srv.iconType === 'mic' && <Mic className="w-4 h-4" />}
                        {srv.iconType === 'doc' && <FileText className="w-4 h-4" />}
                        {srv.iconType === 'search' && <Search className="w-4 h-4" />}
                      </div>
                      <div>
                        <h4 style={{ fontWeight: 300 }} className="text-sm text-white font-light !font-light">
                          {srv.name}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-light">
                          {srv.category} • {srv.provider}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleService(srv.id)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] cursor-pointer transition ${
                        srv.isActive 
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' 
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {srv.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </div>

                  <div className="mt-3.5 p-3 rounded-xl bg-[#081226] border border-white/5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Underlying Model:</span>
                      <span style={{ fontWeight: 300 }} className="text-purple-300 font-mono text-[11px] font-light">
                        {srv.model}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Daily Avg Calls:</span>
                      <span style={{ fontWeight: 300 }} className="text-slate-200 font-light">
                        {srv.dailyUsageAvg.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                  <div>
                    <span style={{ fontWeight: 300 }} className="text-[10px] text-slate-500 uppercase tracking-wider block">CREDIT CHARGE</span>
                    <div className="flex items-baseline gap-1.5">
                      <span style={{ fontWeight: 300 }} className="text-lg text-white font-light font-mono">
                        {srv.creditCost} Credits
                      </span>
                      <span className="text-[10px] text-slate-400 font-light">/ {srv.costUnit}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedServiceToEdit(srv);
                      setIsEditServiceModalOpen(true);
                    }}
                    style={{ fontWeight: 300 }}
                    className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 text-xs font-light transition-all flex items-center gap-1.5"
                  >
                    <Sliders className="w-3 h-3" />
                    <span>Edit Rate</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: Top-up Packages & Plans */}
      {activeTab === 'packages' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light">
              Credit packages available to merchants when their monthly subscription allocation runs low.
            </p>
            <button
              onClick={() => setIsAddPackageModalOpen(true)}
              style={{ fontWeight: 300 }}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-light flex items-center gap-1.5 cursor-pointer shadow-lg shadow-purple-600/30"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Package</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {packages.map(pkg => (
              <div 
                key={pkg.id}
                className="rounded-2xl bg-[#0b1528] border border-purple-500/30 p-5 space-y-4 hover:border-purple-500/70 transition shadow-[0_0_20px_rgba(125,54,250,0.12)] relative flex flex-col justify-between group"
              >
                {pkg.popularBadge && (
                  <div className="absolute -top-3 right-4 px-3 py-0.5 rounded-full text-[10px] font-light bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md">
                    {pkg.popularBadge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <span style={{ fontWeight: 300 }} className="text-xs font-mono text-purple-400 font-light">{pkg.id}</span>
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full font-light">
                      Active Pack
                    </span>
                  </div>

                  <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light !font-light mt-1">
                    {pkg.name}
                  </h3>

                  <div className="mt-4 p-4 rounded-xl bg-[#081226] border border-white/5 space-y-2 text-center">
                    <span style={{ fontWeight: 300 }} className="text-2xl text-purple-300 font-light font-mono block">
                      {pkg.credits.toLocaleString()} Credits
                    </span>
                    {pkg.bonusCredits > 0 && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-light">
                        +{pkg.bonusCredits.toLocaleString()} Extra Bonus
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-slate-300">
                    <div className="flex items-center justify-between">
                      <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Validity:</span>
                      <span style={{ fontWeight: 300 }} className="font-light">{pkg.validityDays} Days</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Total Purchased:</span>
                      <span style={{ fontWeight: 300 }} className="font-light">{pkg.totalSold} Merchants</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <div>
                    <span style={{ fontWeight: 300 }} className="text-[10px] text-slate-500 uppercase block">PRICE</span>
                    <span style={{ fontWeight: 300 }} className="text-xl text-white font-light font-mono">
                      ₹{pkg.priceINR.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-light">Includes GST</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: Failed AI Generation Refund Rules */}
      {activeTab === 'refund-rules' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-start gap-3 text-xs">
            <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <p style={{ fontWeight: 300 }} className="text-slate-300 font-light leading-relaxed">
              These automatic rollback rules protect merchant satisfaction. If an AI engine error, timeout, or moderation glitch occurs, the system reverses the deducted credits and logs an automatic audit transaction without requiring manual support tickets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {refundRules.map(rule => (
              <div 
                key={rule.id}
                className="rounded-2xl bg-[#0b1528] border border-purple-500/30 p-5 space-y-3.5 hover:border-purple-500/70 transition shadow-[0_0_20px_rgba(125,54,250,0.1)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono text-purple-300 bg-purple-500/15 border border-purple-500/30">
                      {rule.id}
                    </span>
                    <button
                      onClick={() => handleToggleRule(rule.id)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] cursor-pointer transition ${
                        rule.isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-700/40 text-slate-400 border border-white/10'
                      }`}
                    >
                      {rule.isActive ? 'Active Rule' : 'Paused'}
                    </button>
                  </div>

                  <h4 style={{ fontWeight: 300 }} className="text-sm text-white font-light !font-light mt-2 flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    <span>{rule.triggerEvent}</span>
                  </h4>

                  <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light leading-relaxed mt-1">
                    {rule.description}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#081226] border border-white/5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Credit Reversal:</span>
                    <span style={{ fontWeight: 300 }} className="text-emerald-400 font-light font-mono">
                      {rule.refundPercentage}% Instant Refund
                    </span>
                  </div>
                  {rule.bonusCompensation > 0 && (
                    <div className="flex items-center justify-between">
                      <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Goodwill Bonus:</span>
                      <span style={{ fontWeight: 300 }} className="text-purple-300 font-light font-mono">
                        +{rule.bonusCompensation} Credits
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Dispatch Mode:</span>
                    <span style={{ fontWeight: 300 }} className="text-slate-200 font-light">
                      {rule.autoApprove ? 'Automated (Zero Human Intervention)' : 'Requires Admin Review'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: Admin Adjustments Audit Log */}
      {activeTab === 'adjustments' && (
        <div className="bg-[#081226] rounded-2xl border border-purple-500/35 overflow-hidden shadow-[0_0_25px_rgba(125,54,250,0.12)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-purple-500/20 bg-[#060e20] text-slate-400 uppercase tracking-wider text-[11px]">
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">LOG ID &amp; TIME</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">ADMIN IDENTITY</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">TARGET MERCHANT</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">ADJUSTMENT</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">RECORDED REASON &amp; TICKET REF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10">
                {transactions.filter(t => t.type.includes('Manual')).map(adj => {
                  const isGrant = adj.credits > 0;
                  return (
                    <tr key={adj.id} className="hover:bg-purple-500/[0.05] transition-colors">
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono text-purple-300">
                        {adj.id}
                        <span className="block text-[11px] text-slate-500 font-sans">{adj.timestamp}</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-white font-light flex items-center gap-1.5 pt-4">
                        <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                        <span>{adj.adminActor || 'Super Admin'}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span style={{ fontWeight: 300 }} className="text-white font-light block">{adj.businessName}</span>
                        <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light">{adj.merchantEmail}</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono">
                        <span className={`inline-flex items-center gap-1 text-sm font-light ${
                          isGrant ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {isGrant ? `+${adj.credits.toLocaleString()}` : `${adj.credits.toLocaleString()}`} Credits
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <p style={{ fontWeight: 300 }} className="text-slate-300 font-light leading-relaxed">
                          {adj.reason}
                        </p>
                        {adj.ticketRef && (
                          <span className="text-[10px] text-purple-400 font-mono mt-0.5 inline-block">
                            Associated Ticket: #{adj.ticketRef}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: Manual Credit Adjustment Modal */}
      {isAdjustModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-lg overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Coins className="w-4 h-4" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 300 }} className="text-lg text-white font-light !font-light">
                    Manual Credit Adjustment
                  </h3>
                  <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                    Grant or deduct credits with an immutable admin audit record
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAdjustModalOpen(false)}
                className="cursor-pointer p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body with Comfortable Label Spacing */}
            <form onSubmit={handleExecuteAdjustment} className="p-6 space-y-5">
              {/* Target Merchant */}
              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Select Target Merchant / Business *
                </label>
                <select
                  value={adjustMerchant}
                  onChange={e => setAdjustMerchant(e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light !font-light focus:outline-none cursor-pointer"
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
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Adjustment Action *
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAdjustAction('Grant')}
                      style={{ fontWeight: 300 }}
                      className={`flex-1 py-2 rounded-xl text-xs font-light transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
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
                      className={`flex-1 py-2 rounded-xl text-xs font-light transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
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

                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Credit Amount *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={adjustAmount}
                    onChange={e => setAdjustAmount(parseInt(e.target.value) || 0)}
                    placeholder="e.g. 500"
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Reason Category & Ticket Reference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Reason Category *
                  </label>
                  <select
                    value={adjustReasonType}
                    onChange={e => setAdjustReasonType(e.target.value)}
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light !font-light focus:outline-none cursor-pointer"
                  >
                    <option value="Customer Support Goodwill">Customer Support Goodwill</option>
                    <option value="Failed AI Job Compensation">Failed AI Job Compensation</option>
                    <option value="Promotional Marketing Bonus">Promotional Marketing Bonus</option>
                    <option value="Billing / Renewal Dispute">Billing / Renewal Dispute</option>
                    <option value="Admin Error Correction">Admin Error Correction</option>
                    <option value="Fraud / Abusive Activity Reversal">Fraud Reversal (Deduction)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Linked Support Ticket Ref (Optional)
                  </label>
                  <input
                    type="text"
                    value={adjustTicketRef}
                    onChange={e => setAdjustTicketRef(e.target.value)}
                    placeholder="e.g. TKT-8908"
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Detailed Justification */}
              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Detailed Justification / Internal Note *
                </label>
                <textarea
                  rows={2}
                  required
                  value={adjustDescription}
                  onChange={e => setAdjustDescription(e.target.value)}
                  placeholder="Explain why this adjustment is granted or deducted for audit compliance..."
                  style={{ fontWeight: 300 }}
                  className="w-full p-3.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 leading-relaxed"
                />
              </div>

              {/* Admin Signoff Footnote */}
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                <span style={{ fontWeight: 300 }} className="font-light">
                  Executing as <strong>Super Admin (You)</strong>. This action is permanently committed to the immutable credit audit ledger.
                </span>
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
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
                  className="cursor-pointer px-6 py-2.5 rounded-xl text-white text-xs font-light !font-light shadow-lg shadow-purple-500/20 hover:opacity-95 flex items-center gap-1.5"
                >
                  <Coins className="w-3.5 h-3.5" />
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
