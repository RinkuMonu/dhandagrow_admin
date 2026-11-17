'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  CreditCard,
  IndianRupee,
  TrendingUp,
  Check,
  Edit3,
  Receipt,
  Download,
  CheckCircle2,
  X,
  AlertCircle,
  Users,
  Activity,
  Zap,
  ShieldCheck,
  RotateCcw,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  Lock,
  FileText,
  Sliders,
  DollarSign,
  AlertTriangle,
  RefreshCw,
  Plus,
  Send,
  Globe,
  Radio,
  ExternalLink,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { PlanConfig, BillingCycle, PLAN_PRICING } from '@/lib/types';

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

export interface CashfreeTransaction {
  id: string;
  orderId: string;
  cfPaymentId: string;
  timestamp: string;
  merchantName: string;
  merchantEmail: string;
  businessName: string;
  businessTier: 'Starter' | 'Growth' | 'Enterprise';
  avatar: string;
  planOrItem: string;
  amount: number;
  gatewayFee: number;
  gstOnFee: number;
  netPayout: number;
  paymentMethod: 'UPI' | 'Card' | 'Netbanking' | 'AutoPay Debit';
  methodDetail: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'REFUNDED';
  failureReason?: string;
  bankRefNumber?: string;
  invoiceNumber: string;
}

export interface AutoPayMandate {
  id: string;
  mandateId: string;
  merchantName: string;
  businessName: string;
  planName: string;
  amount: number;
  billingCycle: 'Monthly' | 'Quarterly' | 'Yearly';
  method: 'UPI AutoPay' | 'e-NACH NetBanking' | 'Card Mandate';
  bankName: string;
  nextDebitDate: string;
  status: 'ACTIVE' | 'PENDING_AUTH' | 'PAUSED' | 'REVOKED';
  successfulDebitsCount: number;
  lastDebitStatus: 'SUCCESS' | 'FAILED' | 'SCHEDULED';
}

export interface WebhookLog {
  id: string;
  timestamp: string;
  eventType: 'PAYMENT_SUCCESS_WEBHOOK' | 'SUBSCRIPTION_CHARGED' | 'MANDATE_ACTIVE' | 'REFUND_PROCESSED' | 'PAYMENT_FAILED_WEBHOOK';
  orderId: string;
  cfReferenceId: string;
  statusCode: number;
  signatureStatus: 'VERIFIED' | 'FAILED';
  deliveryAttempts: number;
  latencyMs: number;
}

export interface RefundRecord {
  id: string;
  refundId: string;
  orderId: string;
  cfPaymentId: string;
  merchantName: string;
  businessName: string;
  amount: number;
  reason: string;
  arnNumber: string;
  timestamp: string;
  status: 'PROCESSED' | 'PENDING_BANK' | 'FAILED';
}

const OFFICIAL_PLANS: PlanConfig[] = [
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
      'AI creation, marketing and publishing tools',
      'Automated GST compliant billing'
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
      'Business analytics, CRM and AI intelligence',
      'Priority Cashfree UPI AutoPay'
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
      'Complete AI creation and business intelligence suite',
      'Dedicated Tax & B2B GST Invoicing'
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
      'Premium services and company brand kit',
      'Enterprise Custom SLA & Direct Cashfree Account'
    ],
    highlighted: false,
    activeSubscribers: 154
  }
];

const INITIAL_TRANSACTIONS: CashfreeTransaction[] = [
  {
    id: 'TXN-CF-9041',
    orderId: 'ORD-DG-2026-9041',
    cfPaymentId: 'cf_pay_91823901',
    timestamp: 'Just now',
    merchantName: 'Vikramaditya Roy',
    merchantEmail: 'vikram@roysilkfabrics.com',
    businessName: 'Roy Silk Emporium',
    businessTier: 'Enterprise',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Enterprise Bulk Reserve (200k Credits)',
    amount: 12499,
    gatewayFee: 224.98,
    gstOnFee: 40.50,
    netPayout: 12233.52,
    paymentMethod: 'UPI',
    methodDetail: 'Google Pay UPI Intent (okhdfcbank)',
    status: 'SUCCESS',
    bankRefNumber: 'UPI/2026/9182391028',
    invoiceNumber: 'INV-2026-0941'
  },
  {
    id: 'TXN-CF-9040',
    orderId: 'ORD-DG-2026-9040',
    cfPaymentId: 'cf_pay_91823880',
    timestamp: '18 mins ago',
    merchantName: 'Kavita Menon',
    merchantEmail: 'kavita@spicehaven.in',
    businessName: 'Spice Haven Organics',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Pro Plus Monthly Subscription',
    amount: 2999,
    gatewayFee: 53.98,
    gstOnFee: 9.72,
    netPayout: 2935.30,
    paymentMethod: 'AutoPay Debit',
    methodDetail: 'HDFC Bank e-Mandate Auto-Debit',
    status: 'SUCCESS',
    bankRefNumber: 'ACH/HD/2026/891230',
    invoiceNumber: 'INV-2026-0940'
  },
  {
    id: 'TXN-CF-9039',
    orderId: 'ORD-DG-2026-9039',
    cfPaymentId: 'cf_pay_91823742',
    timestamp: '42 mins ago',
    merchantName: 'Gaurav Khandelwal',
    merchantEmail: 'gaurav@jaipurpottery.org',
    businessName: 'Jaipur Blue Pottery',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Business Pro Growth Pack',
    amount: 1499,
    gatewayFee: 26.98,
    gstOnFee: 4.86,
    netPayout: 1467.16,
    paymentMethod: 'Card',
    methodDetail: 'HDFC Visa Business Credit **** 4129',
    status: 'SUCCESS',
    bankRefNumber: 'PG/HDFC/912839',
    invoiceNumber: 'INV-2026-0939'
  },
  {
    id: 'TXN-CF-9038',
    orderId: 'ORD-DG-2026-9038',
    cfPaymentId: 'cf_pay_91823610',
    timestamp: '1 hour ago',
    merchantName: 'Sunita Rao',
    merchantEmail: 'sunita@mumbaizayka.com',
    businessName: 'Mumbai Culinary Co.',
    businessTier: 'Starter',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Pro Monthly Subscription',
    amount: 799,
    gatewayFee: 0,
    gstOnFee: 0,
    netPayout: 0,
    paymentMethod: 'UPI',
    methodDetail: 'Paytm UPI QR',
    status: 'FAILED',
    failureReason: 'User Cancelled on UPI App (Timeout)',
    invoiceNumber: 'INV-PENDING-0938'
  },
  {
    id: 'TXN-CF-9037',
    orderId: 'ORD-DG-2026-9037',
    cfPaymentId: 'cf_pay_91823502',
    timestamp: '2 hours ago',
    merchantName: 'Arjun Nambiar',
    merchantEmail: 'arjun@malabartraders.com',
    businessName: 'Malabar Spices & Cashews',
    businessTier: 'Enterprise',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Agency Scale Pack (75,000 Credits)',
    amount: 4999,
    gatewayFee: 89.98,
    gstOnFee: 16.20,
    netPayout: 4892.82,
    paymentMethod: 'Netbanking',
    methodDetail: 'ICICI Corporate NetBanking',
    status: 'SUCCESS',
    bankRefNumber: 'INB/ICICI/89123019',
    invoiceNumber: 'INV-2026-0937'
  },
  {
    id: 'TXN-CF-9036',
    orderId: 'ORD-DG-2026-9036',
    cfPaymentId: 'cf_pay_91823419',
    timestamp: '4 hours ago',
    merchantName: 'Rohit Singhania',
    merchantEmail: 'rohit@delhispiceco.com',
    businessName: 'Delhi Spice Traders',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Starter Booster Pack',
    amount: 499,
    gatewayFee: 8.98,
    gstOnFee: 1.62,
    netPayout: 488.40,
    paymentMethod: 'UPI',
    methodDetail: 'PhonePe UPI Intent (ybl)',
    status: 'SUCCESS',
    bankRefNumber: 'UPI/2026/7819203810',
    invoiceNumber: 'INV-2026-0936'
  },
  {
    id: 'TXN-CF-9035',
    orderId: 'ORD-DG-2026-9035',
    cfPaymentId: 'cf_pay_91823301',
    timestamp: '6 hours ago',
    merchantName: 'Priya Sharma',
    merchantEmail: 'priya@kanchipuramsilks.in',
    businessName: 'Kanchipuram Heritage Sarees',
    businessTier: 'Starter',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Pro Monthly Subscription',
    amount: 799,
    gatewayFee: 14.38,
    gstOnFee: 2.59,
    netPayout: 782.03,
    paymentMethod: 'Card',
    methodDetail: 'SBI Rupay Platinum Debit **** 8821',
    status: 'REFUNDED',
    failureReason: 'Refunded via Instant Refund API (ARN: ARN9102831)',
    invoiceNumber: 'INV-2026-0935'
  },
  {
    id: 'TXN-CF-9034',
    orderId: 'ORD-DG-2026-9034',
    cfPaymentId: 'cf_pay_91823190',
    timestamp: '7 hours ago',
    merchantName: 'Harish Mehta',
    merchantEmail: 'harish@suratfabrics.com',
    businessName: 'Surat Textile Hub',
    businessTier: 'Enterprise',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Business Premium Yearly Plan',
    amount: 95990,
    gatewayFee: 1727.82,
    gstOnFee: 311.01,
    netPayout: 93951.17,
    paymentMethod: 'Netbanking',
    methodDetail: 'Axis Bank NetBanking Gateway',
    status: 'SUCCESS',
    bankRefNumber: 'INB/AXIS/781029381',
    invoiceNumber: 'INV-2026-0934'
  }
];

