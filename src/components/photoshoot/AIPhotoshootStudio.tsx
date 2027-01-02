'use client';
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { PaginationBar } from '@/components/PaginationBar';
import { usePathname } from 'next/navigation';
import {
  cachedAdminFetch,
  clearAdminFetchCache,
  peekAdminSnapshot,
  prefetchAdminFetch,
} from '@/lib/adminFetch';
import {
  Sparkles,
  Camera,
  User,
  Box,
  Upload,
  Wand2,
  MessageSquare,
  Image as ImageIcon,
  Folder,
  RotateCcw,
  Check,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Layers,
  Compass,
  X,
  Plus,
  Coffee,
  Utensils,
  Home,
  Gem,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sliders,
  Download,
  Eye,
  Trash2,
  Edit3,
  ExternalLink,
  Share2,
  Building2,
  Tag,
  Filter,
  Search,
  Zap,
  Clock,
  AlertCircle,
  MoreVertical
} from 'lucide-react';

function StudioThumb({
  src,
  alt,
  className = 'object-cover',
  fallbackClassName = 'w-4 h-4 text-purple-500/60 dark:text-purple-400/60',
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-purple-500/10 dark:bg-purple-900/20">
        <ImageIcon className={fallbackClassName} />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export type PhotoshootType = 'all' | 'avatar' | 'product';

export interface AIPhotoshootStudioProps {
  initialType?: PhotoshootType;
}

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

export interface ClientPhotoshootItem {
  id: string;
  businessName: string;
  userName: string;
  userAvatar?: string;
  productName: string;
  productCategory: string;
  productRawImage: string;
  photoshootType: 'avatar' | 'product';
  // Which model was selected
  selectedModelId: string;
  selectedModelName: string;
  selectedModelAvatar: string;
  modelPoseOrBackdrop: string;
  lightingOrEnvironment: string;
  aspectRatio: string;
  resolution: string;
  promptDirectives: string;
  renderedOutputImage: string;
  status: 'Completed' | 'Processing' | 'Pending Review';
  createdAt: string;
  creditsUsed: number;
}

// Available AI Models for Avatar Photoshoots
export const AVATAR_MODELS_LIST = [
  {
    id: 'priya_mumbai',
    name: 'Priya (Mumbai)',
    gender: 'Female',
    age: '24-28 yrs',
    style: 'Contemporary Fashion & Sarees',
    avatarImg: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&auto=format&fit=crop&q=80',
    tags: ['Silk Sarees', 'Indo-Western', 'Elegance']
  },
  {
    id: 'ananya_delhi',
    name: 'Ananya (Jaipur)',
    gender: 'Female',
    age: '22-26 yrs',
    style: 'Festive & Bridal Kundan',
    avatarImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    tags: ['Bridal', 'Temple Jewelry', 'Traditional']
  },
  {
    id: 'kabir_bangalore',
    name: 'Kabir (Bangalore)',
    gender: 'Male',
    age: '26-30 yrs',
    style: 'Executive & Designer Kurtas',
    avatarImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    tags: ['Formal Suits', 'Nehru Jackets', 'Modern']
  },
  {
    id: 'rohan_pune',
    name: 'Rohan (Pune)',
    gender: 'Male',
    age: '21-25 yrs',
    style: 'Streetwear & Casuals',
    avatarImg: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    tags: ['Sneakers', 'Streetwear', 'Athleisure']
  },
  {
    id: 'meera_kolkata',
    name: 'Meera (Kolkata)',
    gender: 'Female',
    age: '27-32 yrs',
    style: 'Luxury Jewelry & Handloom',
    avatarImg: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
    tags: ['Chanderi', 'Gold Chokers', 'Royal']
  },
  {
    id: 'vikram_ahmedabad',
    name: 'Vikram (Surat)',
    gender: 'Male',
    age: '30-36 yrs',
    style: 'Royal Sherwani & Ethnic Vyapar',
    avatarImg: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    tags: ['Sherwani', 'Brooches', 'Heritage']
  },
];

// Available 3D Product Styles
export const PRODUCT_STYLES_LIST = [
  {
    id: 'minimal_podium',
    name: 'Minimalist Studio Podium',
    category: 'Studio',
    avatarImg: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
    desc: 'Geometric cylinders with soft diffused shadows and clean monochrome aesthetic.'
  },
  {
    id: 'luxury_marble',
    name: 'Luxury Marble & Gold Trim',
    category: 'Luxury',
    avatarImg: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&auto=format&fit=crop&q=80',
    desc: 'Carrara Italian marble slab with warm brushed brass and subtle reflections.'
  },
  {
    id: 'nature_botanical',
    name: 'Botanical Garden & Sunlight',
    category: 'Organic',
    avatarImg: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=400&auto=format&fit=crop&q=80',
    desc: 'Natural dappled sunlight through tropical monstera leaves on textured stone.'
  },
  {
    id: 'cyberpunk_neon',
    name: 'Cyberpunk Neon Dark Acrylic',
    category: 'Tech',
    avatarImg: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&auto=format&fit=crop&q=80',
    desc: 'Vibrant neon edge glow, smoky atmospheric lighting and reflective black glass.'
  },
  {
    id: 'festive_indian',
    name: 'Festive Diwali & Marigold Setup',
    category: 'Festive',
    avatarImg: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=400&auto=format&fit=crop&q=80',
    desc: 'Golden brass thali, fresh marigold flowers and warm diya bokeh lights.'
  },
  {
    id: 'water_splash',
    name: 'Dynamic Water Splash & Ripples',
    category: 'Beverage & Beauty',
    avatarImg: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop&q=80',
    desc: 'High-speed frozen crystal droplets, liquid ripples and refreshing refraction.'
  },
];

const INITIAL_CLIENT_PHOTOSHOOTS: ClientPhotoshootItem[] = [
  {
    id: 'ps-101',
    businessName: 'Surat Textiles Hub',
    userName: 'Rajesh Patel',
    userAvatar: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=100&auto=format&fit=crop&q=80',
    productName: 'Royal Crimson Banarasi Saree',
    productCategory: 'Apparel & Clothing',
    productRawImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=80',
    photoshootType: 'avatar',
    selectedModelId: 'priya_mumbai',
    selectedModelName: 'Priya (Mumbai)',
    selectedModelAvatar: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&auto=format&fit=crop&q=80',
    modelPoseOrBackdrop: '3/4 Dynamic Fashion Angle',
    lightingOrEnvironment: 'Jaipur Heritage Royal Palace',
    aspectRatio: '9:16 Vertical',
    resolution: '4K Studio Master',
    promptDirectives: 'Hyper-realistic Banarasi silk drape, delicate gold zari reflection, soft daylight courtyard',
    renderedOutputImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80',
    status: 'Completed',
    createdAt: 'Today, 11:20 AM',
    creditsUsed: 5
  },
  {
    id: 'ps-102',
    businessName: 'PXORA Official',
    userName: 'Vikram Mehta',
    userAvatar: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=100&auto=format&fit=crop&q=80',
    productName: '24K Temple Gold Kundan Choker',
    productCategory: 'Jewellery',
    productRawImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&auto=format&fit=crop&q=80',
    photoshootType: 'avatar',
    selectedModelId: 'ananya_delhi',
    selectedModelName: 'Ananya (Jaipur)',
    selectedModelAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    modelPoseOrBackdrop: 'Bust / Close-up Elegance',
    lightingOrEnvironment: 'Royal Temple Golden Hour',
    aspectRatio: '4:5 Portrait',
    resolution: '4K Studio Master',
    promptDirectives: 'High jewelry commercial focus, crisp uncut diamond faceting, velvet emerald collar backdrop',
    renderedOutputImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80',
    status: 'Completed',
    createdAt: 'Today, 10:15 AM',
    creditsUsed: 5
  },
  {
    id: 'ps-103',
    businessName: 'Dmart.Com',
    userName: 'Radhakishan Damani',
    userAvatar: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&auto=format&fit=crop&q=80',
    productName: 'Artisan Organic Masala Chai Blend',
    productCategory: 'Food & Spices',
    productRawImage: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500&auto=format&fit=crop&q=80',
    photoshootType: 'product',
    selectedModelId: 'minimal_podium',
    selectedModelName: 'Minimalist Studio Podium',
    selectedModelAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
    modelPoseOrBackdrop: 'Eye-level 45° Hero Angle',
    lightingOrEnvironment: 'Softbox Diffused Studio Lighting',
    aspectRatio: '1:1 Square',
    resolution: '4K Studio Master',
    promptDirectives: 'Clean commercial catalog shot, geometric matte cylinder pedestal, scattered cinnamon sticks & cardamom',
    renderedOutputImage: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&auto=format&fit=crop&q=80',
    status: 'Completed',
    createdAt: 'Yesterday, 4:40 PM',
    creditsUsed: 5
  },
  {
    id: 'ps-104',
    businessName: 'Royal Confectionery',
    userName: 'Suresh Agrawal',
    userAvatar: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=100&auto=format&fit=crop&q=80',
    productName: 'Pure Desi Ghee Kaju Katli Gift Box',
    productCategory: 'Food & Spices',
    productRawImage: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop&q=80',
    photoshootType: 'product',
    selectedModelId: 'festive_indian',
    selectedModelName: 'Festive Diwali & Marigold Setup',
    selectedModelAvatar: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=400&auto=format&fit=crop&q=80',
    modelPoseOrBackdrop: 'Top-down 30° Festive Flatlay',
    lightingOrEnvironment: 'Warm Golden Hour Bokeh & Diyas',
    aspectRatio: '1:1 Square',
    resolution: '4K Studio Master',
    promptDirectives: 'Silver foil edible vark sheen, brass diya reflections, fresh marigold garland border',
    renderedOutputImage: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=800&auto=format&fit=crop&q=80',
    status: 'Completed',
    createdAt: 'Yesterday, 2:10 PM',
    creditsUsed: 5
  },
  {
    id: 'ps-105',
    businessName: 'Surat Textiles Hub',
    userName: 'Rajesh Patel',
    userAvatar: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=100&auto=format&fit=crop&q=80',
    productName: 'Hand-Embroidered Raw Silk Sherwani',
    productCategory: 'Apparel & Clothing',
    productRawImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500&auto=format&fit=crop&q=80',
    photoshootType: 'avatar',
    selectedModelId: 'vikram_ahmedabad',
    selectedModelName: 'Vikram (Surat)',
    selectedModelAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    modelPoseOrBackdrop: 'Front Confident Standing',
    lightingOrEnvironment: 'Udaipur Lake Palace Terrace',
    aspectRatio: '9:16 Vertical',
    resolution: '4K Studio Master',
    promptDirectives: 'Royal groom sherwani look, emerald brooch highlight, high dynamic range sunset over Pichola lake',
    renderedOutputImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80',
    status: 'Processing',
    createdAt: '1 hour ago',
    creditsUsed: 5
  },
  {
    id: 'ps-106',
    businessName: 'PXORA Official',
    userName: 'Vikram Mehta',
    userAvatar: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=100&auto=format&fit=crop&q=80',
    productName: 'Hydrating Rose Serum 50ml Dropper',
    productCategory: 'Cosmetics & Beauty',
    productRawImage: 'https://images.unsplash.com/photo-1608248597359-009765790c88?w=500&auto=format&fit=crop&q=80',
    photoshootType: 'product',
    selectedModelId: 'water_splash',
    selectedModelName: 'Dynamic Water Splash & Ripples',
    selectedModelAvatar: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop&q=80',
    modelPoseOrBackdrop: 'Front Centered Floating',
    lightingOrEnvironment: 'High-speed Freeze Flash & Liquid Refraction',
    aspectRatio: '1:1 Square',
    resolution: '4K Studio Master',
    promptDirectives: 'Crystal-clear glass dropper, frozen water droplets around amber bottle, fresh pink rose petals floating',
    renderedOutputImage: 'https://images.unsplash.com/photo-1608248597359-009765790c88?w=800&auto=format&fit=crop&q=80',
    status: 'Completed',
    createdAt: '2 days ago',
    creditsUsed: 5
  },
  {
    id: 'ps-107',
    businessName: 'Urban Step Footwear',
    userName: 'Neha Gupta',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    productName: 'Retro High-Top Streetwear Sneakers',
    productCategory: 'Footwear & Bags',
    productRawImage: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=500&auto=format&fit=crop&q=80',
    photoshootType: 'avatar',
    selectedModelId: 'rohan_pune',
    selectedModelName: 'Rohan (Pune)',
    selectedModelAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    modelPoseOrBackdrop: 'Runway Walking Motion',
    lightingOrEnvironment: 'Mumbai Bandra Street Art Alley',
    aspectRatio: '9:16 Vertical',
    resolution: '4K Studio Master',
    promptDirectives: 'Low angle sneaker hero shot, asphalt texture, neon spray paint background bokeh, energetic stride',
    renderedOutputImage: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&auto=format&fit=crop&q=80',
    status: 'Completed',
    createdAt: '3 days ago',
    creditsUsed: 5
  },
  {
    id: 'ps-108',
    businessName: 'Modern Living Store',
    userName: 'Amit Sharma',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    productName: 'Italian Leather Handbag',
    productCategory: 'Footwear & Bags',
    productRawImage: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&fit=crop&q=80',
    photoshootType: 'avatar',
    selectedModelId: 'meera_kolkata',
    selectedModelName: 'Meera (Kolkata)',
    selectedModelAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
    modelPoseOrBackdrop: 'Arm Shoulder Hold & Confident Stride',
    lightingOrEnvironment: 'Modern Glass Penthouse Interior',
    aspectRatio: '4:5 Portrait',
    resolution: '4K Studio Master',
    promptDirectives: 'High luxury leather grain texture, natural sunlit architectural lines, tailored beige trousers',
    renderedOutputImage: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&fit=crop&q=80',
    status: 'Pending Review',
    createdAt: '3 days ago',
    creditsUsed: 5
  }
];

export function AIPhotoshootStudio({ initialType = 'all' }: AIPhotoshootStudioProps) {
  const [items, setItems] = useState<ClientPhotoshootItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'requests' | 'models'>(
    initialType === 'avatar' ? 'requests' : 'requests'
  );
  const pathname = usePathname();
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<PhotoshootType>(initialType);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [businessFilter, setBusinessFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  useEffect(() => {
    if (pathname === '/dashboard/photoshoot/avatar') {
      setSelectedTypeFilter('avatar');
    } else if (pathname === '/dashboard/photoshoot/product') {
      setSelectedTypeFilter('product');
    } else if (pathname === '/dashboard/photoshoot') {
      setSelectedTypeFilter('all');
    } else {
      setSelectedTypeFilter(initialType);
    }
  }, [pathname, initialType]);

  // Edit State
  const [editingItem, setEditingItem] = useState<ClientPhotoshootItem | null>(null);
  const [avatarModels, setAvatarModels] = useState(AVATAR_MODELS_LIST);
  const [editingModel, setEditingModel] = useState<(typeof AVATAR_MODELS_LIST)[number] | null>(null);
  const [modelTagsInput, setModelTagsInput] = useState('');

  // View / Full Inspection State
  const [viewingItem, setViewingItem] = useState<ClientPhotoshootItem | null>(null);

  // Delete Confirm State
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [totalItems, setTotalItems] = useState(0);
  const [apiStats, setApiStats] = useState<{
    totalSessions: number;
    avatarCount: number;
    productCount: number;
    completedCount: number;
  } | null>(null);
  const [apiBusinesses, setApiBusinesses] = useState<string[]>([]);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);
  const PAGE_SIZE = 8;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTypeFilter, businessFilter, statusFilter, debouncedSearch]);

  const loadPhotoshootData = useCallback(
    async (forceRefresh = false) => {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });
      if (selectedTypeFilter !== 'all') params.set('photoshoot_type', selectedTypeFilter);
      if (businessFilter !== 'All') params.set('business', businessFilter);
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);

      const url = `/api/admin/photoshoot?${params.toString()}`;
      if (!forceRefresh) {
        const snap = peekAdminSnapshot<{
          items?: any[];
          models?: any[];
          businesses?: string[];
          stats?: any;
          total?: number;
        }>(url, 5 * 60 * 1000);
        if (snap && Array.isArray(snap.items)) {
          setItems(snap.items);
          setTotalItems(typeof snap.total === 'number' ? snap.total : snap.items.length);
          if (snap.stats) setApiStats(snap.stats);
          if (Array.isArray(snap.businesses)) setApiBusinesses(snap.businesses);
          if (Array.isArray(snap.models) && snap.models.length > 0) setAvatarModels(snap.models);
          setLoading(false);
        } else {
          setLoading(true);
        }
      } else {
        clearAdminFetchCache('/api/admin/photoshoot');
      }

      try {
        const data = await cachedAdminFetch<{
          items?: any[];
          models?: any[];
          businesses?: string[];
          stats?: any;
          total?: number;
        }>(url, 15000, { forceRefresh });
        if (!data) return;
        if (Array.isArray(data.items)) {
          setItems(data.items);
          const tot = typeof data.total === 'number' ? data.total : data.items.length;
          setTotalItems(tot);
          if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
            const nextParams = new URLSearchParams(params);
            nextParams.set('page', String(currentPage + 1));
            prefetchAdminFetch(`/api/admin/photoshoot?${nextParams.toString()}`, 15000);
          }
        }
        if (data.stats) setApiStats(data.stats);
        if (Array.isArray(data.businesses)) setApiBusinesses(data.businesses);
        if (Array.isArray(data.models) && data.models.length > 0) setAvatarModels(data.models);
      } catch {
        // ignore network error
      } finally {
        setLoading(false);
      }
    },
    [currentPage, selectedTypeFilter, businessFilter, statusFilter, debouncedSearch]
  );

  useEffect(() => {
    void loadPhotoshootData(refreshTick > 0);
  }, [loadPhotoshootData, refreshTick]);

  // Server-paginated List
  const filteredItems = items;

  // Unique businesses
  const allBusinesses = useMemo(() => {
    if (apiBusinesses.length > 0) return apiBusinesses;
    return Array.from(new Set(items.map((i) => i.businessName)));
  }, [apiBusinesses, items]);

  // KPI calculations from full MongoDB stats (fallback to current items)
  const totalCount = apiStats?.totalSessions ?? totalItems;
  const avatarCount = apiStats?.avatarCount ?? items.filter((i) => i.photoshootType === 'avatar').length;
  const productCount = apiStats?.productCount ?? items.filter((i) => i.photoshootType === 'product').length;
  const completedCount = apiStats?.completedCount ?? items.filter((i) => i.status === 'Completed').length;

  // Handle Save Edit
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      await fetch('/api/admin/photoshoot', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'session',
          id: editingItem.id,
          productName: editingItem.productName,
          status: editingItem.status,
          promptDirectives: editingItem.promptDirectives,
          selectedModelId: editingItem.selectedModelId,
        }),
      });
    } catch {
      // optimistic fallback
    }

    clearAdminFetchCache('/api/admin/photoshoot');
    setItems((prev) =>
      prev.map((item) => (item.id === editingItem.id ? { ...editingItem } : item))
    );
    setToastMessage(`Updated photoshoot "${editingItem.productName}" & AI Model "${editingItem.selectedModelName}" successfully.`);
    setEditingItem(null);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveModelEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingModel) return;

    const parsedTags = modelTagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const updatedModel = {
      ...editingModel,
      tags: parsedTags.length > 0 ? parsedTags : editingModel.tags
    };

    try {
      await fetch('/api/admin/photoshoot', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'model', ...updatedModel }),
      });
    } catch {
      // optimistic fallback
    }

    clearAdminFetchCache('/api/admin/photoshoot');
    setAvatarModels((prev) =>
      prev.map((m) => (m.id === updatedModel.id ? updatedModel : m))
    );
    setItems((prev) =>
      prev.map((item) =>
        item.selectedModelId === updatedModel.id
          ? {
              ...item,
              selectedModelName: updatedModel.name,
              selectedModelAvatar: updatedModel.avatarImg
            }
          : item
      )
    );
    setToastMessage(`Updated AI Model "${updatedModel.name}" successfully.`);
    setEditingModel(null);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handle Delete
  const handleDeleteItem = async (id: string) => {
    const itemToDelete = items.find((i) => i.id === id);
    try {
      await fetch(`/api/admin/photoshoot?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // optimistic fallback
    }
    clearAdminFetchCache('/api/admin/photoshoot');
    setItems((prev) => prev.filter((i) => i.id !== id));
    setDeletingId(null);
    setToastMessage(`Deleted photoshoot session for "${itemToDelete?.productName || 'product'}".`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const [openActionMenu, setOpenActionMenu] = useState<{
    item: ClientPhotoshootItem;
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

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = items;

  return (
    <div className="space-y-3.5 sm:space-y-4 max-w-7xl mx-auto pb-10 font-roboto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-white dark:bg-[#0f1d3a] border border-purple-500/50 text-slate-900 dark:text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span >{toastMessage}</span>
        </div>
      )}

      {/* Top Hero Header Banner - Sleek, Compact, Zero Clipping Full Width */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-50/90 dark:from-purple-950/40 via-slate-50 dark:via-[#0e172e] to-slate-100 dark:to-[#081226] border border-purple-500/35 px-4 sm:px-5 py-3 sm:py-3.5 shadow-[0_0_30px_rgba(125,54,250,0.15)] space-y-2.5">
        {/* Ambient Glow */}
        <div className="absolute top-0 right-1/4 w-[300px] h-[150px] bg-purple-600/[0.08] rounded-full blur-[80px] pointer-events-none -z-10" />

        {/* Row 1: Full-Width Breadcrumbs & Status Tag (Zero clipping, full banner clearance) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-slate-500 dark:text-slate-400 font-normal shrink-0">AI Avatar &amp; Try-On</span>
            <span className="text-slate-600 shrink-0">›</span>
            <span className="inline-flex items-center gap-1.5 text-purple-700 dark:text-purple-300 font-medium truncate">
              <Camera className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Avatar &amp; Virtual Try-On Management</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/40 font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            SU AI Control Hub
          </span>
        </div>

        {/* Row 2: Title & Subtitle on Left, Controls on Right */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          {/* Left Text / Info Block */}
          <div className="space-y-0.5 min-w-0">
            {/* Title */}
            <h1 className="text-lg sm:text-xl lg:text-2xl text-slate-900 dark:text-white font-bold tracking-tight">
              AI Avatar &amp; Try-On Management
            </h1>

            {/* Subtitle - no truncation mid-word */}
            <p className="text-slate-700 dark:text-slate-300 text-xs max-w-xl font-normal leading-relaxed mt-0.5">
              Monitor AI Avatar &amp; Virtual Try-On sessions, see assigned AI models, edit assignments and manage renders.
            </p>
          </div>

          {/* Right Controls: Studio Switcher + Models Library + Reset */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 w-full lg:w-auto shrink-0 pt-1 lg:pt-0">
            {/* Studio Switcher Buttons */}
            <div className="flex items-center bg-white dark:bg-[#060c18] border border-purple-500/30 rounded-xl p-0.5 overflow-x-auto purple-scrollbar max-w-full shrink-0 shadow-inner">
              {[
                {
                  href: '/dashboard/photoshoot/avatar',
                  label: 'AI Avatar',
                  Icon: User,
                  iconColor: 'text-purple-700 dark:text-purple-300',
                  active:
                    pathname === '/dashboard/photoshoot/avatar' ||
                    (selectedTypeFilter === 'avatar' && pathname !== '/dashboard/photoshoot'),
                },
                {
                  href: '/dashboard/photoshoot/product',
                  label: 'Virtual Try-On',
                  Icon: Box,
                  iconColor: 'text-pink-700 dark:text-pink-300',
                  active:
                    pathname === '/dashboard/photoshoot/product' ||
                    (selectedTypeFilter === 'product' && pathname !== '/dashboard/photoshoot'),
                },
                {
                  href: '/dashboard/photoshoot',
                  label: 'All Studios',
                  Icon: Camera,
                  iconColor: 'text-emerald-700 dark:text-emerald-300',
                  active: pathname === '/dashboard/photoshoot' && selectedTypeFilter === 'all',
                },
              ].map(({ href, label, Icon, iconColor, active }) => (
                <Link
                  key={href}
                  href={href}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap font-medium flex-1 sm:flex-initial ${
                    active
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm shadow-purple-900/50 border border-purple-400/40'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : iconColor}`} />
                  <span>{label}</span>
                </Link>
              ))}
            </div>

            {/* Action buttons on mobile */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Models Library CTA */}
              <button
                onClick={() => {
                  setActiveTab('models');
                  setToastMessage('Switched to Virtual Models & 3D Backdrops Library.');
                  setTimeout(() => setToastMessage(null), 2500);
                }}
                className="flex-1 sm:flex-initial justify-center px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/35 hover:border-purple-400/60 text-purple-700 dark:text-purple-200 hover:text-slate-900 dark:hover:text-white text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap font-medium shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                <span>Models Library</span>
              </button>

              {/* Refresh & Reset Button */}
              <button
                onClick={() => {
                  setSearchQuery('');
                  setBusinessFilter('All');
                  setStatusFilter('All');
                  setSelectedTypeFilter(initialType);
                  setRefreshTick((t) => t + 1);
                  setToastMessage('Refreshing live photoshoot & avatar data...');
                  setTimeout(() => setToastMessage(null), 2000);
                }}
                className="p-1.5 rounded-xl bg-white dark:bg-[#060c18] hover:bg-slate-100/80 dark:hover:bg-white/[0.08] border border-purple-500/30 hover:border-purple-400/50 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs transition cursor-pointer shrink-0 shadow-sm"
                title="Refresh Live Data & Reset Filters"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards: Compact Height, Clean Glowing Theme Accents */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 w-full">
        {/* KPI 1 */}
        <div className="rounded-xl bg-gradient-to-br from-white dark:from-[#121c3b]/90 via-slate-50 dark:via-[#0a152e] to-slate-100 dark:to-[#081226] border border-purple-500/40 border-t-2 border-t-purple-400 shadow-md py-2.5 px-3.5 sm:py-3 sm:px-4 flex items-center justify-between group hover:border-purple-400/90 transition-all">
          <div className="min-w-0">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider block truncate">
              Total Client Shoots
            </span>
            <span className="text-xl sm:text-2xl text-slate-900 dark:text-white font-mono font-bold block tracking-tight my-0.5">
              {totalCount}
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium block flex items-center gap-1 truncate">
              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              {completedCount} Completed 4K
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-700 dark:text-purple-300 shrink-0 group-hover:scale-105 transition-transform">
            <Camera className="w-4 h-4" />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="rounded-xl bg-gradient-to-br from-white dark:from-[#0c2438]/90 via-slate-50 dark:via-[#0a172e] to-slate-100 dark:to-[#081226] border border-cyan-500/40 border-t-2 border-t-cyan-400 shadow-md py-2.5 px-3.5 sm:py-3 sm:px-4 flex items-center justify-between group hover:border-cyan-400/90 transition-all">
          <div className="min-w-0">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider block truncate">
              AI Avatar Shoots
            </span>
            <span className="text-xl sm:text-2xl text-slate-900 dark:text-white font-mono font-bold block tracking-tight my-0.5">
              {avatarCount}
            </span>
            <span className="text-[10px] text-cyan-700 dark:text-cyan-300 font-medium block truncate">
              Apparel & Jewelry
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-700 dark:text-cyan-300 shrink-0 group-hover:scale-105 transition-transform">
            <User className="w-4 h-4" />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="rounded-xl bg-gradient-to-br from-white dark:from-[#251325]/90 via-slate-50 dark:via-[#0d142b] to-slate-100 dark:to-[#081226] border border-pink-500/40 border-t-2 border-t-pink-400 shadow-md py-2.5 px-3.5 sm:py-3 sm:px-4 flex items-center justify-between group hover:border-pink-400/90 transition-all">
          <div className="min-w-0">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider block truncate">
              Virtual Try-On Shoots
            </span>
            <span className="text-xl sm:text-2xl text-slate-900 dark:text-white font-mono font-bold block tracking-tight my-0.5">
              {productCount}
            </span>
            <span className="text-[10px] text-pink-700 dark:text-pink-300 font-medium block truncate">
              Pedestals & Backdrops
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-700 dark:text-pink-300 shrink-0 group-hover:scale-105 transition-transform">
            <Box className="w-4 h-4" />
          </div>
        </div>

        {/* KPI 4 */}
        <div className="rounded-xl bg-gradient-to-br from-white dark:from-[#122424]/90 via-slate-50 dark:via-[#0a1b24] to-slate-100 dark:to-[#081226] border border-emerald-500/40 border-t-2 border-t-emerald-400 shadow-md py-2.5 px-3.5 sm:py-3 sm:px-4 flex items-center justify-between group hover:border-emerald-400/90 transition-all">
          <div className="min-w-0">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider block truncate">
              Virtual Models Library
            </span>
            <span className="text-xl sm:text-2xl text-slate-900 dark:text-white font-mono font-bold block tracking-tight my-0.5">
              {avatarModels.length + PRODUCT_STYLES_LIST.length}
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium block flex items-center gap-1 truncate">
              <Sparkles className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              100% Active in Engine
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0 group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto purple-scrollbar pb-1.5 border-b border-purple-500/25">
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl text-xs flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'requests'
              ? 'border-purple-400 text-slate-900 dark:text-white font-medium bg-purple-500/10'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          <Camera className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <span>Client Products & Model Selections ({totalItems})</span>
        </button>

        <button
          onClick={() => setActiveTab('models')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl text-xs flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'models'
              ? 'border-purple-400 text-slate-900 dark:text-white font-medium bg-purple-500/10'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          <User className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <span>AI Avatar & Product Models Library ({avatarModels.length + PRODUCT_STYLES_LIST.length})</span>
        </button>
      </div>

      {/* TAB 1: Client Products & Selected AI Models */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {/* Search, Filter & Quick Type Pills */}
          <div className="rounded-xl sm:rounded-2xl bg-white dark:bg-[#0a1329] border border-purple-500/30 p-3 sm:p-3.5 shadow-lg flex flex-col 2xl:flex-row items-stretch 2xl:items-center justify-between gap-3 sm:gap-3.5">
            {/* Search Input */}
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-purple-600 dark:text-purple-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search product, client, user, or selected AI model..."
                className="w-full bg-white dark:bg-[#081226] border border-purple-500/30 rounded-xl sm:rounded-2xl pl-11 pr-10 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-purple-400 shadow-inner transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter controls in a responsive wrapping row */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full 2xl:w-auto min-w-0">
              {/* Type pills with 1-click page routing */}
              <div className="flex flex-wrap sm:flex-nowrap items-center bg-white dark:bg-[#081226] border border-purple-500/30 rounded-xl sm:rounded-2xl p-1 w-full sm:w-auto min-w-0 shadow-inner">
                {(['all', 'avatar', 'product'] as const).map((type) => {
                  const isSelected = selectedTypeFilter === type;
                  const targetHref =
                    type === 'all'
                      ? '/dashboard/photoshoot'
                      : type === 'avatar'
                        ? '/dashboard/photoshoot/avatar'
                        : '/dashboard/photoshoot/product';

                  return (
                    <Link
                      key={type}
                      href={targetHref}
                      onClick={() => setSelectedTypeFilter(type)}
                      className={`flex-1 sm:flex-initial text-center whitespace-nowrap px-3 sm:px-3.5 py-2 rounded-xl text-xs transition cursor-pointer ${isSelected
                          ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-500/30'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                    >
                      <span>
                        {type === 'all' ? 'All Shoots' : type === 'avatar' ? 'AI Avatar' : 'Virtual Try-On'}
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Business filter */}
              <div className="relative flex-1 sm:flex-initial min-w-[140px] sm:max-w-[200px]">
                <select
                  value={businessFilter}
                  onChange={(e) => setBusinessFilter(e.target.value)}
                  className="w-full truncate appearance-none bg-white dark:bg-[#081226] border border-purple-500/30 hover:border-purple-400/50 text-slate-800 dark:text-slate-200 text-xs px-3.5 py-2 sm:py-2.5 pr-8 rounded-xl sm:rounded-2xl focus:outline-none focus:border-purple-400 shadow-inner transition cursor-pointer"
                >
                  <option value="All">All Businesses</option>
                  {allBusinesses.map((b) => (
                    <option key={b} value={b} className="bg-white dark:bg-[#081226] text-slate-900 dark:text-white">
                      {b}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Status filter */}
              <div className="relative flex-1 sm:flex-initial min-w-[120px]">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full appearance-none bg-white dark:bg-[#081226] border border-purple-500/30 hover:border-purple-400/50 text-slate-800 dark:text-slate-200 text-xs px-3.5 py-2 sm:py-2.5 pr-8 rounded-xl sm:rounded-2xl focus:outline-none focus:border-purple-400 shadow-inner transition cursor-pointer"
                >
                  <option value="All">All Status</option>
                  <option value="Completed">Completed</option>
                  <option value="Processing">Processing</option>
                  <option value="Pending Review">Pending Review</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Client Products & Model Selections (Mobile Cards < md + Desktop/Tablet Table >= md) */}
          <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#081226] border border-purple-500/35 overflow-hidden shadow-xl min-w-0">
            {/* Mobile Card View (< md) */}
            <div className="md:hidden divide-y divide-slate-200 dark:divide-white/[0.06]">
              {paginatedItems.length === 0 ? (
                <div className="py-10 px-4 text-center text-slate-500 dark:text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <AlertCircle className="w-7 h-7 text-slate-500" />
                    <span className="text-xs">No photoshoot sessions matched your search filters.</span>
                  </div>
                </div>
              ) : (
                paginatedItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setViewingItem(item)}
                    className="p-3.5 sm:p-4 space-y-2.5 hover:bg-slate-100/80 dark:hover:bg-purple-950/20 transition-colors cursor-pointer text-xs"
                  >
                    <div className="flex items-start justify-between gap-2.5 min-w-0">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#060c18]">
                          <StudioThumb src={item.productRawImage} alt={item.productName} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-slate-900 dark:text-white font-semibold block leading-snug line-clamp-2">
                            {item.productName}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate mt-0.5">
                            {item.businessName} • {item.userName}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-purple-500/40 bg-white dark:bg-[#060c18] shrink-0">
                          <StudioThumb src={item.renderedOutputImage} alt="Output" />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (openActionMenu?.item.id === item.id) {
                              setOpenActionMenu(null);
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            const menuWidth = 180;
                            const openUp = window.innerHeight - rect.bottom < 160;
                            setOpenActionMenu({
                              item,
                              top: openUp ? rect.top - 6 : rect.bottom + 6,
                              left: Math.max(
                                8,
                                Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
                              ),
                              openUp,
                            });
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 cursor-pointer"
                          aria-label={`Actions for ${item.productName}`}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-[10px] font-medium text-purple-700 dark:text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-full truncate max-w-[120px]">
                          {item.productCategory}
                        </span>
                        <span className="text-[11px] text-slate-700 dark:text-slate-300 truncate max-w-[130px]">
                          {item.selectedModelName}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${
                          item.status === 'Completed'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                            : item.status === 'Processing'
                            ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/40'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                        <span>{item.status}</span>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="hidden md:block overflow-x-auto lg:overflow-x-visible purple-scrollbar">
              <table className="w-full min-w-[760px] lg:min-w-0 lg:table-fixed text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-50/90 dark:bg-[#060c18]/60 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    <th className="py-3.5 pl-4 pr-2.5 whitespace-nowrap">Product</th>
                    <th className="py-3.5 px-2.5 w-[15%] whitespace-nowrap">Client / User</th>
                    <th className="py-3.5 px-2.5 whitespace-nowrap">Selected AI Model</th>
                    <th className="py-3.5 px-2.5 w-[16%] whitespace-nowrap">Pose &amp; Lighting</th>
                    <th className="py-3.5 px-2.5 w-[68px] whitespace-nowrap">Output</th>
                    <th className="py-3.5 px-2.5 w-[124px] whitespace-nowrap">Status</th>
                    <th className="py-3.5 pl-2 pr-4 w-[84px] text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                  {paginatedItems.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setViewingItem(item)}
                      className="hover:bg-slate-100/80 dark:hover:bg-purple-950/20 transition-colors cursor-pointer group"
                    >
                      {/* Product & Category */}
                      <td className="py-3 pl-4 pr-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#060c18]">
                            <StudioThumb src={item.productRawImage} alt={item.productName} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-slate-900 dark:text-white font-semibold block truncate group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                              {item.productName}
                            </span>
                            <span className="text-[10px] font-medium text-purple-700 dark:text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-full inline-block max-w-full truncate mt-0.5">
                              {item.productCategory}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Client / User */}
                      <td className="py-3 px-3">
                        <div className="space-y-0.5 min-w-0">
                          <span className="text-slate-800 dark:text-slate-200 font-semibold block truncate">
                            {item.businessName}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-normal block truncate">
                            User: {item.userName}
                          </span>
                        </div>
                      </td>

                      {/* Selected AI Model */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 border border-purple-500/50 shadow-sm">
                            <StudioThumb
                              src={item.selectedModelAvatar}
                              alt={item.selectedModelName}
                              fallbackClassName="w-3.5 h-3.5 text-purple-500/60 dark:text-purple-400/60"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-slate-900 dark:text-white font-semibold truncate">
                                {item.selectedModelName}
                              </span>
                              <span className="text-[9px] font-semibold bg-purple-500/20 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded uppercase shrink-0">
                                {item.photoshootType}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal block truncate">
                              ID: {item.selectedModelId}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Pose & Environment */}
                      <td className="py-3 px-3">
                        <span className="text-slate-700 dark:text-slate-300 font-medium block truncate">
                          {item.modelPoseOrBackdrop}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal block truncate">
                          {item.lightingOrEnvironment}
                        </span>
                      </td>

                      {/* Output Preview */}
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewingItem(item);
                          }}
                          aria-label={`View details for ${item.productName}`}
                          className="relative w-10 h-10 rounded-xl overflow-hidden border border-purple-500/40 bg-white dark:bg-[#060c18] group-hover:scale-105 transition shadow-sm cursor-pointer block"
                        >
                          <StudioThumb src={item.renderedOutputImage} alt="Output" />
                          <div className="absolute inset-0 bg-black/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                            <Eye className="w-3.5 h-3.5 text-white" />
                          </div>
                        </button>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap ${item.status === 'Completed'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                              : item.status === 'Processing'
                                ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/40 animate-pulse'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                            }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                          <span>{item.status}</span>
                        </span>
                      </td>

                      {/* Admin Actions: 3-dot dropdown trigger */}
                      <td className="py-3 pl-2 pr-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (openActionMenu?.item.id === item.id) {
                              setOpenActionMenu(null);
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            const menuWidth = 180;
                            const openUp = window.innerHeight - rect.bottom < 160;
                            setOpenActionMenu({
                              item,
                              top: openUp ? rect.top - 6 : rect.bottom + 6,
                              left: Math.max(
                                8,
                                Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
                              ),
                              openUp,
                            });
                          }}
                          className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-purple-500/15 hover:border-purple-500/40 text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-white transition cursor-pointer inline-flex items-center justify-center"
                          aria-label={`Actions for ${item.productName}`}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredItems.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500 dark:text-slate-400">
                        <div className="flex flex-col items-center justify-center space-y-2">
                          <AlertCircle className="w-8 h-8 text-slate-500" />
                          <span  className="text-sm">
                            No photoshoot sessions matched your search filters.
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* 8-per-page Pagination Bar */}
            {!loading && (
              <PaginationBar
                currentPage={safePage}
                totalItems={totalItems}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
                itemLabel="sessions"
                variant="inline"
                className="border-slate-200/80 dark:border-white/[0.06] bg-slate-100/80 dark:bg-white/[0.01]"
              />
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AI Avatar Models & Product Styles Library */}
      {activeTab === 'models' && (
        <div className="space-y-6">
          <div className="space-y-1">
            <h2  className="text-lg text-slate-900 dark:text-white font-normal flex items-center gap-2">
              <User className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Indian Virtual AI Models (Avatar Studio)
            </h2>
            <p  className="text-xs text-slate-500 dark:text-slate-400 font-normal">
              These models are selectable by client merchants for apparel, jewelry, and ethnic photoshoot campaigns.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {avatarModels.map((model) => (
              <div
                key={model.id}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#081226]/90 p-4 space-y-3 shadow-md hover:border-purple-500/40 transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-purple-500/30">
                    <Image
                      src={model.avatarImg}
                      alt={model.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span  className="text-sm text-slate-900 dark:text-white font-normal truncate">
                        {model.name}
                      </span>
                      <span className="text-[10px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 px-2 py-0.2 rounded-full">
                        Active
                      </span>
                    </div>
                    <span  className="text-xs text-purple-700 dark:text-purple-300 font-normal block truncate">
                      {model.style}
                    </span>
                    <span  className="text-[11px] text-slate-500 dark:text-slate-400 font-normal block">
                      {model.gender} • {model.age}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {model.tags.map((t) => (
                    <span key={t} className="text-[10px] bg-slate-100/80 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
                  <span  className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                    Model ID: {model.id}
                  </span>
                  <button
                    onClick={() => {
                      setEditingModel({ ...model });
                      setModelTagsInput(model.tags.join(', '));
                    }}
                    className="text-xs text-purple-700 dark:text-purple-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span >Edit Model</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1 pt-4">
            <h2  className="text-lg text-slate-900 dark:text-white font-normal flex items-center gap-2">
              <Box className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Commercial 3D Product Backdrops & Pedestals
            </h2>
            <p  className="text-xs text-slate-500 dark:text-slate-400 font-normal">
              Commercial studio scenes calibrated for e-commerce, packshots, and commercial advertising.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PRODUCT_STYLES_LIST.map((style) => (
              <div
                key={style.id}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#081226]/90 overflow-hidden shadow-md hover:border-purple-500/40 transition"
              >
                <div className="relative aspect-video w-full">
                  <Image
                    src={style.avatarImg}
                    alt={style.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 text-[10px] font-semibold bg-white/95 dark:bg-[#081226]/90 text-purple-700 dark:text-purple-300 px-2.5 py-0.5 rounded-full border border-purple-500/35 shadow-sm backdrop-blur-sm">
                    {style.category}
                  </span>
                  <span className="absolute top-2.5 right-2.5 text-[10px] font-semibold bg-emerald-50/95 dark:bg-[#081226]/90 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-full shadow-sm backdrop-blur-sm">
                    Active
                  </span>
                </div>
                <div className="p-4 space-y-1.5">
                  <span  className="text-sm text-slate-900 dark:text-white font-normal block">
                    {style.name}
                  </span>
                  <p  className="text-xs text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
                    {style.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EDIT MODAL: Admin can change product info AND switch which AI Model is selected! */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#081226] border border-slate-200 dark:border-purple-500/35 rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.08] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0">
                  <Edit3 className="w-5 h-5 text-purple-700 dark:text-purple-300" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg text-slate-900 dark:text-white font-bold break-words">
                    Edit Photoshoot &amp; AI Model Assignment
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-normal break-words">
                    Modify client details, swap the assigned AI model, or adjust prompt directives.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="edit-photoshoot-form"
              onSubmit={handleSaveEdit}
              className="flex-1 min-h-0 overflow-y-auto purple-scrollbar px-5 sm:px-6 py-4 space-y-4"
            >
              {/* Product Title & Business */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-normal">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={editingItem.productName}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, productName: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-normal">
                    Client Business Name
                  </label>
                  <input
                    type="text"
                    value={editingItem.businessName}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, businessName: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                    required
                  />
                </div>
              </div>

              {/* Category & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-normal">
                    Product Category
                  </label>
                  <select
                    value={editingItem.productCategory}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, productCategory: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                  >
                    <option value="Apparel & Clothing">Apparel & Clothing</option>
                    <option value="Jewellery">Jewellery</option>
                    <option value="Food & Spices">Food & Spices</option>
                    <option value="Cosmetics & Beauty">Cosmetics & Beauty</option>
                    <option value="Footwear & Bags">Footwear & Bags</option>
                    <option value="Furniture & Living">Furniture & Living</option>
                    <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-normal">
                    Shoot Status
                  </label>
                  <select
                    value={editingItem.status}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        status: e.target.value as ClientPhotoshootItem['status']
                      })
                    }
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Processing">Processing</option>
                    <option value="Pending Review">Pending Review</option>
                  </select>
                </div>
              </div>

              {/* CRITICAL: Select Which AI Model is assigned! */}
              <div className="space-y-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
                <label  className="text-xs text-purple-700 dark:text-purple-300 font-normal flex items-center justify-between">
                  <span>Selected AI Model / 3D Style</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">Click any model below to reassign</span>
                </label>

                {editingItem.photoshootType === 'avatar' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-44 overflow-y-auto purple-scrollbar p-1.5 bg-slate-50/70 dark:bg-[#060c18] rounded-2xl border border-slate-200/80 dark:border-white/10">
                    {avatarModels.map((m) => {
                      const isSel = editingItem.selectedModelId === m.id;
                      return (
                        <div
                          key={m.id}
                          onClick={() => {
                            setEditingItem({
                              ...editingItem,
                              selectedModelId: m.id,
                              selectedModelName: m.name,
                              selectedModelAvatar: m.avatarImg
                            });
                          }}
                          className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition ${isSel
                              ? 'border-purple-400 bg-purple-500/15 dark:bg-purple-600/30 text-slate-900 dark:text-white'
                              : 'border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#081226]/80 text-slate-700 dark:text-slate-300 hover:border-purple-500/30 dark:hover:border-white/20'
                            }`}
                        >
                          <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0">
                            <Image src={m.avatarImg} alt={m.name} fill unoptimized className="object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] block truncate font-medium">
                              {m.name}
                            </span>
                            <span className="text-[9px] text-slate-500 dark:text-slate-400 block truncate font-normal">
                              {m.style}
                            </span>
                          </div>
                          {isSel && <Check className="w-3.5 h-3.5 text-purple-700 dark:text-purple-300 shrink-0" />}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-44 overflow-y-auto purple-scrollbar p-1.5 bg-slate-50/70 dark:bg-[#060c18] rounded-2xl border border-slate-200/80 dark:border-white/10">
                    {PRODUCT_STYLES_LIST.map((s) => {
                      const isSel = editingItem.selectedModelId === s.id;
                      return (
                        <div
                          key={s.id}
                          onClick={() => {
                            setEditingItem({
                              ...editingItem,
                              selectedModelId: s.id,
                              selectedModelName: s.name,
                              selectedModelAvatar: s.avatarImg
                            });
                          }}
                          className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition ${isSel
                              ? 'border-purple-400 bg-purple-500/15 dark:bg-purple-600/30 text-slate-900 dark:text-white'
                              : 'border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#081226]/80 text-slate-700 dark:text-slate-300 hover:border-purple-500/30 dark:hover:border-white/20'
                            }`}
                        >
                          <div className="relative w-8 h-8 rounded-xl overflow-hidden shrink-0">
                            <Image src={s.avatarImg} alt={s.name} fill unoptimized className="object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span  className="text-[11px] block truncate font-normal">
                              {s.name}
                            </span>
                            <span  className="text-[9px] text-slate-500 dark:text-slate-400 block truncate font-normal">
                              {s.category}
                            </span>
                          </div>
                          {isSel && <Check className="w-3.5 h-3.5 text-purple-700 dark:text-purple-300 shrink-0" />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Pose & Environment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-normal">
                    Model Pose / Camera Angle
                  </label>
                  <input
                    type="text"
                    value={editingItem.modelPoseOrBackdrop}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, modelPoseOrBackdrop: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                  />
                </div>

                <div className="space-y-1">
                  <label  className="text-xs text-slate-700 dark:text-slate-300 font-normal">
                    Lighting / Backdrop Environment
                  </label>
                  <input
                    type="text"
                    value={editingItem.lightingOrEnvironment}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, lightingOrEnvironment: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl px-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                  />
                </div>
              </div>

              {/* Prompt Directives */}
              <div className="space-y-1">
                <label  className="text-xs text-slate-700 dark:text-slate-300 font-normal">
                  AI Prompt & Raytracing Directives
                </label>
                <textarea
                  rows={2}
                  value={editingItem.promptDirectives}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, promptDirectives: e.target.value })
                  }
                  className="w-full bg-white dark:bg-[#060c18] border border-slate-200/80 dark:border-white/10 rounded-2xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500/60"
                />
              </div>

            </form>

            {/* Pinned Modal Footer */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#060c18]/70 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl bg-white dark:bg-white/[0.06] hover:bg-slate-100 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="edit-photoshoot-form"
                style={{ background: SIGNATURE_GRADIENT }}
                className="px-6 py-2 rounded-xl text-white text-xs font-semibold hover:brightness-110 shadow-md cursor-pointer transition"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODAL: Side-by-Side Product vs Rendered Output with Full Details */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#081226] border border-slate-200 dark:border-purple-500/35 rounded-2xl sm:rounded-3xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.08] shrink-0">
              <div className="min-w-0">
                <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-500/15 px-2.5 py-0.5 rounded-full uppercase">
                  {viewingItem.photoshootType} Session Inspection
                </span>
                <h3 className="text-base sm:text-lg text-slate-900 dark:text-white font-bold mt-1 break-words">
                  {viewingItem.productName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto purple-scrollbar px-5 sm:px-6 py-4 space-y-5">
            {/* Images: Raw Product vs Rendered Model Shoot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Original Raw Upload
                </span>
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-[#060c18]">
                  <StudioThumb
                    src={viewingItem.productRawImage}
                    alt="Raw Product"
                    className="object-contain"
                    fallbackClassName="w-10 h-10 text-purple-500/50 dark:text-purple-400/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-purple-700 dark:text-purple-300 font-medium flex items-center justify-between">
                  <span>Rendered 4K Output (with {viewingItem.selectedModelName})</span>
                  <span className="text-[10px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-1.5 rounded font-semibold">
                    4K Ultra-HD
                  </span>
                </span>
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-purple-500/40 bg-slate-50 dark:bg-[#060c18] shadow-lg">
                  <StudioThumb
                    src={viewingItem.renderedOutputImage}
                    alt="Rendered 4K"
                    className="object-cover"
                    fallbackClassName="w-10 h-10 text-purple-500/50 dark:text-purple-400/50"
                  />
                </div>
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white dark:bg-[#060c18] p-4 rounded-2xl border border-slate-200/80 dark:border-white/10 text-xs">
              <div>
                <span  className="text-slate-500 dark:text-slate-400 block font-normal">Client Business</span>
                <span  className="text-slate-900 dark:text-white block font-normal mt-0.5">{viewingItem.businessName}</span>
              </div>
              <div>
                <span  className="text-slate-500 dark:text-slate-400 block font-normal">Registered User</span>
                <span  className="text-slate-900 dark:text-white block font-normal mt-0.5">{viewingItem.userName}</span>
              </div>
              <div>
                <span  className="text-slate-500 dark:text-slate-400 block font-normal">Selected Model</span>
                <span  className="text-purple-700 dark:text-purple-300 block font-normal mt-0.5">{viewingItem.selectedModelName}</span>
              </div>
              <div>
                <span  className="text-slate-500 dark:text-slate-400 block font-normal">Resolution & Canvas</span>
                <span  className="text-slate-900 dark:text-white block font-normal mt-0.5">{viewingItem.aspectRatio} • {viewingItem.resolution}</span>
              </div>
            </div>

            {/* Prompt preview */}
            <div className="space-y-1 bg-white/95 dark:bg-[#060c18]/80 p-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 text-xs">
              <span  className="text-slate-500 dark:text-slate-400 block font-normal">AI Prompt & Raytracing Instructions</span>
              <p  className="text-slate-700 dark:text-slate-300 font-normal leading-relaxed mt-1">
                {viewingItem.promptDirectives}
              </p>
            </div>

            </div>

            {/* Pinned Footer Buttons */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#060c18]/70 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingItem({ ...viewingItem });
                  setViewingItem(null);
                }}
                className="px-4 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-700 dark:text-purple-300 font-medium text-xs flex items-center gap-1.5 cursor-pointer transition"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Model or Details</span>
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={viewingItem.renderedOutputImage}
                  download={`${viewingItem.productName}.jpg`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ background: SIGNATURE_GRADIENT }}
                  className="px-5 py-2 rounded-xl text-white text-xs font-semibold flex items-center gap-2 shadow-md hover:brightness-110 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download High-Res 4K</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#081226] border border-rose-500/30 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3  className="text-lg text-slate-900 dark:text-white font-normal">
                Delete Photoshoot Session?
              </h3>
              <p  className="text-xs text-slate-700 dark:text-slate-300 font-normal leading-relaxed">
                Are you sure you want to remove this client photoshoot and its assigned model data? This action cannot be undone.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.06] hover:bg-slate-100/80 dark:hover:bg-white/[0.1] text-xs text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteItem(deletingId)}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-normal shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Virtual AI Model Modal */}
      {editingModel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md"
          onClick={() => setEditingModel(null)}
        >
          <div
            className="bg-white dark:bg-[#0B101D] max-w-lg w-full p-6 rounded-3xl border border-purple-500/30 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Edit Virtual Model • {editingModel.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingModel(null)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModelEdit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1.5">Model Name *</label>
                <input
                  type="text"
                  required
                  value={editingModel.name}
                  onChange={(e) => setEditingModel({ ...editingModel, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1.5">Style / Specialization *</label>
                <input
                  type="text"
                  required
                  value={editingModel.style}
                  onChange={(e) => setEditingModel({ ...editingModel, style: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1.5">Gender</label>
                  <select
                    value={editingModel.gender}
                    onChange={(e) => setEditingModel({ ...editingModel, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1.5">Age Group</label>
                  <input
                    type="text"
                    required
                    value={editingModel.age}
                    onChange={(e) => setEditingModel({ ...editingModel, age: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1.5">Tags (comma separated)</label>
                <input
                  type="text"
                  value={modelTagsInput}
                  onChange={(e) => setModelTagsInput(e.target.value)}
                  placeholder="Silk Sarees, Indo-Western, Elegance"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0e1628] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingModel(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.06] hover:bg-slate-100/80 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold shadow-lg shadow-purple-600/30 cursor-pointer"
                >
                  Save Model
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating 3-Dot Row Action Menu */}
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
              setEditingItem({ ...openActionMenu.item });
              setOpenActionMenu(null);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-500/15 transition cursor-pointer font-medium"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Assignment</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewingItem(openActionMenu.item);
              setOpenActionMenu(null);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer font-medium"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Render Details</span>
          </button>

          <div className="my-1 border-t border-slate-200/80 dark:border-white/10" />

          <button
            type="button"
            onClick={() => {
              setDeletingId(openActionMenu.item.id);
              setOpenActionMenu(null);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition cursor-pointer font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Session</span>
          </button>
        </div>
      )}
    </div>
  );
}
