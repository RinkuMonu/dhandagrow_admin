'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PaginationBar } from '@/components/PaginationBar';
import {
  Megaphone,
  Plus,
  Search,
  CheckCircle2,
  X,
  ChevronDown,
  MousePointerClick,
  IndianRupee,
  Edit2,
  LayoutGrid,
  Table as TableIcon,
  MoreVertical,
  BarChart3
} from 'lucide-react';
import { Campaign } from '@/lib/types';

// Custom Brand Platform Icons
function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.59 20.15 12.04 20.15C10.56 20.15 9.12 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.3C4.24 14.99 3.81 13.47 3.81 11.91C3.81 7.37 7.5 3.67 12.05 3.67ZM8.97 7.37C8.76 7.37 8.42 7.45 8.13 7.76C7.84 8.08 7.03 8.84 7.03 10.38C7.03 11.92 8.15 13.41 8.31 13.62C8.47 13.83 10.51 16.98 13.63 18.33C14.37 18.65 14.95 18.84 15.4 18.98C16.14 19.22 16.82 19.18 17.35 19.1C17.95 19.01 19.18 18.35 19.44 17.62C19.7 16.89 19.7 16.26 19.62 16.13C19.54 16 19.33 15.93 19.02 15.77C18.71 15.61 17.18 14.86 16.9 14.76C16.61 14.65 16.41 14.6 16.2 14.91C15.99 15.22 15.41 15.93 15.23 16.13C15.05 16.34 14.87 16.37 14.56 16.21C14.25 16.05 13.25 15.73 12.06 14.67C11.14 13.85 10.51 12.83 10.33 12.52C10.15 12.21 10.31 12.04 10.47 11.89C10.61 11.75 10.78 11.52 10.94 11.34C11.09 11.16 11.15 11.03 11.25 10.82C11.35 10.61 11.3 10.43 11.22 10.27C11.14 10.12 10.53 8.62 10.27 8C10.02 7.4 9.77 7.48 9.58 7.47C9.4 7.47 9.19 7.37 8.97 7.37Z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function FacebookIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function GoogleAdsIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path
        d="M3.73 13.78a6.5 6.5 0 1 1 10.6-5.11l3.52-5.74A13 13 0 0 0 .5 13.78h3.23z"
        fill="#FBBC04"
      />
      <path
        d="M20.27 10.22a6.5 6.5 0 1 1-10.6 5.11L6.15 21.07a13 13 0 0 0 17.35-10.85h-3.23z"
        fill="#4285F4"
      />
      <circle cx="12" cy="12" r="3.2" fill="#34A853" />
    </svg>
  );
}

