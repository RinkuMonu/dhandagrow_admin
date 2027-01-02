'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PaginationBar } from '@/components/PaginationBar';
import {
  cachedAdminFetch,
  peekAdminSnapshot,
  prefetchAdminFetch,
} from '@/lib/adminFetch';
import {
  Palette,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  Sparkles,
  Building2,
  Globe,
  Phone,
  Mail,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  X,
  Layers,
  Users,
  Target,
  FileCheck,
  TrendingUp,
  Tag,
  ShieldCheck,
  Save,
  Trash2,
  User,
  Sliders,
  MoreVertical,
  Edit3,
  AlertTriangle
} from 'lucide-react';

export interface BrandKitRecord {
  id: string;
  businessName: string;
  userName: string;
  tradeName: string;
  industry: string;
  tagline: string;
  description: string;
  website: string;
  contactEmail: string;
  contactPhone: string;
  socialHandle: string;
  completionPercentage: number;
  stepsCompleted: number;
  status: 'Complete' | 'In Progress' | 'Draft';
  lastUpdated: string;
  aiSynced: boolean;
  logoUrl: string;
  bannerUrl?: string | null;
  logoDarkUrl?: string;
  logoLightUrl?: string;
  faviconUrl?: string;
  watermarkOpacity: number;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    darkNeutral: string;
    lightNeutral: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
  slogans: string[];
  toneOfVoice: string;
  targetAudience: string;
  language: string;
  pricePosition: string;
  coverage: string;
}

// 4-Color Signature Gradient from Image 4: #fc9a5d, #f0449b, #be32ff, #7d36fa
const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

const INITIAL_BRAND_KITS: BrandKitRecord[] = [
  {
    id: 'bk-dmart',
    businessName: 'Dmart.Com',
    userName: 'Radh.',
    tradeName: 'Avenue Super...',
    industry: 'Retail & Supermarket',
    tagline: 'Daily Savings, Maximum Value for Every',
    description: 'Leading hypermarket chain offering food, groceries, daily essentials, garments, and home appliances at wholesale-discounted prices.',
    website: 'https://dmart.in',
    contactEmail: 'branding@dmartindia.com',
    contactPhone: '+91 98200 12345',
    socialHandle: '@dmart_official',
    completionPercentage: 100,
    stepsCompleted: 5,
    status: 'Complete',
    lastUpdated: '10 mins ago',
    aiSynced: true,
    logoUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=200&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80',
    watermarkOpacity: 35,
    colors: {
      primary: '#e1251b',
      secondary: '#ea580c',
      accent: '#16a34a',
      darkNeutral: '#eab308',
      lightNeutral: '#f97316',
    },
    typography: {
      headingFont: 'Outfit',
      bodyFont: 'Inter',
    },
    slogans: [
      'Daily Savings, Maximum Value for Every',
      'Bachate Raho, Muskurate Raho',
      'Desh Ki Sabse Sasti Dukan'
    ],
    toneOfVoice: 'Helpful & Trustworthy (Hinglish)',
    targetAudience: 'Homemakers, Families, Urban & Tier-2 Shoppers',
    language: 'Hinglish (Hindi + English)',
    pricePosition: 'Budget / Mass Market Value',
    coverage: 'Pan-India (330+ Cities)'
  },
  {
    id: 'bk-pxora',
    businessName: 'PXORA',
    userName: 'Pxora',
    tradeName: 'Pxora Retail T...',
    industry: 'Business & Retail',
    tagline: 'Smart Shopping & Digital Commerce',
    description: 'Modern lifestyle and retail brand bringing trendy accessories, electronics, and daily essentials with fast doorstep delivery.',
    website: 'https://pxora.com',
    contactEmail: 'pxoraofficial@gmail.com',
    contactPhone: '+91 98711 22334',
    socialHandle: '@pxora_shop',
    completionPercentage: 100,
    stepsCompleted: 5,
    status: 'Complete',
    lastUpdated: '25 mins ago',
    aiSynced: true,
    logoUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=200&auto=format&fit=crop&q=80',
    bannerUrl: null,
    watermarkOpacity: 30,
    colors: {
      primary: '#0f172a',
      secondary: '#1e3a8a',
      accent: '#2563eb',
      darkNeutral: '#38bdf8',
      lightNeutral: '#0284c7',
    },
    typography: {
      headingFont: 'Outfit',
      bodyFont: 'Plus Jakarta Sans',
    },
    slogans: [
      'Smart Shopping & Digital Commerce',
      'Quality You Trust, Prices You Love'
    ],
    toneOfVoice: 'Bold & High-Energy (Youth/Trendy)',
    targetAudience: 'Gen-Z, Working Professionals, Online Shoppers',
    language: 'English + Hinglish',
    pricePosition: 'Mid-Tier Value',
    coverage: 'Metro & Tier-1 Cities'
  },
  {
    id: 'bk-surat-vyapar',
    businessName: 'Surat Vyapar Kendra',
    userName: 'Ghan',
    tradeName: 'Surat Textile H...',
    industry: 'Textiles & Wholesale',
    tagline: 'Surat Ka Sabse Bada Wholesaler &',
    description: 'Direct manufacturer and B2B textile hub supplying designer sarees, lehengas, kurtis, and unstitched fabrics to retail stores across India.',
    website: 'https://suratvyapar.in',
    contactEmail: 'contact@suratvyapar.in',
    contactPhone: '+91 98251 99882',
    socialHandle: '@surat_vyapar_hub',
    completionPercentage: 100,
    stepsCompleted: 5,
    status: 'Complete',
    lastUpdated: '2 hours ago',
    aiSynced: true,
    logoUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=200&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&auto=format&fit=crop&q=80',
    watermarkOpacity: 40,
    colors: {
      primary: '#7c2d12',
      secondary: '#c2410c',
      accent: '#ea580c',
      darkNeutral: '#d97706',
      lightNeutral: '#fed7aa',
    },
    typography: {
      headingFont: 'Poppins',
      bodyFont: 'Plus Jakarta Sans',
    },
    slogans: [
      'Surat Ka Sabse Bada Wholesaler &',
      'Vyapar Badhao DhandaGrow Ke Sath',
      'Har Dukandar Ka Bharosa'
    ],
    toneOfVoice: 'Festive & Promotional (Vyapari)',
    targetAudience: 'Retail Cloth Merchants, Resellers, Boutiques',
    language: 'Hindi & Gujarati',
    pricePosition: 'Wholesale / B2B Competitive',
    coverage: 'Gujarat, Maharashtra, Rajasthan & North India'
  },
  {
    id: 'bk-royal-sweets',
    businessName: 'Royal Sweets & Namkeen',
    userName: 'Rajesh Bansal',
    tradeName: 'Royal Confectioneries India',
    industry: 'Food & Dining',
    tagline: 'Shuddh Desi Ghee Ki Paramparik Mithaiyan',
    description: 'Traditional Indian sweet and snack brand handcrafting premium Kaju Katli, Rasgulla, Bhujia, and gift hampers since 1984.',
    website: 'https://royalsweets.co.in',
    contactEmail: 'order@royalsweets.co.in',
    contactPhone: '+91 99112 34455',
    socialHandle: '@royalsweets_in',
    completionPercentage: 80,
    stepsCompleted: 4,
    status: 'In Progress',
    lastUpdated: '1 day ago',
    aiSynced: true,
    logoUrl: 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?w=200&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?w=600&auto=format&fit=crop&q=80',
    watermarkOpacity: 30,
    colors: {
      primary: '#d97706',
      secondary: '#b45309',
      accent: '#f59e0b',
      darkNeutral: '#78350f',
      lightNeutral: '#fef3c7',
    },
    typography: {
      headingFont: 'Playfair Display',
      bodyFont: 'Inter',
    },
    slogans: [
      'Mithaas Jo Rishte Banaye',
      '100% Pure Desi Ghee Taste',
      'Har Tyohar Royal Ke Sath'
    ],
    toneOfVoice: 'Warm & Festive (Cultural)',
    targetAudience: 'Families, Corporate Gifting, Sweet Lovers',
    language: 'Hindi + English',
    pricePosition: 'Mid-to-Premium Quality',
    coverage: 'Delhi NCR, UP, Haryana'
  },
  {
    id: 'bk-jaipur-silks',
    businessName: 'Jaipur Heritage Silks',
    userName: 'Meenakshi Rathore',
    tradeName: 'Heritage Crafts Rajasthan',
    industry: 'Fashion & Apparel',
    tagline: 'Royal Rajasthani Handloom & Block Print Fashion',
    description: 'Authentic royal Rajasthani block prints, Chanderi silks, Bandhani sarees, and sustainable ethnic apparel curated for modern festive occasions.',
    website: 'https://jaipurheritagesilks.com',
    contactEmail: 'care@jaipurheritagesilks.com',
    contactPhone: '+91 94140 88771',
    socialHandle: '@jaipur_heritage_silks',
    completionPercentage: 100,
    stepsCompleted: 5,
    status: 'Complete',
    lastUpdated: '3 days ago',
    aiSynced: true,
    logoUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&auto=format&fit=crop&q=80',
    watermarkOpacity: 25,
    colors: {
      primary: '#be185d',
      secondary: '#831843',
      accent: '#fbcfe8',
      darkNeutral: '#1f1319',
      lightNeutral: '#fdf2f8',
    },
    typography: {
      headingFont: 'Playfair Display',
      bodyFont: 'Montserrat',
    },
    slogans: [
      'Virasat Ki Khoobsurti',
      'Draped in Royal Heritage',
      'Asli Handloom Ka Sparsh'
    ],
    toneOfVoice: 'Elegant & Premium (Luxury)',
    targetAudience: 'Women aged 22-55, NRI Shoppers, Wedding Shoppers',
    language: 'English + Hindi',
    pricePosition: 'Premium Luxury Handloom',
    coverage: 'Pan-India & International Export'
  },
  {
    id: 'bk-apna-kirana',
    businessName: 'Apna Kirana Mart',
    userName: 'Suresh Kumar',
    tradeName: 'Apna Kirana Retailers',
    industry: 'Retail & Supermarket',
    tagline: 'Aapka Padosi Kirana, Ab Smart & Digital',
    description: 'Neighborhood grocery network connecting local mom-and-pop stores with 30-minute delivery, zero surge fee, and fresh pantry staples.',
    website: 'https://apnakirana.store',
    contactEmail: 'support@apnakirana.store',
    contactPhone: '+91 91234 56789',
    socialHandle: '@apnakiranamart',
    completionPercentage: 60,
    stepsCompleted: 3,
    status: 'In Progress',
    lastUpdated: '4 days ago',
    aiSynced: false,
    logoUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=200&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600&auto=format&fit=crop&q=80',
    watermarkOpacity: 30,
    colors: {
      primary: '#0284c7',
      secondary: '#0369a1',
      accent: '#38bdf8',
      darkNeutral: '#0c4a6e',
      lightNeutral: '#f0f9ff',
    },
    typography: {
      headingFont: 'Inter',
      bodyFont: 'Roboto',
    },
    slogans: [
      'Ghar Ka Kirana, Sabse Sasta',
      '30 Minute Mein Aapke Darwaze Par'
    ],
    toneOfVoice: 'Friendly & Casual (Desi Neighborhood)',
    targetAudience: 'Apartment Residents, Working Couples, Local Families',
    language: 'Hindi & Hinglish',
    pricePosition: 'Budget Friendly',
    coverage: 'Bengaluru & Hyderabad'
  },
  {
    id: 'bk-fit-wellness',
    businessName: 'AyurShakti Organic & Herbs',
    userName: 'Dr. Vivek Sharma',
    tradeName: 'AyurShakti Wellness Lab',
    industry: 'Healthcare & Wellness',
    tagline: '100% Ayurvedic Nutrition & Certified Herbal Care',
    description: 'GMP-certified Ayurvedic supplements, Chyawanprash, herbal juices, and wellness blends crafted from pure Himalayan herbs.',
    website: 'https://ayurshakti.in',
    contactEmail: 'vaidya@ayurshakti.in',
    contactPhone: '+91 97110 44556',
    socialHandle: '@ayurshakti_wellness',
    completionPercentage: 100,
    stepsCompleted: 5,
    status: 'Complete',
    lastUpdated: 'Just now',
    aiSynced: true,
    logoUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=200&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&auto=format&fit=crop&q=80',
    watermarkOpacity: 30,
    colors: {
      primary: '#059669',
      secondary: '#047857',
      accent: '#a7f3d0',
      darkNeutral: '#064e3b',
      lightNeutral: '#ecfdf5',
    },
    typography: {
      headingFont: 'Outfit',
      bodyFont: 'Plus Jakarta Sans',
    },
    slogans: [
      'Swasthya Hi Sampada Hai',
      'Prakriti Ka Shuddh Vardaan',
      'Tested by Science, Rooted in Ayurveda'
    ],
    toneOfVoice: 'Health & Science-Backed (Empathetic)',
    targetAudience: 'Health conscious adults, Seniors, Fitness Enthusiasts',
    language: 'English + Hindi',
    pricePosition: 'Mid-Tier Affordable Wellness',
    coverage: 'Pan-India E-commerce'
  }
];