const INITIAL_MANDATES: AutoPayMandate[] = [
  {
    id: 'MAN-1',
    mandateId: 'cf_man_upi_9041',
    merchantName: 'Vikramaditya Roy',
    businessName: 'Roy Silk Emporium',
    planName: 'Enterprise Plan (Custom)',
    amount: 15000,
    billingCycle: 'Monthly',
    method: 'UPI AutoPay',
    bankName: 'HDFC Bank (UPI)',
    nextDebitDate: '01 Dec 2026',
    status: 'ACTIVE',
    successfulDebitsCount: 8,
    lastDebitStatus: 'SUCCESS'
  },
  {
    id: 'MAN-2',
    mandateId: 'cf_man_ach_9040',
    merchantName: 'Kavita Menon',
    businessName: 'Spice Haven Organics',
    planName: 'Pro Plus Monthly',
    amount: 2999,
    billingCycle: 'Monthly',
    method: 'e-NACH NetBanking',
    bankName: 'ICICI Bank',
    nextDebitDate: '01 Dec 2026',
    status: 'ACTIVE',
    successfulDebitsCount: 6,
    lastDebitStatus: 'SUCCESS'
  },
  {
    id: 'MAN-3',
    mandateId: 'cf_man_upi_9039',
    merchantName: 'Gaurav Khandelwal',
    businessName: 'Jaipur Blue Pottery',
    planName: 'Pro Plus Monthly',
    amount: 2999,
    billingCycle: 'Monthly',
    method: 'UPI AutoPay',
    bankName: 'State Bank of India',
    nextDebitDate: '01 Dec 2026',
    status: 'ACTIVE',
    successfulDebitsCount: 4,
    lastDebitStatus: 'SUCCESS'
  },
  {
    id: 'MAN-4',
    mandateId: 'cf_man_crd_9038',
    merchantName: 'Sunita Rao',
    businessName: 'Mumbai Culinary Co.',
    planName: 'Pro Monthly',
    amount: 799,
    billingCycle: 'Monthly',
    method: 'Card Mandate',
    bankName: 'Axis Bank Card',
    nextDebitDate: '03 Dec 2026',
    status: 'PAUSED',
    successfulDebitsCount: 2,
    lastDebitStatus: 'FAILED'
  },
  {
    id: 'MAN-5',
    mandateId: 'cf_man_upi_9037',
    merchantName: 'Arjun Nambiar',
    businessName: 'Malabar Spices & Cashews',
    planName: 'Business Plan',
    amount: 4999,
    billingCycle: 'Monthly',
    method: 'UPI AutoPay',
    bankName: 'Federal Bank UPI',
    nextDebitDate: '01 Dec 2026',
    status: 'ACTIVE',
    successfulDebitsCount: 11,
    lastDebitStatus: 'SUCCESS'
  },
  {
    id: 'MAN-6',
    mandateId: 'cf_man_ach_9034',
    merchantName: 'Harish Mehta',
    businessName: 'Surat Textile Hub',
    planName: 'Business Premium Plan',
    amount: 9999,
    billingCycle: 'Monthly',
    method: 'e-NACH NetBanking',
    bankName: 'Kotak Mahindra Bank',
    nextDebitDate: '01 Dec 2026',
    status: 'ACTIVE',
    successfulDebitsCount: 14,
    lastDebitStatus: 'SUCCESS'
  }
];

