'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CreditTransaction, INITIAL_CREDIT_TRANSACTIONS } from '@/lib/creditTransactions';
import { useTheme } from '@/components/ThemeProvider';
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

export type { CreditTransaction };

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

function CreditMerchantAvatar({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const initials = (name || 'M')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('') || 'M';

  if (!src || failed) {
    return (
      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] text-white text-[11px] font-bold flex items-center justify-center border border-purple-400/40 shrink-0 shadow-xs">
        {initials}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="w-8 h-8 rounded-full object-cover border border-purple-500/30 shrink-0 bg-purple-500/10"
    />
  );
}

export default function CreditsManagementPage() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [services, setServices] = useState<ServiceCreditRate[]>(INITIAL_SERVICES);
  const [packages, setPackages] = useState<CreditPackage[]>(INITIAL_PACKAGES);
  const [refundRules, setRefundRules] = useState<RefundRule[]>(INITIAL_REFUND_RULES);
  const [kpis, setKpis] = useState({
    totalIssued: 0,
    totalConsumed: 0,
    availableCirculation: 0,
    expiredReclaimed: 0,
    activeWallets: 0,
    issuedTrend: '0% this month',
    consumedTrend: '0% this month',
    circulationTrend: '0% active',
    expiredTrend: '0% reclaimed',
  });
  const [merchants, setMerchants] = useState<{ email: string; name: string; businessName: string }[]>([]);
  const [apiChartDataMap, setApiChartDataMap] = useState<Record<'7D' | '30D' | '90D' | '1Y', { labels: string[]; issued: number[]; consumed: number[]; available: number[] }> | null>(null);
  const [planDistribution, setPlanDistribution] = useState<{
    totalUsers: number;
    items: { name: string; count: number; percentage: number; color: string }[];
  }>({
    totalUsers: 0,
    items: [
      { name: 'Basic Plan', count: 0, percentage: 68, color: '#a855f7' },
      { name: 'Pro Plan', count: 0, percentage: 22, color: '#06b6d4' },
      { name: 'Business Plan', count: 0, percentage: 10, color: '#f97316' },
    ],
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { cachedAdminFetch, prefetchAdminFetch } = await import('@/lib/adminFetch');
        const data = await cachedAdminFetch<any>('/api/admin/credits?page=1&limit=10', 30000);
        if (!active || !data) return;
        if (typeof data.total === 'number' && data.total > 10) {
          prefetchAdminFetch('/api/admin/credits?page=2&limit=10', 30000);
        }
        if (Array.isArray(data.transactions)) setTransactions(data.transactions);
        if (Array.isArray(data.services) && data.services.length > 0) setServices(data.services);
        if (Array.isArray(data.packages) && data.packages.length > 0) setPackages(data.packages);
        if (Array.isArray(data.refundRules) && data.refundRules.length > 0) setRefundRules(data.refundRules);
        if (data.kpis) setKpis(data.kpis);
        if (data.chartDataMap) setApiChartDataMap(data.chartDataMap);
        if (data.planDistribution && Array.isArray(data.planDistribution.items)) {
          setPlanDistribution(data.planDistribution);
        }
        if (Array.isArray(data.merchants) && data.merchants.length > 0) {
          setMerchants(data.merchants);
          const first = data.merchants[0];
          setAdjustMerchant(`${first.businessName} (${first.email})`);
        }
      } catch {
        // ignore network error
      }
    })();
    return () => { active = false; };
  }, []);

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

  const activeChartData = (apiChartDataMap && apiChartDataMap[chartTimeframe]) || chartDataMap[chartTimeframe];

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

  const chartMaxVal = useMemo(() => {
    const peak = Math.max(
      10,
      ...(activeChartData.issued || [0]),
      ...(activeChartData.consumed || [0]),
      ...(activeChartData.available || [0])
    );
    return Math.ceil(peak * 1.2);
  }, [activeChartData]);
  const formatChartMetric = (v: number) =>
    v >= 1000 ? `${(v / 1000).toFixed(1).replace(/\.0$/, '')}K` : `${v}`;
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
  const handleExecuteAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustAmount || adjustAmount <= 0) return;

    const isGrant = adjustAction === 'Grant';
    const mName = adjustMerchant.split(' (')[0];
    const mEmail = adjustMerchant.includes('(') ? adjustMerchant.split('(')[1].replace(')', '') : 'merchant@dhandagrow.in';

    try {
      const res = await fetch('/api/admin/credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantEmail: mEmail,
          merchantName: mName,
          businessName: mName,
          action: adjustAction,
          amount: adjustAmount,
          reasonType: adjustReasonType,
          description: adjustDescription,
          ticketRef: adjustTicketRef || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.transaction) {
        showToast(data.error || 'Failed to adjust credits');
        return;
      }
      setTransactions(prev => [data.transaction, ...prev]);
      setIsAdjustModalOpen(false);
      setAdjustDescription('');
      showToast(`Successfully ${isGrant ? 'granted' : 'deducted'} ${adjustAmount.toLocaleString()} credits for ${data.transaction.businessName}.`);
    } catch {
      showToast('Failed to adjust credits');
    }
  };

  // Handle Edit Service Rate
  const handleSaveServiceRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServiceToEdit) return;
    try {
      await fetch('/api/admin/credits', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'service_update', service: selectedServiceToEdit }),
      });
      setServices(prev => prev.map(s => s.id === selectedServiceToEdit.id ? selectedServiceToEdit : s));
      setIsEditServiceModalOpen(false);
      showToast(`Updated pricing for ${selectedServiceToEdit.name} to ${selectedServiceToEdit.creditCost} credits.`);
    } catch {
      showToast('Failed to update service rate');
    }
  };

  // Toggle Service Active
  const handleToggleService = async (srvId: string) => {
    const target = services.find(s => s.id === srvId);
    if (!target) return;
    const nextState = !target.isActive;
    setServices(prev => prev.map(s => s.id === srvId ? { ...s, isActive: nextState } : s));
    showToast(`${target.name} is now ${nextState ? 'Active' : 'Disabled'}.`);
    await fetch('/api/admin/credits', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'service_toggle', id: srvId, isActive: nextState }),
    }).catch(() => {});
  };

  // Toggle Refund Rule Active
  const handleToggleRule = async (ruleId: string) => {
    const target = refundRules.find(r => r.id === ruleId);
    if (!target) return;
    const nextState = !target.isActive;
    setRefundRules(prev => prev.map(r => r.id === ruleId ? { ...r, isActive: nextState } : r));
    showToast(`Rule #${ruleId} is now ${nextState ? 'Active' : 'Paused'}.`);
    await fetch('/api/admin/credits', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'rule_toggle', id: ruleId, isActive: nextState }),
    }).catch(() => {});
  };

  // Handle Add Package
  const handleCreatePackage = async (e: React.FormEvent) => {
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

    try {
      const res = await fetch('/api/admin/credits', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'package_create', package: newPkg }),
      });
      const data = await res.json();
      setPackages(prev => [...prev, data.package || newPkg]);
      setIsAddPackageModalOpen(false);
      setNewPkgName('');
      showToast(`New credit top-up package "${newPkg.name}" published successfully.`);
    } catch {
      showToast('Failed to publish package');
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-slate-900 dark:text-slate-100 pt-2 sm:pt-3 lg:pt-3 px-1 sm:px-2 pb-14 font-normal space-y-5 overflow-x-clip">
      
      {/* Background Ambient Glow Accents */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[350px] bg-purple-600/[0.07] rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-48 right-1/4 w-[450px] h-[350px] bg-blue-600/[0.06] rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl bg-white dark:bg-[#081226] border border-purple-500/80 shadow-[0_0_25px_rgba(125,54,250,0.4)] text-slate-900 dark:text-white text-xs font-normal animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hero Header Banner */}
      <div
        className="rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-[#081226] border border-slate-200/80 dark:border-purple-500/35 px-4 sm:px-8 py-5 sm:py-6 shadow-sm dark:shadow-[0_0_35px_rgba(125,54,250,0.15)] flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5 relative overflow-hidden"
      >
        <div className="space-y-1.5 relative z-10 min-w-0">
          {/* Pill Tag */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300">
            <CreditCard className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span  className="font-normal tracking-wide text-slate-900 dark:text-white">Credits Management</span>
          </div>

          {/* Title - Pure White */}
          <h1
              className="text-xl sm:text-3xl text-slate-900 dark:text-white font-bold tracking-wide"
          >
            Credits Management
          </h1>

          {/* Subtitle - Clean White */}
          <p
              className="text-xs sm:text-sm text-slate-600 dark:text-white/90 font-normal max-w-2xl leading-relaxed"
          >
            Monitor credit usage, manage purchases and track transactions effortlessly.
          </p>
        </div>

        {/* Action Button: Manual Credit Adjustment matching page theme */}
        <div className="flex items-center w-full sm:w-auto sm:self-center shrink-0 relative z-10">
          <button
            type="button"
            onClick={() => setIsAdjustModalOpen(true)}
            className="w-full sm:w-auto px-5 sm:px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border border-purple-400/30 text-white text-xs sm:text-sm font-semibold shadow-md shadow-purple-500/30 dark:shadow-purple-900/40 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
          >
            <Wallet className="w-4 h-4 text-white shrink-0" />
            <span>Manual Credit Adjustment</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards with Glowing Wave Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {/* Card 1: Total Credits Issued */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-purple-500/30 p-5 relative overflow-hidden flex flex-col justify-between hover:border-purple-500/60 transition-all group shadow-lg">
          <div>
            <span  className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block">
              TOTAL CREDITS ISSUED
            </span>
            <div className="mt-2 text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight" >
              {kpis.totalIssued.toLocaleString('en-IN')}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal" >
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              <span>{kpis.issuedTrend || '0% this month'}</span>
            </div>
          </div>
          {/* Purple Sparkline SVG */}
          <div className="mt-3 w-full h-12 overflow-hidden">
            <svg viewBox="0 0 200 48" preserveAspectRatio="none" className="w-full h-full block" fill="none">
              <defs>
                <linearGradient id="purpleSparkGrad" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#a855f7" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 38 C 35 28, 55 24, 80 28 C 110 32, 130 16, 155 18 C 175 20, 185 10, 200 6 L 200 48 L 0 48 Z" fill="url(#purpleSparkGrad)" />
              <path d="M0 38 C 35 28, 55 24, 80 28 C 110 32, 130 16, 155 18 C 175 20, 185 10, 200 6" stroke="#a855f7" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 2: Credits Consumed */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-emerald-500/30 p-5 relative overflow-hidden flex flex-col justify-between hover:border-emerald-500/60 transition-all group shadow-lg">
          <div>
            <span  className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block">
              CREDITS CONSUMED
            </span>
            <div className="mt-2 text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight" >
              {kpis.totalConsumed.toLocaleString('en-IN')}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal" >
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              <span>{kpis.consumedTrend || '0% this month'}</span>
            </div>
          </div>
          {/* Emerald Sparkline SVG */}
          <div className="mt-3 w-full h-12 overflow-hidden">
            <svg viewBox="0 0 200 48" preserveAspectRatio="none" className="w-full h-full block" fill="none">
              <defs>
                <linearGradient id="emeraldSparkGrad" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#10b981" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 36 C 35 32, 60 22, 90 24 C 120 26, 140 30, 165 18 C 180 11, 190 8, 200 8 L 200 48 L 0 48 Z" fill="url(#emeraldSparkGrad)" />
              <path d="M0 36 C 35 32, 60 22, 90 24 C 120 26, 140 30, 165 18 C 180 11, 190 8, 200 8" stroke="#10b981" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 3: Available in Circulation */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-amber-500/30 p-5 relative overflow-hidden flex flex-col justify-between hover:border-amber-500/60 transition-all group shadow-lg">
          <div>
            <span  className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block">
              AVAILABLE IN CIRCULATION
            </span>
            <div className="mt-2 text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight" >
              {kpis.availableCirculation.toLocaleString('en-IN')}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal" >
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              <span>{kpis.circulationTrend || '0% active'}</span>
            </div>
          </div>
          {/* Amber Sparkline SVG */}
          <div className="mt-3 w-full h-12 overflow-hidden">
            <svg viewBox="0 0 200 48" preserveAspectRatio="none" className="w-full h-full block" fill="none">
              <defs>
                <linearGradient id="amberSparkGrad" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#f59e0b" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 28 C 35 36, 65 26, 95 22 C 125 18, 145 30, 170 20 C 184 14, 192 10, 200 10 L 200 48 L 0 48 Z" fill="url(#amberSparkGrad)" />
              <path d="M0 28 C 35 36, 65 26, 95 22 C 125 18, 145 30, 170 20 C 184 14, 192 10, 200 10" stroke="#f59e0b" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 4: Expired & Reclaimed */}
        <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-indigo-500/30 p-5 relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/60 transition-all group shadow-lg">
          <div>
            <span  className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block">
              EXPIRED & RECLAIMED
            </span>
            <div className="mt-2 text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold font-mono tracking-tight" >
              {kpis.expiredReclaimed.toLocaleString('en-IN')}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-normal" >
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              <span>{kpis.expiredTrend || '0% reclaimed'}</span>
            </div>
          </div>
          {/* Blue/Indigo Sparkline SVG */}
          <div className="mt-3 w-full h-12 overflow-hidden">
            <svg viewBox="0 0 200 48" preserveAspectRatio="none" className="w-full h-full block" fill="none">
              <defs>
                <linearGradient id="indigoSparkGrad" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6366f1" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 36 C 40 24, 70 30, 100 28 C 130 26, 150 18, 172 22 C 185 24, 192 16, 200 14 L 200 48 L 0 48 Z" fill="url(#indigoSparkGrad)" />
              <path d="M0 36 C 40 24, 70 30, 100 28 C 130 26, 150 18, 172 22 C 185 24, 192 16, 200 14" stroke="#6366f1" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* Middle Section: Credits Overview Chart + Credit Distribution Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
        {/* Left Card: Credits Overview (Multi-line Area Chart) */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0c1329] border border-purple-500/25 p-5 sm:p-6 shadow-xl flex flex-col justify-between overflow-hidden">
          <div>
            {/* Chart Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3  className="text-lg text-slate-900 dark:text-white font-bold flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  Credits Overview
                </h3>
                <p  className="text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5">
                  Daily tracking of credits issuance and consumption
                </p>
              </div>

              {/* Timeframe Pill Selector */}
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-[#080d1f] border border-slate-200/80 dark:border-white/10 self-start sm:self-auto">
                {(['7D', '30D', '90D', '1Y'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setChartTimeframe(tf)}
              className={`px-3 py-1 rounded-full text-xs font-normal transition-all cursor-pointer ${
                      chartTimeframe === tf
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.4)]'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Legend row */}
            <div className="mt-4 flex items-center gap-5 text-xs font-normal" >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#a855f7]" />
                <span className="text-slate-700 dark:text-slate-300">Issued</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#06b6d4]" />
                <span className="text-slate-700 dark:text-slate-300">Consumed</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
                <span className="text-slate-700 dark:text-slate-300">Available</span>
              </div>
            </div>

            {/* SVG Multi-Line Area Wave Chart - Dynamic Morphing & Glowing Flow */}
            <div
              className="mt-6 w-full h-48 sm:h-64 relative select-none"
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
                  <div className="rounded-xl bg-white/95 dark:bg-[#081226]/95 border border-purple-500/50 px-3 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.6),0_0_16px_rgba(168,85,247,0.3)] backdrop-blur-md text-[11px] space-y-1 whitespace-nowrap">
                    <div className="text-slate-700 dark:text-slate-300 font-normal border-b border-slate-200/80 dark:border-white/10 pb-1">
                      {activeChartData.labels[hoveredChartIdx]} ({chartTimeframe})
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-purple-700 dark:text-purple-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#a855f7]" /> Issued
                      </span>
                      <span className="font-mono text-slate-900 dark:text-white">{formatChartMetric(activeChartData.issued[hoveredChartIdx] || 0)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-cyan-700 dark:text-cyan-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4]" /> Consumed
                      </span>
                      <span className="font-mono text-slate-900 dark:text-white">{formatChartMetric(activeChartData.consumed[hoveredChartIdx] || 0)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" /> Available
                      </span>
                      <span className="font-mono text-slate-900 dark:text-white">{formatChartMetric(activeChartData.available[hoveredChartIdx] || 0)}</span>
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
                  { val: formatChartMetric(chartMaxVal), y: 20 },
                  { val: formatChartMetric(Math.round(chartMaxVal * 0.75)), y: 65 },
                  { val: formatChartMetric(Math.round(chartMaxVal * 0.5)), y: 110 },
                  { val: formatChartMetric(Math.round(chartMaxVal * 0.25)), y: 155 },
                  { val: '0', y: 200 },
                ].map((grid, i) => (
                  <g key={i}>
                    <line x1="45" y1={grid.y} x2="640" y2={grid.y} stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)'} strokeDasharray="3 3" />
                    <text x="35" y={grid.y + 4} textAnchor="end" fill="#64748b" fontSize="10" fontWeight="500" fontFamily="var(--font-sora), sans-serif">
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
                    stroke={hoveredChartIdx === idx ? 'rgba(168,85,247,0.35)' : isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.05)'}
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
                    fill={hoveredChartIdx === idx || idx === xLabels.length - 1 ? (isDark ? '#e2e8f0' : '#0f172a') : '#64748b'}
                    fontSize="10"
                    fontWeight="500"
                    fontFamily="var(--font-sora), sans-serif"
                    className="transition-colors duration-200"
                  >
                    {item.label}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Right Card: Plan Distribution Donut Chart */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0c1329] border border-slate-200 dark:border-purple-500/25 p-5 sm:p-6 shadow-[0_6px_22px_rgba(15,23,42,0.07)] dark:shadow-xl flex flex-col justify-between overflow-hidden min-w-0">
          <div>
            {/* Card Header with Icon Box & Download Action */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base text-slate-900 dark:text-white font-bold">
                    Plan Distribution
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                    Active subscriber volume breakdown
                  </p>
                </div>
              </div>
              <button 
                title="Export Plan Breakdown"
                onClick={handleExportCsv}
                className="w-8 h-8 rounded-lg bg-slate-100/80 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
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
                  <circle cx="50" cy="50" r="38" fill="none" stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.07)'} strokeWidth="12" />
                  {(() => {
                    const circumference = 238.76;
                    let offsetAcc = 0;
                    const visible = planDistribution.items.filter(item => item.percentage > 0);
                    return visible.map((item) => {
                      const segLen = (item.percentage / 100) * circumference;
                      const offset = offsetAcc;
                      offsetAcc += segLen;
                      return (
                        <circle
                          key={item.name}
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke={item.color}
                          strokeWidth="12"
                          strokeDasharray={`${segLen.toFixed(2)} ${circumference}`}
                          strokeDashoffset={-offset}
                          strokeLinecap="round"
                        />
                      );
                    });
                  })()}
                </svg>
                {/* Center Value */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span  className="text-2xl text-slate-900 dark:text-white font-bold">
                    {planDistribution.items[0]?.percentage ?? 0}%
                  </span>
                  <span  className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                    {planDistribution.totalUsers > 0
                      ? `${planDistribution.totalUsers.toLocaleString('en-IN')} Users`
                      : 'Total Users'}
                  </span>
                </div>
              </div>

              {/* Legends with Values */}
              <div className="space-y-2.5 w-full flex-1 min-w-0">
                {planDistribution.items.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-slate-50/90 dark:bg-[#090f22] border border-slate-200/80 dark:border-white/5 hover:border-purple-500/30 dark:hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span  className="text-xs text-slate-700 dark:text-slate-300 font-normal whitespace-nowrap truncate">
                        {item.name}
                      </span>
                    </div>
                    <span  className="text-xs text-slate-900 dark:text-white font-normal font-mono shrink-0 ml-1">
                      {item.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Alert Banner: Most Popular Plan */}
          <div className="mt-6 p-3 rounded-xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex items-center justify-center gap-2 text-amber-700 dark:text-amber-300 text-xs font-normal shadow-[0_0_15px_rgba(245,158,11,0.1)]">
            <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span  className="font-normal">
              {planDistribution.items[0]?.name || 'Pro Plan'} is the most popular plan!
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Transactions */}
      <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-slate-200 dark:border-purple-500/25 p-4 sm:p-6 shadow-[0_6px_22px_rgba(15,23,42,0.07)] dark:shadow-xl min-w-0">
        {/* Header with Title and View All */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 dark:bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base text-slate-900 dark:text-white font-bold break-words">
                Recent Transactions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-normal truncate">
                Latest credit allocations and consumptions
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/credits/transactions"
            className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Transactions Table (Desktop/Tablet) + Stacked Cards (Mobile) */}
        <div className="hidden md:block overflow-x-auto lg:overflow-x-visible purple-scrollbar mt-4">
          <table className="w-full min-w-[760px] lg:min-w-0 lg:table-fixed text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] sm:text-[11px]">
                <th className="py-3 px-2 w-[17%] font-semibold whitespace-nowrap">Transaction ID</th>
                <th className="py-3 px-2 w-[23%] font-semibold whitespace-nowrap">User</th>
                <th className="py-3 px-2 w-[15%] font-semibold whitespace-nowrap">Type</th>
                <th className="py-3 px-2 w-[9%] font-semibold whitespace-nowrap text-right">Credits</th>
                <th className="py-3 px-2 w-[8%] font-semibold whitespace-nowrap text-right">Amount</th>
                <th className="py-3 px-2 w-[12%] font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 px-2 w-[16%] font-semibold whitespace-nowrap text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-white/5">
              {transactions.slice(0, 5).map((txn) => {
                const isPurchase = txn.type === 'Purchase' || txn.credits > 0;
                return (
                  <tr
                    key={txn.id}
                    onClick={() => setSelectedTxnDetails(txn)}
                    className="hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    {/* Transaction ID */}
                    <td className="py-3.5 px-2" title={txn.id}>
                      <span className="block truncate text-purple-700 dark:text-purple-300 font-mono font-medium">
                        {txn.id}
                      </span>
                    </td>

                    {/* User */}
                    <td className="py-3.5 px-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CreditMerchantAvatar src={txn.avatar} name={txn.merchantName} />
                        <div className="min-w-0 flex-1">
                          <div className="text-slate-900 dark:text-white font-semibold text-xs truncate" title={txn.merchantName}>
                            {txn.merchantName}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 font-normal text-[11px] truncate" title={txn.businessName}>
                            {txn.businessName}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="py-3.5 px-2">
                      <span
                        title={txn.type}
                        className={`inline-block max-w-full truncate px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                          isPurchase
                            ? 'bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300'
                            : 'bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        {txn.type}
                      </span>
                    </td>

                    {/* Credits */}
                    <td className="py-3.5 px-2 text-right whitespace-nowrap">
                      <span
                        className={`font-mono text-xs font-semibold ${
                          txn.credits > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {txn.credits > 0 ? `+${txn.credits.toLocaleString()}` : txn.credits.toLocaleString()}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-2 text-slate-700 dark:text-slate-300 font-mono font-medium text-right whitespace-nowrap">
                      {txn.amount !== undefined && txn.amount > 0 ? `₹${txn.amount.toLocaleString()}` : '—'}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-2 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${
                          txn.status === 'Success' || txn.status === 'Completed'
                            ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                            : 'bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            txn.status === 'Success' || txn.status === 'Completed'
                              ? 'bg-emerald-500 dark:bg-emerald-400'
                              : 'bg-blue-500 dark:bg-blue-400'
                          }`}
                        />
                        {txn.status}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-2 text-slate-500 dark:text-slate-400 font-normal text-[11px] text-right">
                      <span title={txn.timestamp} className="block truncate">{txn.timestamp}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked List (< md, Zero Horizontal Scroll) */}
        <div className="md:hidden mt-3 divide-y divide-slate-200/80 dark:divide-white/10">
          {transactions.slice(0, 5).map((txn) => {
            const isPurchase = txn.type === 'Purchase' || txn.credits > 0;
            return (
              <div
                key={txn.id}
                onClick={() => setSelectedTxnDetails(txn)}
                className="py-3 space-y-2 hover:bg-slate-50 dark:hover:bg-white/[0.03] rounded-xl px-1.5 transition cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <CreditMerchantAvatar src={txn.avatar} name={txn.merchantName} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {txn.merchantName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {txn.businessName}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono text-xs font-bold ${
                        txn.credits > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {txn.credits > 0 ? `+${txn.credits.toLocaleString()}` : txn.credits.toLocaleString()} cr
                    </div>
                    {txn.amount !== undefined && txn.amount > 0 && (
                      <div className="text-[10px] font-mono text-slate-500">₹{txn.amount.toLocaleString()}</div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        isPurchase
                          ? 'bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300'
                          : 'bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {txn.type}
                    </span>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium">
                      • {txn.status}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">{txn.timestamp}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>


      {/* MODAL 1: Manual Credit Adjustment Modal */}
      {isAdjustModalOpen && (
        <div
          onClick={() => setIsAdjustModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card bg-white dark:bg-[#0b1528] border border-purple-500/35 rounded-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3 bg-gradient-to-r from-purple-50/90 dark:from-purple-950/40 to-transparent shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
                  <Coins className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base text-slate-900 dark:text-white font-bold break-words leading-snug">
                    Manual Credit Adjustment
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal truncate">
                    Grant or deduct credits with an immutable admin audit record
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAdjustModalOpen(false)}
                className="cursor-pointer p-1.5 rounded-lg hover:bg-slate-100/80 dark:hover:bg-white/5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body - Balanced Compact Spacing */}
            <form onSubmit={handleExecuteAdjustment} className="p-4 sm:p-6 space-y-4">
              {/* Target Merchant */}
              <div className="space-y-1.5">
                <label className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Select Target Merchant / Business *
                </label>
                <select
                  value={adjustMerchant}
                  onChange={e => setAdjustMerchant(e.target.value)}
                  className="w-full min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081226] border border-slate-200/90 dark:border-white/10 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors cursor-pointer"
                >
                  {merchants.length > 0 ? (
                    merchants.map(m => (
                      <option key={m.email} value={`${m.businessName} (${m.email})`}>
                        {m.businessName} ({m.name})
                      </option>
                    ))
                  ) : (
                    <option value="Roy Silk Emporium (vikram@roysilkfabrics.com)">Roy Silk Emporium (Vikramaditya Roy)</option>
                  )}
                </select>
              </div>

              {/* Action Type & Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div className="space-y-1.5 min-w-0">
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Adjustment Action *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAdjustAction('Grant')}
                      className={`py-2.5 px-2.5 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                        adjustAction === 'Grant'
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-2 border-emerald-500/60 shadow-sm shadow-emerald-500/20'
                          : 'bg-slate-50 dark:bg-[#081226] text-slate-600 dark:text-slate-400 border border-slate-200/90 dark:border-white/10 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>Add (+)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustAction('Deduct')}
                      className={`py-2.5 px-2.5 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                        adjustAction === 'Deduct'
                          ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-2 border-rose-500/60 shadow-sm shadow-rose-500/20'
                          : 'bg-slate-50 dark:bg-[#081226] text-slate-600 dark:text-slate-400 border border-slate-200/90 dark:border-white/10 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <X className="w-3.5 h-3.5 shrink-0" />
                      <span>Deduct (-)</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Credit Amount *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={adjustAmount}
                    onChange={e => setAdjustAmount(parseInt(e.target.value) || 0)}
                    placeholder="e.g. 500"
                    className="w-full min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081226] border border-slate-200/90 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              {/* Reason Category & Ticket Reference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div className="space-y-1.5 min-w-0">
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Reason Category *
                  </label>
                  <select
                    value={adjustReasonType}
                    onChange={e => setAdjustReasonType(e.target.value)}
                    className="w-full min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081226] border border-slate-200/90 dark:border-white/10 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors cursor-pointer"
                  >
                    <option value="Customer Support Goodwill">Customer Support Goodwill</option>
                    <option value="Failed AI Job Compensation">Failed AI Job Compensation</option>
                    <option value="Promotional Marketing Bonus">Promotional Marketing Bonus</option>
                    <option value="Billing / Renewal Dispute">Billing / Renewal Dispute</option>
                    <option value="Admin Error Correction">Admin Error Correction</option>
                    <option value="Fraud / Abusive Activity Reversal">Fraud Reversal (Deduction)</option>
                  </select>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1 truncate">
                    Support Ticket Ref (Optional)
                  </label>
                  <input
                    type="text"
                    value={adjustTicketRef}
                    onChange={e => setAdjustTicketRef(e.target.value)}
                    placeholder="e.g. TKT-8908"
                    className="w-full min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081226] border border-slate-200/90 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              {/* Detailed Justification */}
              <div className="space-y-1.5">
                <label className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Detailed Justification / Internal Note *
                </label>
                <textarea
                  rows={2}
                  required
                  value={adjustDescription}
                  onChange={e => setAdjustDescription(e.target.value)}
                  placeholder="Explain why this adjustment is granted or deducted for audit compliance..."
                  className="w-full min-w-0 p-3 rounded-xl bg-slate-50 dark:bg-[#081226] border border-slate-200/90 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 leading-relaxed transition-colors"
                />
              </div>

              {/* Admin Signoff Footnote */}
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-700 dark:text-purple-200 flex items-start sm:items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5 sm:mt-0" />
                <span className="font-normal leading-relaxed">
                  Executing as <strong>Super Admin (You)</strong>. This action is permanently committed to the immutable credit audit ledger.
                </span>
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="w-full sm:w-auto cursor-pointer px-4 py-2.5 sm:py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white hover:bg-slate-200/80 dark:hover:bg-white/20 text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ background: SIGNATURE_GRADIENT }}
                  className="w-full sm:w-auto justify-center cursor-pointer px-6 py-2.5 sm:py-2 rounded-xl text-white text-xs font-semibold shadow-lg shadow-purple-500/20 hover:opacity-95 flex items-center gap-2 transition-transform active:scale-[0.98]"
                >
                  <Coins className="w-4 h-4 shrink-0" />
                  <span>Execute Credit Adjustment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Edit Service Credit Rate */}
      {isEditServiceModalOpen && selectedServiceToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-slate-50 dark:bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto purple-scrollbar flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            <div className="p-5 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-50/90 dark:from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <h3  className="text-base text-slate-900 dark:text-white font-bold">
                  Configure Credit Pricing Rate
                </h3>
              </div>
              <button
                onClick={() => setIsEditServiceModalOpen(false)}
                className="cursor-pointer p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveServiceRate} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-normal block">Service Name</span>
                <span  className="text-sm text-slate-900 dark:text-white font-normal block">
                  {selectedServiceToEdit.name}
                </span>
              </div>

              <div className="space-y-2">
                <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-normal focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="space-y-2">
                <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                  Charging Unit
                </label>
                <input
                  type="text"
                  value={selectedServiceToEdit.costUnit}
                  onChange={e => setSelectedServiceToEdit({
                    ...selectedServiceToEdit,
                    costUnit: e.target.value
                  })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-normal focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditServiceModalOpen(false)}
              className="cursor-pointer px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/10 text-slate-900 dark:text-white hover:bg-slate-100/80 dark:hover:bg-white/20 text-xs font-normal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ background: SIGNATURE_GRADIENT }}
                  className="cursor-pointer px-5 py-2 rounded-xl text-white text-xs font-semibold shadow-lg shadow-purple-500/20"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-slate-50 dark:bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto purple-scrollbar flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            <div className="p-5 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-50/90 dark:from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <Wallet className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <h3  className="text-base text-slate-900 dark:text-white font-bold">
                  Publish New Top-Up Credit Package
                </h3>
              </div>
              <button
                onClick={() => setIsAddPackageModalOpen(false)}
                className="cursor-pointer p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePackage} className="p-6 space-y-4">
              <div className="space-y-2">
                <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                  Package Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPkgName}
                  onChange={e => setNewPkgName(e.target.value)}
                  placeholder="e.g. Festival Super Saver Pack"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-normal focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Credits Allotment *
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={newPkgCredits}
                    onChange={e => setNewPkgCredits(parseInt(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-normal focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Bonus Extra Credits
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newPkgBonus}
                    onChange={e => setNewPkgBonus(parseInt(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-normal focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Price in INR (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPkgPrice}
                    onChange={e => setNewPkgPrice(parseInt(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-normal focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Validity (Days) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPkgValidity}
                    onChange={e => setNewPkgValidity(parseInt(e.target.value) || 30)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-normal focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddPackageModalOpen(false)}
              className="cursor-pointer px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/10 text-slate-900 dark:text-white hover:bg-slate-100/80 dark:hover:bg-white/20 text-xs font-normal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ background: SIGNATURE_GRADIENT }}
                  className="cursor-pointer px-5 py-2 rounded-xl text-white text-xs font-semibold shadow-lg shadow-purple-500/20"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-slate-50 dark:bg-[#0b1528] border border-purple-500/35 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto purple-scrollbar flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            <div className="p-5 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-50/90 dark:from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <History className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <h3  className="text-base text-slate-900 dark:text-white font-bold">
                  Credit Audit Record • {selectedTxnDetails.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTxnDetails(null)}
                className="cursor-pointer p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span  className="text-slate-500 dark:text-slate-400 font-normal">Timestamp:</span>
                  <span  className="text-slate-800 dark:text-slate-200 font-normal">{selectedTxnDetails.timestamp}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span  className="text-slate-500 dark:text-slate-400 font-normal">Target Merchant:</span>
                  <span  className="text-slate-900 dark:text-white font-normal">{selectedTxnDetails.merchantName} ({selectedTxnDetails.businessName})</span>
                </div>
                <div className="flex items-center justify-between">
                  <span  className="text-slate-500 dark:text-slate-400 font-normal">Transaction Type:</span>
                  <span  className="text-purple-700 dark:text-purple-300 font-normal">{selectedTxnDetails.type}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span  className="text-slate-500 dark:text-slate-400 font-normal">Service / Context:</span>
                  <span  className="text-slate-800 dark:text-slate-200 font-normal">{selectedTxnDetails.serviceName || 'Direct Adjustment'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span  className="text-slate-500 dark:text-slate-400 font-normal">Delta Amount:</span>
                  <span  className={`font-mono text-sm font-normal ${
                    selectedTxnDetails.credits > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}>
                    {selectedTxnDetails.credits > 0 ? `+${selectedTxnDetails.credits.toLocaleString()}` : `${selectedTxnDetails.credits.toLocaleString()}`} Credits
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span  className="text-slate-500 dark:text-slate-400 font-normal">Ledger Balance Impact:</span>
                  <span  className="text-slate-900 dark:text-white font-mono font-normal">
                    {selectedTxnDetails.balanceBefore.toLocaleString()} → {selectedTxnDetails.balanceAfter.toLocaleString()}
                  </span>
                </div>
                {selectedTxnDetails.adminActor && (
                  <div className="flex items-center justify-between">
                    <span  className="text-slate-500 dark:text-slate-400 font-normal">Dispatched By:</span>
                    <span  className="text-purple-700 dark:text-purple-300 font-normal">{selectedTxnDetails.adminActor}</span>
                  </div>
                )}
                {selectedTxnDetails.ticketRef && (
                  <div className="flex items-center justify-between">
                    <span  className="text-slate-500 dark:text-slate-400 font-normal">Associated Ticket:</span>
                    <span  className="text-purple-600 dark:text-purple-400 font-mono font-normal">#{selectedTxnDetails.ticketRef}</span>
                  </div>
                )}
              </div>

              {selectedTxnDetails.reason && (
                <div className="space-y-1">
                  <span  className="text-slate-500 dark:text-slate-400 font-normal">Recorded Reason / Description:</span>
                  <p  className="p-3 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/5 text-slate-700 dark:text-slate-300 font-normal leading-relaxed">
                    {selectedTxnDetails.reason}
                  </p>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedTxnDetails(null)}
              className="px-5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/10 hover:bg-slate-100/80 dark:hover:bg-white/20 text-slate-900 dark:text-white text-xs font-normal"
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