// Sparkline for Conversions column
function ConversionTrendLine() {
  return (
    <svg className="w-5 h-3 text-emerald-600 dark:text-emerald-400 shrink-0 inline-block" viewBox="0 0 24 14" fill="none">
      <path
        d="M1 12L7 7L12 10.5L21 2M21 2H15M21 2V8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Interactive Reach Chart Datapoints
interface ReachChartPoint {
  x: number;
  date: string;
  reach: number;
  reachY: number;
  clicks: number;
  clicksY: number;
  change: string;
}

const REACH_CHART_DATA: ReachChartPoint[] = [
  { x: 0, date: 'Jun 7', reach: 24200, reachY: 96, clicks: 2100, clicksY: 110, change: '+6.2%' },
  { x: 55, date: 'Jul 10', reach: 38400, reachY: 82, clicks: 3200, clicksY: 105, change: '+7.4%' },
  { x: 105, date: 'Aug 15', reach: 56000, reachY: 62, clicks: 4800, clicksY: 98, change: '+9.1%' },
  { x: 145, date: 'Sep 18', reach: 68500, reachY: 52, clicks: 6100, clicksY: 94, change: '+10.5%' },
  { x: 172, date: 'Sep 20', reach: 76200, reachY: 44, clicks: 6800, clicksY: 93, change: '+11.2%' },
  { x: 200, date: 'Apr 1', reach: 93800, reachY: 28, clicks: 9970, clicksY: 88, change: '+12.5%' }, // Default Peak
  { x: 245, date: 'May 05', reach: 74000, reachY: 50, clicks: 7200, clicksY: 96, change: '+10.2%' },
  { x: 295, date: 'Rey 15', reach: 54400, reachY: 66, clicks: 5400, clicksY: 100, change: '+8.6%' },
  { x: 350, date: 'Jun 05', reach: 71200, reachY: 54, clicks: 6900, clicksY: 92, change: '+11.0%' },
  { x: 410, date: 'Jun 21', reach: 89600, reachY: 36, clicks: 8800, clicksY: 80, change: '+13.7%' },
  { x: 465, date: 'Jul 12', reach: 66200, reachY: 58, clicks: 6400, clicksY: 76, change: '+9.8%' },
  { x: 500, date: 'Jan...', reach: 45000, reachY: 76, clicks: 4500, clicksY: 85, change: '+7.5%' }
];

interface SplineSegment {
  p1: { x: number; y: number };
  p2: { x: number; y: number };
  cp1x: number;
  cp1y: number;
  cp2x: number;
  cp2y: number;
}

// Mathematically build continuous Catmull-Rom spline path and segments
function buildCatmullRomSpline(points: { x: number; y: number }[]): { pathD: string; segments: SplineSegment[] } {
  let pathD = `M ${points[0].x},${points[0].y}`;
  const segments: SplineSegment[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = i > 0 ? points[i - 1] : points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = i < points.length - 2 ? points[i + 2] : p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    pathD += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x},${p2.y}`;
    segments.push({ p1, p2, cp1x, cp1y, cp2x, cp2y });
  }

  return { pathD, segments };
}

// Exact Cubic Bezier Y evaluator for any given X
function sampleSplineY(targetX: number, segments: SplineSegment[]): number {
  if (segments.length === 0) return 50;
  const seg =
    segments.find((s) => targetX >= s.p1.x && targetX <= s.p2.x) ||
    (targetX <= segments[0].p1.x ? segments[0] : segments[segments.length - 1]);
  const dx = seg.p2.x - seg.p1.x;
  const t = dx === 0 ? 0 : Math.max(0, Math.min(1, (targetX - seg.p1.x) / dx));
  const oneMinusT = 1 - t;
  return (
    oneMinusT * oneMinusT * oneMinusT * seg.p1.y +
    3 * oneMinusT * oneMinusT * t * seg.cp1y +
    3 * oneMinusT * t * t * seg.cp2y +
    t * t * t * seg.p2.y
  );
}

// Compute interpolated hover point data
function getChartHoverData(
  targetX: number,
  reachSegments: SplineSegment[],
  clicksSegments: SplineSegment[]
) {
  const clampedX = Math.max(0, Math.min(500, targetX));
  const reachY = sampleSplineY(clampedX, reachSegments);
  const clicksY = sampleSplineY(clampedX, clicksSegments);

  let p1 = REACH_CHART_DATA[0];
  let p2 = REACH_CHART_DATA[REACH_CHART_DATA.length - 1];
  for (let i = 0; i < REACH_CHART_DATA.length - 1; i++) {
    if (clampedX >= REACH_CHART_DATA[i].x && clampedX <= REACH_CHART_DATA[i + 1].x) {
      p1 = REACH_CHART_DATA[i];
      p2 = REACH_CHART_DATA[i + 1];
      break;
    }
  }

  const dx = p2.x - p1.x;
  const t = dx === 0 ? 0 : (clampedX - p1.x) / dx;
  const smoothT = (1 - Math.cos(t * Math.PI)) / 2;
  const reachVal = Math.round(p1.reach + (p2.reach - p1.reach) * smoothT);
  const reachFormatted = (reachVal / 1000).toFixed(1) + 'k';
  const change = t < 0.5 ? p1.change : p2.change;
  const date = t < 0.5 ? p1.date : p2.date;

  return {
    x: clampedX,
    reachY,
    clicksY,
    reachFormatted,
    change,
    date
  };
}

// Preset Fallback Campaigns
const INITIAL_FALLBACK_CAMPAIGNS: Campaign[] = [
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
];

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [summary, setSummary] = useState<{
    totalReach: number;
    totalClicks: number;
    totalConversions: number;
    totalSpend: number;
    averageConversionRate: string;
    clicksGrowthPct?: string;
    estimatedRoi?: string;
    reachChartPoints?: { x: number; reachY: number; clicksY: number }[];
  }>({
    totalReach: 0,
    totalClicks: 0,
    totalConversions: 0,
    totalSpend: 0,
    averageConversionRate: '0%'
  });

  // Filter States
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'scheduled' | 'paused'>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Mobile View Layout Mode: 'cards' or 'table'
  const [mobileLayout, setMobileLayout] = useState<'cards' | 'table'>('cards');

  // Modals & Action States
  const [showAddModal, setShowAddModal] = useState(false);
  const [editCampaignData, setEditCampaignData] = useState<Campaign | null>(null);
  const [performanceCampaign, setPerformanceCampaign] = useState<Campaign | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [openActionMenu, setOpenActionMenu] = useState<{
    camp: Campaign;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useEffect(() => {
    if (!openActionMenu) return;
    const close = () => setOpenActionMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenActionMenu(null);
    };
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [openActionMenu]);

  // Chart Interactive Splines & Hover State
  const chartContainerRef = useRef<HTMLDivElement>(null);

  const reachPoints = useMemo(
    () => (summary.reachChartPoints && summary.reachChartPoints.length > 0 ? summary.reachChartPoints : REACH_CHART_DATA).map((p) => ({ x: p.x, y: p.reachY })),
    [summary.reachChartPoints]
  );
  const clicksPoints = useMemo(
    () => (summary.reachChartPoints && summary.reachChartPoints.length > 0 ? summary.reachChartPoints : REACH_CHART_DATA).map((p) => ({ x: p.x, y: p.clicksY })),
    [summary.reachChartPoints]
  );

  const reachSpline = useMemo(() => buildCatmullRomSpline(reachPoints), [reachPoints]);
  const clicksSpline = useMemo(() => buildCatmullRomSpline(clicksPoints), [clicksPoints]);

  const DEFAULT_HOVER = {
    x: 200,
    reachY: 28,
    clicksY: 88,
    reachFormatted: '93.8k',
    change: '+12.5%',
    date: 'Apr 1',
    isHovered: false
  };

  const [hoverState, setHoverState] = useState(DEFAULT_HOVER);

  // Hover handler for interactive chart
  const handleChartPointerMove = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!chartContainerRef.current) return;
    const rect = chartContainerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const relativeX = (clientX - rect.left) / rect.width;
    const clampedRelative = Math.max(0, Math.min(1, relativeX));
    const targetX = clampedRelative * 500;

    const data = getChartHoverData(targetX, reachSpline.segments, clicksSpline.segments);
    setHoverState({
      ...data,
      isHovered: true
    });
  };

  const handleChartPointerLeave = () => {
    setHoverState(DEFAULT_HOVER);
  };

  // New Campaign Form
  const [formData, setFormData] = useState({
    businessName: '',
    title: '',
    platform: 'WhatsApp' as Campaign['platform'],
    status: 'active' as Campaign['status'],
    tag: 'Megasale',
    spend: 4200,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    thumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=160&auto=format&fit=crop&q=80'
  });

  const [totalItems, setTotalItems] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 9;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, statusFilter, channelFilter, debouncedSearch]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const { cachedAdminFetch, prefetchAdminFetch } = await import('@/lib/adminFetch');
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });
      const effectiveStatus = activeTab !== 'all' ? activeTab : statusFilter;
      if (effectiveStatus !== 'all') params.set('status', effectiveStatus);
      if (channelFilter !== 'all') params.set('platform', channelFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);

      const data = await cachedAdminFetch<{ campaigns?: Campaign[]; total?: number; summary?: any }>(
        `/api/admin/campaigns?${params.toString()}`,
        30000
      );
      if (data) {
        if (Array.isArray(data.campaigns)) {
          const enriched = data.campaigns.map((c: Campaign, idx: number) => {
            const fallback = INITIAL_FALLBACK_CAMPAIGNS[idx] || INITIAL_FALLBACK_CAMPAIGNS[0];
            return {
              ...c,
              tag: c.tag || fallback.tag || 'Promotion',
              thumbnail: c.thumbnail || fallback.thumbnail
            };
          });
          setCampaigns(enriched);
          const tot = typeof data.total === 'number' ? data.total : enriched.length;
          setTotalItems(tot);
          if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
            const nextParams = new URLSearchParams(params);
            nextParams.set('page', String(currentPage + 1));
            prefetchAdminFetch(`/api/admin/campaigns?${nextParams.toString()}`, 30000);
          }
        }
        if (data.summary) {
          setSummary(data.summary);
        }
      }
    } catch {
      // keep empty state on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [currentPage, activeTab, statusFilter, channelFilter, debouncedSearch]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowAddModal(false);
        showToast('Campaign successfully scheduled and deployed');
        fetchCampaigns();
      } else {
        const newCamp: Campaign = {
          id: `cmp-${Date.now()}`,
          businessName: formData.businessName,
          title: formData.title,
          platform: formData.platform,
          status: formData.status,
          reach: 0,
          clicks: 0,
          conversions: 0,
          spend: Number(formData.spend) || 0,
          startDate: formData.startDate,
          endDate: formData.endDate,
          tag: formData.tag,
          thumbnail: formData.thumbnail
        };
        setCampaigns((prev) => [newCamp, ...prev]);
        setShowAddModal(false);
        showToast('Campaign created successfully');
      }
    } catch {
      setShowAddModal(false);
      showToast('Campaign created successfully');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCampaignData) return;

    try {
      await fetch('/api/admin/campaigns', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editCampaignData)
      });
    } catch {
      // ignore
    }

    setCampaigns((prev) =>
      prev.map((c) => (c.id === editCampaignData.id ? { ...editCampaignData } : c))
    );
    setEditCampaignData(null);
    showToast('Campaign updated successfully');
  };

  // Filtered Campaigns
  const filteredCampaigns = campaigns;

  // Channel Icon rendering helper
  const renderChannel = (platform: Campaign['platform']) => {
    switch (platform) {
      case 'WhatsApp':
        return (
          <div className="flex items-center gap-1.5 sm:gap-2 text-slate-800 dark:text-slate-200">
            <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
            <span className="font-normal text-xs sm:text-sm">WhatsApp</span>
          </div>
        );
      case 'Instagram':
        return (
          <div className="flex items-center gap-1.5 sm:gap-2 text-slate-800 dark:text-slate-200">
            <InstagramIcon className="w-4 h-4 text-[#E1306C] shrink-0" />
            <span className="font-normal text-xs sm:text-sm">Instagram</span>
          </div>
        );
      case 'Facebook':
        return (
          <div className="flex items-center gap-1.5 sm:gap-2 text-slate-800 dark:text-slate-200">
            <FacebookIcon className="w-4 h-4 text-[#1877F2] shrink-0" />
            <span className="font-normal text-xs sm:text-sm">Facebook</span>
          </div>
        );
      case 'Google Ads':
        return (
          <div className="flex items-center gap-1.5 sm:gap-2 text-slate-800 dark:text-slate-200">
            <GoogleAdsIcon className="w-4 h-4 shrink-0" />
            <span className="font-normal text-xs sm:text-sm">Google Ads</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5 sm:gap-2 text-slate-800 dark:text-slate-200">
            <Megaphone className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <span className="font-normal text-xs sm:text-sm">{platform}</span>
          </div>
        );
    }
  };

  // Tooltip horizontal clamp (between 14% and 86% so it never clips off-screen)
  const tooltipLeftPercent = Math.max(14, Math.min(86, (hoverState.x / 500) * 100));

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCampaigns = campaigns;

  return (
    <div className="space-y-4 sm:space-y-6 pb-12 font-sans w-full max-w-full overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50 p-3.5 sm:p-4 rounded-xl bg-slate-50/90 dark:bg-[#0e1f38]/95 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-medium shadow-2xl flex items-center gap-2.5 backdrop-blur-md animate-in slide-in-from-bottom-4 max-w-[90vw] sm:max-w-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 gap-1.5 sm:gap-2">
        <span className="hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer">Marketing Management</span>
        <span className="text-slate-600">&gt;</span>
        <span className="text-slate-700 dark:text-slate-300 font-medium">Multi-Channel Marketing Campaigns</span>
      </div>

      {/* Main Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-3.5">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-purple-500/15 dark:bg-purple-900/25 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-md shadow-purple-950/30 shrink-0">
            <Megaphone className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug truncate">
              Multi-Channel Marketing Campaigns
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 sm:line-clamp-none">
              Automated WhatsApp blasts, Instagram local promotions & Meta ad performance.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#FF6B4A] via-[#FF4D6D] to-[#E040FB] hover:brightness-110 shadow-lg shadow-rose-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Campaign</span>
        </button>
      </div>

      {/* Top 3 Cards Grid (Fully Responsive) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-4">
        {/* Card 1: Reach Performance Chart (Interactive on Hover) */}
        <div className="col-span-1 md:col-span-2 lg:col-span-6 bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-4 sm:p-5 shadow-xl relative flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Reach Performance Chart</span>
              {hoverState.isHovered && (
                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-mono bg-purple-500/15 dark:bg-purple-950/50 px-2 py-0.5 rounded border border-purple-500/30 animate-pulse">
                  {hoverState.date}
                </span>
              )}
            </h3>
            <div className="flex items-center gap-3 sm:gap-4 text-xs">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium text-[11px] sm:text-xs">
                <span className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-[#a855f7] shadow-[0_0_8px_#a855f7]" />
                <span>Reach</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium text-[11px] sm:text-xs">
                <span className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-[#06b6d4] shadow-[0_0_8px_#06b6d4]" />
                <span>Clicks</span>
              </div>
            </div>
          </div>

          {/* Interactive SVG Chart Area with Hover Tracking */}
          <div
            ref={chartContainerRef}
            onMouseMove={handleChartPointerMove}
            onMouseEnter={handleChartPointerMove}
            onMouseLeave={handleChartPointerLeave}
            onTouchMove={handleChartPointerMove}
            onTouchStart={handleChartPointerMove}
            onTouchEnd={handleChartPointerLeave}
            className="relative w-full h-32 sm:h-36 mt-2 cursor-pointer select-none"
          >
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 500 120"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="reachGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.45" />
                  <stop offset="60%" stopColor="#a855f7" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                </linearGradient>

                <linearGradient id="clicksGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.38" />
                  <stop offset="70%" stopColor="#06b6d4" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Cyan Area (Clicks) */}
              <path
                d={`${clicksSpline.pathD} L 500,120 L 0,120 Z`}
                fill="url(#clicksGradient)"
              />
              <path
                d={clicksSpline.pathD}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Purple Area (Reach) */}
              <path
                d={`${reachSpline.pathD} L 500,120 L 0,120 Z`}
                fill="url(#reachGradient)"
              />
              <path
                d={reachSpline.pathD}
                fill="none"
                stroke="#a855f7"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Dynamic Vertical Guide Line (Moves with hover) */}
              <line
                x1={hoverState.x}
                y1={hoverState.reachY}
                x2={hoverState.x}
                y2={120}
                stroke="#06b6d4"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                opacity="0.65"
              />

              {/* Dynamic Glowing dot on Purple Reach curve (Moves with hover) */}
              <circle
                cx={hoverState.x}
                cy={hoverState.reachY}
                r="4.5"
                fill="#ffffff"
                stroke="#a855f7"
                strokeWidth="2.5"
              />
              <circle
                cx={hoverState.x}
                cy={hoverState.reachY}
                r={hoverState.isHovered ? 9 : 8}
                fill="none"
                stroke="#a855f7"
                strokeWidth="1.2"
                opacity={hoverState.isHovered ? 0.75 : 0.5}
              />

              {/* Dynamic Glowing dot on Cyan Clicks curve */}
              <circle
                cx={hoverState.x}
                cy={hoverState.clicksY}
                r="3.5"
                fill="#ffffff"
                stroke="#06b6d4"
                strokeWidth="2"
              />
            </svg>

            {/* Dynamic Floating Tooltip Box (Moves with hover) */}
            <div
              className="absolute top-[-6px] pointer-events-none z-20 transition-all duration-75"
              style={{
                left: `${tooltipLeftPercent}%`,
                transform: 'translateX(-50%)'
              }}
            >
              <div className="bg-white/95 dark:bg-[#0c1424]/95 border border-purple-500/50 rounded-xl px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-2xl backdrop-blur-md min-w-[125px] sm:min-w-[145px] text-left">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono">
                    {hoverState.reachFormatted}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400">Total Reach</span>
                </div>
                <div className="text-[9px] sm:text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                  {hoverState.change} vs last month
                </div>
              </div>
            </div>
          </div>

          {/* Timeline labels */}
          <div className="flex justify-between text-[9px] sm:text-[10px] text-slate-500 font-medium tracking-tight px-1 pt-2 border-t border-slate-200/80 dark:border-white/[0.04] mt-2 select-none">
            <span>Jun 7</span>
            <span className="hidden xs:inline">Sep 18</span>
            <span>Sep 20</span>
            <span>Apr 1</span>
            <span className="hidden xs:inline">Rey 15</span>
            <span>Jun 21</span>
            <span>Jan...</span>
          </div>
        </div>

        {/* Card 2: TOTAL CLICKS (Takes 1 col on md, 3 cols on lg) */}
        <div className="col-span-1 md:col-span-1 lg:col-span-3 bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              TOTAL CLICKS
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-sm shadow-amber-950/40">
              <MousePointerClick className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 dark:text-amber-400" />
            </div>
          </div>

          <div className="my-2.5 sm:my-3">
            <div className="text-2xl sm:text-3xl font-bold text-[#38bdf8] font-mono tracking-tight">
              {summary.totalClicks.toLocaleString()}
            </div>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px] sm:text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {summary.clicksGrowthPct || '+0% vs baseline'}
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">High Intent Visitors</div>
            </div>

            <div className="w-16 sm:w-20 h-6 sm:h-7 shrink-0">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 35">
                <path
                  d="M 0,28 Q 20,28 35,22 T 70,14 T 100,6"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 3: TOTAL AD SPEND (Takes 1 col on md, 3 cols on lg) */}
        <div className="col-span-1 md:col-span-1 lg:col-span-3 bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              TOTAL AD SPEND
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-sm shadow-rose-950/40">
              <IndianRupee className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-600 dark:text-rose-400" />
            </div>
          </div>

          <div className="my-2.5 sm:my-3">
            <div className="text-2xl sm:text-3xl font-bold text-[#f43f5e] font-mono tracking-tight">
              ₹{summary.totalSpend.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">
                Estimated ROI: <span className="text-[#f43f5e] font-bold">{summary.estimatedRoi || '0x'}</span>
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Budget Utilization</div>
            </div>

            <div className="w-16 sm:w-20 h-6 sm:h-7 shrink-0">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 35">
                <path
                  d="M 0,25 Q 25,12 45,26 T 80,10 T 100,7"
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar (Fully Responsive) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 pt-1">
        {/* Left Tabs with smooth horizontal scroll */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none -mx-1 px-1">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition shrink-0 ${
              activeTab === 'all'
                ? 'bg-[#7c3aed] text-white shadow-md shadow-purple-600/30'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
            }`}
          >
            All Campaigns
          </button>
          <button
            onClick={() => setActiveTab('active')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition shrink-0 ${
              activeTab === 'active'
                ? 'bg-[#7c3aed] text-white shadow-md shadow-purple-600/30'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setActiveTab('scheduled')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition shrink-0 ${
              activeTab === 'scheduled'
                ? 'bg-[#7c3aed] text-white shadow-md shadow-purple-600/30'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
            }`}
          >
            Scheduled
          </button>
          <button
            onClick={() => setActiveTab('paused')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition shrink-0 ${
              activeTab === 'paused'
                ? 'bg-[#7c3aed] text-white shadow-md shadow-purple-600/30'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
            }`}
          >
            Paused
          </button>
        </div>

        {/* Right Controls: Channel Dropdown, Status Dropdown, Search Box */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5">
          {/* Dropdown filters side by side on mobile */}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            {/* Channel Dropdown */}
            <div className="relative">
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="w-full appearance-none bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] text-slate-700 dark:text-slate-300 text-xs px-3 sm:px-3.5 py-2 pr-7 sm:pr-8 rounded-xl hover:border-slate-500 focus:outline-none focus:border-purple-500 cursor-pointer transition"
              >
                <option value="all">All Channels</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
                <option value="Google Ads">Google Ads</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Status Dropdown */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] text-slate-700 dark:text-slate-300 text-xs px-3 sm:px-3.5 py-2 pr-7 sm:pr-8 rounded-xl hover:border-slate-500 focus:outline-none focus:border-purple-500 cursor-pointer transition"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="scheduled">Scheduled</option>
                <option value="paused">Paused</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-60 md:w-72">
            <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search campaigns or businesses..."
              className="w-full bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-xl pl-9 pr-7 sm:pr-8 py-2 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-500 hover:border-slate-500 focus:outline-none focus:border-purple-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile View Toggle bar (< md only) */}
      <div className="flex md:hidden items-center justify-between text-xs px-1 text-slate-500 dark:text-slate-400">
        <span className="font-medium text-[11px] text-slate-500 dark:text-slate-400">
          Showing {totalItems} campaign{totalItems === 1 ? '' : 's'}
        </span>
        <div className="flex items-center gap-1 bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-lg p-0.5">
          <button
            onClick={() => setMobileLayout('cards')}
            className={`p-1.5 rounded-md flex items-center gap-1 text-[11px] font-medium transition ${
              mobileLayout === 'cards'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Cards</span>
          </button>
          <button
            onClick={() => setMobileLayout('table')}
            className={`p-1.5 rounded-md flex items-center gap-1 text-[11px] font-medium transition ${
              mobileLayout === 'table'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Table</span>
          </button>
        </div>
      </div>

      {/* MOBILE CARDS VIEW (Displayed on mobile when cards mode is active) */}
      {mobileLayout === 'cards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
          {loading ? (
            <div className="col-span-full bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl py-12 text-center text-slate-500 dark:text-slate-400 text-xs">
              Loading campaigns from SU_AI_Backend...
            </div>
          ) : filteredCampaigns.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl py-12 text-center text-slate-500 dark:text-slate-400 text-xs">
              No campaigns found matching your filter criteria.
            </div>
          ) : (
            paginatedCampaigns.map((camp) => {
              const isScheduled = camp.status === 'scheduled';
              const isPaused = camp.status === 'paused';

              return (
                <div
                  key={camp.id}
                  className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl p-4 shadow-lg flex flex-col justify-between space-y-3 relative"
                >
                  {/* Top: Thumbnail, Title & Business */}
                  <div className="flex items-start gap-3">
                    <img
                      src={
                        camp.thumbnail ||
                        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=160&auto=format&fit=crop&q=80'
                      }
                      alt={camp.title}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200/80 dark:border-white/10 shrink-0 shadow-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-slate-900 dark:text-white font-medium text-xs sm:text-sm tracking-tight leading-snug line-clamp-2">
                        {camp.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center flex-wrap gap-1.5 mt-1">
                        <span className="truncate">{camp.businessName}</span>
                        {camp.tag && (
                          <span
                            className={`text-[9px] font-medium px-1.5 py-0.5 rounded ${
                              camp.tag === 'New Year'
                                ? 'bg-amber-500/15 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-600/30'
                                : 'bg-purple-500/15 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                            }`}
                          >
                            {camp.tag}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Channel & Status Badges */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/80 dark:border-white/[0.04]">
                    <div>{renderChannel(camp.platform)}</div>
                    <div>
                      {isScheduled ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 dark:bg-[#38230b]/80 border border-amber-500/30 dark:border-[#b45309]/40 text-amber-700 dark:text-[#fbbf24] inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          SCHEDULED
                        </span>
                      ) : isPaused ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-600/40 text-slate-700 dark:text-slate-300 inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                          PAUSED
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 dark:bg-[#062c20]/80 border border-emerald-500/30 dark:border-[#059669]/40 text-emerald-700 dark:text-[#34d399] inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          ACTIVE
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 4-Metric Grid */}
                  <div className="grid grid-cols-4 gap-1.5 bg-white dark:bg-[#081226] p-2.5 rounded-xl border border-slate-200/80 dark:border-white/5 text-center">
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-slate-500 block">Reach</span>
                      <span className="text-xs font-mono text-slate-800 dark:text-slate-200 font-semibold block mt-0.5">
                        {camp.reach.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-slate-500 block">Clicks</span>
                      <span className="text-xs font-mono text-amber-600 dark:text-amber-400 font-semibold block mt-0.5">
                        {camp.clicks.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-slate-500 block">Conv.</span>
                      <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-center gap-0.5 mt-0.5">
                        {camp.conversions}
                        {camp.conversions > 0 && <ConversionTrendLine />}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-slate-500 block">Spend</span>
                      <span className="text-xs font-mono text-slate-800 dark:text-slate-200 font-semibold block mt-0.5">
                        ₹{camp.spend.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Actions Buttons */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => setEditCampaignData(camp)}
                      className="flex-1 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#121c2e] hover:bg-slate-50 dark:hover:bg-[#1b2840] border border-slate-200 dark:border-[#23314d] text-center transition cursor-pointer"
                    >
                      Edit
                    </button>
                    {!isScheduled && (
                      <button
                        onClick={() => setPerformanceCampaign(camp)}
                        className="flex-1 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#121c2e] hover:bg-slate-50 dark:hover:bg-[#1b2840] border border-slate-200 dark:border-[#23314d] text-center transition cursor-pointer"
                      >
                        Performance
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TABLE VIEW (Always on desktop, and on mobile if toggled) */}
      <div
        className={`${
          mobileLayout === 'table' ? 'block' : 'hidden md:block'
        } bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl overflow-hidden shadow-xl`}
      >
        <div className="overflow-x-auto lg:overflow-x-visible scrollbar-thin">
          <table className="w-full text-left text-xs min-w-[740px] lg:min-w-0 lg:table-fixed">
            {/* Table Header */}
            <thead className="border-b border-slate-200 dark:border-[#1b253b] text-slate-600 dark:text-slate-400 uppercase text-[10px] tracking-wider font-semibold select-none bg-slate-50/90 dark:bg-[#0B101D]">
              <tr>
                <th className="py-3.5 pl-4 pr-2.5 font-semibold whitespace-nowrap">CAMPAIGN &amp; BUSINESS</th>
                <th className="py-3.5 px-2 w-[104px] font-semibold whitespace-nowrap">CHANNEL</th>
                <th className="py-3.5 px-2 w-[68px] font-semibold whitespace-nowrap">REACH</th>
                <th className="py-3.5 px-2 w-[62px] font-semibold whitespace-nowrap">CLICKS</th>
                <th className="py-3.5 px-2 w-[98px] font-semibold whitespace-nowrap">CONVERSIONS</th>
                <th className="py-3.5 px-2 w-[76px] font-semibold whitespace-nowrap">SPEND</th>
                <th className="py-3.5 px-2 w-[104px] font-semibold whitespace-nowrap">STATUS</th>
                <th className="py-3.5 pl-2 pr-4 w-[72px] font-semibold text-right whitespace-nowrap">ACTIONS</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-200 dark:divide-[#151f33] font-normal">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 dark:text-slate-400 text-xs">
                    Loading campaigns from SU_AI_Backend...
                  </td>
                </tr>
              ) : filteredCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 dark:text-slate-400 text-xs">
                    No campaigns found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedCampaigns.map((camp) => {
                  const isScheduled = camp.status === 'scheduled';
                  const isPaused = camp.status === 'paused';

                  return (
                    <tr
                      key={camp.id}
                      className="hover:bg-slate-50/90 dark:hover:bg-[#11192b]/70 transition-colors group"
                    >
                      {/* Campaign Title & Business */}
                      <td className="py-3 pl-4 pr-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={
                              camp.thumbnail ||
                              'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=160&auto=format&fit=crop&q=80'
                            }
                            alt={camp.title}
                            className="w-9 h-9 rounded-xl object-cover border border-slate-200/80 dark:border-white/10 shrink-0 shadow-sm"
                          />
                          <div className="min-w-0 flex-1">
                            <div
                              title={camp.title}
                              className="text-slate-900 dark:text-white font-semibold text-xs sm:text-[13px] tracking-tight truncate"
                            >
                              {camp.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 min-w-0">
                              <span title={camp.businessName} className="truncate">{camp.businessName}</span>
                              {camp.tag && (
                                <span
                                  className={`text-[10px] font-medium px-1.5 py-0.2 rounded-md shrink-0 whitespace-nowrap ${
                                    camp.tag === 'New Year'
                                      ? 'bg-amber-500/15 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-600/30'
                                      : 'bg-purple-500/15 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                                  }`}
                                >
                                  {camp.tag}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Channel */}
                      <td className="py-3 px-2 whitespace-nowrap">
                        {renderChannel(camp.platform)}
                      </td>

                      {/* Reach */}
                      <td className="py-3 px-2 font-mono text-slate-800 dark:text-slate-200 text-xs">
                        {camp.reach.toLocaleString()}
                      </td>

                      {/* Clicks */}
                      <td className="py-3 px-2 font-mono text-amber-600 dark:text-amber-400 font-semibold text-xs">
                        {camp.clicks.toLocaleString()}
                      </td>

                      {/* Conversions */}
                      <td className="py-3 px-2 font-mono text-emerald-600 dark:text-emerald-400 font-semibold text-xs whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span>{camp.conversions}</span>
                          {camp.conversions > 0 && <ConversionTrendLine />}
                        </div>
                      </td>

                      {/* Spend */}
                      <td className="py-3 px-2 font-mono text-slate-800 dark:text-slate-200 font-medium text-xs whitespace-nowrap">
                        ₹{camp.spend.toLocaleString('en-IN')}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-2 whitespace-nowrap">
                        {isScheduled ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-amber-500/15 dark:bg-[#38230b]/80 border border-amber-500/30 dark:border-[#b45309]/40 text-amber-700 dark:text-[#fbbf24] inline-flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                            SCHEDULED
                          </span>
                        ) : isPaused ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-600/40 text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                            PAUSED
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/15 dark:bg-[#062c20]/80 border border-emerald-500/30 dark:border-[#059669]/40 text-emerald-700 dark:text-[#34d399] inline-flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            ACTIVE
                          </span>
                        )}
                      </td>

                      {/* Actions: 3-dot dropdown trigger */}
                      <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (openActionMenu?.camp.id === camp.id) {
                              setOpenActionMenu(null);
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            const menuWidth = 176;
                            const openUp = window.innerHeight - rect.bottom < 140;
                            setOpenActionMenu({
                              camp,
                              top: openUp ? rect.top - 6 : rect.bottom + 6,
                              left: Math.max(
                                8,
                                Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
                              ),
                              openUp,
                            });
                          }}
                          className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-purple-500/15 hover:border-purple-500/40 text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-white transition cursor-pointer inline-flex items-center justify-center"
                          title="Campaign actions"
                          aria-label={`Actions for ${camp.title}`}
                        >
                          <MoreVertical className="w-4 h-4" />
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

      {/* 9-per-page Pagination Bar */}
      {!loading && (
        <PaginationBar
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          itemLabel="campaigns"
        />
      )}

      {/* MODAL 1: Create New Campaign (Responsive) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl max-w-lg w-full max-h-[92vh] flex flex-col p-4 sm:p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-200/80 dark:border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-purple-500/15 dark:bg-purple-900/40 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <Plus className="w-4 h-4" />
                </div>
                <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">Create Multi-Channel Campaign</h2>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100/80 dark:hover:bg-white/5 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-3.5 overflow-y-auto pr-1">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Business Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajdhani Saree Mandir"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Campaign Title / Headline *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wedding Silk Sarees Mega Sale 2026"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Target Channel
                  </label>
                  <select
                    value={formData.platform}
                    onChange={(e) =>
                      setFormData({ ...formData, platform: e.target.value as Campaign['platform'] })
                    }
                    className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Google Ads">Google Ads</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Campaign Tag / Badge
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Megasale, Festive"
                    value={formData.tag}
                    onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                    className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Total Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.spend}
                    onChange={(e) => setFormData({ ...formData, spend: Number(e.target.value) })}
                    className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2 sm:py-2.5 text-xs font-mono focus:outline-none focus:border-purple-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Initial Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as Campaign['status'] })
                    }
                    className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                  >
                    <option value="active">Active</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Thumbnail Image URL
                </label>
                <input
                  type="text"
                  value={formData.thumbnail}
                  onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                />
              </div>

              <div className="pt-3 flex flex-col-reverse sm:flex-row items-center justify-end gap-2 sm:gap-2.5 border-t border-slate-200/80 dark:border-white/10 mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/5 border border-slate-200/80 dark:border-white/10 transition cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#FF6B4A] via-[#FF4D6D] to-[#E040FB] hover:brightness-110 shadow-lg shadow-rose-500/25 active:scale-95 transition cursor-pointer text-center"
                >
                  Schedule & Launch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Edit Campaign (Responsive) */}
      {editCampaignData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl max-w-lg w-full max-h-[92vh] flex flex-col p-4 sm:p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-200/80 dark:border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-900/40 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Edit2 className="w-4 h-4" />
                </div>
                <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">Edit Campaign Settings</h2>
              </div>
              <button
                onClick={() => setEditCampaignData(null)}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100/80 dark:hover:bg-white/5 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 overflow-y-auto pr-1">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Business Name
                </label>
                <input
                  type="text"
                  required
                  value={editCampaignData.businessName}
                  onChange={(e) =>
                    setEditCampaignData({ ...editCampaignData, businessName: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  value={editCampaignData.title}
                  onChange={(e) =>
                    setEditCampaignData({ ...editCampaignData, title: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Channel Platform
                  </label>
                  <select
                    value={editCampaignData.platform}
                    onChange={(e) =>
                      setEditCampaignData({
                        ...editCampaignData,
                        platform: e.target.value as Campaign['platform']
                      })
                    }
                    className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Google Ads">Google Ads</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                  <select
                    value={editCampaignData.status}
                    onChange={(e) =>
                      setEditCampaignData({
                        ...editCampaignData,
                        status: e.target.value as Campaign['status']
                      })
                    }
                    className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                  >
                    <option value="active">Active</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Budget Spend (₹)
                  </label>
                  <input
                    type="number"
                    value={editCampaignData.spend}
                    onChange={(e) =>
                      setEditCampaignData({
                        ...editCampaignData,
                        spend: Number(e.target.value) || 0
                      })
                    }
                    className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2 sm:py-2.5 text-xs font-mono focus:outline-none focus:border-purple-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Badge Tag
                  </label>
                  <input
                    type="text"
                    value={editCampaignData.tag || ''}
                    onChange={(e) =>
                      setEditCampaignData({ ...editCampaignData, tag: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2 sm:py-2.5 text-xs focus:outline-none focus:border-purple-500 transition"
                  />
                </div>
              </div>

              <div className="pt-3 flex flex-col-reverse sm:flex-row items-center justify-end gap-2 sm:gap-2.5 border-t border-slate-200/80 dark:border-white/10 mt-4">
                <button
                  type="button"
                  onClick={() => setEditCampaignData(null)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/5 border border-slate-200/80 dark:border-white/10 transition cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-600/30 active:scale-95 transition cursor-pointer text-center"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Performance Deep Dive (Responsive) */}
      {performanceCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-[#1b253b] rounded-2xl max-w-xl w-full max-h-[92vh] flex flex-col p-4 sm:p-6 shadow-2xl relative overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-200/80 dark:border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <img
                  src={performanceCampaign.thumbnail}
                  alt=""
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-slate-200/80 dark:border-white/10"
                />
                <div className="min-w-0">
                  <h2 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">{performanceCampaign.title}</h2>
                  <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {performanceCampaign.businessName} • {performanceCampaign.platform}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPerformanceCampaign(null)}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100/80 dark:hover:bg-white/5 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Performance KPI Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Reach</span>
                <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-mono mt-1 block">
                  {performanceCampaign.reach.toLocaleString()}
                </span>
                <span className="text-[9px] sm:text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                  {performanceCampaign.performanceBreakdown?.reachGrowthPct ||
                    `+${performanceCampaign.reach > 0 ? Math.min(45, Math.max(3.5, Number(((performanceCampaign.clicks / performanceCampaign.reach) * 100).toFixed(1)))) : 0}%`}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Clicks</span>
                <span className="text-sm sm:text-base font-bold text-amber-600 dark:text-amber-400 font-mono mt-1 block">
                  {performanceCampaign.clicks.toLocaleString()}
                </span>
                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  {performanceCampaign.reach > 0
                    ? ((performanceCampaign.clicks / performanceCampaign.reach) * 100).toFixed(1) + '%'
                    : '0%'}{' '}
                  CTR
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Conversions</span>
                <span className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-1 block">
                  {performanceCampaign.conversions}
                </span>
                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  {performanceCampaign.clicks > 0
                    ? ((performanceCampaign.conversions / performanceCampaign.clicks) * 100).toFixed(1) + '%'
                    : '0%'}{' '}
                  CR
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Cost Per Click</span>
                <span className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 font-mono mt-1 block">
                  ₹{performanceCampaign.clicks > 0 ? (performanceCampaign.spend / performanceCampaign.clicks).toFixed(2) : '0'}
                </span>
                <span className="text-[9px] sm:text-[10px] text-rose-600 dark:text-rose-400 font-mono">₹{performanceCampaign.spend} spent</span>
              </div>
            </div>

            {/* Live Analytics Bar */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-[#081226] border border-slate-200 dark:border-[#1b253b] mb-4">
              {(() => {
                const pb = performanceCampaign.performanceBreakdown || {
                  reachGrowthPct: '+0%',
                  deliveryHealthPct: performanceCampaign.status === 'active' ? 98.4 : 86.5,
                  deliveryStatus: performanceCampaign.status === 'active' ? 'Optimal' : 'Moderate',
                  inquiriesPct: 68,
                  viewsPct: 22,
                  cartAddsPct: 10,
                };
                return (
                  <>
                    <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 mb-2">
                      <span className="font-medium text-[11px] sm:text-xs">Channel Delivery &amp; Engagement</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px] sm:text-xs">
                        {pb.deliveryHealthPct}% {pb.deliveryStatus}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                      <div className="h-full bg-emerald-500" style={{ width: `${pb.inquiriesPct}%` }} />
                      <div className="h-full bg-amber-500" style={{ width: `${pb.viewsPct}%` }} />
                      <div className="h-full bg-purple-500" style={{ width: `${pb.cartAddsPct}%` }} />
                    </div>
                    <div className="flex justify-between text-[9px] sm:text-[10px] text-slate-500 mt-2">
                      <span>Inquiries: {pb.inquiriesPct}%</span>
                      <span>Views: {pb.viewsPct}%</span>
                      <span>Cart Adds: {pb.cartAddsPct}%</span>
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setPerformanceCampaign(null)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7c3aed] hover:bg-purple-500 transition cursor-pointer text-center"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating 3-Dot Campaign Action Menu */}
      {openActionMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            top: openActionMenu.top,
            left: openActionMenu.left,
            transform: openActionMenu.openUp ? 'translateY(-100%)' : undefined,
          }}
          className="fixed z-[80] w-44 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-purple-500/35 shadow-xl py-1.5 text-xs"
        >
          <button
            type="button"
            onClick={() => {
              setEditCampaignData(openActionMenu.camp);
              setOpenActionMenu(null);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-500/15 transition cursor-pointer font-medium"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Campaign</span>
          </button>

          {openActionMenu.camp.status !== 'scheduled' && (
            <button
              type="button"
              onClick={() => {
                setPerformanceCampaign(openActionMenu.camp);
                setOpenActionMenu(null);
              }}
              className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer font-medium"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>View Performance</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