const INITIAL_WEBHOOKS: WebhookLog[] = [
  {
    id: 'WH-8901',
    timestamp: 'Just now',
    eventType: 'PAYMENT_SUCCESS_WEBHOOK',
    orderId: 'ORD-DG-2026-9041',
    cfReferenceId: 'cf_pay_91823901',
    statusCode: 200,
    signatureStatus: 'VERIFIED',
    deliveryAttempts: 1,
    latencyMs: 142
  },
  {
    id: 'WH-8900',
    timestamp: '18 mins ago',
    eventType: 'SUBSCRIPTION_CHARGED',
    orderId: 'ORD-DG-2026-9040',
    cfReferenceId: 'cf_sub_charge_9102',
    statusCode: 200,
    signatureStatus: 'VERIFIED',
    deliveryAttempts: 1,
    latencyMs: 185
  },
  {
    id: 'WH-8899',
    timestamp: '42 mins ago',
    eventType: 'PAYMENT_SUCCESS_WEBHOOK',
    orderId: 'ORD-DG-2026-9039',
    cfReferenceId: 'cf_pay_91823742',
    statusCode: 200,
    signatureStatus: 'VERIFIED',
    deliveryAttempts: 1,
    latencyMs: 120
  },
  {
    id: 'WH-8898',
    timestamp: '1 hour ago',
    eventType: 'PAYMENT_FAILED_WEBHOOK',
    orderId: 'ORD-DG-2026-9038',
    cfReferenceId: 'cf_pay_91823610',
    statusCode: 200,
    signatureStatus: 'VERIFIED',
    deliveryAttempts: 1,
    latencyMs: 210
  },
  {
    id: 'WH-8897',
    timestamp: '6 hours ago',
    eventType: 'REFUND_PROCESSED',
    orderId: 'ORD-DG-2026-9035',
    cfReferenceId: 'cf_ref_9812401',
    statusCode: 200,
    signatureStatus: 'VERIFIED',
    deliveryAttempts: 1,
    latencyMs: 165
  }
];

const INITIAL_REFUNDS: RefundRecord[] = [
  {
    id: 'REF-101',
    refundId: 'cf_ref_9812401',
    orderId: 'ORD-DG-2026-9035',
    cfPaymentId: 'cf_pay_91823301',
    merchantName: 'Priya Sharma',
    businessName: 'Kanchipuram Heritage Sarees',
    amount: 799,
    reason: 'Customer initiated plan downgrade within 24 hours of renewal.',
    arnNumber: 'ARN91028319028',
    timestamp: '6 hours ago',
    status: 'PROCESSED'
  },
  {
    id: 'REF-100',
    refundId: 'cf_ref_9812290',
    orderId: 'ORD-DG-2026-8921',
    cfPaymentId: 'cf_pay_91819021',
    merchantName: 'Deepak Gupta',
    businessName: 'Varanasi Weaves',
    amount: 1499,
    reason: 'Double payment deduction during UPI network fluctuation.',
    arnNumber: 'ARN91028210982',
    timestamp: '2 days ago',
    status: 'PROCESSED'
  }
];

