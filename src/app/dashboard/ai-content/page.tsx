'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { PaginationBar } from '@/components/PaginationBar';
import {
  Wand2,
  Sparkles,
  Search,
  Plus,
  Filter,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  RefreshCw,
  Share2,
  Layers,
  MessageSquare,
  FileText,
  Video,
  Send,
  Building2,
  User,
  ExternalLink,
  Sliders,
  TrendingUp,
  Tag,
  ShieldCheck,
  Trash2,
  Edit3,
  Calendar,
  Zap,
  Globe,
  Instagram,
  Smile,
  MoreVertical,
  ChevronDown
} from 'lucide-react';

export interface AIContentItem {
  id: string;
  businessName: string;
  userName: string;
  businessLogo?: string;
  category: 'Festival & Greetings' | 'Promotions & Offers' | 'Reel & Video Scripts' | 'WhatsApp Broadcasts' | 'Vyapar Quotes & Tips';
  platform: 'Instagram' | 'WhatsApp' | 'Facebook' | 'LinkedIn';
  language: 'Hinglish' | 'Hindi' | 'English' | 'Gujarati';
  topic: string;
  copyText: string;
  hashtags: string[];
  tone: string;
  aiModel: string;
  wordCount: number;
  status: 'Approved' | 'Pending Review' | 'Scheduled';
  createdAt: string;
  scheduledFor?: string;
  aiAccuracyScore: number;
}

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

