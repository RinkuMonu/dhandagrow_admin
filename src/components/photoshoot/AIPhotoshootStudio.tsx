'use client';

import React, { useState, useId } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
  ExternalLink,
  Share2,
  Building2,
  Tag,
  Filter,
  Search,
  Zap,
  Sun,
  Maximize2
} from 'lucide-react';

export type PhotoshootType = 'avatar' | 'product';

export interface AIPhotoshootStudioProps {
  initialType?: PhotoshootType;
}

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

// Sample product categories matching the screenshot
const PRODUCT_CATEGORIES = [
  { id: 'food_spices', name: 'Food & Spices', icon: Coffee, desc: 'Packaged foods, gourmet spices, tea & condiments' },
  { id: 'crockery', name: 'Crockery & Kitchenware', icon: Utensils, desc: 'Tableware, cookware, ceramic utensils & cutlery' },
  { id: 'furniture', name: 'Furniture & Living', icon: Home, desc: 'Home decor, furnishings, lighting & art pieces' },
  { id: 'jewellery', name: 'Jewellery', icon: Gem, desc: 'Gold, silver, diamonds, kundan & bridal jewelry' },
  { id: 'apparel', name: 'Apparel & Clothing', icon: Shirt, desc: 'Sarees, kurtas, western wear, formal suits & street' },
  { id: 'footwear', name: 'Footwear & Bags', icon: ShoppingBag, desc: 'Shoes, sneakers, leather handbags & backpacks' },
  { id: 'cosmetics', name: 'Cosmetics & Beauty', icon: Sparkles, desc: 'Skincare, serums, lipsticks & organic cosmetics' },
  { id: 'electronics', name: 'Electronics & Gadgets', icon: Smartphone, desc: 'Smartphones, smartwatches, earbuds & accessories' },
];

// Sample AI Avatar Models for Indian apparel & jewelry
const AVATAR_MODELS = [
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

// Product photography 3D studio backdrops
const PRODUCT_STUDIO_STYLES = [
  {
    id: 'minimal_podium',
    name: 'Minimalist Studio Podium',
    category: 'Studio',
    img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
    desc: 'Geometric cylinders with soft diffused shadows and clean monochrome aesthetic.'
  },
  {
    id: 'luxury_marble',
    name: 'Luxury Marble & Gold Trim',
    category: 'Luxury',
    img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&auto=format&fit=crop&q=80',
    desc: 'Carrara Italian marble slab with warm brushed brass and subtle reflections.'
  },
  {
    id: 'nature_botanical',
    name: 'Botanical Garden & Sunlight',
    category: 'Organic',
    img: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=400&auto=format&fit=crop&q=80',
    desc: 'Natural dappled sunlight through tropical monstera leaves on textured stone.'
  },
  {
    id: 'cyberpunk_neon',
    name: 'Cyberpunk Neon Dark Acrylic',
    category: 'Tech',
    img: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&auto=format&fit=crop&q=80',
    desc: 'Vibrant neon edge glow, smoky atmospheric lighting and reflective black glass.'
  },
  {
    id: 'festive_indian',
    name: 'Festive Diwali & Marigold Setup',
    category: 'Indian Festive',
    img: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=400&auto=format&fit=crop&q=80',
    desc: 'Golden brass thali, fresh marigold flowers and warm diya bokeh lights.'
  },
  {
    id: 'water_splash',
    name: 'Dynamic Water Splash & Ripples',
    category: 'Beverage & Beauty',
    img: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop&q=80',
    desc: 'High-speed frozen crystal droplets, liquid ripples and refreshing refraction.'
  },
];

// Sample registered client businesses
const CLIENT_BUSINESSES = [
  { id: 'dmart', name: 'Dmart.Com', owner: 'Radhakishan Damani', logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&auto=format&fit=crop&q=80' },
  { id: 'pxora', name: 'PXORA Official', owner: 'Vikram Mehta', logo: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=100&auto=format&fit=crop&q=80' },
  { id: 'surat_textiles', name: 'Surat Textiles Hub', owner: 'Rajesh Patel', logo: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=100&auto=format&fit=crop&q=80' },
  { id: 'royal_sweets', name: 'Royal Confectionery', owner: 'Suresh Agrawal', logo: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=100&auto=format&fit=crop&q=80' },
];

// Demo sample uploads for quick 1-click test
const SAMPLE_PRODUCTS = [
  {
    name: 'Banarasi Kanjivaram Silk Saree',
    category: 'apparel',
    images: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500&auto=format&fit=crop&q=80'
    ]
  },
  {
    name: '24K Temple Gold Kundan Necklace',
    category: 'jewellery',
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&auto=format&fit=crop&q=80'
    ]
  },
  {
    name: 'Artisan Brass Chai & Spice Blend',
    category: 'food_spices',
    images: [
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500&auto=format&fit=crop&q=80'
    ]
  },
  {
    name: 'Italian Handcrafted Leather Bag',
    category: 'footwear',
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&auto=format&fit=crop&q=80'
    ]
  }
];

// Pre-generated demo items for My Gallery
interface GalleryItem {
  id: string;
  type: PhotoshootType;
  businessName: string;
  productName: string;
  category: string;
  renderedImg: string;
  modelOrStyle: string;
  resolution: string;
  aspectRatio: string;
  createdAt: string;
}

const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    type: 'avatar',
    businessName: 'Surat Textiles Hub',
    productName: 'Royal Crimson Banarasi Saree',
    category: 'Apparel & Clothing',
    renderedImg: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700&auto=format&fit=crop&q=80',
    modelOrStyle: 'Priya (Mumbai) - Jaipur Palace',
    resolution: '4K Studio Master',
    aspectRatio: '9:16 Vertical',
    createdAt: 'Today, 11:20 AM'
  },
  {
    id: 'gal-2',
    type: 'product',
    businessName: 'Dmart.Com',
    productName: 'Organic Masala Chai Blend',
    category: 'Food & Spices',
    renderedImg: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&auto=format&fit=crop&q=80',
    modelOrStyle: 'Minimalist Studio Podium',
    resolution: '4K Studio Master',
    aspectRatio: '1:1 Square',
    createdAt: 'Today, 10:45 AM'
  },
  {
    id: 'gal-3',
    type: 'avatar',
    businessName: 'PXORA Official',
    productName: 'Heritage Kundan Choker Set',
    category: 'Jewellery',
    renderedImg: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700&auto=format&fit=crop&q=80',
    modelOrStyle: 'Ananya (Jaipur) - Royal Temple',
    resolution: '4K Studio Master',
    aspectRatio: '4:5 Portrait',
    createdAt: 'Yesterday'
  },
  {
    id: 'gal-4',
    type: 'product',
    businessName: 'Royal Confectionery',
    productName: 'Pure Ghee Kaju Katli Box',
    category: 'Food & Spices',
    renderedImg: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=700&auto=format&fit=crop&q=80',
    modelOrStyle: 'Festive Diwali & Marigold Setup',
    resolution: '4K Studio Master',
    aspectRatio: '1:1 Square',
    createdAt: '2 days ago'
  },
  {
    id: 'gal-5',
    type: 'product',
    businessName: 'PXORA Official',
    productName: 'Hydrating Rose Serum 50ml',
    category: 'Cosmetics & Beauty',
    renderedImg: 'https://images.unsplash.com/photo-1608248597359-009765790c88?w=700&auto=format&fit=crop&q=80',
    modelOrStyle: 'Dynamic Water Splash & Ripples',
    resolution: '4K Studio Master',
    aspectRatio: '1:1 Square',
    createdAt: '3 days ago'
  }
];