export default function BillingManagementPage() {
  const [plans, setPlans] = useState<PlanConfig[]>(OFFICIAL_PLANS);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('Monthly');
  const [transactions, setTransactions] = useState<CashfreeTransaction[]>(INITIAL_TRANSACTIONS);
  const [mandates, setMandates] = useState<AutoPayMandate[]>(INITIAL_MANDATES);
  const [webhooks] = useState<WebhookLog[]>(INITIAL_WEBHOOKS);
  const [refunds, setRefunds] = useState<RefundRecord[]>(INITIAL_REFUNDS);

  // Tabs & Filters
  const [activeTab, setActiveTab] = useState<'transactions' | 'mandates' | 'refunds-reconciliation' | 'invoices-gst' | 'plans'>('transactions');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [methodFilter, setMethodFilter] = useState<string>('All');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [selectedTxnForRefund, setSelectedTxnForRefund] = useState<CashfreeTransaction | null>(null);
  const [refundReason, setRefundReason] = useState('Customer Support Goodwill Adjustment');
  const [refundAmount, setRefundAmount] = useState<number>(0);

  const [selectedTxnDetails, setSelectedTxnDetails] = useState<CashfreeTransaction | null>(null);
  const [isGstReportModalOpen, setIsGstReportModalOpen] = useState(false);
  const [gstReportMonth, setGstReportMonth] = useState('November 2026');

  const [editingPlan, setEditingPlan] = useState<PlanConfig | null>(null);
  const [priceInput, setPriceInput] = useState<number>(0);

  // Category Tabs Horizontal Scroll & Middle Slider Bar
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

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filtered Transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (methodFilter !== 'All' && t.paymentMethod !== methodFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = t.id.toLowerCase().includes(q) || t.orderId.toLowerCase().includes(q) || t.cfPaymentId.toLowerCase().includes(q);
        const matchesName = t.merchantName.toLowerCase().includes(q) || t.merchantEmail.toLowerCase().includes(q);
        const matchesBiz = t.businessName.toLowerCase().includes(q);
        const matchesPlan = t.planOrItem.toLowerCase().includes(q);
        const matchesInvoice = t.invoiceNumber.toLowerCase().includes(q);
        if (!matchesId && !matchesName && !matchesBiz && !matchesPlan && !matchesInvoice) return false;
      }

      return true;
    });
  }, [transactions, statusFilter, methodFilter, searchQuery]);

  // Execute Refund
  const handleExecuteRefund = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTxnForRefund || refundAmount <= 0) return;

    const newRefund: RefundRecord = {
      id: `REF-${Math.floor(100 + Math.random() * 900)}`,
      refundId: `cf_ref_${Math.floor(1000000 + Math.random() * 9000000)}`,
      orderId: selectedTxnForRefund.orderId,
      cfPaymentId: selectedTxnForRefund.cfPaymentId,
      merchantName: selectedTxnForRefund.merchantName,
      businessName: selectedTxnForRefund.businessName,
      amount: refundAmount,
      reason: refundReason,
      arnNumber: `ARN${Math.floor(10000000000 + Math.random() * 90000000000)}`,
      timestamp: 'Just now',
      status: 'PROCESSED'
    };

    setRefunds(prev => [newRefund, ...prev]);
    setTransactions(prev => prev.map(t => t.id === selectedTxnForRefund.id ? { ...t, status: 'REFUNDED' } : t));
    setIsRefundModalOpen(false);
    showToast(`Instant Refund of ₹${refundAmount.toLocaleString('en-IN')} dispatched to ${selectedTxnForRefund.merchantName}.`);
  };

  // Toggle Mandate Status
  const handleToggleMandate = (mandateId: string) => {
    setMandates(prev => prev.map(m => {
      if (m.id === mandateId) {
        const nextStatus = m.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
        showToast(`AutoPay Mandate ${m.mandateId} is now ${nextStatus}.`);
        return { ...m, status: nextStatus };
      }
      return m;
    }));
  };

  // Trigger On-Demand Debit
  const handleTriggerDebit = (mandate: AutoPayMandate) => {
    showToast(`Initiated Cashfree recurring charge ₹${mandate.amount.toLocaleString('en-IN')} for ${mandate.businessName}.`);
  };

  // Plan Pricing
  const getCyclePrice = (planName: string, fallbackPrice: number) => {
    if (PLAN_PRICING[planName] && PLAN_PRICING[planName][selectedCycle] !== undefined) {
      return PLAN_PRICING[planName][selectedCycle];
    }
    return fallbackPrice;
  };

  const getCyclePeriod = () => {
    if (selectedCycle === 'Quarterly') return '/quarter';
    if (selectedCycle === 'Yearly') return '/year';
    return '/month';
  };

  const handleUpdatePrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    setPlans(prev => prev.map(p => p.id === editingPlan.id ? { ...p, price: priceInput } : p));
    setEditingPlan(null);
    showToast(`Updated ${editingPlan.name} price to ₹${priceInput}`);
  };

  // Metrics
  const grossRevenue = 1845200;
  const netPayouts = 1808298;
  const successRate = 98.4;
  const activeMandatesCount = 1842;
  const failedIssuesCount = 28;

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
                <CreditCard className="w-3 h-3 text-purple-400" />
                <span style={{ fontWeight: 300 }} className="font-light !font-light">CASHFREE PAYMENTS &amp; REVENUE ENGINE</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span style={{ fontWeight: 300 }} className="font-light">CF Gateway Live v2023-08-01</span>
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h1 
                style={{ fontWeight: 300 }} 
                className="text-2xl sm:text-3xl text-white font-light !font-light tracking-wide flex items-center gap-3"
              >
                Payment &amp; Billing Management
              </h1>
              <span style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light hidden sm:inline">
                • Real-time Cashfree PG, AutoPay mandates, instant refunds &amp; GST compliance
              </span>
            </div>

            {/* Quick Live Telemetry Chips */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-0.5">
              <span className="flex items-center gap-1.5 font-light">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                <span>Gateway SLA: <strong style={{ fontWeight: 400 }} className="text-emerald-300">99.98% Uptime</strong></span>
              </span>
              <span className="text-slate-700 hidden sm:inline">•</span>
              <span className="flex items-center gap-1.5 font-light">
                <Zap className="w-3.5 h-3.5 text-purple-400" />
                <span>Webhook Latency: <strong style={{ fontWeight: 400 }} className="text-purple-300">~280ms</strong></span>
              </span>
              <span className="text-slate-700 hidden sm:inline">•</span>
              <span className="flex items-center gap-1.5 font-light">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>GST Compliance: <strong style={{ fontWeight: 400 }} className="text-blue-300">GSTR-1 Auto-Reconciled</strong></span>
              </span>
            </div>
          </div>

          {/* Action Buttons: Instant Refund & GST Export */}
          <div className="flex flex-wrap items-center gap-2.5 sm:self-center shrink-0">
            <button
              onClick={() => setIsGstReportModalOpen(true)}
              style={{ fontWeight: 300 }}
              className="px-4 py-3 rounded-2xl bg-[#081226] border border-purple-500/40 text-purple-300 hover:text-white hover:border-purple-400 text-xs font-light transition-all flex items-center gap-2 cursor-pointer shadow-sm hover:scale-[1.02]"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export GST &amp; Revenue</span>
            </button>

            <button
              onClick={() => {
                setSelectedTxnForRefund(transactions[0]);
                setRefundAmount(transactions[0]?.amount || 500);
                setIsRefundModalOpen(true);
              }}
              style={{ 
                background: SIGNATURE_GRADIENT,
                fontWeight: 300
              }}
              className="px-6 py-3.5 rounded-2xl text-white text-xs sm:text-sm font-light !font-light hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-purple-500/30 flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span style={{ fontWeight: 300 }} className="font-light !font-light">Initiate Instant Refund</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards: 4 Expanded Glowing Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 w-full">
        {/* Card 1: Gross Processed Revenue */}
        <div className="rounded-2xl bg-gradient-to-br from-[#121c3b]/90 via-[#0a152e] to-[#081226] border border-purple-500/40 border-t-2 border-t-purple-400 shadow-[0_0_20px_rgba(125,54,250,0.14)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-purple-400/90 hover:shadow-[0_0_30px_rgba(125,54,250,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              GROSS PROCESSED REVENUE
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0 group-hover:scale-110 transition-transform">
              <IndianRupee className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-2xl sm:text-3xl text-white font-light !font-light font-mono tracking-tight">
              ₹{(grossRevenue / 100000).toFixed(2)}L
            </span>
            <span className="text-[10px] text-purple-200 bg-purple-500/20 border border-purple-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-light shrink-0">
              +24.2% MoM
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-purple-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 w-full" />
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
            <p className="text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <ArrowUpRight className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="text-emerald-400 font-light" style={{ fontWeight: 300 }}>Net Payout: ₹18.08 Lakhs</span>
            </p>
            <span className="text-slate-500 font-light text-[10px]">T+1 Settled</span>
          </div>
        </div>

        {/* Card 2: Cashfree Success Rate */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0c2438]/90 via-[#0a172e] to-[#081226] border border-emerald-500/40 border-t-2 border-t-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.12)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-emerald-400/90 hover:shadow-[0_0_30px_rgba(16,185,129,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              CASHFREE SUCCESS RATE
            </span>
            <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0 group-hover:scale-110 transition-transform">
              <Zap className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-2xl sm:text-3xl text-white font-light !font-light font-mono tracking-tight">
              {successRate}%
            </span>
            <span className="text-[10px] text-emerald-200 bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-light shrink-0">
              3,420 Paid
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-emerald-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 w-[98.4%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
            <p className="text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="text-slate-300 font-light" style={{ fontWeight: 300 }}>UPI 74% • Cards 18%</span>
            </p>
            <span className="text-emerald-400/80 font-light text-[10px]">Optimal</span>
          </div>
        </div>

        {/* Card 3: AutoPay Mandates Active */}
        <div className="rounded-2xl bg-gradient-to-br from-[#121f3d]/90 via-[#0d162e] to-[#081226] border border-blue-500/40 border-t-2 border-t-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.12)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-blue-400/90 hover:shadow-[0_0_30px_rgba(59,130,246,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              ACTIVE AUTOPAY MANDATES
            </span>
            <div className="w-7 h-7 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-300 shrink-0 group-hover:scale-110 transition-transform">
              <RefreshCw className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-2xl sm:text-3xl text-white font-light !font-light font-mono tracking-tight">
              {activeMandatesCount.toLocaleString()}
            </span>
            <span className="text-[10px] text-blue-200 bg-blue-500/20 border border-blue-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-light shrink-0">
              ₹8.4L MRR
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-blue-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-400 w-[92.5%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
            <p className="text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="text-blue-300 font-light" style={{ fontWeight: 300 }}>Auto-debits on 1st of month</span>
            </p>
            <span className="text-blue-400/80 font-light text-[10px]">e-Mandate OK</span>
          </div>
        </div>

        {/* Card 4: Failed & Pending Recoveries */}
        <div className="rounded-2xl bg-gradient-to-br from-[#251720]/90 via-[#0d142b] to-[#081226] border border-amber-500/40 border-t-2 border-t-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.12)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-amber-400/90 hover:shadow-[0_0_30px_rgba(245,158,11,0.25)] w-full min-w-0 group">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              FAILED &amp; RETRY QUEUE
            </span>
            <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-2xl sm:text-3xl text-white font-light !font-light font-mono tracking-tight">
              {failedIssuesCount}
            </span>
            <span className="text-[10px] text-amber-200 bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 rounded-full whitespace-nowrap font-light shrink-0">
              ₹34,200 at risk
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="mt-2.5 w-full h-1.5 rounded-full bg-amber-950/60 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500 w-[1.6%]" />
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
            <p className="text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <RotateCcw className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="text-amber-400 font-light" style={{ fontWeight: 300 }}>Auto-Retry Engine Active</span>
            </p>
            <span className="text-amber-400/80 font-light text-[10px]">3 Retries Max</span>
          </div>
        </div>
      </div>

      {/* Control Box: Category Tabs, Middle Sliding Bar, & Modern Filter Row */}
      <div className="bg-[#081226] p-4 sm:p-5 rounded-2xl border border-purple-500/40 space-y-3.5 shadow-[0_0_25px_rgba(125,54,250,0.15)]">
        {/* Category Tabs: Sleek Pill Style */}
        <div 
          ref={categoryTabsRef}
          onScroll={handleTabsScroll}
          className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto scroll-smooth scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-1"
        >
          {[
            { key: 'transactions', label: 'Cashfree & Live Transactions', count: transactions.length },
            { key: 'mandates', label: 'AutoPay Mandates & Recurring', count: mandates.length },
            { key: 'refunds-reconciliation', label: 'Refunds & Reconciliation', count: refunds.length },
            { key: 'invoices-gst', label: 'Invoice Management & GST Reports', count: transactions.filter(t => t.status === 'SUCCESS').length },
            { key: 'plans', label: 'Subscription Plans & Tiers', count: plans.length },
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

        {/* Middle Sliding Bar (Scroll / Slide bar with smooth indicator) */}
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

        {/* Search & Select Filters (Styled like User Reference) */}
        {(activeTab === 'transactions' || activeTab === 'invoices-gst') && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            {/* Search Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by Order ID, Cashfree Ref, customer, plan, invoice..."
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
              {/* Status Filter */}
              <div className="flex items-center gap-2 bg-[#081226] border border-purple-500/40 hover:border-purple-400 rounded-xl px-3.5 py-2 text-xs shadow-[0_0_10px_rgba(125,54,250,0.1)] transition-colors">
                <span style={{ fontWeight: 300 }} className="text-purple-400 font-light">Status:</span>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="bg-transparent text-white font-light !font-light text-xs focus:outline-none cursor-pointer"
                >
                  <option value="All" className="bg-[#081226]">All Statuses</option>
                  <option value="SUCCESS" className="bg-[#081226]">Successful Paid</option>
                  <option value="FAILED" className="bg-[#081226]">Failed / Dropped</option>
                  <option value="REFUNDED" className="bg-[#081226]">Refunded</option>
                </select>
              </div>

              {/* Method Filter */}
              <div className="flex items-center gap-2 bg-[#081226] border border-purple-500/40 hover:border-purple-400 rounded-xl px-3.5 py-2 text-xs shadow-[0_0_10px_rgba(125,54,250,0.1)] transition-colors">
                <span style={{ fontWeight: 300 }} className="text-purple-400 font-light">Method:</span>
                <select
                  value={methodFilter}
                  onChange={e => setMethodFilter(e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="bg-transparent text-white font-light !font-light text-xs focus:outline-none cursor-pointer"
                >
                  <option value="All" className="bg-[#081226]">All Methods</option>
                  <option value="UPI" className="bg-[#081226]">UPI Intent &amp; QR</option>
                  <option value="Card" className="bg-[#081226]">Credit / Debit Card</option>
                  <option value="AutoPay Debit" className="bg-[#081226]">AutoPay Mandate</option>
                  <option value="Netbanking" className="bg-[#081226]">NetBanking</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* TAB CONTENT 1: Cashfree & Live Transactions */}
      {activeTab === 'transactions' && (
        <div className="bg-[#081226] rounded-2xl border border-purple-500/35 overflow-hidden shadow-[0_0_25px_rgba(125,54,250,0.12)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-purple-500/20 bg-[#060e20] text-slate-400 uppercase tracking-wider text-[11px]">
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">ORDER &amp; CF REF</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">MERCHANT &amp; BUSINESS</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">PLAN / ITEM</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">METHOD &amp; DETAILS</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">AMOUNT &amp; NET PAYOUT</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">STATUS</th>
                  <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light text-right">AUDIT / ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500 font-light">
                      No payment transactions found matching the selected filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map(txn => {
                    const isSuccess = txn.status === 'SUCCESS';
                    const isRefunded = txn.status === 'REFUNDED';
                    const isFailed = txn.status === 'FAILED';

                    return (
                      <tr 
                        key={txn.id}
                        className="hover:bg-purple-500/[0.05] transition-colors cursor-pointer group"
                        onClick={() => setSelectedTxnDetails(txn)}
                      >
                        {/* Order & CF Reference */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span style={{ fontWeight: 300 }} className="font-mono text-purple-300 font-light block">
                            {txn.orderId}
                          </span>
                          <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-500 font-mono font-light">
                            {txn.cfPaymentId} • {txn.timestamp}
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

                        {/* Plan / Item */}
                        <td className="py-3.5 px-4">
                          <span style={{ fontWeight: 300 }} className="text-white font-light block">
                            {txn.planOrItem}
                          </span>
                          <span className="text-[10px] text-purple-400 font-mono">
                            {txn.invoiceNumber}
                          </span>
                        </td>

                        {/* Method & Details */}
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] ${
                            txn.paymentMethod === 'UPI'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : txn.paymentMethod === 'AutoPay Debit'
                              ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                              : txn.paymentMethod === 'Card'
                              ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          }`}>
                            {txn.paymentMethod}
                          </span>
                          <p style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light truncate max-w-xs mt-0.5">
                            {txn.methodDetail}
                          </p>
                        </td>

                        {/* Amount & Net Payout */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span style={{ fontWeight: 300 }} className="font-mono text-sm text-white font-light block">
                            ₹{txn.amount.toLocaleString('en-IN')}
                          </span>
                          {txn.netPayout > 0 && (
                            <span style={{ fontWeight: 300 }} className="text-[10px] text-slate-400 font-light block">
                              Net: ₹{txn.netPayout.toLocaleString('en-IN')} (Fee ₹{txn.gatewayFee})
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] ${
                            isSuccess
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : isRefunded
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                              : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          }`}>
                            {isSuccess && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                            {isRefunded && <RotateCcw className="w-2.5 h-2.5" />}
                            {isFailed && <AlertCircle className="w-2.5 h-2.5" />}
                            <span>{txn.status}</span>
                          </span>
                          {txn.failureReason && (
                            <span className="block text-[10px] text-rose-300 max-w-[150px] truncate mt-0.5">
                              {txn.failureReason}
                            </span>
                          )}
                        </td>

                        {/* Audit / Actions */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTxnDetails(txn);
                              }}
                              style={{ fontWeight: 300 }}
                              className="px-2.5 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-[11px] font-light transition-all hover:scale-105"
                            >
                              Inspect
                            </button>
                            {isSuccess && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTxnForRefund(txn);
                                  setRefundAmount(txn.amount);
                                  setIsRefundModalOpen(true);
                                }}
                                style={{ fontWeight: 300 }}
                                className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-[11px] font-light transition-all"
                              >
                                Refund
                              </button>
                            )}
                          </div>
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

      {/* TAB CONTENT 2: AutoPay Mandates & Recurring Engine */}
      {activeTab === 'mandates' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#0b1528] border border-purple-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs shadow-[0_0_20px_rgba(125,54,250,0.1)]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0">
                <RefreshCw className="w-4 h-4" />
              </div>
              <div>
                <h4 style={{ fontWeight: 300 }} className="text-sm text-white font-light">
                  Cashfree AutoPay &amp; e-Mandate Engine
                </h4>
                <p style={{ fontWeight: 300 }} className="text-slate-400 font-light mt-0.5">
                  Automated recurring debits through UPI AutoPay 2.0 and NPCI e-NACH NetBanking with 3 smart retry intervals.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full font-light">
                Recurring Engine: Active (Daily 02:00 AM Cron)
              </span>
            </div>
          </div>

          <div className="bg-[#081226] rounded-2xl border border-purple-500/35 overflow-hidden shadow-[0_0_25px_rgba(125,54,250,0.12)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-purple-500/20 bg-[#060e20] text-slate-400 uppercase tracking-wider text-[11px]">
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">MANDATE ID</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">MERCHANT &amp; BUSINESS</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">PLAN &amp; AMOUNT</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">RECURRING METHOD &amp; BANK</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">NEXT RECURRING DATE</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">STATUS</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light text-right">MANDATE CONTROL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-500/10">
                  {mandates.map(man => {
                    const isActive = man.status === 'ACTIVE';
                    return (
                      <tr key={man.id} className="hover:bg-purple-500/[0.05] transition-colors">
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono text-purple-300">
                          {man.mandateId}
                          <span className="block text-[10px] text-slate-500 font-sans">{man.successfulDebitsCount} Successful Cycles</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span style={{ fontWeight: 300 }} className="text-white font-light block">{man.businessName}</span>
                          <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light">{man.merchantName}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span style={{ fontWeight: 300 }} className="text-white font-mono font-light block">
                            ₹{man.amount.toLocaleString('en-IN')} <span className="text-[10px] text-slate-400 font-sans">/ month</span>
                          </span>
                          <span className="text-[11px] text-purple-400">{man.planName}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-slate-200 block">{man.method}</span>
                          <span className="text-[11px] text-slate-400">{man.bankName}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono text-slate-300">
                          {man.nextDebitDate}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] ${
                            isActive
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          }`}>
                            <span>{man.status}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleTriggerDebit(man)}
                              style={{ fontWeight: 300 }}
                              className="px-2.5 py-1 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-300 text-[11px] font-light transition-all"
                            >
                              Test Debit
                            </button>
                            <button
                              onClick={() => handleToggleMandate(man.id)}
                              style={{ fontWeight: 300 }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-light transition-all border ${
                                isActive
                                  ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30'
                                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              }`}
                            >
                              {isActive ? 'Pause' : 'Resume'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: Refunds, Webhook Logs & Reconciliation */}
      {activeTab === 'refunds-reconciliation' && (
        <div className="space-y-5">
          {/* Top Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4.5 rounded-2xl bg-[#0b1528] border border-purple-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span style={{ fontWeight: 300 }} className="text-xs text-slate-400 uppercase tracking-wider font-light">
                  Cashfree Instant Refund API
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <span style={{ fontWeight: 300 }} className="text-2xl text-white font-mono font-light block">
                Direct to Source
              </span>
              <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                Zero human intervention refund pipeline with UPI ARN tracking back to merchant bank account.
              </p>
            </div>

            <div className="p-4.5 rounded-2xl bg-[#0b1528] border border-purple-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span style={{ fontWeight: 300 }} className="text-xs text-slate-400 uppercase tracking-wider font-light">
                  Webhook Signature Guard
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  HMAC SHA256
                </span>
              </div>
              <span style={{ fontWeight: 300 }} className="text-2xl text-white font-mono font-light block">
                100% Verified
              </span>
              <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                Incoming Cashfree webhook calls are validated against secret key before state commit.
              </p>
            </div>

            <div className="p-4.5 rounded-2xl bg-[#0b1528] border border-purple-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span style={{ fontWeight: 300 }} className="text-xs text-slate-400 uppercase tracking-wider font-light">
                  T+1 Settlement Account
                </span>
                <span className="text-[10px] text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded">
                  HDFC Bank
                </span>
              </div>
              <span style={{ fontWeight: 300 }} className="text-2xl text-white font-mono font-light block">
                A/C *******5020
              </span>
              <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                Daily batch settlements auto-reconcile gross sales, GST fees and payout balance.
              </p>
            </div>
          </div>

          {/* Refunds Ledger */}
          <div className="space-y-3">
            <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-purple-400" />
              <span>Processed Refund Workflow &amp; ARN Tracking</span>
            </h3>

            <div className="bg-[#081226] rounded-2xl border border-purple-500/35 overflow-hidden shadow-[0_0_20px_rgba(125,54,250,0.12)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-purple-500/20 bg-[#060e20] text-slate-400 uppercase tracking-wider text-[11px]">
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">REFUND ID &amp; TIME</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">ORIGINAL ORDER ID</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">MERCHANT &amp; BUSINESS</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">REFUND AMOUNT</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">REASON &amp; ARN NUMBER</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10">
                    {refunds.map(ref => (
                      <tr key={ref.id} className="hover:bg-purple-500/[0.05] transition-colors">
                        <td className="py-3 px-4 font-mono text-purple-300">
                          {ref.refundId}
                          <span className="block text-[10px] text-slate-500 font-sans">{ref.timestamp}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-300">{ref.orderId}</td>
                        <td className="py-3 px-4">
                          <span className="text-white block">{ref.businessName}</span>
                          <span className="text-[11px] text-slate-400">{ref.merchantName}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-rose-400 text-sm">
                          -₹{ref.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-slate-300 leading-snug">{ref.reason}</p>
                          <span className="text-[10px] text-emerald-400 font-mono mt-0.5 inline-block">
                            Bank ARN: {ref.arnNumber}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            {ref.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Webhook Stream */}
          <div className="space-y-3">
            <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>Real-Time Cashfree Webhook Stream</span>
            </h3>

            <div className="bg-[#081226] rounded-2xl border border-purple-500/35 overflow-hidden shadow-[0_0_20px_rgba(125,54,250,0.12)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-purple-500/20 bg-[#060e20] text-slate-400 uppercase tracking-wider text-[11px]">
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">EVENT TYPE</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">ORDER / CF REFERENCE</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">HTTP CODE</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">SIGNATURE</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light">LATENCY</th>
                      <th style={{ fontWeight: 300 }} className="py-3 px-4 font-light text-right">TIME</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10">
                    {webhooks.map(wh => (
                      <tr key={wh.id} className="hover:bg-purple-500/[0.05] transition-colors font-mono">
                        <td className="py-3 px-4 text-purple-300">
                          {wh.eventType}
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {wh.orderId} • {wh.cfReferenceId}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {wh.statusCode} OK
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-sans">
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>HMAC Valid</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{wh.latencyMs}ms</td>
                        <td className="py-3 px-4 text-right text-slate-500 font-sans">{wh.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: Invoice Management & GST Reports */}
      {activeTab === 'invoices-gst' && (
        <div className="space-y-5">
          {/* Indian GST Compliance Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-950/40 via-[#0e172e] to-[#081226] border border-purple-500/35 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  GSTIN: 24AAACD1234F1Z8
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  SAC Code: 998314 (SaaS Platform)
                </span>
              </div>
              <h3 style={{ fontWeight: 300 }} className="text-lg text-white font-light">
                Automated Tax Invoice &amp; GSTR-1 Reconciliation
              </h3>
              <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                All successful transactions automatically generate a 18% GST tax invoice (9% CGST + 9% SGST for intra-state, 18% IGST for inter-state) ready for merchant Input Tax Credit (ITC).
              </p>
            </div>

            <button
              onClick={() => setIsGstReportModalOpen(true)}
              style={{ fontWeight: 300 }}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-light flex items-center gap-2 cursor-pointer shadow-lg shadow-purple-600/30 shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Monthly GSTR-1 File</span>
            </button>
          </div>

          {/* Invoices Table */}
          <div className="bg-[#081226] rounded-2xl border border-purple-500/35 overflow-hidden shadow-[0_0_25px_rgba(125,54,250,0.12)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-purple-500/20 bg-[#060e20] text-slate-400 uppercase tracking-wider text-[11px]">
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">INVOICE NO &amp; DATE</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">BILLED TO (MERCHANT)</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">PLAN / DESCRIPTION</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">TAXABLE VALUE</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">GST (18%)</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light">TOTAL PAID</th>
                    <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light text-right">INVOICE PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-500/10">
                  {transactions.filter(t => t.status === 'SUCCESS').map(txn => {
                    const taxable = Math.round(txn.amount / 1.18);
                    const gst = txn.amount - taxable;

                    return (
                      <tr key={txn.id} className="hover:bg-purple-500/[0.05] transition-colors">
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono text-purple-300">
                          {txn.invoiceNumber}
                          <span className="block text-[11px] text-slate-500 font-sans">{txn.timestamp}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span style={{ fontWeight: 300 }} className="text-white font-light block">{txn.businessName}</span>
                          <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light">{txn.merchantEmail}</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">
                          {txn.planOrItem}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-200">
                          ₹{taxable.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-purple-300">
                          ₹{gst.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-white font-semibold">
                          ₹{txn.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => showToast(`Downloaded Tax Invoice PDF: ${txn.invoiceNumber}.pdf`)}
                            style={{ fontWeight: 300 }}
                            className="px-3 py-1 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-[11px] font-light transition-all flex items-center gap-1.5 ml-auto cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: Subscription Plans & Rates */}
      {activeTab === 'plans' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 style={{ fontWeight: 300 }} className="text-base text-white font-light tracking-tight">Official Subscription Tiers</h2>
              <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">Fixed business scale. Instant activation via UPI &amp; Cards.</p>
            </div>

            {/* Cycle Toggles */}
            <div className="flex items-center gap-1.5 p-1 bg-white/[0.04] rounded-full border border-white/10 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setSelectedCycle('Monthly')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-light transition cursor-pointer ${
                  selectedCycle === 'Monthly'
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setSelectedCycle('Quarterly')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-light transition cursor-pointer flex items-center gap-1.5 ${
                  selectedCycle === 'Quarterly'
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Quarterly</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  selectedCycle === 'Quarterly' ? 'bg-white/20 text-emerald-300' : 'bg-emerald-500/20 text-emerald-400'
                }`}>
                  10% OFF
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCycle('Yearly')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-light transition cursor-pointer flex items-center gap-1.5 ${
                  selectedCycle === 'Yearly'
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-950/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Yearly</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  selectedCycle === 'Yearly' ? 'bg-white/20 text-emerald-300' : 'bg-emerald-500/20 text-emerald-400'
                }`}>
                  20% OFF
                </span>
              </button>
            </div>
          </div>

          {/* 4 Cards in One Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl p-5 relative flex flex-col justify-between transition-all duration-300 ${
                  plan.highlighted
                    ? 'border-2 border-purple-500 shadow-xl shadow-purple-950/40 bg-gradient-to-b from-[#140b2b] to-[#081226]'
                    : 'border border-purple-500/20 hover:border-purple-500/40 bg-[#081226] shadow-lg shadow-black/30'
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-600 text-white shadow-md">
                    Most Popular
                  </span>
                )}

                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest pt-0.5">
                      {plan.planNumber || 'PLAN'}
                    </span>
                    {plan.bonusBadge && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-300 border border-white/10 font-medium text-right leading-tight max-w-[140px]">
                        {plan.bonusBadge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-1">
                    <h3 style={{ fontWeight: 300 }} className="text-xl text-white font-light tracking-tight">{plan.name}</h3>
                    <button
                      onClick={() => {
                        setEditingPlan(plan);
                        setPriceInput(plan.price);
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                      title="Change Plan Price"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 min-h-[34px] leading-relaxed mb-3 font-light">{plan.description}</p>

                  <div className="flex items-baseline gap-1 my-3">
                    <span style={{ fontWeight: 300 }} className="text-3xl text-white font-mono font-light">
                      ₹{getCyclePrice(plan.name, plan.price).toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{getCyclePeriod()}</span>
                  </div>

                  <div className="space-y-2 mb-5 border-t border-white/10 pt-3.5">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Key Highlights
                    </div>
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span style={{ fontWeight: 300 }} className="leading-snug font-light">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                    <span style={{ fontWeight: 300 }} className="font-light">Subscribers:</span>
                    <span style={{ fontWeight: 300 }} className="font-mono text-white font-light">{plan.activeSubscribers} merchants</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: Process Manual Refund Modal */}
      {isRefundModalOpen && selectedTxnForRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-lg overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 300 }} className="text-lg text-white font-light !font-light">
                    Initiate Cashfree Instant Refund
                  </h3>
                  <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                    Dispatches real-time reversal back to customer original payment source
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsRefundModalOpen(false)}
                className="cursor-pointer p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteRefund} className="p-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-[#081226] border border-white/5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Target Order ID:</span>
                  <span style={{ fontWeight: 300 }} className="text-purple-300 font-mono font-light">{selectedTxnForRefund.orderId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Merchant:</span>
                  <span style={{ fontWeight: 300 }} className="text-white font-light">{selectedTxnForRefund.merchantName} ({selectedTxnForRefund.businessName})</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Original Paid Amount:</span>
                  <span style={{ fontWeight: 300 }} className="text-emerald-400 font-mono font-light">₹{selectedTxnForRefund.amount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Refund Amount in INR (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={selectedTxnForRefund.amount}
                  value={refundAmount}
                  onChange={e => setRefundAmount(parseInt(e.target.value) || 0)}
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light !font-light focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Official Refund Reason *
                </label>
                <select
                  value={refundReason}
                  onChange={e => setRefundReason(e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light !font-light focus:outline-none cursor-pointer"
                >
                  <option value="Customer Support Goodwill Adjustment">Customer Support Goodwill Adjustment</option>
                  <option value="Double Payment Deduction Reversal">Double Payment Deduction Reversal</option>
                  <option value="Customer Dissatisfied with AI Generation">Customer Dissatisfied with AI Generation</option>
                  <option value="Plan Downgrade / Cancellation Request">Plan Downgrade / Cancellation Request</option>
                  <option value="Fraudulent Transaction Flag">Fraudulent Transaction Flag</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                <span style={{ fontWeight: 300 }} className="font-light">
                  Executing via <strong>Cashfree Instant Refund API</strong>. Refund ARN will be generated immediately.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRefundModalOpen(false)}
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
                  className="cursor-pointer px-6 py-2.5 rounded-xl text-white text-xs font-light !font-light shadow-lg shadow-purple-500/20 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Execute Instant Refund</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Inspect Payment & Webhook Payload Modal */}
      {selectedTxnDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-lg overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-4 h-4 text-purple-400" />
                <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light">
                  Cashfree Transaction Audit • {selectedTxnDetails.orderId}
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
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Order ID:</span>
                  <span style={{ fontWeight: 300 }} className="text-purple-300 font-mono font-light">{selectedTxnDetails.orderId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Cashfree Reference:</span>
                  <span style={{ fontWeight: 300 }} className="text-slate-200 font-mono font-light">{selectedTxnDetails.cfPaymentId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Bank RRN / UTR:</span>
                  <span style={{ fontWeight: 300 }} className="text-slate-200 font-mono font-light">{selectedTxnDetails.bankRefNumber || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Merchant:</span>
                  <span style={{ fontWeight: 300 }} className="text-white font-light">{selectedTxnDetails.merchantName} ({selectedTxnDetails.merchantEmail})</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Purchased Item:</span>
                  <span style={{ fontWeight: 300 }} className="text-slate-200 font-light">{selectedTxnDetails.planOrItem}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Payment Method:</span>
                  <span style={{ fontWeight: 300 }} className="text-emerald-400 font-light">{selectedTxnDetails.paymentMethod} ({selectedTxnDetails.methodDetail})</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Gross Amount:</span>
                  <span style={{ fontWeight: 300 }} className="text-white font-mono font-semibold">₹{selectedTxnDetails.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Gateway Fee (CF) + GST:</span>
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-mono font-light">₹{selectedTxnDetails.gatewayFee} + ₹{selectedTxnDetails.gstOnFee}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Net Settlement:</span>
                  <span style={{ fontWeight: 300 }} className="text-emerald-400 font-mono font-light">₹{selectedTxnDetails.netPayout.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Tax Invoice:</span>
                  <span style={{ fontWeight: 300 }} className="text-purple-300 font-mono font-light">{selectedTxnDetails.invoiceNumber}</span>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedTxnDetails(null)}
                  style={{ fontWeight: 300 }}
                  className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-light"
                >
                  Close Audit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Export GST & Revenue Modal */}
      {isGstReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-md overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-4 h-4 text-purple-400" />
                <h3 style={{ fontWeight: 300 }} className="text-base text-white font-light">
                  Export GST &amp; Revenue Reports
                </h3>
              </div>
              <button
                onClick={() => setIsGstReportModalOpen(false)}
                className="cursor-pointer p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-slate-300 font-light">
                  Select Filing Period
                </label>
                <select
                  value={gstReportMonth}
                  onChange={e => setGstReportMonth(e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light focus:outline-none cursor-pointer"
                >
                  <option value="November 2026">November 2026 (Current Month)</option>
                  <option value="October 2026">October 2026</option>
                  <option value="September 2026">September 2026</option>
                  <option value="Q3 FY 2026-27">Q3 FY 2026-27 (Quarterly)</option>
                </select>
              </div>

              <div className="p-3.5 rounded-xl bg-[#081226] border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Total B2B / B2C Invoices:</span>
                  <span style={{ fontWeight: 300 }} className="text-white font-mono font-light">{transactions.filter(t => t.status === 'SUCCESS').length} Invoices</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Total GST Liability (18%):</span>
                  <span style={{ fontWeight: 300 }} className="text-purple-300 font-mono font-light">₹2,81,470</span>
                </div>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Format:</span>
                  <span style={{ fontWeight: 300 }} className="text-emerald-400 font-light">Govt GSTR-1 Excel / CSV</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGstReportModalOpen(false)}
                  style={{ fontWeight: 300 }}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-white/10 text-white hover:bg-white/20 text-xs font-light"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsGstReportModalOpen(false);
                    showToast(`Generated & Downloaded GSTR-1 report for ${gstReportMonth}.`);
                  }}
                  style={{ 
                    background: SIGNATURE_GRADIENT,
                    fontWeight: 300
                  }}
                  className="cursor-pointer px-5 py-2 rounded-xl text-white text-xs font-light shadow-lg shadow-purple-500/20 flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download GSTR-1 Excel</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Edit Price Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/35 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
              <h2 style={{ fontWeight: 300 }} className="text-base text-white font-light flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-purple-400" />
                Update {editingPlan.name} Price
              </h2>
              <button onClick={() => setEditingPlan(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePrice} className="space-y-4">
              <div>
                <label style={{ fontWeight: 300 }} className="block text-xs font-light text-slate-300 mb-1">
                  Price in INR (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    value={priceInput}
                    onChange={(e) => setPriceInput(Number(e.target.value))}
                    required
                    min={1}
                    style={{ fontWeight: 300 }}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-mono font-light focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  style={{ fontWeight: 300 }}
                  className="px-4 py-2 rounded-xl text-xs font-light text-slate-300 hover:bg-white/5 border border-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ 
                    background: SIGNATURE_GRADIENT,
                    fontWeight: 300
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-light text-white shadow-md shadow-purple-950/40 cursor-pointer"
                >
                  Save New Price
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