const INITIAL_AI_CONTENT: AIContentItem[] = [
  {
    id: 'aic-1',
    businessName: 'Dmart.Com',
    userName: 'Radhakishan Damani',
    businessLogo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=80',
    category: 'Promotions & Offers',
    platform: 'WhatsApp',
    language: 'Hinglish',
    topic: 'Weekend Grocery Mahabachat Offer',
    copyText: `🛒 *DMart Weekend Mahabachat Alert!* 🛒\n\nAapke parivaar ki har zaroorat ab wholesale se bhi saste daam par! 🥦🍚\n\n✨ *Iss Shanivaar aur Ravivaar Special:* \n• Basmati Chawal (5kg) par Flat 30% Off!\n• Fortune Refined Oil 5L Can sirf ₹549\n• Atta, Dal & Masale par Flat Buy 1 Get 1 Free offers!\n\n📍 Visit your nearest DMart branch or shop online on DMart Ready.\n⚡ *Stock limited hai, jaldi karein!*`,
    hashtags: ['#DMartSavings', '#MahabachatOffer', '#GrocerySale', '#BachateRaho'],
    tone: 'Helpful & Trustworthy (Hinglish)',
    aiModel: 'SU AI Ultra v2.4',
    wordCount: 78,
    status: 'Approved',
    createdAt: '15 mins ago',
    aiAccuracyScore: 99
  },
  {
    id: 'aic-2',
    businessName: 'Surat Vyapar Kendra',
    userName: 'Ghanshyam Patel',
    businessLogo: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=200&auto=format&fit=crop&q=80',
    category: 'Festival & Greetings',
    platform: 'Instagram',
    language: 'Hindi',
    topic: 'Diwali & Wedding Season Designer Saree Collection',
    copyText: `✨ त्योहारों और शादियों का सीज़न आ गया है, और सूरत का सबसे बड़ा कपड़ा बाज़ार आपके लिए लाया है नए रॉयल सिल्क और डिज़ाइनर लहंगे! 🪔👗\n\nसीधे सूरत फैक्ट्री से होलसेल रेट्स पर अपनी दूकान का स्टॉक पूरा करें।\n\n📦 ऑल इंडिया डोरस्टेप डिलीवरी उपलब्ध\n📲 कैटलॉग और होलसेल आर्डर के लिए बायो लिंक पर क्लिक करें या DM करें!`,
    hashtags: ['#SuratTextiles', '#DiwaliCollection', '#SareeWholesale', '#SuratVyapar', '#EthnicFashion'],
    tone: 'Festive & Promotional (Vyapari)',
    aiModel: 'SU AI Ultra v2.4',
    wordCount: 65,
    status: 'Approved',
    createdAt: '1 hour ago',
    aiAccuracyScore: 98
  },
  {
    id: 'aic-3',
    businessName: 'PXORA',
    userName: 'Pxora Official',
    businessLogo: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=200&auto=format&fit=crop&q=80',
    category: 'Reel & Video Scripts',
    platform: 'Instagram',
    language: 'Hinglish',
    topic: '3 Must-Have Gadgets Under ₹999 for Work from Home',
    copyText: `🎬 *Hook (0-3s):* "Agar aapka desk messy hai aur focus nahi ban raha, toh yeh 3 budget gadgets miss mat karna!"\n\n📦 *Body (3-15s):* \n1. 360° Magnetic Phone Stand — Zoom calls ke liye perfect angle!\n2. Cable Management Clips — Zero wires, 100% clean vibes.\n3. Desk Pad with Wireless Qi Charging.\n\n🔥 *CTA (15-20s):* "Comment 'DESK' and we'll DM you direct link with 15% discount code!"`,
    hashtags: ['#WorkFromHome', '#BudgetGadgets', '#PXORA', '#DeskSetup', '#TechReels'],
    tone: 'Bold & High-Energy (Youth/Trendy)',
    aiModel: 'Gemini 1.5 Pro',
    wordCount: 84,
    status: 'Approved',
    createdAt: '3 hours ago',
    aiAccuracyScore: 97
  },
  {
    id: 'aic-4',
    businessName: 'Royal Sweets & Namkeen',
    userName: 'Rajesh Bansal',
    businessLogo: 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?w=200&auto=format&fit=crop&q=80',
    category: 'Festival & Greetings',
    platform: 'Instagram',
    language: 'Hinglish',
    topic: 'Pure Desi Ghee Kaju Katli & Sweet Gift Boxes',
    copyText: `Mithaas jo rishton mein ghol de khushiyon ke rang! 🪔✨\n\nIs festive season, Royal Sweets ke 100% pure desi ghee se bane Kaju Katli, Rasgulle aur premium dry fruit hampers ke saath apno ka mooh meetha karayein.\n\n🎁 Custom corporate and family festive hampers ready.\n🚚 Fresh packaging with same-day express delivery!`,
    hashtags: ['#RoyalSweets', '#PureDesiGhee', '#KajuKatli', '#FestiveMithaas', '#IndianSweets'],
    tone: 'Warm & Festive (Cultural)',
    aiModel: 'SU AI Ultra v2.4',
    wordCount: 62,
    status: 'Approved',
    createdAt: '5 hours ago',
    aiAccuracyScore: 99
  },
  {
    id: 'aic-5',
    businessName: 'Jaipur Heritage Silks',
    userName: 'Meenakshi Rathore',
    businessLogo: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200&auto=format&fit=crop&q=80',
    category: 'Promotions & Offers',
    platform: 'Facebook',
    language: 'English',
    topic: 'Handcrafted Handloom Chanderi & Bandhani Sarees Showcase',
    copyText: `Experience royal elegance draped in Rajasthan's finest handlooms. Each drape is handcrafted by 4th-generation master weavers using organic natural dyes and authentic zari work.\n\n✨ Exclusive Preview: Handloom Chanderi Silks & Royal Bandhani drapes.\n🌿 Sustainable fashion with GI-tagged craftsmanship.\n\nWorldwide shipping available. Tap link in bio to explore the Royal Heritage edit.`,
    hashtags: ['#HandloomSarees', '#JaipurHeritage', '#Bandhani', '#SustainableFashion', '#IndianEthnic'],
    tone: 'Elegant & Premium (Luxury)',
    aiModel: 'Gemini 1.5 Pro',
    wordCount: 68,
    status: 'Approved',
    createdAt: '1 day ago',
    aiAccuracyScore: 98
  },
  {
    id: 'aic-6',
    businessName: 'Apna Kirana Mart',
    userName: 'Suresh Kumar',
    businessLogo: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=200&auto=format&fit=crop&q=80',
    category: 'WhatsApp Broadcasts',
    platform: 'WhatsApp',
    language: 'Hinglish',
    topic: 'Subah Ki Taaza Sabzi & Milk Delivery',
    copyText: `Namaste padosi! 🌅\n\nApna Kirana par aaj subah taaza khet se aayi sabziyan aur pure amul/nandini milk pouch ready hain!\n\n🥦 Shimla Mirch, Tamatar, Dhaniya & Palak — wholesale rate se sasta!\n⚡ Order karne ke liye bus iss message par list bhej dijiye ya call karein. 30 minute mein aapke darwaze par free delivery!`,
    hashtags: ['#ApnaKirana', '#LocalGrocery', '#FreshSabzi', '#QuickDelivery'],
    tone: 'Friendly & Casual (Desi Neighborhood)',
    aiModel: 'SU AI Ultra v2.4',
    wordCount: 57,
    status: 'Approved',
    createdAt: '2 days ago',
    aiAccuracyScore: 96
  },
  {
    id: 'aic-7',
    businessName: 'AyurShakti Organic & Herbs',
    userName: 'Dr. Vivek Sharma',
    businessLogo: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=200&auto=format&fit=crop&q=80',
    category: 'Vyapar Quotes & Tips',
    platform: 'LinkedIn',
    language: 'Hinglish',
    topic: 'Daily Health Tip: Natural Immunity Booster Morning Routine',
    copyText: `🌿 "Prakriti hi asli aushadhi hai." \n\nAaj ke fast-paced lifestyle mein immunity maintain rakhne ke 3 golden Ayurvedic steps:\n1. Subah khali pet gungune paani ke sath Amla & Giloy juice.\n2. 15 minutes Surya Namaskar for circulation & vitality.\n3. Raat ko sone se pehle Haldi doodh (Golden Milk).\n\nHealth conscious banein, AyurShakti ke sath natural care choose karein.`,
    hashtags: ['#AyurvedaTips', '#AyurShakti', '#NaturalHealth', '#ImmunityBoost', '#WellnessDaily'],
    tone: 'Health & Science-Backed (Empathetic)',
    aiModel: 'SU AI Ultra v2.4',
    wordCount: 65,
    status: 'Approved',
    createdAt: '3 days ago',
    aiAccuracyScore: 99
  }
];