export function AIPhotoshootStudio({ initialType = 'avatar' }: AIPhotoshootStudioProps) {
  const [studioType, setStudioType] = useState<PhotoshootType>(initialType);
  const [selectedBusiness, setSelectedBusiness] = useState<string>('dmart');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [showTourBanner, setShowTourBanner] = useState<boolean>(true);
  const [isGalleryOpen, setIsGalleryOpen] = useState<boolean>(false);

  // Step 1: Uploads & Category
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [productName, setProductName] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('apparel');

  // Step 2: AI Enhancements
  const [bgRemoval, setBgRemoval] = useState<boolean>(true);
  const [studioLighting, setStudioLighting] = useState<boolean>(true);
  const [aiUpscale4K, setAiUpscale4K] = useState<boolean>(true);
  const [castShadows, setCastShadows] = useState<boolean>(true);
  const [edgeFeathering, setEdgeFeathering] = useState<boolean>(true);

  // Step 3 (Avatar): Model & Style
  const [selectedModel, setSelectedModel] = useState<string>('priya_mumbai');
  const [modelPose, setModelPose] = useState<string>('3/4 Dynamic Angle');
  const [avatarBackdrop, setAvatarBackdrop] = useState<string>('Mumbai Luxury Penthouse');

  // Step 3 (Product): Choose Style
  const [selectedProductStyle, setSelectedProductStyle] = useState<string>('minimal_podium');
  const [lightingMood, setLightingMood] = useState<string>('Softbox Diffused Lighting');

  // Step 4: Instructions
  const [promptInstructions, setPromptInstructions] = useState<string>(
    'Hyper-realistic commercial studio photography, crisp fabric textures, flawless 8k raytracing, high commercial aesthetic, soft rim light'
  );
  const [aspectRatio, setAspectRatio] = useState<string>('1:1 Square');
  const [resolution, setResolution] = useState<string>('4K Studio Master');

  // Step 5: Final Photos
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStage, setGenerationStage] = useState<number>(0);
  const [renderedPhotos, setRenderedPhotos] = useState<string[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [previewModalImg, setPreviewModalImg] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputId = useId();

  // Reset all steps to clean state
  const handleReset = () => {
    setCurrentStep(1);
    setUploadedImages([]);
    setProductName('');
    setRenderedPhotos([]);
    setIsGenerating(false);
    setToastMessage('Studio reset to Step 1 draft.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Quick 1-click sample product filler
  const handleLoadSample = (sample: (typeof SAMPLE_PRODUCTS)[0]) => {
    setProductName(sample.name);
    setSelectedCategory(sample.category);
    setUploadedImages([...sample.images]);
    setToastMessage(`Loaded sample: ${sample.name}`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Add dummy uploaded image
  const handleAddSampleImage = () => {
    if (uploadedImages.length >= 4) return;
    const fallbacks = [
      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&auto=format&fit=crop&q=80'
    ];
    const nextImg = fallbacks[uploadedImages.length % fallbacks.length];
    setUploadedImages((prev) => [...prev, nextImg]);
  };

  // Remove single uploaded image
  const handleRemoveImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Simulate AI Generation
  const handleStartGeneration = () => {
    setIsGenerating(true);
    setGenerationStage(1);

    const stages = [
      'Stage 1/4: Segmenting product geometry & surface normals...',
      studioType === 'avatar'
        ? 'Stage 2/4: Synthesizing Indian AI model pose & fabric drape...'
        : 'Stage 2/4: Calibrating 3D studio pedestal & scene geometry...',
      'Stage 3/4: Simulating multi-point physical raytracing & lighting...',
      'Stage 4/4: Upscaling output to 4K Ultra-HD commercial master...'
    ];

    let current = 1;
    const interval = setInterval(() => {
      current += 1;
      if (current <= 4) {
        setGenerationStage(current);
      } else {
        clearInterval(interval);
        setIsGenerating(false);

        // Populate generated outputs
        const results =
          studioType === 'avatar'
            ? [
                'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=900&auto=format&fit=crop&q=80',
                'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=900&auto=format&fit=crop&q=80',
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=80',
                'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=900&auto=format&fit=crop&q=80'
              ]
            : [
                'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&auto=format&fit=crop&q=80',
                'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&auto=format&fit=crop&q=80',
                'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=900&auto=format&fit=crop&q=80',
                'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=900&auto=format&fit=crop&q=80'
              ];

        setRenderedPhotos(results);

        // Add to gallery
        const activeBiz = CLIENT_BUSINESSES.find((b) => b.id === selectedBusiness);
        const newGalleryItem: GalleryItem = {
          id: `gal-${Date.now()}`,
          type: studioType,
          businessName: activeBiz?.name || 'Dmart.Com',
          productName: productName || 'Commercial Studio Shoot',
          category: PRODUCT_CATEGORIES.find((c) => c.id === selectedCategory)?.name || 'Apparel & Clothing',
          renderedImg: results[0],
          modelOrStyle:
            studioType === 'avatar'
              ? AVATAR_MODELS.find((m) => m.id === selectedModel)?.name || 'Indian Model'
              : PRODUCT_STUDIO_STYLES.find((s) => s.id === selectedProductStyle)?.name || 'Minimalist Studio',
          resolution,
          aspectRatio,
          createdAt: 'Just now'
        };
        setGallery((prev) => [newGalleryItem, ...prev]);

        setToastMessage('🎉 4K Photoshoot successfully generated and saved to gallery!');
        setTimeout(() => setToastMessage(null), 3500);
      }
    }, 900);
  };

  const stepsList = [
    { num: 1, label: '1. Upload Product', icon: Upload },
    { num: 2, label: '2. AI Enhancement', icon: Wand2 },
    {
      num: 3,
      label: studioType === 'avatar' ? '3. Model & Style' : '3. Choose Style',
      icon: studioType === 'avatar' ? Sparkles : Box
    },
    { num: 4, label: '4. Instructions', icon: MessageSquare },
    { num: 5, label: '5. Final Photos', icon: ImageIcon }
  ];

  const currentBusinessObj = CLIENT_BUSINESSES.find((b) => b.id === selectedBusiness) || CLIENT_BUSINESSES[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-roboto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0f1d3a] border border-purple-500/50 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span style={{ fontWeight: 400 }}>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner (Exact Replica from Image 1 & Image 2) */}
      {showTourBanner && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0d162d] via-[#151139] to-[#0d162d] border border-purple-900/30 p-4 sm:p-5 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-purple-300" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400 font-normal">
                    {studioType === 'avatar' ? 'Virtual Models' : 'Photography Studio'}
                  </span>
                  <span className="text-slate-600">›</span>
                  <span className="text-purple-300 font-normal">
                    {studioType === 'avatar' ? 'AI Avatar Photoshoot' : 'AI Product Photography'}
                  </span>
                  <span className="bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2 py-0.5 rounded-full text-[10px] tracking-wide uppercase font-normal">
                    {studioType === 'avatar' ? 'VIRTUAL ACTOR' : 'STUDIO 3D'}
                  </span>
                </div>
                <p style={{ fontWeight: 400 }} className="text-slate-300 text-xs sm:text-sm font-normal">
                  {studioType === 'avatar'
                    ? 'Generate hyper-realistic Indian presenters & digital brand avatars.'
                    : 'Transform raw product pictures into studio-grade commercial product shots.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
              <button
                onClick={() => {
                  setToastMessage('Interactive Dashboard Tour started.');
                  setTimeout(() => setToastMessage(null), 2000);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/40 border border-purple-500/30 text-purple-200 hover:text-white text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-purple-400" />
                <span style={{ fontWeight: 400 }}>Dashboard Tour</span>
              </button>
              <button
                onClick={() => setShowTourBanner(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Studio Header & Action Bar */}
      <div className="rounded-3xl bg-[#081226]/90 border border-purple-900/30 p-6 sm:p-7 shadow-xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left Title & Subtitle */}
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0 shadow-inner">
              {studioType === 'avatar' ? (
                <User className="w-6 h-6 text-purple-300" />
              ) : (
                <Box className="w-6 h-6 text-purple-300" />
              )}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1
                  style={{ fontWeight: 400 }}
                  className="text-2xl sm:text-3xl text-white tracking-tight font-normal"
                >
                  {studioType === 'avatar' ? 'AI Avatar Photoshoot' : 'AI Product Photography'}
                </h1>
                <span className="bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2.5 py-0.5 rounded-full text-[10px] tracking-wide uppercase font-normal">
                  {studioType === 'avatar' ? 'AVATAR STUDIO' : 'PRODUCT STUDIO'}
                </span>
              </div>
              <p
                style={{ fontWeight: 400 }}
                className="text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed font-normal"
              >
                {studioType === 'avatar'
                  ? 'Create studio-quality model photoshoots showcasing your apparel and jewelry with diverse AI fashion models.'
                  : 'Create professional, high-converting product photos for your products using AI.'}
              </p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Mode Switcher Pill */}
            <div className="flex items-center bg-[#060c18] border border-white/10 rounded-2xl p-1">
              <button
                onClick={() => setStudioType('avatar')}
                className={`px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                  studioType === 'avatar'
                    ? 'bg-purple-600/40 text-white border border-purple-500/50 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span style={{ fontWeight: 400 }}>Avatar Studio</span>
              </button>
              <button
                onClick={() => setStudioType('product')}
                className={`px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer ${
                  studioType === 'product'
                    ? 'bg-purple-600/40 text-white border border-purple-500/50 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span style={{ fontWeight: 400 }}>Product Studio</span>
              </button>
            </div>

            {/* Admin Client Selector */}
            <div className="relative">
              <select
                value={selectedBusiness}
                onChange={(e) => {
                  setSelectedBusiness(e.target.value);
                  setToastMessage(`Switched business context to: ${CLIENT_BUSINESSES.find(b => b.id === e.target.value)?.name}`);
                  setTimeout(() => setToastMessage(null), 2000);
                }}
                className="appearance-none bg-[#060c18] border border-white/10 hover:border-purple-500/40 text-slate-200 text-xs px-3.5 py-2.5 pr-8 rounded-2xl focus:outline-none cursor-pointer"
              >
                {CLIENT_BUSINESSES.map((b) => (
                  <option key={b.id} value={b.id} className="bg-[#081226] text-white">
                    Client: {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
            </div>

            {/* My Gallery Button */}
            <button
              onClick={() => setIsGalleryOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-purple-500/40 text-slate-200 hover:text-white text-xs flex items-center gap-2 transition cursor-pointer"
            >
              <Folder className="w-4 h-4 text-purple-400" />
              <span style={{ fontWeight: 400 }}>My Gallery</span>
              <span className="bg-purple-500/20 text-purple-300 text-[10px] px-1.5 py-0.2 rounded-full">
                {gallery.length}
              </span>
            </button>

            {/* Reset Button */}
            <button
              onClick={handleReset}
              className="px-3.5 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 text-xs flex items-center gap-1.5 transition cursor-pointer"
              title="Reset studio"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span style={{ fontWeight: 400 }}>Reset</span>
            </button>
          </div>
        </div>

        {/* 5-Step Stepper Bar (Exact visual replica of screenshot) */}
        <div className="mt-8 pt-6 border-t border-white/[0.08]">
          <div className="relative">
            {/* Connecting line */}
            <div className="absolute top-5 left-8 right-8 h-0.5 bg-slate-800 -z-0" />
            <div
              className="absolute top-5 left-8 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300 -z-0"
              style={{ width: `${((currentStep - 1) / (stepsList.length - 1)) * 95}%` }}
            />

            {/* Step Nodes */}
            <div className="relative z-10 flex items-center justify-between">
              {stepsList.map((step) => {
                const StepIcon = step.icon;
                const isActive = currentStep === step.num;
                const isPassed = currentStep > step.num;

                return (
                  <button
                    key={step.num}
                    onClick={() => setCurrentStep(step.num)}
                    className="flex flex-col items-center gap-2 group cursor-pointer focus:outline-none"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
                        isActive
                          ? 'border-2 border-purple-400 bg-purple-600/30 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] ring-4 ring-purple-500/20 scale-105'
                          : isPassed
                          ? 'border border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                          : 'border border-slate-700/60 bg-[#060c18] text-slate-500 group-hover:text-slate-300 group-hover:border-slate-600'
                      }`}
                    >
                      {isPassed ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <StepIcon className="w-4 h-4" />
                      )}
                    </div>
                    <span
                      style={{ fontWeight: 400 }}
                      className={`text-xs transition-colors hidden sm:block ${
                        isActive
                          ? 'text-purple-300 font-normal'
                          : isPassed
                          ? 'text-slate-300 font-normal'
                          : 'text-slate-500 font-normal'
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* STEP 1: Upload Product Images & Product Category (Exact view from Image 1 & 2) */}
      {currentStep === 1 && (
        <div className="space-y-6">
          {/* Quick Sample Presets bar for instant test */}
          <div className="flex items-center justify-between gap-3 bg-[#081226]/80 border border-purple-900/20 px-5 py-3 rounded-2xl flex-wrap">
            <span style={{ fontWeight: 400 }} className="text-xs text-slate-400 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Quick 1-Click Samples for Testing:</span>
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {SAMPLE_PRODUCTS.map((sample) => (
                <button
                  key={sample.name}
                  onClick={() => handleLoadSample(sample)}
                  className="px-3 py-1 rounded-xl bg-white/[0.04] hover:bg-purple-600/20 border border-white/10 hover:border-purple-500/40 text-[11px] text-slate-300 hover:text-purple-200 transition cursor-pointer"
                >
                  <span style={{ fontWeight: 400 }}>+ {sample.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Card: Upload Product Images (0/4) */}
            <div className="rounded-3xl bg-[#081226]/90 border border-purple-900/30 p-6 sm:p-7 shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ImageIcon className="w-5 h-5 text-purple-400" />
                  <h2 style={{ fontWeight: 400 }} className="text-base sm:text-lg text-white font-normal">
                    Upload Product Images
                  </h2>
                  <span className="bg-purple-500/20 text-purple-300 text-xs px-2.5 py-0.5 rounded-full border border-purple-500/30">
                    {uploadedImages.length}/4
                  </span>
                </div>
              </div>

              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 leading-relaxed font-normal">
                Upload 1 - 4 clear product photos from different angles for the best results.
              </p>

              {/* Product Name Input */}
              <div className="space-y-1.5">
                <label style={{ fontWeight: 400 }} className="text-xs text-slate-300 font-normal">
                  Product / Shoot Title (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Royal Crimson Silk Saree / Designer Spice Jar"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/60"
                />
              </div>

              {/* 4 Image Upload Slots */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const hasImage = uploadedImages[slotIdx];

                  if (hasImage) {
                    return (
                      <div
                        key={slotIdx}
                        className="relative group aspect-square rounded-2xl overflow-hidden border border-purple-500/40 bg-[#060c18] shadow-md"
                      >
                        <Image
                          src={hasImage}
                          alt={`Product view ${slotIdx + 1}`}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        <button
                          onClick={() => handleRemoveImage(slotIdx)}
                          className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-rose-400 hover:text-rose-200 hover:bg-rose-900/80 transition"
                          title="Remove image"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <span className="absolute bottom-1.5 left-1.5 text-[9px] bg-black/60 text-slate-300 px-1.5 py-0.5 rounded-md">
                          Slot {slotIdx + 1}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={slotIdx}
                      onClick={handleAddSampleImage}
                      className="aspect-square rounded-2xl border-2 border-dashed border-white/10 hover:border-purple-500/50 bg-[#060c18]/80 hover:bg-purple-950/20 flex flex-col items-center justify-center gap-2 p-3 text-slate-400 hover:text-purple-300 transition group cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-full bg-white/[0.04] group-hover:bg-purple-500/20 flex items-center justify-center text-slate-400 group-hover:text-purple-300 transition">
                        <Plus className="w-4 h-4" />
                      </div>
                      <span style={{ fontWeight: 400 }} className="text-[11px] font-normal">
                        Add Image
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Upload advice footnote */}
              <div className="p-3.5 rounded-2xl bg-purple-950/20 border border-purple-500/20 text-[11px] text-purple-300 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <span style={{ fontWeight: 400 }}>
                  High-resolution front and 45° angle shots yield 99.4% accurate AI fabric drape & 3D raytracing.
                </span>
              </div>
            </div>

            {/* Right Card: Product Category * (Exact replica of Image 1 & 2) */}
            <div className="rounded-3xl bg-[#081226]/90 border border-purple-900/30 p-6 sm:p-7 shadow-xl space-y-5">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-purple-400" />
                <h2 style={{ fontWeight: 400 }} className="text-base sm:text-lg text-white font-normal flex items-center gap-1">
                  Product Category <span className="text-pink-400">*</span>
                </h2>
              </div>

              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 leading-relaxed font-normal">
                Select product type to calibrate AI lighting & camera perspective.
              </p>

              {/* Grid of 8 Category Cards */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                {PRODUCT_CATEGORIES.map((cat) => {
                  const CatIcon = cat.icon;
                  const isSelected = selectedCategory === cat.id;

                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all duration-150 flex items-center gap-3 cursor-pointer ${
                        isSelected
                          ? 'border-purple-500 bg-purple-600/25 text-white shadow-lg shadow-purple-500/20 ring-1 ring-purple-500/40'
                          : 'border-white/10 bg-[#060c18]/80 text-slate-300 hover:text-white hover:border-white/20 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-purple-500/30 text-white'
                            : 'bg-white/[0.05] text-purple-300'
                        }`}
                      >
                        <CatIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          style={{ fontWeight: 400 }}
                          className={`text-xs block truncate font-normal ${
                            isSelected ? 'text-white' : 'text-slate-200'
                          }`}
                        >
                          {cat.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Bottom Step 1 Action */}
              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setCurrentStep(2)}
                  style={{ background: SIGNATURE_GRADIENT, fontWeight: 400 }}
                  className="px-6 py-3 rounded-2xl text-white text-xs hover:brightness-110 shadow-lg shadow-purple-500/25 flex items-center gap-2 transition cursor-pointer"
                >
                  <span style={{ fontWeight: 400 }}>Next: AI Enhancement</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: AI Enhancement */}
      {currentStep === 2 && (
        <div className="rounded-3xl bg-[#081226]/90 border border-purple-900/30 p-6 sm:p-7 shadow-xl space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-1">
              <h2 style={{ fontWeight: 400 }} className="text-xl text-white font-normal flex items-center gap-2.5">
                <Wand2 className="w-5 h-5 text-purple-400" />
                AI Pre-Processing & Optical Enhancement
              </h2>
              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                Antigravity SU AI automatically optimizes geometry, removes messy backgrounds, and calibrates lighting.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs text-slate-300 transition"
              >
                ← Back
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                style={{ background: SIGNATURE_GRADIENT, fontWeight: 400 }}
                className="px-6 py-2.5 rounded-xl text-white text-xs hover:brightness-110 shadow-md transition"
              >
                {studioType === 'avatar' ? 'Next: Model & Style →' : 'Next: Choose Style →'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-3">
            {/* Feature 1 */}
            <div
              onClick={() => setBgRemoval(!bgRemoval)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                bgRemoval
                  ? 'border-purple-500/60 bg-purple-600/20'
                  : 'border-white/10 bg-[#060c18]/80 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontWeight: 400 }} className="text-sm text-white font-normal">
                  Automatic Background Removal
                </span>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${bgRemoval ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                  {bgRemoval ? <Check className="w-3 h-3" /> : ''}
                </span>
              </div>
              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                Sub-pixel AI alpha matting cleanly cuts out intricate saree borders, jewelry chains, and transparent glass.
              </p>
            </div>

            {/* Feature 2 */}
            <div
              onClick={() => setStudioLighting(!studioLighting)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                studioLighting
                  ? 'border-purple-500/60 bg-purple-600/20'
                  : 'border-white/10 bg-[#060c18]/80 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontWeight: 400 }} className="text-sm text-white font-normal">
                  Studio Lighting Match
                </span>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${studioLighting ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                  {studioLighting ? <Check className="w-3 h-3" /> : ''}
                </span>
              </div>
              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                Matches the product surface highlights to the chosen environment's light temperature and falloff.
              </p>
            </div>

            {/* Feature 3 */}
            <div
              onClick={() => setAiUpscale4K(!aiUpscale4K)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                aiUpscale4K
                  ? 'border-purple-500/60 bg-purple-600/20'
                  : 'border-white/10 bg-[#060c18]/80 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontWeight: 400 }} className="text-sm text-white font-normal">
                  4K Ultra-HD Texture Upscale
                </span>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${aiUpscale4K ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                  {aiUpscale4K ? <Check className="w-3 h-3" /> : ''}
                </span>
              </div>
              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                Reconstructs micro-details: silk threads, metallic gold sheen, and diamond sparkle at 300 DPI.
              </p>
            </div>

            {/* Feature 4 */}
            <div
              onClick={() => setCastShadows(!castShadows)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                castShadows
                  ? 'border-purple-500/60 bg-purple-600/20'
                  : 'border-white/10 bg-[#060c18]/80 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontWeight: 400 }} className="text-sm text-white font-normal">
                  Cast Realistic Contact Shadows
                </span>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${castShadows ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                  {castShadows ? <Check className="w-3 h-3" /> : ''}
                </span>
              </div>
              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                Calculates contact occlusion under pedestals, footwear, and apparel drapes so products look firmly grounded.
              </p>
            </div>

            {/* Feature 5 */}
            <div
              onClick={() => setEdgeFeathering(!edgeFeathering)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                edgeFeathering
                  ? 'border-purple-500/60 bg-purple-600/20'
                  : 'border-white/10 bg-[#060c18]/80 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontWeight: 400 }} className="text-sm text-white font-normal">
                  Edge Feathering & Reflection
                </span>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${edgeFeathering ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                  {edgeFeathering ? <Check className="w-3 h-3" /> : ''}
                </span>
              </div>
              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                Eliminates green/white edge fringing and reflects studio color tones onto the product contours.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Model & Style (Avatar mode) OR Choose Style (Product mode) */}
      {currentStep === 3 && (
        <div className="rounded-3xl bg-[#081226]/90 border border-purple-900/30 p-6 sm:p-7 shadow-xl space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-1">
              <h2 style={{ fontWeight: 400 }} className="text-xl text-white font-normal flex items-center gap-2.5">
                {studioType === 'avatar' ? (
                  <>
                    <Sparkles className="w-5 h-5 text-purple-400" />
                    Select Indian AI Fashion Model & Backdrop
                  </>
                ) : (
                  <>
                    <Box className="w-5 h-5 text-purple-400" />
                    Choose 3D Commercial Studio Style & Pedestal
                  </>
                )}
              </h2>
              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                {studioType === 'avatar'
                  ? 'Trained on diverse Indian ethnicities, skin tones, postures, and apparel draping.'
                  : 'Select high-converting commercial presets calibrated for catalog & e-commerce conversions.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs text-slate-300 transition"
              >
                ← Back
              </button>
              <button
                onClick={() => setCurrentStep(4)}
                style={{ background: SIGNATURE_GRADIENT, fontWeight: 400 }}
                className="px-6 py-2.5 rounded-xl text-white text-xs hover:brightness-110 shadow-md transition"
              >
                Next: Instructions →
              </button>
            </div>
          </div>

          {/* Avatar Studio: Indian Model cards */}
          {studioType === 'avatar' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {AVATAR_MODELS.map((model) => {
                  const isSelected = selectedModel === model.id;

                  return (
                    <div
                      key={model.id}
                      onClick={() => setSelectedModel(model.id)}
                      className={`rounded-2xl border overflow-hidden p-3.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-purple-500 bg-purple-600/20 shadow-xl shadow-purple-500/20 ring-2 ring-purple-500/40'
                          : 'border-white/10 bg-[#060c18]/80 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0">
                          <Image
                            src={model.avatarImg}
                            alt={model.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <span style={{ fontWeight: 400 }} className="text-sm text-white font-normal truncate">
                              {model.name}
                            </span>
                            {isSelected && (
                              <span className="w-4 h-4 rounded-full bg-purple-500 text-white flex items-center justify-center text-[10px]">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <span style={{ fontWeight: 400 }} className="text-[11px] text-purple-300 font-normal block">
                            {model.style}
                          </span>
                          <span style={{ fontWeight: 400 }} className="text-[10px] text-slate-400 font-normal block">
                            {model.gender} • {model.age}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                        {model.tags.map((t) => (
                          <span key={t} className="text-[9px] bg-white/[0.06] text-slate-300 px-2 py-0.5 rounded-md">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Model Pose & Backdrop Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <label style={{ fontWeight: 400 }} className="text-xs text-slate-300 font-normal">
                    Model Pose & Camera Framing
                  </label>
                  <select
                    value={modelPose}
                    onChange={(e) => setModelPose(e.target.value)}
                    className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
                  >
                    <option value="Front Confident Standing">Front Confident Standing</option>
                    <option value="3/4 Dynamic Angle">3/4 Dynamic Angle (Recommended)</option>
                    <option value="Runway Walking Motion">Runway Walking Motion</option>
                    <option value="Bust / Jewelry Close-Up">Bust / Jewelry Close-Up</option>
                    <option value="Sitting Elegance on Velvet Armchair">Sitting Elegance on Velvet Armchair</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label style={{ fontWeight: 400 }} className="text-xs text-slate-300 font-normal">
                    Environment & Background Scene
                  </label>
                  <select
                    value={avatarBackdrop}
                    onChange={(e) => setAvatarBackdrop(e.target.value)}
                    className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
                  >
                    <option value="Mumbai Luxury Penthouse">Mumbai Luxury Penthouse (Modern)</option>
                    <option value="Jaipur Heritage Royal Palace">Jaipur Heritage Royal Palace (Traditional)</option>
                    <option value="Minimalist Neutral Studio Gray">Minimalist Neutral Studio Gray (Catalog)</option>
                    <option value="Sunlit Courtyard & Marigolds">Sunlit Courtyard & Marigolds (Festive)</option>
                    <option value="Urban High-Street Fashion">Urban High-Street Fashion (Contemporary)</option>
                  </select>
                </div>
              </div>
            </div>
          ) : (
            /* Product Photography Studio Styles */
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PRODUCT_STUDIO_STYLES.map((style) => {
                  const isSelected = selectedProductStyle === style.id;

                  return (
                    <div
                      key={style.id}
                      onClick={() => setSelectedProductStyle(style.id)}
                      className={`rounded-2xl border overflow-hidden transition-all cursor-pointer ${
                        isSelected
                          ? 'border-purple-500 bg-purple-600/20 shadow-xl shadow-purple-500/20 ring-2 ring-purple-500/40'
                          : 'border-white/10 bg-[#060c18]/80 hover:border-white/20'
                      }`}
                    >
                      <div className="relative aspect-video w-full overflow-hidden">
                        <Image
                          src={style.img}
                          alt={style.name}
                          fill
                          className="object-cover"
                        />
                        <span className="absolute top-2 left-2 text-[10px] bg-black/70 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30">
                          {style.category}
                        </span>
                        {isSelected && (
                          <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-purple-500 text-white flex items-center justify-center text-xs">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 space-y-1">
                        <span style={{ fontWeight: 400 }} className="text-sm text-white font-normal block">
                          {style.name}
                        </span>
                        <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal leading-relaxed">
                          {style.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Lighting Mood */}
              <div className="space-y-2 pt-2">
                <label style={{ fontWeight: 400 }} className="text-xs text-slate-300 font-normal">
                  Studio Lighting Mood & Color Temperature
                </label>
                <select
                  value={lightingMood}
                  onChange={(e) => setLightingMood(e.target.value)}
                  className="w-full bg-[#060c18] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/60"
                >
                  <option value="Softbox Diffused Lighting">Softbox Diffused Studio Lighting (Catalog Standard)</option>
                  <option value="Dramatic High-Contrast Spotlight">Dramatic High-Contrast Spotlight (Luxury Goods)</option>
                  <option value="Warm Golden Hour Sunlight">Warm Golden Hour Sunlight (Food & Lifestyle)</option>
                  <option value="Crisp Clean E-Commerce White">Crisp Clean E-Commerce White (Amazon/Flipkart)</option>
                  <option value="Cinematic Neon & Ambient Color Rim">Cinematic Neon & Ambient Color Rim (Electronics)</option>
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 4: Instructions & Aspect Ratio */}
      {currentStep === 4 && (
        <div className="rounded-3xl bg-[#081226]/90 border border-purple-900/30 p-6 sm:p-7 shadow-xl space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-1">
              <h2 style={{ fontWeight: 400 }} className="text-xl text-white font-normal flex items-center gap-2.5">
                <MessageSquare className="w-5 h-5 text-purple-400" />
                Custom AI Directives & Optical Parameters
              </h2>
              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                Refine the photoshoot instructions, target channels, aspect ratios, and render quality.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStep(3)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs text-slate-300 transition"
              >
                ← Back
              </button>
              <button
                onClick={() => setCurrentStep(5)}
                style={{ background: SIGNATURE_GRADIENT, fontWeight: 400 }}
                className="px-6 py-2.5 rounded-xl text-white text-xs hover:brightness-110 shadow-md transition"
              >
                Next: Final Photos →
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {/* Custom AI Prompt instructions */}
            <div className="space-y-2">
              <label style={{ fontWeight: 400 }} className="text-xs text-slate-300 font-normal">
                AI Prompt Instructions / Lighting Directives
              </label>
              <textarea
                rows={3}
                value={promptInstructions}
                onChange={(e) => setPromptInstructions(e.target.value)}
                className="w-full bg-[#060c18] border border-white/10 rounded-2xl p-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/60 leading-relaxed"
              />
            </div>

            {/* Quick Keyword Modifier Chips */}
            <div className="space-y-2">
              <span style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                Quick Modifier Chips:
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  'Leica 50mm f/1.2 Bokeh',
                  'Commercial Catalog White',
                  'Sharp Fabric Weave Detail',
                  'Soft Warm Rim Light',
                  'Reflective Acrylic Surface',
                  'Diwali Diya Glow'
                ].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => setPromptInstructions((prev) => `${prev}, ${chip}`)}
                    className="px-3 py-1 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 hover:text-white text-[11px] transition cursor-pointer"
                  >
                    <span style={{ fontWeight: 400 }}>+ {chip}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Aspect Ratio & Resolution Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3">
              <div className="space-y-2">
                <label style={{ fontWeight: 400 }} className="text-xs text-slate-300 font-normal">
                  Target Canvas & Aspect Ratio
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: '1:1 Square', sub: 'Instagram Feed, Amazon, Shopify' },
                    { label: '9:16 Vertical', sub: 'Instagram Reels, Stories, Shorts' },
                    { label: '4:5 Portrait', sub: 'Instagram Portrait Feed' },
                    { label: '16:9 Landscape', sub: 'Website Hero, YouTube, Banners' }
                  ].map((ratio) => {
                    const isSelected = aspectRatio === ratio.label;

                    return (
                      <button
                        key={ratio.label}
                        onClick={() => setAspectRatio(ratio.label)}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          isSelected
                            ? 'border-purple-500 bg-purple-600/25 text-white'
                            : 'border-white/10 bg-[#060c18] text-slate-400 hover:text-white'
                        }`}
                      >
                        <span style={{ fontWeight: 400 }} className="text-xs text-white block font-normal">
                          {ratio.label}
                        </span>
                        <span style={{ fontWeight: 400 }} className="text-[10px] text-slate-400 font-normal block truncate">
                          {ratio.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label style={{ fontWeight: 400 }} className="text-xs text-slate-300 font-normal">
                  Render Quality & Master Export
                </label>
                <div className="space-y-2">
                  {[
                    { label: '4K Studio Master', sub: '3840 x 3840px (Ultra-realistic, 300 DPI)', badge: 'Recommended' },
                    { label: '2K Quad HD', sub: '2048 x 2048px (Fast Web Publishing)' },
                    { label: '1080p Standard', sub: '1080 x 1080px (Draft & Social Preview)' }
                  ].map((res) => {
                    const isSelected = resolution === res.label;

                    return (
                      <button
                        key={res.label}
                        onClick={() => setResolution(res.label)}
                        className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'border-purple-500 bg-purple-600/25 text-white'
                            : 'border-white/10 bg-[#060c18] text-slate-400 hover:text-white'
                        }`}
                      >
                        <div>
                          <span style={{ fontWeight: 400 }} className="text-xs text-white block font-normal">
                            {res.label}
                          </span>
                          <span style={{ fontWeight: 400 }} className="text-[10px] text-slate-400 font-normal">
                            {res.sub}
                          </span>
                        </div>
                        {res.badge && (
                          <span className="bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[9px] px-2 py-0.5 rounded-full font-normal">
                            {res.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: Final Photos & Generation Results */}
      {currentStep === 5 && (
        <div className="rounded-3xl bg-[#081226]/90 border border-purple-900/30 p-6 sm:p-7 shadow-xl space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-1">
              <h2 style={{ fontWeight: 400 }} className="text-xl text-white font-normal flex items-center gap-2.5">
                <ImageIcon className="w-5 h-5 text-purple-400" />
                Final Studio Renders & Client Exports
              </h2>
              <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                Commercial quality renders ready for instant download, brand kit storage, or live client delivery.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStep(4)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs text-slate-300 transition"
              >
                ← Back
              </button>
            </div>
          </div>

          {/* Trigger Generate Button */}
          {renderedPhotos.length === 0 && !isGenerating && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 rounded-3xl bg-[#060c18]/80 border border-dashed border-purple-500/30 p-8">
              <div className="w-16 h-16 rounded-full bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-purple-400" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 style={{ fontWeight: 400 }} className="text-lg text-white font-normal">
                  Ready to Render {studioType === 'avatar' ? 'AI Avatar Photoshoot' : 'Product Studio Shots'}
                </h3>
                <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal leading-relaxed">
                  Generating for <strong className="text-purple-300">{currentBusinessObj.name}</strong> •{' '}
                  {aspectRatio} • {resolution}
                </p>
              </div>
              <button
                onClick={handleStartGeneration}
                style={{ background: SIGNATURE_GRADIENT, fontWeight: 400 }}
                className="px-8 py-4 rounded-2xl text-white text-sm hover:brightness-110 shadow-xl shadow-purple-500/30 flex items-center gap-2.5 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span style={{ fontWeight: 400 }}>
                  Generate AI Photoshoot (5 Credits)
                </span>
              </button>
            </div>
          )}

          {/* Generation Progress Simulation */}
          {isGenerating && (
            <div className="py-14 flex flex-col items-center justify-center text-center space-y-5 rounded-3xl bg-[#060c18]/90 border border-purple-500/40 p-8">
              <div className="w-16 h-16 rounded-full border-4 border-purple-500/30 border-t-purple-400 animate-spin flex items-center justify-center" />
              <div className="space-y-2">
                <h3 style={{ fontWeight: 400 }} className="text-base sm:text-lg text-white font-normal">
                  Rendering Commercial 4K Master...
                </h3>
                <p style={{ fontWeight: 400 }} className="text-xs text-purple-300 font-normal">
                  {generationStage === 1 && 'Segmenting product geometry & surface normals...'}
                  {generationStage === 2 && (studioType === 'avatar' ? 'Synthesizing Indian AI model pose & fabric drape...' : 'Calibrating 3D studio pedestal & reflections...')}
                  {generationStage === 3 && 'Simulating multi-point physical raytracing & lighting...'}
                  {generationStage === 4 && 'Upscaling output to 4K Ultra-HD commercial master...'}
                </p>
              </div>
              <div className="w-64 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                  style={{ width: `${generationStage * 25}%` }}
                />
              </div>
            </div>
          )}

          {/* Rendered 4K Results Grid */}
          {renderedPhotos.length > 0 && !isGenerating && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <span style={{ fontWeight: 400 }} className="text-xs text-emerald-400 flex items-center gap-1.5 font-normal">
                  <CheckCircle2 className="w-4 h-4" />
                  Successfully rendered 4 high-resolution commercial views
                </span>
                <button
                  onClick={handleStartGeneration}
                  className="px-4 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span style={{ fontWeight: 400 }}>Re-generate Variations</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderedPhotos.map((photoUrl, idx) => (
                  <div
                    key={idx}
                    className="group relative rounded-2xl overflow-hidden border border-purple-500/30 bg-[#060c18] shadow-lg"
                  >
                    <div className="relative aspect-square w-full">
                      <Image
                        src={photoUrl}
                        alt={`Render ${idx + 1}`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="p-3 bg-[#081226]/95 border-t border-white/[0.08] space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span style={{ fontWeight: 400 }} className="text-white font-normal">
                          Render #{idx + 1}
                        </span>
                        <span className="text-purple-300 bg-purple-500/20 text-[9px] px-1.5 py-0.5 rounded">
                          4K Master
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setPreviewModalImg(photoUrl)}
                          className="flex-1 py-1.5 rounded-xl bg-white/[0.06] hover:bg-purple-600/30 text-white text-[11px] flex items-center justify-center gap-1 transition"
                        >
                          <Eye className="w-3 h-3 text-purple-300" />
                          <span style={{ fontWeight: 400 }}>Preview</span>
                        </button>
                        <a
                          href={photoUrl}
                          download={`photoshoot-${idx + 1}.jpg`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white transition"
                          title="Download 4K"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Slide-Over / Full Drawer: My Gallery */}
      {isGalleryOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end animate-in fade-in">
          <div className="w-full max-w-2xl bg-[#081226] border-l border-purple-900/40 h-full overflow-y-auto p-6 sm:p-7 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <Folder className="w-6 h-6 text-purple-400" />
                <div>
                  <h2 style={{ fontWeight: 400 }} className="text-lg text-white font-normal">
                    Photoshoot Master Gallery
                  </h2>
                  <p style={{ fontWeight: 400 }} className="text-xs text-slate-400 font-normal">
                    Generated commercial renders across all registered businesses
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsGalleryOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Gallery Items List */}
            <div className="space-y-4">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#060c18]/80 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:border-purple-500/40 transition"
                >
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-purple-500/30">
                    <Image
                      src={item.renderedImg}
                      alt={item.productName}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span style={{ fontWeight: 400 }} className="text-sm text-white font-normal truncate">
                        {item.productName}
                      </span>
                      <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full uppercase">
                        {item.type}
                      </span>
                    </div>
                    <span style={{ fontWeight: 400 }} className="text-xs text-purple-300 font-normal block">
                      Client: {item.businessName} • {item.category}
                    </span>
                    <span style={{ fontWeight: 400 }} className="text-[11px] text-slate-400 font-normal block">
                      Preset: {item.modelOrStyle} • {item.resolution}
                    </span>
                    <span style={{ fontWeight: 400 }} className="text-[10px] text-slate-500 font-normal block">
                      Generated: {item.createdAt}
                    </span>
                  </div>

                  <div className="flex sm:flex-col items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => setPreviewModalImg(item.renderedImg)}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-purple-600/30 text-xs text-white flex items-center gap-1.5 transition"
                    >
                      <Eye className="w-3.5 h-3.5 text-purple-300" />
                      <span style={{ fontWeight: 400 }}>View</span>
                    </button>
                    <a
                      href={item.renderedImg}
                      download={`${item.productName}.jpg`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-slate-300 hover:text-white transition"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Image Full-Screen Zoom Modal */}
      {previewModalImg && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setPreviewModalImg(null)}
              className="absolute -top-12 right-0 p-2 text-white hover:text-rose-400 transition"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="relative w-full aspect-square max-h-[80vh] rounded-2xl overflow-hidden border border-purple-500/40 shadow-2xl">
              <Image
                src={previewModalImg}
                alt="4K Studio Master"
                fill
                className="object-contain"
              />
            </div>
            <div className="mt-4 flex items-center gap-3">
              <a
                href={previewModalImg}
                download="dhandagrow-photoshoot-master.jpg"
                target="_blank"
                rel="noopener noreferrer"
                style={{ background: SIGNATURE_GRADIENT, fontWeight: 400 }}
                className="px-5 py-2.5 rounded-xl text-white text-xs flex items-center gap-2 hover:brightness-110 shadow-lg"
              >
                <Download className="w-4 h-4" />
                <span style={{ fontWeight: 400 }}>Download High-Res Master</span>
              </a>
              <button
                onClick={() => {
                  setToastMessage('Exported to Client Brand Kit.');
                  setTimeout(() => setToastMessage(null), 2000);
                }}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs flex items-center gap-1.5"
              >
                <Building2 className="w-4 h-4 text-purple-300" />
                <span style={{ fontWeight: 400 }}>Save to Brand Kit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