const INDUSTRIES = [
  'All Industries',
  'Retail & Supermarket',
  'Textiles & Wholesale',
  'Food & Dining',
  'Fashion & Apparel',
  'Healthcare & Wellness',
  'Business & Retail'
];

const TONE_OPTIONS = [
  'Helpful & Trustworthy (Hinglish)',
  'Festive & Promotional (Vyapari)',
  'Warm & Festive (Cultural)',
  'Elegant & Premium (Luxury)',
  'Friendly & Casual (Desi Neighborhood)',
  'Health & Science-Backed (Empathetic)',
  'Bold & High-Energy (Youth/Trendy)'
];

const FONT_OPTIONS = [
  'Outfit',
  'Inter',
  'Poppins',
  'Playfair Display',
  'Plus Jakarta Sans',
  'Montserrat',
  'Roboto'
];

function BrandKitContent() {
  const searchParams = useSearchParams();
  const [brandKits, setBrandKits] = useState<BrandKitRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All Industries');
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Complete' | 'In Progress' | 'Draft'>('All');
  const [copiedColorHex, setCopiedColorHex] = useState<string | null>(null);

  // Active Brand Kit Modal (View / Edit / 5-Step Wizard)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<number>(1);
  const [editingKit, setEditingKit] = useState<BrandKitRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [newSloganInput, setNewSloganInput] = useState('');
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [quickEditKit, setQuickEditKit] = useState<BrandKitRecord | null>(null);
  const [quickSloganInput, setQuickSloganInput] = useState('');
  const [isSavingQuickEdit, setIsSavingQuickEdit] = useState(false);

  useEffect(() => {
    if (!openMenuId) return;
    const handleClose = () => setOpenMenuId(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuId(null);
    };
    document.addEventListener('mousedown', handleClose);
    window.addEventListener('scroll', handleClose, true);
    window.addEventListener('resize', handleClose);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClose);
      window.removeEventListener('scroll', handleClose, true);
      window.removeEventListener('resize', handleClose);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuId]);

  const handleToggleRowMenu = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
    e.stopPropagation();
    if (openMenuId === id) {
      setOpenMenuId(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 168;
    const estimatedHeight = 96;
    const openUp = window.innerHeight - rect.bottom < estimatedHeight + 16;
    const top = openUp ? Math.max(8, rect.top - estimatedHeight - 6) : rect.bottom + 6;
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
    setMenuPosition({ top, left });
    setOpenMenuId(id);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const [totalItems, setTotalItems] = useState(0);
  const [apiStats, setApiStats] = useState<{ totalKits: number; completeCount: number; inProgressCount: number } | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 9;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedIndustry, selectedStatus]);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(PAGE_SIZE),
    });
    if (selectedStatus !== 'All') params.set('status', selectedStatus);
    if (selectedIndustry !== 'All Industries') params.set('industry', selectedIndustry);
    if (debouncedSearch) params.set('search', debouncedSearch);

    const url = `/api/admin/brandkit?${params.toString()}`;
    const snap = peekAdminSnapshot<any>(url, 5 * 60 * 1000);
    if (snap && Array.isArray(snap.brandKits)) {
      setBrandKits(snap.brandKits);
      const tot = typeof snap.total === 'number' ? snap.total : snap.brandKits.length;
      setTotalItems(tot);
      if (snap.stats) setApiStats(snap.stats);
      setLoading(false);
    } else {
      setLoading(true);
    }

    cachedAdminFetch<any>(url, 30000)
      .then((data) => {
        if (!cancelled) {
          if (data && Array.isArray(data.brandKits)) {
            setBrandKits(data.brandKits);
            const tot = typeof data.total === 'number' ? data.total : data.brandKits.length;
            setTotalItems(tot);
            if (data.stats) setApiStats(data.stats);
            if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
              const nextParams = new URLSearchParams(params);
              nextParams.set('page', String(currentPage + 1));
              prefetchAdminFetch(`/api/admin/brandkit?${nextParams.toString()}`, 30000);
            }
          } else if (!data || data.source === 'fallback') {
            setBrandKits(INITIAL_BRAND_KITS);
            setTotalItems(INITIAL_BRAND_KITS.length);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBrandKits(INITIAL_BRAND_KITS);
          setTotalItems(INITIAL_BRAND_KITS.length);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [currentPage, debouncedSearch, selectedIndustry, selectedStatus]);

  // If URL has ?business=... or ?user=..., automatically load/open or filter
  useEffect(() => {
    const businessParam = searchParams.get('business');
    const userParam = searchParams.get('user');

    if (businessParam) {
      setSearchQuery(businessParam);
      // Find matching kit
      const match = brandKits.find(
        (k) => k.businessName.toLowerCase() === businessParam.toLowerCase()
      );
      if (match) {
        setEditingKit({ ...match });
        setModalStep(1);
        setIsModalOpen(true);
        showToast(`Opening Brand Kit for ${match.businessName}`);
      } else if (businessParam) {
        // Create draft for this business if not existing
        const newDraft: BrandKitRecord = {
          id: `bk-${Date.now()}`,
          businessName: businessParam,
          userName: userParam || 'Account Owner',
          tradeName: businessParam,
          industry: 'Business & Retail',
          tagline: 'Leading Business Partner',
          description: `${businessParam} official brand identity profile.`,
          website: '',
          contactEmail: '',
          contactPhone: '',
          socialHandle: `@${businessParam.toLowerCase().replace(/\s+/g, '_')}`,
          completionPercentage: 40,
          stepsCompleted: 2,
          status: 'In Progress',
          lastUpdated: 'Just now',
          aiSynced: true,
          logoUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=200&auto=format&fit=crop&q=80',
          watermarkOpacity: 30,
          colors: {
            primary: '#7d36fa',
            secondary: '#f0449b',
            accent: '#fc9a5d',
            darkNeutral: '#081226',
            lightNeutral: '#f8fafc',
          },
          typography: {
            headingFont: 'Outfit',
            bodyFont: 'Inter',
          },
          slogans: ['Digital Growth with DhandaGrow'],
          toneOfVoice: 'Helpful & Trustworthy (Hinglish)',
          targetAudience: 'Retail and online customers',
          language: 'Hinglish (Hindi + English)',
          pricePosition: 'Mid-Tier Value',
          coverage: 'Pan-India'
        };
        setBrandKits((prev) => [newDraft, ...prev]);
        setEditingKit(newDraft);
        setModalStep(1);
        setIsModalOpen(true);
        showToast(`Created new Brand Kit for ${businessParam}`);
      }
    }
  }, [searchParams]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedColorHex(text);
    showToast(`Copied ${label} (${text}) to clipboard!`);
    setTimeout(() => setCopiedColorHex(null), 2000);
  };

  // Server-paginated List
  const filteredKits = brandKits;

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedKits = brandKits;

  // Statistics
  const totalKits = apiStats?.totalKits ?? totalItems;
  const completedKits = apiStats?.completeCount ?? brandKits.filter((k) => k.completionPercentage === 100).length;
  const inProgressKits = apiStats?.inProgressCount ?? brandKits.filter((k) => k.completionPercentage < 100).length;
  const aiSyncedCount = brandKits.filter((k) => k.aiSynced).length;

  // Open Modal for Create or Edit
  const handleOpenStudio = (kit?: BrandKitRecord) => {
    if (kit) {
      setEditingKit({ ...kit });
      setModalStep(1);
    } else {
      const newDraft: BrandKitRecord = {
        id: `bk-${Date.now()}`,
        businessName: '',
        userName: '',
        tradeName: '',
        industry: 'Retail & Supermarket',
        tagline: '',
        description: '',
        website: '',
        contactEmail: '',
        contactPhone: '',
        socialHandle: '',
        completionPercentage: 20,
        stepsCompleted: 1,
        status: 'Draft',
        lastUpdated: 'Just now',
        aiSynced: false,
        logoUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=80',
        watermarkOpacity: 30,
        colors: {
          primary: '#7d36fa',
          secondary: '#f0449b',
          accent: '#fc9a5d',
          darkNeutral: '#081226',
          lightNeutral: '#f8fafc',
        },
        typography: {
          headingFont: 'Outfit',
          bodyFont: 'Inter',
        },
        slogans: ['Growth Aur Vyapar Ka Smart Saathi'],
        toneOfVoice: 'Helpful & Trustworthy (Hinglish)',
        targetAudience: 'Local customers & retail buyers',
        language: 'Hinglish (Hindi + English)',
        pricePosition: 'Budget / Mass Market Value',
        coverage: 'Local City'
      };
      setEditingKit(newDraft);
      setModalStep(1);
    }
    setIsModalOpen(true);
  };

  const handleSaveEditingKit = async () => {
    if (!editingKit) return;
    if (!editingKit.businessName.trim()) {
      showToast('⚠️ Please enter a Business Name to save');
      return;
    }

    const existsInList = brandKits.some((k) => k.id === editingKit.id);
    const isNew = !existsInList || editingKit.id.startsWith('bk-');

    try {
      const res = await fetch('/api/admin/brandkit', {
        method: existsInList && !editingKit.id.startsWith('bk-') ? 'PATCH' : isNew && !existsInList ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingKit)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || 'Failed to save Brand Kit');
      }
      const data = await res.json().catch(() => null);
      const savedKit: BrandKitRecord = data?.brandKit || {
        ...editingKit,
        lastUpdated: 'Just now',
        completionPercentage: editingKit.stepsCompleted === 5 ? 100 : Math.min(100, editingKit.stepsCompleted * 20),
        status: editingKit.stepsCompleted === 5 ? 'Complete' : 'In Progress'
      };

      setBrandKits((prev) => {
        const index = prev.findIndex((k) => k.id === editingKit.id || k.id === savedKit.id);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = savedKit;
          return updated;
        }
        return [savedKit, ...prev];
      });

      import('@/lib/adminFetch')
        .then(({ clearAdminFetchCache }) => clearAdminFetchCache('/api/admin/brandkit'))
        .catch(() => {});

      showToast(`✅ Brand Kit for "${savedKit.businessName}" saved successfully!`);
      setIsModalOpen(false);
    } catch (err: any) {
      showToast(`❌ ${err?.message || 'Failed to save Brand Kit'}`);
    }
  };

  const handleOpenEditModal = (kit: BrandKitRecord) => {
    setQuickEditKit({
      ...kit,
      colors: { ...kit.colors },
      typography: { ...kit.typography },
      slogans: Array.isArray(kit.slogans) ? [...kit.slogans] : [],
      bannerUrl: kit.bannerUrl || '',
    });
    setQuickSloganInput('');
    setIsEditModalOpen(true);
  };

  const handleAddQuickSlogan = () => {
    if (!quickSloganInput.trim() || !quickEditKit) return;
    setQuickEditKit({
      ...quickEditKit,
      slogans: [...(quickEditKit.slogans || []), quickSloganInput.trim()],
    });
    setQuickSloganInput('');
  };

  const handleRemoveQuickSlogan = (idx: number) => {
    if (!quickEditKit) return;
    setQuickEditKit({
      ...quickEditKit,
      slogans: (quickEditKit.slogans || []).filter((_, i) => i !== idx),
    });
  };

  const handleSaveQuickEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEditKit) return;
    if (!quickEditKit.businessName.trim()) {
      showToast('⚠️ Please enter a Business / Brand Name');
      return;
    }

    setIsSavingQuickEdit(true);
    try {
      const payload: BrandKitRecord = {
        ...quickEditKit,
        stepsCompleted:
          quickEditKit.status === 'Complete'
            ? 5
            : quickEditKit.status === 'Draft'
            ? 1
            : Math.max(2, quickEditKit.stepsCompleted || 3),
        completionPercentage:
          quickEditKit.status === 'Complete'
            ? 100
            : quickEditKit.status === 'Draft'
            ? 20
            : Math.min(80, Math.max(40, quickEditKit.completionPercentage || 60)),
      };

      const res = await fetch('/api/admin/brandkit', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || 'Failed to update Brand Kit');
      }

      const data = await res.json().catch(() => null);
      const savedKit: BrandKitRecord = data?.brandKit || {
        ...payload,
        lastUpdated: 'Just now',
      };

      setBrandKits((prev) =>
        prev.map((k) => (k.id === quickEditKit.id || k.id === savedKit.id ? savedKit : k))
      );

      import('@/lib/adminFetch')
        .then(({ clearAdminFetchCache }) => clearAdminFetchCache('/api/admin/brandkit'))
        .catch(() => {});

      showToast(`✅ Brand Kit for "${savedKit.businessName}" updated successfully!`);
      setIsEditModalOpen(false);
      setQuickEditKit(null);
    } catch (err: any) {
      showToast(`❌ ${err?.message || 'Failed to update Brand Kit'}`);
    } finally {
      setIsSavingQuickEdit(false);
    }
  };

  const handleDeleteKit = (id: string, name: string) => {
    setDeleteTarget({ id, name });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const { id, name } = deleteTarget;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/brandkit?id=${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        throw new Error('Failed to delete Brand Kit');
      }
      setBrandKits((prev) => prev.filter((k) => k.id !== id));
      setTotalItems((prev) => Math.max(0, prev - 1));
      setApiStats((prev) =>
        prev
          ? {
              ...prev,
              totalKits: Math.max(0, prev.totalKits - 1),
            }
          : null
      );
      import('@/lib/adminFetch')
        .then(({ clearAdminFetchCache }) => clearAdminFetchCache('/api/admin/brandkit'))
        .catch(() => {});
      showToast(`🗑️ Brand Kit for "${name}" removed.`);
      setDeleteTarget(null);
    } catch {
      showToast('❌ Failed to remove Brand Kit');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddSlogan = () => {
    if (!newSloganInput.trim() || !editingKit) return;
    setEditingKit({
      ...editingKit,
      slogans: [...editingKit.slogans, newSloganInput.trim()]
    });
    setNewSloganInput('');
  };

  const handleRemoveSlogan = (index: number) => {
    if (!editingKit) return;
    const updated = [...editingKit.slogans];
    updated.splice(index, 1);
    setEditingKit({ ...editingKit, slogans: updated });
  };

  return (
    <div className="space-y-5 sm:space-y-6 text-slate-900 dark:text-slate-100 font-normal pb-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 left-4 sm:left-auto max-w-md z-50 bg-slate-50 dark:bg-[#16203a] border border-purple-500/40 text-purple-700 dark:text-purple-200 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
            <span className="text-xs sm:text-sm font-normal truncate">{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 hover:bg-slate-100/80 dark:hover:bg-white/10 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner mirroring User Panel Branding Breadcrumb */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-purple-50/80 dark:from-purple-950/30 via-slate-50 dark:via-[#0d162d] to-slate-100 dark:to-[#081226] border border-purple-500/30 p-4 sm:p-6 md:p-7 shadow-[0_0_35px_rgba(125,54,250,0.12)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Branding</span>
              <span className="text-slate-600">›</span>
              <span className="text-purple-700 dark:text-purple-300 font-medium flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Brand Kit
              </span>
              <span className="bg-purple-500/15 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-500/40 px-2.5 py-0.5 rounded-full text-[10px] tracking-wider uppercase font-semibold">
                CORE IDENTITY ENGINE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
              Brand Kit Management
            </h1>
            <p className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm md:text-base max-w-3xl leading-relaxed">
              Manage client brand logos, color palettes, typography, slogans & business tone of voice across all registered businesses on DhandaGrow.
            </p>
          </div>

          {/* Right Action: Button with 4-color gradient & neon glow */}
          <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
            <button
              onClick={() => handleOpenStudio()}
              style={{
                background: SIGNATURE_GRADIENT,
              }}
              className="w-full sm:w-auto px-5 sm:px-6 py-3 sm:py-3.5 rounded-2xl text-white text-xs sm:text-sm font-semibold hover:brightness-110 shadow-[0_0_25px_rgba(240,68,155,0.45)] hover:shadow-[0_0_35px_rgba(240,68,155,0.65)] flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 group"
            >
              <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
              <span>Add Brand Kit</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Overview Cards (4 cards matching screenshot) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Total Brand Kits */}
        <div className="rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200 dark:border-white/10 hover:border-purple-500/35 shadow-[0_3px_14px_rgba(15,23,42,0.06)] dark:shadow-none hover:shadow-[0_8px_24px_rgba(125,54,250,0.12)] p-3.5 sm:p-5 flex flex-col justify-between space-y-2.5 sm:space-y-3 transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">Total Brand Kits</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 sm:gap-2.5 flex-wrap">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold">{totalKits}</span>
            <span className="text-[11px] sm:text-xs text-purple-700 dark:text-purple-300 bg-purple-500/15 dark:bg-purple-950/60 border border-purple-500/30 px-2 sm:px-2.5 py-0.5 rounded-full whitespace-nowrap">
              Registered
            </span>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+100% Active coverage</span>
          </p>
        </div>

        {/* Metric 2: 100% Completed */}
        <div className="rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200 dark:border-white/10 hover:border-purple-500/35 shadow-[0_3px_14px_rgba(15,23,42,0.06)] dark:shadow-none hover:shadow-[0_8px_24px_rgba(125,54,250,0.12)] p-3.5 sm:p-5 flex flex-col justify-between space-y-2.5 sm:space-y-3 transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">100% Completed</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 sm:gap-2.5 flex-wrap">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold">{completedKits}</span>
            <span className="text-[11px] sm:text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 dark:bg-emerald-950/60 border border-emerald-500/30 px-2 sm:px-2.5 py-0.5 rounded-full whitespace-nowrap">
              Kits Ready
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All 5 steps verified & AI ready
          </p>
        </div>

        {/* Metric 3: Pending Setup */}
        <div className="rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200 dark:border-white/10 hover:border-purple-500/35 shadow-[0_3px_14px_rgba(15,23,42,0.06)] dark:shadow-none hover:shadow-[0_8px_24px_rgba(125,54,250,0.12)] p-3.5 sm:p-5 flex flex-col justify-between space-y-2.5 sm:space-y-3 transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">Pending Setup</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 sm:gap-2.5 flex-wrap">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold">{inProgressKits}</span>
            <span className="text-[11px] sm:text-xs text-amber-700 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-950/60 border border-amber-500/30 px-2 sm:px-2.5 py-0.5 rounded-full whitespace-nowrap">
              Draft / Partial
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Awaiting logo upload or palette
          </p>
        </div>

        {/* Metric 4: AI Engine Synced */}
        <div className="rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200 dark:border-white/10 hover:border-purple-500/35 shadow-[0_3px_14px_rgba(15,23,42,0.06)] dark:shadow-none hover:shadow-[0_8px_24px_rgba(125,54,250,0.12)] p-3.5 sm:p-5 flex flex-col justify-between space-y-2.5 sm:space-y-3 transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">AI Engine Synced</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-[#7d36fa] to-[#f0449b] flex items-center justify-center text-white shadow-lg shadow-purple-500/25 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 sm:gap-2.5 flex-wrap">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-bold">{aiSyncedCount}</span>
            <span className="text-[11px] sm:text-xs text-purple-700 dark:text-purple-300 bg-purple-500/15 dark:bg-purple-950/60 border border-purple-500/30 px-2 sm:px-2.5 py-0.5 rounded-full whitespace-nowrap">
              of {totalKits} Connected
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>Powering Posters & Reels</span>
          </p>
        </div>
      </div>

      {/* Filter and Search Bar (matching screenshot) */}
      <div className="rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200 dark:border-white/10 shadow-[0_3px_14px_rgba(15,23,42,0.05)] dark:shadow-none p-3 sm:p-3.5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 sm:gap-4">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search brand kit by business name, user name, handle, tagline..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 sm:py-2.5 rounded-xl bg-transparent border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-purple-500/50 transition"
          />
        </div>

        {/* Industry & Status Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
          <div className="relative w-full sm:w-auto min-w-[170px]">
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="w-full appearance-none pl-3.5 pr-8 py-2 rounded-xl bg-transparent border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs focus:outline-none focus:border-purple-500/50 transition cursor-pointer truncate"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind} className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">
                  {ind}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Status Tabs (All, Complete, In Progress) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 overflow-x-auto scrollbar-none py-0.5 justify-between sm:justify-start">
            {(['All', 'Complete', 'In Progress'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`flex-1 sm:flex-none text-center px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${selectedStatus === status
                    ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-500/30'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5'
                  }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Brand Kits List View */}
      {loading ? (
        <div className="rounded-2xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 p-12 text-center space-y-3">
          <Palette className="w-10 h-10 text-purple-600 dark:text-purple-400 mx-auto animate-pulse" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading brand kits from database...</p>
        </div>
      ) : paginatedKits.length > 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200 dark:border-white/10 shadow-[0_6px_22px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] overflow-hidden">
          <div className="overflow-x-auto md:overflow-x-visible purple-scrollbar">
            <table className="w-full min-w-[520px] md:min-w-0 md:table-fixed text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3.5 pl-4 pr-2 w-[45%] sm:w-[38%] md:w-[31%] lg:w-[27%]">Brand &amp; Owner</th>
                <th className="py-3.5 px-2 w-[23%] sm:w-[20%] md:w-[17%] lg:w-[15%]">Industry</th>
                <th className="hidden md:table-cell py-3.5 px-2 md:w-[19%] lg:w-[15%]">Palette &amp; Font</th>
                <th className="hidden lg:table-cell py-3.5 px-2 lg:w-[23%]">Tagline</th>
                <th className="py-3.5 px-2 w-[92px] sm:w-[108px]">Status</th>
                <th className="py-3.5 pl-1 pr-3 sm:pr-4 text-right w-[56px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06] text-xs">
              {paginatedKits.map((kit) => (
                <tr
                  key={kit.id}
                  onClick={() => handleOpenStudio(kit)}
                  className="hover:bg-purple-500/[0.04] dark:hover:bg-white/[0.03] transition-colors cursor-pointer group"
                >
                  {/* Brand & Owner */}
                  <td className="py-3 pl-4 pr-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden border border-slate-200/80 dark:border-white/15 bg-slate-50 dark:bg-[#081226] shrink-0">
                        {kit.logoUrl && !failedLogos[kit.id] ? (
                          <img
                            src={kit.logoUrl}
                            alt=""
                            onError={() =>
                              setFailedLogos((prev) => ({ ...prev, [kit.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-purple-600 dark:text-purple-400">
                            <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                        )}
                        <span className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-white dark:border-[#0c162b]" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 min-w-0">
                          <span
                            title={kit.businessName}
                            className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors"
                          >
                            {kit.businessName}
                          </span>
                          {kit.aiSynced && (
                            <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          <User className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                          <span className="truncate">{kit.userName}</span>
                          {kit.tradeName && kit.tradeName !== kit.businessName && (
                            <span className="hidden sm:inline truncate text-slate-400 dark:text-slate-500">• {kit.tradeName}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Industry */}
                  <td className="py-3 px-2">
                    <span
                      title={kit.industry}
                      className="inline-block max-w-full truncate text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100/80 dark:bg-[#181f38] text-purple-700 dark:text-purple-300 border border-purple-500/20 font-medium align-middle"
                    >
                      {kit.industry}
                    </span>
                  </td>

                  {/* Palette & Font */}
                  <td className="hidden md:table-cell py-3 px-2">
                    <div className="inline-flex items-center gap-1.5 bg-slate-50 dark:bg-white/[0.04] px-2 py-1 rounded-full border border-slate-200/80 dark:border-white/10 max-w-full">
                      {kit.typography?.headingFont && (
                        <span className="text-[10px] font-serif text-slate-800 dark:text-white/90 font-bold pr-1.5 border-r border-slate-300 dark:border-white/20 shrink-0">
                          Aa
                        </span>
                      )}
                      <div className="flex items-center -space-x-1 shrink-0">
                        {[
                          kit.colors.primary,
                          kit.colors.secondary,
                          kit.colors.accent,
                          kit.colors.darkNeutral,
                          kit.colors.lightNeutral,
                        ].map((color, idx) => (
                          <span
                            key={idx}
                            title={color}
                            className="w-3 h-3 rounded-full border border-slate-200/80 dark:border-white/40 shadow-xs"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  </td>

                  {/* Tagline */}
                  <td className="hidden lg:table-cell py-3 px-2">
                    <p
                      title={kit.tagline || kit.slogans[0] || ''}
                      className="text-xs text-slate-700 dark:text-slate-300 truncate"
                    >
                      {kit.tagline || kit.slogans[0] || (
                        <span className="text-slate-400 dark:text-slate-500 italic">No tagline added yet</span>
                      )}
                    </p>
                  </td>

                  {/* Completion Status */}
                  <td className="py-3 px-2 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                        kit.completionPercentage === 100
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {kit.completionPercentage === 100 ? (
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                      ) : (
                        <Clock className="w-3 h-3 shrink-0" />
                      )}
                      {kit.completionPercentage}% Done
                    </span>
                  </td>

                  {/* Three-Dot Actions Menu */}
                  <td className="py-3 pl-1 pr-3 sm:pr-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => handleToggleRowMenu(e, kit.id)}
                      aria-label={`Actions for ${kit.businessName}`}
                      aria-expanded={openMenuId === kit.id}
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-xl border transition-colors cursor-pointer ${
                        openMenuId === kit.id
                          ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                          : 'bg-slate-100/80 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-purple-600 hover:text-white hover:border-purple-600'
                      }`}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      ) : null}

      {/* 9-per-page Pagination Bar */}
      {!loading && (
        <PaginationBar
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          itemLabel="brand kits"
          className="bg-white dark:bg-[#0c162b] border-slate-200/80 dark:border-white/10"
        />
      )}

      {/* Empty State */}
      {!loading && filteredKits.length === 0 && (
        <div className="rounded-2xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 p-12 text-center space-y-3">
          <Palette className="w-12 h-12 text-purple-600 dark:text-purple-400 mx-auto opacity-50" />
          <h3 className="text-lg text-slate-900 dark:text-white font-normal">No Brand Kits match your search</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Try resetting your search query or industry filter, or add a new Brand Kit for a client.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedIndustry('All Industries');
              setSelectedStatus('All');
            }}
            className="px-4 py-2 rounded-xl bg-purple-600/30 text-purple-700 dark:text-purple-300 border border-purple-500/40 text-xs hover:bg-purple-600/40 transition cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* 3-Dot Row Action Menu */}
      {openMenuId && (() => {
        const activeKit = brandKits.find((k) => k.id === openMenuId);
        if (!activeKit) return null;
        return (
          <div
            onMouseDown={(e) => e.stopPropagation()}
            style={{ top: menuPosition.top, left: menuPosition.left }}
            className="fixed z-50 w-[168px] rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/15 shadow-[0_14px_34px_rgba(15,23,42,0.16)] dark:shadow-[0_16px_38px_rgba(0,0,0,0.55)] py-1.5 backdrop-blur-xl animate-in fade-in duration-100"
          >
            <button
              type="button"
              onClick={() => {
                setOpenMenuId(null);
                handleOpenEditModal(activeKit);
              }}
              className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-purple-500/10 hover:text-purple-700 dark:hover:text-purple-300 flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Edit Brand Kit</span>
            </button>
            <div className="my-1 border-t border-slate-200/70 dark:border-white/10" />
            <button
              type="button"
              onClick={() => {
                setOpenMenuId(null);
                handleDeleteKit(activeKit.id, activeKit.businessName);
              }}
              className="w-full px-3.5 py-2 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>Delete</span>
            </button>
          </div>
        );
      })()}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={() => !isDeleting && setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Delete Brand Kit?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Are you sure you want to delete the Brand Kit for{' '}
                    <span className="font-semibold text-slate-900 dark:text-white break-words">
                      {deleteTarget.name}
                    </span>
                    ? This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium shadow-md shadow-rose-500/25 flex items-center gap-1.5 disabled:opacity-60 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isDeleting ? 'Deleting...' : 'Delete Brand Kit'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5-STEP BRAND KIT STUDIO MODAL (MIRRORING USER PANEL SCREENSHOT) */}
      {/* 3-Dot Row Action Menu */}
      {openMenuId && (() => {
        const activeKit = brandKits.find((k) => k.id === openMenuId);
        if (!activeKit) return null;
        return (
          <div
            onMouseDown={(e) => e.stopPropagation()}
            style={{ top: menuPosition.top, left: menuPosition.left }}
            className="fixed z-50 w-[168px] rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/15 shadow-[0_14px_34px_rgba(15,23,42,0.16)] dark:shadow-[0_16px_38px_rgba(0,0,0,0.55)] py-1.5 backdrop-blur-xl animate-in fade-in duration-100"
          >
            <button
              type="button"
              onClick={() => {
                setOpenMenuId(null);
                handleOpenEditModal(activeKit);
              }}
              className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-purple-500/10 hover:text-purple-700 dark:hover:text-purple-300 flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Edit Brand Kit</span>
            </button>
            <div className="my-1 border-t border-slate-200/70 dark:border-white/10" />
            <button
              type="button"
              onClick={() => {
                setOpenMenuId(null);
                handleDeleteKit(activeKit.id, activeKit.businessName);
              }}
              className="w-full px-3.5 py-2 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>Delete</span>
            </button>
          </div>
        );
      })()}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={() => !isDeleting && setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0c162b] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Delete Brand Kit?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Are you sure you want to delete the Brand Kit for{' '}
                    <span className="font-semibold text-slate-900 dark:text-white break-words">
                      {deleteTarget.name}
                    </span>
                    ? This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium shadow-md shadow-rose-500/25 flex items-center gap-1.5 disabled:opacity-60 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isDeleting ? 'Deleting...' : 'Delete Brand Kit'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Admin Edit Brand Kit Modal */}
      {isEditModalOpen && quickEditKit && (
        <div
          onClick={() => !isSavingQuickEdit && setIsEditModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 dark:bg-black/80 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-150"
        >
          <form
            onSubmit={handleSaveQuickEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92vh] rounded-2xl sm:rounded-3xl bg-white dark:bg-[#081226] border border-purple-500/35 shadow-2xl flex flex-col overflow-hidden my-auto"
          >
            {/* Header */}
            <div className="p-4 sm:p-6 border-b border-slate-200/80 dark:border-white/10 bg-gradient-to-r from-purple-50/90 dark:from-purple-950/35 via-white dark:via-[#0c162b] to-slate-50 dark:to-[#081226] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white break-words leading-snug">
                    Edit Brand Kit
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Update brand details, colors, logo, typography, and contact info for{' '}
                    <span className="font-medium text-purple-700 dark:text-purple-300">
                      {quickEditKit.businessName || 'this brand'}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSavingQuickEdit}
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {/* Brand Basics */}
              <div className="space-y-3.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Brand Basics &amp; Status</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Brand / Business Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={quickEditKit.businessName}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, businessName: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Account Owner Name
                    </label>
                    <input
                      type="text"
                      value={quickEditKit.userName}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, userName: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Trade / Registered Name
                    </label>
                    <input
                      type="text"
                      value={quickEditKit.tradeName}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, tradeName: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Industry Category
                    </label>
                    <input
                      type="text"
                      list="bk-edit-industries"
                      value={quickEditKit.industry}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, industry: e.target.value })}
                      placeholder="Select or type industry..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                    <datalist id="bk-edit-industries">
                      {INDUSTRIES.filter((i) => i !== 'All Industries').map((ind) => (
                        <option key={ind} value={ind} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Completion Status
                    </label>
                    <select
                      value={quickEditKit.status}
                      onChange={(e) =>
                        setQuickEditKit({
                          ...quickEditKit,
                          status: e.target.value as 'Complete' | 'In Progress' | 'Draft',
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500 cursor-pointer"
                    >
                      <option value="Complete" className="bg-white dark:bg-[#081226]">Complete (100%)</option>
                      <option value="In Progress" className="bg-white dark:bg-[#081226]">In Progress</option>
                      <option value="Draft" className="bg-white dark:bg-[#081226]">Draft</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <label className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 cursor-pointer">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                        <span>AI Engine Synced</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={quickEditKit.aiSynced}
                        onChange={(e) => setQuickEditKit({ ...quickEditKit, aiSynced: e.target.checked })}
                        className="w-4 h-4 accent-purple-600 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Tagline & Description */}
              <div className="space-y-3.5 pt-2 border-t border-slate-200/80 dark:border-white/10">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Messaging &amp; Positioning</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Brand Tagline / Slogan
                    </label>
                    <input
                      type="text"
                      value={quickEditKit.tagline}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, tagline: e.target.value })}
                      placeholder="Enter brand tagline..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Brand Description
                    </label>
                    <textarea
                      rows={2}
                      value={quickEditKit.description}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, description: e.target.value })}
                      placeholder="Describe the business, core offerings, and promise..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500 resize-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Tone of Voice
                    </label>
                    <input
                      type="text"
                      list="bk-edit-tones"
                      value={quickEditKit.toneOfVoice}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, toneOfVoice: e.target.value })}
                      placeholder="Select or type tone..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                    <datalist id="bk-edit-tones">
                      {TONE_OPTIONS.map((t) => (
                        <option key={t} value={t} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Primary Language Mode
                    </label>
                    <input
                      type="text"
                      value={quickEditKit.language}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, language: e.target.value })}
                      placeholder="e.g. Hinglish (Hindi + English)"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Target Audience
                    </label>
                    <input
                      type="text"
                      value={quickEditKit.targetAudience}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, targetAudience: e.target.value })}
                      placeholder="e.g. Local customers & retail buyers"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Price &amp; Value Positioning
                    </label>
                    <input
                      type="text"
                      value={quickEditKit.pricePosition}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, pricePosition: e.target.value })}
                      placeholder="e.g. Mid-Tier Value"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Market Coverage / Geography
                    </label>
                    <input
                      type="text"
                      value={quickEditKit.coverage}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, coverage: e.target.value })}
                      placeholder="e.g. Pan-India or Local City"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-xs text-slate-700 dark:text-slate-300 block font-medium">
                      Brand Slogans ({(quickEditKit.slogans || []).length})
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {(quickEditKit.slogans || []).map((slogan, sIdx) => (
                        <span
                          key={`${slogan}-${sIdx}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-200 border border-purple-500/30 text-xs"
                        >
                          <span>{slogan}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveQuickSlogan(sIdx)}
                            className="text-purple-600 dark:text-purple-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                            aria-label="Remove slogan"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={quickSloganInput}
                        onChange={(e) => setQuickSloganInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddQuickSlogan();
                          }
                        }}
                        placeholder="Add a brand slogan..."
                        className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-purple-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddQuickSlogan}
                        className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium transition cursor-pointer shrink-0"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Colors, Typography & Logo */}
              <div className="space-y-3.5 pt-2 border-t border-slate-200/80 dark:border-white/10">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5" />
                  <span>Colors, Typography &amp; Logo</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {[
                    { key: 'primary', label: 'Primary' },
                    { key: 'secondary', label: 'Secondary' },
                    { key: 'accent', label: 'Accent' },
                    { key: 'darkNeutral', label: 'Dark' },
                    { key: 'lightNeutral', label: 'Light' },
                  ].map((c) => {
                    const colorHex = quickEditKit.colors[c.key as keyof typeof quickEditKit.colors];
                    return (
                      <div
                        key={c.key}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 space-y-1.5"
                      >
                        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 block">
                          {c.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={colorHex}
                            onChange={(e) =>
                              setQuickEditKit({
                                ...quickEditKit,
                                colors: { ...quickEditKit.colors, [c.key]: e.target.value },
                              })
                            }
                            className="w-8 h-8 rounded-lg border-0 bg-transparent cursor-pointer shrink-0"
                          />
                          <input
                            type="text"
                            value={colorHex}
                            onChange={(e) =>
                              setQuickEditKit({
                                ...quickEditKit,
                                colors: { ...quickEditKit.colors, [c.key]: e.target.value },
                              })
                            }
                            className="w-full px-1.5 py-1 rounded-lg bg-white dark:bg-[#081226] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-mono text-[10px]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Heading Font
                    </label>
                    <select
                      value={quickEditKit.typography.headingFont}
                      onChange={(e) =>
                        setQuickEditKit({
                          ...quickEditKit,
                          typography: { ...quickEditKit.typography, headingFont: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none cursor-pointer"
                    >
                      {quickEditKit.typography.headingFont &&
                        !FONT_OPTIONS.includes(quickEditKit.typography.headingFont) && (
                          <option value={quickEditKit.typography.headingFont} className="bg-white dark:bg-[#081226]">
                            {quickEditKit.typography.headingFont}
                          </option>
                        )}
                      {FONT_OPTIONS.map((f) => (
                        <option key={f} value={f} className="bg-white dark:bg-[#081226]">{f}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Body Font
                    </label>
                    <select
                      value={quickEditKit.typography.bodyFont}
                      onChange={(e) =>
                        setQuickEditKit({
                          ...quickEditKit,
                          typography: { ...quickEditKit.typography, bodyFont: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none cursor-pointer"
                    >
                      {quickEditKit.typography.bodyFont &&
                        !FONT_OPTIONS.includes(quickEditKit.typography.bodyFont) && (
                          <option value={quickEditKit.typography.bodyFont} className="bg-white dark:bg-[#081226]">
                            {quickEditKit.typography.bodyFont}
                          </option>
                        )}
                      {FONT_OPTIONS.map((f) => (
                        <option key={f} value={f} className="bg-white dark:bg-[#081226]">{f}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Logo Image URL
                    </label>
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 overflow-hidden flex items-center justify-center shrink-0">
                        {quickEditKit.logoUrl ? (
                          <img src={quickEditKit.logoUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        )}
                      </div>
                      <input
                        type="text"
                        value={quickEditKit.logoUrl}
                        onChange={(e) => setQuickEditKit({ ...quickEditKit, logoUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">
                      Banner Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={quickEditKit.bannerUrl || ''}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, bannerUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="sm:col-span-2 p-3 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">Watermark Opacity</span>
                      <span className="font-mono text-purple-700 dark:text-purple-300 font-semibold">{quickEditKit.watermarkOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="80"
                      value={quickEditKit.watermarkOpacity}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, watermarkOpacity: Number(e.target.value) })}
                      className="w-full accent-purple-600 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Contact & Links */}
              <div className="space-y-3.5 pt-2 border-t border-slate-200/80 dark:border-white/10">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Contact &amp; Links</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">Website URL</label>
                    <input
                      type="text"
                      value={quickEditKit.website}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, website: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">Social Handle</label>
                    <input
                      type="text"
                      value={quickEditKit.socialHandle}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, socialHandle: e.target.value })}
                      placeholder="@brand"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">Support Phone / WhatsApp</label>
                    <input
                      type="text"
                      value={quickEditKit.contactPhone}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, contactPhone: e.target.value })}
                      placeholder="+91..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5 font-medium">Contact Email</label>
                    <input
                      type="email"
                      value={quickEditKit.contactEmail}
                      onChange={(e) => setQuickEditKit({ ...quickEditKit, contactEmail: e.target.value })}
                      placeholder="brand@domain.com"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 border-t border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0a1429] flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                disabled={isSavingQuickEdit}
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingQuickEdit}
                style={{ background: SIGNATURE_GRADIENT }}
                className="px-5 py-2 rounded-xl text-white text-xs font-semibold hover:brightness-110 shadow-lg shadow-purple-500/25 flex items-center gap-1.5 disabled:opacity-60 transition cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingQuickEdit ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {isModalOpen && editingKit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-900/45 dark:bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl max-h-[94vh] sm:max-h-[90vh] rounded-2xl sm:rounded-3xl bg-white dark:bg-[#081226] border border-purple-500/40 shadow-2xl flex flex-col overflow-hidden my-auto">

            {/* Modal Top Header showing both Business Name & User Name */}
            <div className="p-4 sm:p-6 border-b border-slate-200/80 dark:border-white/10 bg-gradient-to-r from-purple-50/90 dark:from-purple-950/40 via-slate-50 dark:via-[#0e172e] to-slate-100 dark:to-[#081226] flex items-start justify-between gap-3 shrink-0">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Branding</span>
                  <span className="text-slate-600">›</span>
                  <span className="text-purple-700 dark:text-purple-300 font-medium">Brand Kit</span>
                  <span className="bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/40 px-2 py-0.5 rounded-full text-[10px] tracking-wide uppercase font-medium">
                    CORE IDENTITY
                  </span>
                </div>
                <h2 className="text-lg sm:text-2xl text-slate-900 dark:text-white font-normal flex flex-wrap items-center gap-2">
                  <span className="truncate">{editingKit.businessName || 'New Brand Kit Studio'}</span>
                  {editingKit.userName && (
                    <span className="text-xs text-purple-700 dark:text-purple-300 bg-purple-500/15 border border-purple-500/30 px-2.5 py-0.5 rounded-full font-normal shrink-0">
                      User: {editingKit.userName}
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 sm:line-clamp-none">
                  Manage brand colors, logos, typography, slogans & business tone of voice.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveEditingKit}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300 transition cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>Save Draft</span>
                </button>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 sm:p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer"
                  title="Close Studio"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Stepper Header (1 Basics, 2 Logo Studio, 3 Brand Identity, 4 Audience & Model, 5 Review & Save) */}
            <div className="px-4 sm:px-6 pt-3 sm:pt-4 pb-2 border-b border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#0a1429] shrink-0">
              <div className="flex items-center justify-between text-xs mb-2.5 gap-2 flex-wrap">
                <span className="text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 uppercase tracking-wider">
                  BRAND KIT SETUP • Step {modalStep} of 5
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Completion: <strong className="text-purple-700 dark:text-purple-300 font-mono">{editingKit.stepsCompleted * 20}%</strong>
                  </span>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {editingKit.stepsCompleted} of 5
                  </span>
                </div>
              </div>

              {/* 5 Step Pills Tabs */}
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-2 scrollbar-none">
                {[
                  { step: 1, label: 'Basics', icon: Building2 },
                  { step: 2, label: 'Logo Studio', icon: Layers },
                  { step: 3, label: 'Brand Identity', icon: Palette },
                  { step: 4, label: 'Audience & Model', icon: Target },
                  { step: 5, label: 'Review & Save', icon: FileCheck },
                ].map((s) => {
                  const Icon = s.icon;
                  const isActive = modalStep === s.step;
                  const isCompleted = editingKit.stepsCompleted >= s.step;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setModalStep(s.step)}
                      className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs whitespace-nowrap transition cursor-pointer shrink-0 ${isActive
                          ? 'text-white font-semibold shadow-lg border border-purple-500/40'
                          : isCompleted
                            ? 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-white/10'
                            : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 border border-transparent'
                        }`}
                      style={
                        isActive
                          ? {
                            background: SIGNATURE_GRADIENT,
                          }
                          : undefined
                      }
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${isActive
                            ? 'bg-white text-purple-900'
                            : isCompleted
                              ? 'bg-purple-500/30 text-purple-700 dark:text-purple-200'
                              : 'bg-slate-100/80 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                          }`}
                      >
                        {s.step}
                      </span>
                      <span>{s.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Gradient Progress Bar */}
              <div className="w-full h-1.5 rounded-full bg-slate-100/80 dark:bg-white/10 mt-2.5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${modalStep * 20}%`,
                    background: SIGNATURE_GRADIENT,
                  }}
                />
              </div>
            </div>

            {/* Modal Body / Tab Contents */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6 overscroll-contain">

              {/* ---------------- STEP 1: BASICS ---------------- */}
              {modalStep === 1 && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base text-slate-900 dark:text-white font-normal">Business Basics</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Tell us about your brand and registered owner to customize AI-generated marketing content.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Business Name *</label>
                      <input
                        type="text"
                        value={editingKit.businessName}
                        onChange={(e) => setEditingKit({ ...editingKit, businessName: e.target.value })}
                        placeholder="e.g. Dmart.Com or Surat Vyapar Hub"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">User / Owner Name *</label>
                      <input
                        type="text"
                        value={editingKit.userName}
                        onChange={(e) => setEditingKit({ ...editingKit, userName: e.target.value })}
                        placeholder="e.g. Radhakishan Damani or Owner Name"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Legal / Trade Name</label>
                      <input
                        type="text"
                        value={editingKit.tradeName}
                        onChange={(e) => setEditingKit({ ...editingKit, tradeName: e.target.value })}
                        placeholder="e.g. Avenue Supermarts Ltd."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Industry Category</label>
                      <select
                        value={editingKit.industry}
                        onChange={(e) => setEditingKit({ ...editingKit, industry: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60 cursor-pointer"
                      >
                        {editingKit.industry &&
                          !INDUSTRIES.includes(editingKit.industry) && (
                            <option value={editingKit.industry} className="bg-white dark:bg-[#081226]">
                              {editingKit.industry}
                            </option>
                          )}
                        {INDUSTRIES.filter((i) => i !== 'All Industries').map((ind) => (
                          <option key={ind} value={ind} className="bg-white dark:bg-[#081226]">
                            {ind}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Social Handle / Instagram</label>
                      <input
                        type="text"
                        value={editingKit.socialHandle}
                        onChange={(e) => setEditingKit({ ...editingKit, socialHandle: e.target.value })}
                        placeholder="e.g. @dmart_india"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Official Website URL</label>
                      <input
                        type="text"
                        value={editingKit.website}
                        onChange={(e) => setEditingKit({ ...editingKit, website: e.target.value })}
                        placeholder="https://brandname.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Brand Tagline / Slogan</label>
                      <input
                        type="text"
                        value={editingKit.tagline}
                        onChange={(e) => setEditingKit({ ...editingKit, tagline: e.target.value })}
                        placeholder="e.g. Daily Savings, Maximum Value for Every Family"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Brand Story & Description</label>
                      <textarea
                        rows={3}
                        value={editingKit.description}
                        onChange={(e) => setEditingKit({ ...editingKit, description: e.target.value })}
                        placeholder="Describe what makes this brand unique, core products, and customer promise..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60 resize-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Support WhatsApp / Phone</label>
                      <input
                        type="text"
                        value={editingKit.contactPhone}
                        onChange={(e) => setEditingKit({ ...editingKit, contactPhone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Contact Email</label>
                      <input
                        type="email"
                        value={editingKit.contactEmail}
                        onChange={(e) => setEditingKit({ ...editingKit, contactEmail: e.target.value })}
                        placeholder="branding@brandname.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ---------------- STEP 2: LOGO STUDIO ---------------- */}
              {modalStep === 2 && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base text-slate-900 dark:text-white font-normal">Logo Studio</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Upload or specify logo assets used across AI image generators and festival greeting posts.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Primary Logo */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 space-y-3">
                      <span className="text-xs text-slate-700 dark:text-slate-300 block font-medium">Primary Logo (Full Color)</span>
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-2xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/15 overflow-hidden flex items-center justify-center shrink-0">
                          {editingKit.logoUrl ? (
                            <img src={editingKit.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                          ) : (
                            <Building2 className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                          )}
                        </div>
                        <div className="flex-1 space-y-2">
                          <input
                            type="text"
                            value={editingKit.logoUrl}
                            onChange={(e) => setEditingKit({ ...editingKit, logoUrl: e.target.value })}
                            placeholder="Logo Image URL"
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-purple-500/60"
                          />
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">Recommended: Transparent PNG, 512x512px or SVG</p>
                        </div>
                      </div>
                    </div>

                    {/* Dark Variant */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 space-y-3">
                      <span className="text-xs text-slate-700 dark:text-slate-300 block font-medium">Dark Mode Variant (Light on Dark)</span>
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-2xl bg-black border border-white/15 overflow-hidden flex items-center justify-center shrink-0">
                          <img src={editingKit.logoUrl} alt="Dark Logo" className="w-full h-full object-contain p-2" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Auto-rendered on dark posters
                          </span>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">Used on night-mode themes and social flyers</p>
                        </div>
                      </div>
                    </div>

                    {/* Watermark opacity */}
                    <div className="md:col-span-2 p-4 rounded-2xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 dark:text-slate-300">Social Flyer Watermark Opacity</span>
                        <span className="text-purple-700 dark:text-purple-300 font-mono">{editingKit.watermarkOpacity}%</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="80"
                        value={editingKit.watermarkOpacity}
                        onChange={(e) => setEditingKit({ ...editingKit, watermarkOpacity: Number(e.target.value) })}
                        className="w-full accent-purple-500 cursor-pointer"
                      />
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Controls subtle watermark overlay on festival cards and reel end-cards.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ---------------- STEP 3: BRAND IDENTITY (COLORS & TYPOGRAPHY) ---------------- */}
              {modalStep === 3 && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                      <Palette className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base text-slate-900 dark:text-white font-normal">Brand Identity & Color Studio</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Define the primary hex codes, typography pairings, and official tone of voice.
                      </p>
                    </div>
                  </div>

                  {/* Color Palette Grid */}
                  <div className="space-y-3">
                    <label className="text-xs text-slate-700 dark:text-slate-300 block font-medium">Core 5-Color Palette</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3">
                      {[
                        { key: 'primary', label: 'Primary Brand Color' },
                        { key: 'secondary', label: 'Secondary Color' },
                        { key: 'accent', label: 'Accent / Pop Color' },
                        { key: 'darkNeutral', label: 'Dark Neutral' },
                        { key: 'lightNeutral', label: 'Light Neutral' },
                      ].map((c) => {
                        const val = editingKit.colors[c.key as keyof typeof editingKit.colors];
                        return (
                          <div key={c.key} className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 space-y-1.5 sm:space-y-2">
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">{c.label}</span>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={val}
                                onChange={(e) =>
                                  setEditingKit({
                                    ...editingKit,
                                    colors: { ...editingKit.colors, [c.key]: e.target.value },
                                  })
                                }
                                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border-0 cursor-pointer bg-transparent shrink-0"
                              />
                              <input
                                type="text"
                                value={val}
                                onChange={(e) =>
                                  setEditingKit({
                                    ...editingKit,
                                    colors: { ...editingKit.colors, [c.key]: e.target.value },
                                  })
                                }
                                className="w-full px-2 py-1 rounded-lg bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white font-mono text-[10px] sm:text-[11px] focus:outline-none"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Typography & Tone */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Heading Typography</label>
                      <select
                        value={editingKit.typography.headingFont}
                        onChange={(e) =>
                          setEditingKit({
                            ...editingKit,
                            typography: { ...editingKit.typography, headingFont: e.target.value },
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none cursor-pointer"
                      >
                        {FONT_OPTIONS.map((f) => (
                          <option key={f} value={f} className="bg-white dark:bg-[#081226]">
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Body Typography</label>
                      <select
                        value={editingKit.typography.bodyFont}
                        onChange={(e) =>
                          setEditingKit({
                            ...editingKit,
                            typography: { ...editingKit.typography, bodyFont: e.target.value },
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none cursor-pointer"
                      >
                        {FONT_OPTIONS.map((f) => (
                          <option key={f} value={f} className="bg-white dark:bg-[#081226]">
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Brand Voice & Marketing Tone</label>
                      <select
                        value={editingKit.toneOfVoice}
                        onChange={(e) => setEditingKit({ ...editingKit, toneOfVoice: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none cursor-pointer"
                      >
                        {TONE_OPTIONS.map((t) => (
                          <option key={t} value={t} className="bg-white dark:bg-[#081226]">
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Slogans List */}
                  <div className="space-y-2">
                    <label className="text-xs text-slate-700 dark:text-slate-300 block font-medium">Approved Marketing Slogans</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Add new slogan or punchline..."
                        value={newSloganInput}
                        onChange={(e) => setNewSloganInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddSlogan()}
                        className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddSlogan}
                        className="px-3.5 py-2 rounded-xl bg-purple-600/30 text-purple-700 dark:text-purple-300 border border-purple-500/40 text-xs hover:bg-purple-600/50 transition cursor-pointer shrink-0"
                      >
                        Add Slogan
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-2">
                      {editingKit.slogans.map((s, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-full bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2"
                        >
                          <span>"{s}"</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSlogan(idx)}
                            className="text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ---------------- STEP 4: AUDIENCE & MODEL ---------------- */}
              {modalStep === 4 && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base text-slate-900 dark:text-white font-normal">Audience & Market Positioning</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Define target customer segments, regional languages, and market pricing tier.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Target Audience Segment</label>
                      <input
                        type="text"
                        value={editingKit.targetAudience}
                        onChange={(e) => setEditingKit({ ...editingKit, targetAudience: e.target.value })}
                        placeholder="e.g. Retail Customers, Homemakers, Families"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Primary Language Mode</label>
                      <input
                        type="text"
                        value={editingKit.language}
                        onChange={(e) => setEditingKit({ ...editingKit, language: e.target.value })}
                        placeholder="e.g. Hinglish (Hindi + English)"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Price & Value Positioning</label>
                      <input
                        type="text"
                        value={editingKit.pricePosition}
                        onChange={(e) => setEditingKit({ ...editingKit, pricePosition: e.target.value })}
                        placeholder="e.g. Budget / Mass Market Value"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Market Coverage / Geography</label>
                      <input
                        type="text"
                        value={editingKit.coverage}
                        onChange={(e) => setEditingKit({ ...editingKit, coverage: e.target.value })}
                        placeholder="e.g. Pan-India or State / Regional"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ---------------- STEP 5: REVIEW & SAVE ---------------- */}
              {modalStep === 5 && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <FileCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base text-slate-900 dark:text-white font-normal">Review & AI Generation Readiness</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Live preview of how your brand assets render inside DhandaGrow's AI Marketing Generator.
                      </p>
                    </div>
                  </div>

                  {/* Live Rendered Card Mockup */}
                  <div
                    className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-purple-500/20 dark:border-white/10 relative overflow-hidden shadow-xl shadow-purple-900/15 dark:shadow-2xl"
                    style={{
                      background: `linear-gradient(135deg, ${editingKit.colors.primary} 0%, #081226 60%, ${editingKit.colors.secondary} 100%)`
                    }}
                  >
                    <div className="relative z-10 flex flex-col-reverse sm:flex-row items-center sm:items-start justify-between gap-4 sm:gap-6 text-center sm:text-left">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] sm:text-xs text-white font-medium">
                          <Sparkles className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
                          <span>AI Marketing Engine Live Preview</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl md:text-3xl text-white font-bold tracking-tight break-words drop-shadow-xs">
                          {editingKit.businessName || 'Your Brand Name'}
                        </h2>
                        {editingKit.userName && (
                          <p className="text-xs text-purple-100/95 flex items-center gap-1.5 justify-center sm:justify-start">
                            <User className="w-3.5 h-3.5 text-purple-200 shrink-0" />
                            <span>Registered Owner: <strong className="text-white">{editingKit.userName}</strong></span>
                          </p>
                        )}
                        <p className="text-xs sm:text-sm text-white/90 max-w-md italic line-clamp-2">
                          "{editingKit.tagline || 'Your powerful brand slogan appears here.'}"
                        </p>
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2 pt-1 sm:pt-2">
                          <span className="px-2.5 py-1 rounded-lg bg-black/35 border border-white/15 text-[10px] sm:text-[11px] text-white font-mono">
                            Font: {editingKit.typography.headingFont}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-black/35 border border-white/15 text-[10px] sm:text-[11px] text-emerald-300 font-mono">
                            Tone: {editingKit.toneOfVoice.split(' ')[0]}
                          </span>
                        </div>
                      </div>

                      <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 p-2 shadow-2xl flex items-center justify-center shrink-0">
                        {editingKit.logoUrl ? (
                          <img src={editingKit.logoUrl} alt="Logo" className="w-full h-full object-cover rounded-xl" />
                        ) : (
                          <Building2 className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Summary Checklist */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                    <div className="p-3 sm:p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/5 space-y-1">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase">Logos & Media</span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Primary Logo Active
                      </span>
                    </div>

                    <div className="p-3 sm:p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/5 space-y-1">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase">Color Swatches</span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> 5 Hex Codes Verified
                      </span>
                    </div>

                    <div className="p-3 sm:p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/5 space-y-1">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase">AI Model Readiness</span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> 100% High Precision
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Bottom Navigation */}
            <div className="p-3.5 sm:p-5 border-t border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0a1429] flex items-center justify-between gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setModalStep((prev) => Math.max(1, prev - 1))}
                disabled={modalStep === 1}
                className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-slate-200/80 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/5 disabled:opacity-40 transition cursor-pointer"
              >
                Back
              </button>

              <div className="flex items-center gap-2">
                {modalStep < 5 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingKit((prev) =>
                        prev ? { ...prev, stepsCompleted: Math.max(prev.stepsCompleted, modalStep) } : null
                      );
                      setModalStep((prev) => Math.min(5, prev + 1));
                    }}
                    style={{
                      background: SIGNATURE_GRADIENT,
                    }}
                    className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-white text-xs hover:brightness-110 shadow-lg flex items-center gap-1.5 transition cursor-pointer font-medium"
                  >
                    <span>Next Step</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSaveEditingKit}
                    style={{
                      background: SIGNATURE_GRADIENT,
                    }}
                    className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-white text-xs font-medium hover:brightness-110 shadow-lg shadow-purple-500/30 flex items-center gap-2 transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Save & Deploy Brand Kit</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BrandKitManagementPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#081226] text-slate-900 dark:text-white p-8">Loading Brand Kit Studio...</div>}>
      <BrandKitContent />
    </Suspense>
  );
}