const CATEGORIES = [
  'All Content',
  'Festival & Greetings',
  'Promotions & Offers',
  'Reel & Video Scripts',
  'WhatsApp Broadcasts',
  'Vyapar Quotes & Tips'
];

const PLATFORMS = ['All Platforms', 'Instagram', 'WhatsApp', 'Facebook', 'LinkedIn'];
const LANGUAGES = ['All Languages', 'Hinglish', 'Hindi', 'English', 'Gujarati'];

function AIContentManagementContent() {
  const [contentList, setContentList] = useState<AIContentItem[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Content');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('All Platforms');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All Languages');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 9;
  const [apiStats, setApiStats] = useState({
    totalGenerations: 0,
    approvedCount: 0,
    pendingCount: 0,
    avgLatency: '1.2s',
  });

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedPlatform, selectedLanguage, debouncedSearch]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const { cachedAdminFetch, prefetchAdminFetch } = await import('@/lib/adminFetch');
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(PAGE_SIZE),
        });
        if (selectedCategory !== 'All Content') params.set('category', selectedCategory);
        if (selectedPlatform !== 'All Platforms') params.set('platform', selectedPlatform);
        if (selectedLanguage !== 'All Languages') params.set('language', selectedLanguage);
        if (debouncedSearch) params.set('search', debouncedSearch);

        const data = await cachedAdminFetch<{ items?: any[]; total?: number; stats?: any }>(
          `/api/admin/ai-content?${params.toString()}`,
          30000
        );
        if (!active || !data) return;
        if (Array.isArray(data.items)) {
          setContentList(data.items);
          const tot = typeof data.total === 'number' ? data.total : data.items.length;
          setTotalItems(tot);
          if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
            const nextParams = new URLSearchParams(params);
            nextParams.set('page', String(currentPage + 1));
            prefetchAdminFetch(`/api/admin/ai-content?${nextParams.toString()}`, 30000);
          }
        }
        if (data.stats) setApiStats(data.stats);
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [currentPage, selectedCategory, selectedPlatform, selectedLanguage, debouncedSearch]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal State for Generating/Editing AI Content
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<AIContentItem | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: string; topic: string; businessName: string } | null>(null);
  const [openMenu, setOpenMenu] = useState<{
    item: AIContentItem;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [openMenu]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fallbackCopyText = (text: string) => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      textArea.style.top = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    } catch (e) {
      console.error('Fallback clipboard copy failed:', e);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {
          fallbackCopyText(text);
        });
      } else {
        fallbackCopyText(text);
      }
    } catch {
      fallbackCopyText(text);
    }
    setCopiedId(id);
    showToast('Copied content to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Server-paginated List
  const filteredContent = contentList;

  // Statistics
  const totalGenerations = apiStats.totalGenerations || contentList.length;
  const approvedCount = apiStats.approvedCount || contentList.filter((c) => c.status === 'Approved').length;
  const pendingCount = apiStats.pendingCount || contentList.filter((c) => c.status === 'Pending Review').length;
  const avgLatency = apiStats.avgLatency || '1.2s';

  const handleOpenCreateModal = (item?: AIContentItem) => {
    if (item) {
      setEditingContent({ ...item });
    } else {
      setEditingContent({
        id: `aic-${Date.now()}`,
        businessName: 'Dmart.Com',
        userName: 'Radhakishan Damani',
        category: 'Promotions & Offers',
        platform: 'Instagram',
        language: 'Hinglish',
        topic: 'Mega Flash Sale 40% Off',
        copyText: '🔥 Mega Flash Sale Alert! Flat 40% Off on all grocery & essentials this weekend only! Shop now and save big! 🛒✨',
        hashtags: ['#FlashSale', '#BestDeals', '#DhandaGrow'],
        tone: 'Helpful & Trustworthy (Hinglish)',
        aiModel: 'SU AI Ultra v2.4',
        wordCount: 28,
        status: 'Approved',
        createdAt: 'Just now',
        aiAccuracyScore: 98
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveContent = async () => {
    if (!editingContent) return;
    if (!editingContent.topic.trim() || !editingContent.copyText.trim()) {
      showToast('⚠️ Topic and Copy text cannot be empty');
      return;
    }

    const exists = contentList.some((i) => i.id === editingContent.id);
    try {
      const res = await fetch('/api/admin/ai-content', {
        method: exists ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingContent),
      });
      const data = await res.json();
      const savedItem = data.item || { ...editingContent, createdAt: 'Just now' };
      setContentList((prev) => {
        const idx = prev.findIndex((i) => i.id === editingContent.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...editingContent, createdAt: 'Just now' };
          return updated;
        }
        return [savedItem, ...prev];
      });
      showToast(`✅ Content for "${editingContent.businessName}" saved successfully!`);
      setIsModalOpen(false);
    } catch {
      showToast('⚠️ Failed to save content');
    }
  };

  const handleDeleteContent = async (id: string, topic: string) => {
    if (confirm(`Are you sure you want to remove "${topic}"?`)) {
      try {
        await fetch(`/api/admin/ai-content?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      } catch {
        // ignore
      }
      setContentList((prev) => prev.filter((i) => i.id !== id));
      showToast(`🗑️ Content deleted.`);
    }
  };

  const handleSimulatedAIGenerate = () => {
    if (!editingContent) return;
    setIsGenerating(true);
    setTimeout(() => {
      let generatedCopy = '';
      if (editingContent.category === 'Festival & Greetings') {
        generatedCopy = `🪔✨ Is tyohar ki shubhkaamnayein ${editingContent.businessName} ki taraf se! 🌸\n\nAapke aur aapke parivaar ke jeevan mein sukhi, samriddhi aur dher saari khushiyan aayein.\n\nSpecial festival discounts and festive hampers are now live! Visit us or shop online today. 🛍️`;
      } else if (editingContent.category === 'WhatsApp Broadcasts') {
        generatedCopy = `⚡ *Special Broadcast from ${editingContent.businessName}* ⚡\n\nNamaste! Aaj ka special offer:\n• ${editingContent.topic}\n• Same day fast delivery guaranteed.\n\nReply 'YES' to claim your exclusive discount coupon code! 📲`;
      } else {
        generatedCopy = `🚀 Supercharge your experience with ${editingContent.businessName}! 🌟\n\n${editingContent.topic} is now officially live. Grab the best quality at unbeatable prices!\n\n👇 Tap the link in bio or DM us to order now!`;
      }

      setEditingContent({
        ...editingContent,
        copyText: generatedCopy,
        wordCount: generatedCopy.split(/\s+/).length,
        aiAccuracyScore: 99
      });
      setIsGenerating(false);
      showToast('✨ High-converting copy generated by SU AI Ultra!');
    }, 800);
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedContent = contentList;

  return (
    <div className="max-w-7xl mx-auto px-1 sm:px-2 pb-12 font-normal space-y-4 sm:space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-50 dark:bg-[#16203a] border border-purple-500/40 text-purple-700 dark:text-purple-200 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
          <span className="text-sm font-normal">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 hover:bg-slate-100/80 dark:hover:bg-white/10 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner - Sleek Dark Glass with Signature Gradient CTA */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-purple-50/90 dark:from-purple-950/40 via-slate-50 dark:via-[#0e172e] to-slate-100 dark:to-[#081226] border border-purple-500/35 px-4 sm:px-6 lg:px-7 py-3.5 sm:py-4.5 shadow-[0_0_35px_rgba(125,54,250,0.18)]">
        {/* Row 1: Full-Width Breadcrumbs & Status Tag (Zero clipping) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-slate-500 dark:text-slate-400 font-normal shrink-0">AI Engine</span>
            <span className="text-slate-600 shrink-0">›</span>
            <span className="inline-flex items-center gap-1.5 text-purple-700 dark:text-purple-300 font-medium truncate">
              <Wand2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>AI Content Management</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/40 font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            SU AI Generation Hub
          </span>
        </div>

        {/* Row 2: Title & Subtitle on Left, CTA on Right */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl text-slate-900 dark:text-white font-bold tracking-tight">
              AI Content Management
            </h1>
            <p className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm max-w-2xl font-normal leading-relaxed">
              Monitor, moderate, generate, and review AI-crafted marketing posts, festival greetings, reel scripts, and WhatsApp broadcast copies across all businesses.
            </p>
          </div>

          {/* Right Action: Signature Gradient Button */}
          <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
            <button
              onClick={() => handleOpenCreateModal()}
              style={{ background: SIGNATURE_GRADIENT }}
              className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-white text-xs sm:text-sm font-semibold hover:brightness-110 shadow-xl shadow-purple-500/30 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 active:scale-95"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Generate AI Content</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Overview Cards: Responsive Grid, Perfectly Aligned, Zero Clipping */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 w-full">
        {/* Metric 1: Total AI Copies */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#121c3b]/90 via-slate-50 dark:via-[#0a152e] to-slate-100 dark:to-[#081226] border border-purple-500/40 border-t-2 border-t-purple-400 shadow-[0_0_20px_rgba(125,54,250,0.14)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-purple-400/90 group w-full min-w-0">
          {/* Top Row: Label & Badge */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold truncate">
              Total AI Copies
            </span>
            <span className="text-[10px] text-purple-700 dark:text-purple-300 bg-purple-500/15 border border-purple-500/30 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 font-medium">
              Generated
            </span>
          </div>

          {/* Metric Value Row: Big Number + Icon */}
          <div className="my-2.5 flex items-center justify-between gap-2">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-mono font-bold tracking-tight">
              {totalGenerations.toLocaleString()}
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-700 dark:text-purple-300 shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(168,85,247,0.3)]">
              <Layers className="w-4 h-4" />
            </div>
          </div>

          {/* Micro Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-purple-500/15 dark:bg-purple-950/60 overflow-hidden mb-2.5">
            <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 w-full" />
          </div>

          {/* Footer Row */}
          <div className="pt-2 border-t border-slate-200/80 dark:border-white/5 flex items-center justify-between text-[11px] min-w-0">
            <div className="flex items-center gap-1.5 min-w-0 truncate text-slate-500 dark:text-slate-400">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-emerald-600 dark:text-emerald-400 font-medium truncate">+24% this week</span>
            </div>
            <span className="text-slate-500 text-[10px] whitespace-nowrap shrink-0 ml-2">Verified</span>
          </div>
        </div>

        {/* Metric 2: Published & Active */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#0c2438]/90 via-slate-50 dark:via-[#0a172e] to-slate-100 dark:to-[#081226] border border-emerald-500/40 border-t-2 border-t-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.12)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-emerald-400/90 group w-full min-w-0">
          {/* Top Row: Label & Badge */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold truncate">
              Published & Active
            </span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 font-medium">
              Live Campaigns
            </span>
          </div>

          {/* Metric Value Row: Big Number + Icon */}
          <div className="my-2.5 flex items-center justify-between gap-2">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-mono font-bold tracking-tight">
              {approvedCount.toLocaleString()}
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(16,185,129,0.3)]">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          {/* Micro Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-emerald-500/15 dark:bg-emerald-950/60 overflow-hidden mb-2.5">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 w-[84%]" />
          </div>

          {/* Footer Row */}
          <div className="pt-2 border-t border-slate-200/80 dark:border-white/5 flex items-center justify-between text-[11px] min-w-0">
            <div className="flex items-center gap-1.5 min-w-0 truncate text-slate-500 dark:text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-slate-700 dark:text-slate-300 font-medium truncate">WhatsApp, IG & Meta</span>
            </div>
            <span className="text-emerald-400/90 text-[10px] whitespace-nowrap shrink-0 ml-2">Multi-channel</span>
          </div>
        </div>

        {/* Metric 3: Pending Review */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#241c2e]/90 via-slate-50 dark:via-[#0d162e] to-slate-100 dark:to-[#081226] border border-amber-500/40 border-t-2 border-t-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.12)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-amber-400/90 group w-full min-w-0">
          {/* Top Row: Label & Badge */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold truncate">
              Pending Review
            </span>
            <span className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 font-medium">
              Awaiting Approval
            </span>
          </div>

          {/* Metric Value Row: Big Number + Icon */}
          <div className="my-2.5 flex items-center justify-between gap-2">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-mono font-bold tracking-tight">
              {pendingCount}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-700 dark:text-amber-300 shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(245,158,11,0.3)]">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          {/* Micro Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-amber-500/15 dark:bg-amber-950/60 overflow-hidden mb-2.5">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 w-[12%]" />
          </div>

          {/* Footer Row */}
          <div className="pt-2 border-t border-slate-200/80 dark:border-white/5 flex items-center justify-between text-[11px] min-w-0">
            <div className="flex items-center gap-1.5 min-w-0 truncate text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="text-amber-700 dark:text-amber-300 font-medium truncate">Moderation filter</span>
            </div>
            <span className="text-amber-400/90 text-[10px] whitespace-nowrap shrink-0 ml-2">Human Review</span>
          </div>
        </div>

        {/* Metric 4: Avg. AI Latency */}
        <div className="rounded-2xl bg-gradient-to-br from-white dark:from-[#251325]/90 via-slate-50 dark:via-[#0d142b] to-slate-100 dark:to-[#081226] border border-pink-500/40 border-t-2 border-t-pink-400 shadow-[0_0_20px_rgba(236,72,153,0.12)] p-4 sm:p-4.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-pink-400/90 group w-full min-w-0">
          {/* Top Row: Label & Badge */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold truncate">
              Avg. AI Latency
            </span>
            <span className="text-[10px] text-pink-700 dark:text-pink-300 bg-pink-500/15 border border-pink-500/30 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 font-medium">
              Ultra-Fast Engine
            </span>
          </div>

          {/* Metric Value Row: Big Number + Icon */}
          <div className="my-2.5 flex items-center justify-between gap-2">
            <span className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-mono font-bold tracking-tight">
              {avgLatency}
            </span>
            <div className="w-8 h-8 rounded-xl bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-700 dark:text-pink-300 shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(236,72,153,0.3)]">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>

          {/* Micro Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-pink-500/15 dark:bg-pink-950/60 overflow-hidden mb-2.5">
            <div className="h-full rounded-full bg-gradient-to-r from-pink-500 to-purple-500 w-[95%]" />
          </div>

          {/* Footer Row */}
          <div className="pt-2 border-t border-slate-200/80 dark:border-white/5 flex items-center justify-between text-[11px] min-w-0">
            <div className="flex items-center gap-1.5 min-w-0 truncate text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400 shrink-0" />
              <span className="text-pink-700 dark:text-pink-300 font-medium truncate">99.4% Generation Uptime</span>
            </div>
            <span className="text-pink-400/90 text-[10px] whitespace-nowrap shrink-0 ml-2">Fast Ray</span>
          </div>
        </div>
      </div>

      {/* Category Pills Navigation (Clean responsive wrap, no clipped scrollbar) */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                setCurrentPage(1);
                setSelectedCategory(cat);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition cursor-pointer shrink-0 ${
                isActive
                  ? 'text-white font-semibold shadow-md border border-purple-500/40'
                  : 'bg-white dark:bg-[#081226] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-purple-500/25 hover:border-purple-400/50 hover:bg-slate-50 dark:hover:bg-[#0c1836]'
              }`}
              style={
                isActive
                  ? {
                      background: SIGNATURE_GRADIENT,
                    }
                  : undefined
              }
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-2xl bg-white/95 dark:bg-[#0a1329] border border-purple-500/25 p-3 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-md shadow-slate-200/50 dark:shadow-lg">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search AI copy by topic, business name, user, keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081226] border border-slate-200/90 dark:border-purple-500/30 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-purple-500 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Platform & Language Dropdowns */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 w-full md:w-auto shrink-0">
          <div className="relative w-full sm:w-36">
            <select
              value={selectedPlatform}
              onChange={(e) => {
                setCurrentPage(1);
                setSelectedPlatform(e.target.value);
              }}
              className="appearance-none w-full pl-3.5 pr-8 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081226] border border-slate-200/90 dark:border-purple-500/30 text-slate-800 dark:text-slate-200 text-xs focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p} className="bg-white dark:bg-[#081226]">
                  {p}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative w-full sm:w-36">
            <select
              value={selectedLanguage}
              onChange={(e) => {
                setCurrentPage(1);
                setSelectedLanguage(e.target.value);
              }}
              className="appearance-none w-full pl-3.5 pr-8 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081226] border border-slate-200/90 dark:border-purple-500/30 text-slate-800 dark:text-slate-200 text-xs focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l} className="bg-white dark:bg-[#081226]">
                  {l}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* AI Content List View (Responsive Desktop Table + Mobile Stacked Cards) */}
      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-purple-500/25 p-12 text-center shadow-md space-y-2">
          <Wand2 className="w-8 h-8 text-purple-500 mx-auto animate-pulse" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Loading AI generated content...</p>
        </div>
      ) : filteredContent.length > 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0b1528] border border-purple-500/25 shadow-lg shadow-slate-200/50 dark:shadow-lg overflow-hidden">
          {/* Desktop / Tablet List Table */}
          <div className="hidden md:block overflow-x-auto lg:overflow-x-visible purple-scrollbar">
            <table className="w-full min-w-[780px] lg:min-w-0 lg:table-fixed text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/90 dark:bg-[#081226] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 pl-4 pr-2 w-[21%] whitespace-nowrap">Business &amp; User</th>
                  <th className="py-3.5 px-2 w-[34%] whitespace-nowrap">Topic &amp; Copy Preview</th>
                  <th className="py-3.5 px-2 w-[17%] whitespace-nowrap">Category &amp; Platform</th>
                  <th className="py-3.5 px-2 w-[13%] whitespace-nowrap">Model &amp; Score</th>
                  <th className="py-3.5 px-2 w-[9%] whitespace-nowrap">Created</th>
                  <th className="py-3.5 pl-2 pr-4 w-[6%] text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                {paginatedContent.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => handleOpenCreateModal(item)}
                    className="hover:bg-purple-50/50 dark:hover:bg-white/[0.03] transition cursor-pointer group"
                  >
                    {/* Business & User */}
                    <td className="py-3.5 pl-4 pr-2 align-top">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-200/80 dark:border-white/15 bg-purple-500/10 shrink-0 flex items-center justify-center">
                          {item.businessLogo ? (
                            <img src={item.businessLogo} alt={item.businessName} className="w-full h-full object-cover" />
                          ) : (
                            <Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div
                            title={item.businessName}
                            className="font-semibold text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-300 transition truncate"
                          >
                            {item.businessName}
                          </div>
                          <div
                            title={item.userName}
                            className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate mt-0.5"
                          >
                            <User className="w-3 h-3 text-purple-500 shrink-0" />
                            <span className="truncate">{item.userName}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Topic & Copy Preview */}
                    <td className="py-3.5 px-2 align-top">
                      <div className="space-y-1 min-w-0">
                        <div
                          title={item.topic}
                          className="font-semibold text-slate-800 dark:text-slate-100 truncate"
                        >
                          {item.topic}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {item.copyText.replace(/\s+/g, ' ').trim()}
                        </p>
                        {item.hashtags.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {item.hashtags.slice(0, 3).map((h, i) => (
                              <span
                                key={i}
                                className="text-[10px] text-purple-600 dark:text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded-md font-mono truncate max-w-[110px]"
                              >
                                {h}
                              </span>
                            ))}
                            {item.hashtags.length > 3 && (
                              <span className="text-[10px] text-slate-400 px-1">
                                +{item.hashtags.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Category & Platform */}
                    <td className="py-3.5 px-2 align-top">
                      <div className="space-y-1.5 min-w-0">
                        <span
                          title={item.category}
                          className="inline-block max-w-full truncate text-[10px] px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/25 text-purple-700 dark:text-purple-300 font-semibold"
                        >
                          {item.category}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 truncate">
                          <Globe className="w-3 h-3 text-purple-500 shrink-0" />
                          <span className="capitalize truncate">{item.platform}</span>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span className="truncate">{item.language}</span>
                        </div>
                      </div>
                    </td>

                    {/* Model, Tone & Accuracy */}
                    <td className="py-3.5 px-2 align-top">
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate" title={`${item.aiModel} (${item.tone})`}>
                          {item.aiModel.split(' ')[0]} • {item.tone.split(' ')[0]}
                        </div>
                        <div className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>{item.aiAccuracyScore}%</span>
                        </div>
                      </div>
                    </td>

                    {/* Created Date */}
                    <td className="py-3.5 px-2 align-top text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                      {item.createdAt}
                    </td>

                    {/* 3-Dot Actions */}
                    <td className="py-3.5 pl-2 pr-4 align-top text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openMenu?.item.id === item.id) {
                            setOpenMenu(null);
                            return;
                          }
                          const rect = e.currentTarget.getBoundingClientRect();
                          const menuWidth = 176;
                          const openUp = window.innerHeight - rect.bottom < 175;
                          setOpenMenu({
                            item,
                            top: openUp ? rect.top - 6 : rect.bottom + 6,
                            left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)),
                            openUp,
                          });
                        }}
                        aria-label={`Actions for ${item.topic}`}
                        className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-purple-500/15 hover:border-purple-500/40 text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-white transition cursor-pointer inline-flex items-center justify-center"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Responsive List (< md, zero horizontal overflow) */}
          <div className="md:hidden divide-y divide-slate-200/80 dark:divide-white/[0.06]">
            {paginatedContent.map((item) => (
              <div
                key={item.id}
                onClick={() => handleOpenCreateModal(item)}
                className="p-3.5 space-y-2.5 hover:bg-purple-50/40 dark:hover:bg-white/[0.03] transition cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-200/80 dark:border-white/15 bg-purple-500/10 shrink-0 flex items-center justify-center">
                      {item.businessLogo ? (
                        <img src={item.businessLogo} alt={item.businessName} className="w-full h-full object-cover" />
                      ) : (
                        <Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {item.businessName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.userName} • {item.platform}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/25 text-purple-700 dark:text-purple-300 font-semibold max-w-[92px] truncate">
                      {item.category.split('&')[0].trim()}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (openMenu?.item.id === item.id) {
                          setOpenMenu(null);
                          return;
                        }
                        const rect = e.currentTarget.getBoundingClientRect();
                        const menuWidth = 176;
                        const openUp = window.innerHeight - rect.bottom < 175;
                        setOpenMenu({
                          item,
                          top: openUp ? rect.top - 6 : rect.bottom + 6,
                          left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)),
                          openUp,
                        });
                      }}
                      aria-label={`Actions for ${item.topic}`}
                      className="p-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {item.topic}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {item.copyText.replace(/\s+/g, ' ').trim()}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                  <span className="truncate">{item.aiModel.split(' ')[0]} • {item.language}</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">
                    {item.aiAccuracyScore}% • {item.createdAt}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Floating 3-Dot Action Menu */}
      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            top: openMenu.top,
            left: openMenu.left,
            transform: openMenu.openUp ? 'translateY(-100%)' : undefined,
          }}
          className="fixed z-[80] w-44 rounded-2xl bg-white dark:bg-[#0f172a] border border-purple-500/30 shadow-xl py-1.5 text-xs"
        >
          <button
            type="button"
            onClick={() => {
              const target = openMenu.item;
              setOpenMenu(null);
              handleOpenCreateModal(target);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-500/15 transition cursor-pointer font-medium"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>View / Edit</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const target = openMenu.item;
              setOpenMenu(null);
              copyToClipboard(target.copyText, target.id);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition cursor-pointer font-medium"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Text</span>
          </button>

          <div className="my-1 border-t border-slate-200/80 dark:border-white/10" />

          <button
            type="button"
            onClick={() => {
              const target = openMenu.item;
              setOpenMenu(null);
              setDeletingItem({ id: target.id, topic: target.topic, businessName: target.businessName });
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition cursor-pointer font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Copy</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredContent.length === 0 && (
        <div className="rounded-2xl sm:rounded-3xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 p-12 text-center space-y-3">
          <Wand2 className="w-12 h-12 text-purple-600 dark:text-purple-400 mx-auto opacity-50" />
          <h3 className="text-lg text-slate-900 dark:text-white font-normal">No AI content matches your filters</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Try resetting your search query or generate new customized content for your business clients.
          </p>
          <button
            onClick={() => {
              setCurrentPage(1);
              setSearchQuery('');
              setSelectedCategory('All Content');
              setSelectedPlatform('All Platforms');
              setSelectedLanguage('All Languages');
            }}
            className="px-4 py-2 rounded-xl bg-purple-600/30 text-purple-700 dark:text-purple-300 border border-purple-500/40 text-xs hover:bg-purple-600/40 transition cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* 9-per-page Pagination Bar */}
      {!loading && (
        <PaginationBar
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          itemLabel="items"
          alwaysShow
          className="bg-slate-50 dark:bg-[#0b1528] border-slate-200/80 dark:border-white/10"
        />
      )}

      {/* ------------------------------------------------------------- */}
      {/* AI CONTENT GENERATOR / EDITOR MODAL */}
      {/* ------------------------------------------------------------- */}
      {isModalOpen && editingContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-3xl max-h-[92vh] rounded-3xl bg-white dark:bg-[#081226] border border-purple-500/40 shadow-2xl flex flex-col overflow-hidden my-auto">
            
            {/* Modal Top Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-white/10 bg-gradient-to-r from-purple-50/90 dark:from-purple-950/40 via-slate-50 dark:via-[#0e172e] to-slate-100 dark:to-[#081226] flex items-start justify-between gap-4 shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">AI Studio</span>
                  <span className="text-slate-600">›</span>
                  <span className="text-purple-700 dark:text-purple-300 font-medium">Generation Hub</span>
                </div>
                <h2 className="text-xl sm:text-2xl text-slate-900 dark:text-white font-normal flex items-center gap-2">
                  <span>{editingContent.businessName ? `${editingContent.businessName} - AI Marketing Studio` : 'Generate AI Content'}</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Custom high-converting promotional copies, festival greetings, and reel scripts.
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Business Name</label>
                  <input
                    type="text"
                    value={editingContent.businessName}
                    onChange={(e) => setEditingContent({ ...editingContent, businessName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">User / Owner Name</label>
                  <input
                    type="text"
                    value={editingContent.userName}
                    onChange={(e) => setEditingContent({ ...editingContent, userName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Content Category</label>
                  <select
                    value={editingContent.category}
                    onChange={(e) => setEditingContent({ ...editingContent, category: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60 cursor-pointer"
                  >
                    {CATEGORIES.filter((c) => c !== 'All Content').map((c) => (
                      <option key={c} value={c} className="bg-white dark:bg-[#081226]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Target Platform</label>
                  <select
                    value={editingContent.platform}
                    onChange={(e) => setEditingContent({ ...editingContent, platform: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60 cursor-pointer"
                  >
                    {PLATFORMS.filter((p) => p !== 'All Platforms').map((p) => (
                      <option key={p} value={p} className="bg-white dark:bg-[#081226]">
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Topic / Occasion / Offer</label>
                  <input
                    type="text"
                    value={editingContent.topic}
                    onChange={(e) => setEditingContent({ ...editingContent, topic: e.target.value })}
                    placeholder="e.g. Diwali Dhamaka 50% Off or Weekend Morning Grocery Blast"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60"
                  />
                </div>
              </div>

              {/* Instant AI Generation Button */}
              <div className="pt-1 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400">Need fresh phrasing? Let SU AI craft your copy.</span>
                <button
                  type="button"
                  onClick={handleSimulatedAIGenerate}
                  disabled={isGenerating}
                  className="px-4 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/40 border border-purple-500/40 text-purple-700 dark:text-purple-200 text-xs flex items-center gap-2 transition cursor-pointer"
                >
                  <Sparkles className={`w-3.5 h-3.5 text-purple-600 dark:text-purple-400 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>{isGenerating ? 'Generating Copy...' : 'Regenerate with SU AI'}</span>
                </button>
              </div>

              {/* Copy Editor */}
              <div>
                <label className="text-xs text-slate-700 dark:text-slate-300 block mb-1.5">Generated Content / Copy</label>
                <textarea
                  rows={6}
                  value={editingContent.copyText}
                  onChange={(e) => setEditingContent({ ...editingContent, copyText: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#0b1528] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-purple-500/60 font-sans leading-relaxed resize-none"
                />
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="p-4 sm:p-5 border-t border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0a1429] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200/80 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/5 transition cursor-pointer text-center"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveContent}
                style={{
                  background: SIGNATURE_GRADIENT,
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-white text-xs font-semibold hover:brightness-110 shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Deploy Copy</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#081226] border border-rose-500/30 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg text-slate-900 dark:text-white font-normal">
                Delete AI Content Copy?
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-normal leading-relaxed">
                Are you sure you want to remove &quot;{deletingItem.topic}&quot; for {deletingItem.businessName}? This copy will be permanently deleted from the admin panel.
              </p>
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.06] hover:bg-slate-100/80 dark:hover:bg-white/[0.1] text-xs text-slate-700 dark:text-slate-300 cursor-pointer transition text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setContentList((prev) => prev.filter((i) => i.id !== deletingItem.id));
                  showToast(`🗑️ Content for "${deletingItem.businessName}" deleted successfully.`);
                  setDeletingItem(null);
                }}
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-600/30 cursor-pointer transition text-center"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AIContentManagementPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#081226] text-slate-900 dark:text-white p-8">Loading AI Content Studio...</div>}>
      <AIContentManagementContent />
    </Suspense>
  );
}

