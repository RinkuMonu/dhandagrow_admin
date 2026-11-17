'use client';

import React, { useState } from 'react';
import {
  UserCheck,
  Search,
  Plus,
  Filter,
  Instagram,
  Youtube,
  Linkedin,
  MessageCircle,
  ExternalLink,
  TrendingUp,
  Users,
  Award,
  DollarSign,
  Phone,
  Mail,
  MapPin,
  X,
  CheckCircle2,
  ChevronDown,
  User,
  AtSign,
  Tag,
} from 'lucide-react';
import { InfluencerRecord } from '@/lib/types';

const INITIAL_INFLUENCERS: InfluencerRecord[] = [
  {
    id: 'inf-1',
    name: 'Pooja Sharma',
    handle: '@poojasharma_ethnic',
    platform: 'Instagram',
    category: 'Retail & Dukan',
    followers: '185K',
    engagementRate: '4.8%',
    location: 'Surat, Gujarat',
    status: 'Active',
    dealsClosed: 8,
    revenueGenerated: '₹3,40,000',
    contactEmail: 'pooja.collab@gmail.com',
    contactPhone: '+91 98251 44321',
  },
  {
    id: 'inf-2',
    name: 'Aman Verma',
    handle: '@delhifoodanddukan',
    platform: 'Instagram',
    category: 'Food & Cafe',
    followers: '320K',
    engagementRate: '6.2%',
    location: 'Delhi NCR',
    status: 'Active',
    dealsClosed: 12,
    revenueGenerated: '₹4,85,000',
    contactEmail: 'aman@delhifoodie.in',
    contactPhone: '+91 99110 55432',
  },
  {
    id: 'inf-3',
    name: 'Tech Vyapar Hindi',
    handle: '@techvyapar',
    platform: 'YouTube',
    category: 'Tech & AI',
    followers: '540K',
    engagementRate: '7.1%',
    location: 'Jaipur, Rajasthan',
    status: 'Negotiation',
    dealsClosed: 3,
    revenueGenerated: '₹1,20,000',
    contactEmail: 'business@techvyapar.com',
    contactPhone: '+91 94140 22319',
  },
  {
    id: 'inf-4',
    name: 'Vikram Rajput',
    handle: '@vikram_retailgrowth',
    platform: 'LinkedIn',
    category: 'Local Business',
    followers: '42K',
    engagementRate: '5.4%',
    location: 'Mumbai, Maharashtra',
    status: 'Active',
    dealsClosed: 5,
    revenueGenerated: '₹2,10,000',
    contactEmail: 'vikram@retailedge.co',
    contactPhone: '+91 98200 99881',
  },
  {
    id: 'inf-5',
    name: 'Ritu Khandelwal',
    handle: '@jaipurfashionwalk',
    platform: 'Instagram',
    category: 'Retail & Dukan',
    followers: '96K',
    engagementRate: '3.9%',
    location: 'Jaipur, Rajasthan',
    status: 'Outreach',
    dealsClosed: 0,
    revenueGenerated: '₹0',
    contactEmail: 'ritu@fashionwalk.in',
    contactPhone: '+91 97841 33210',
  },
  {
    id: 'inf-6',
    name: 'Harshita Rao',
    handle: '@bengalurubusinessbuzz',
    platform: 'Instagram',
    category: 'Local Business',
    followers: '210K',
    engagementRate: '5.1%',
    location: 'Bengaluru, Karnataka',
    status: 'Completed',
    dealsClosed: 6,
    revenueGenerated: '₹1,95,000',
    contactEmail: 'harshita@buzzblr.com',
    contactPhone: '+91 98450 77112',
  },
];

export default function InfluencersPage() {
  const [influencers, setInfluencers] = useState<InfluencerRecord[]>(INITIAL_INFLUENCERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New influencer form state
  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [newPlatform, setNewPlatform] = useState<InfluencerRecord['platform']>('Instagram');
  const [newCategory, setNewCategory] = useState<InfluencerRecord['category']>('Retail & Dukan');
  const [newFollowers, setNewFollowers] = useState('');
  const [newEngagement, setNewEngagement] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleStatusChange = (id: string, newStatus: InfluencerRecord['status']) => {
    setInfluencers((prev) =>
      prev.map((inf) => (inf.id === id ? { ...inf, status: newStatus } : inf))
    );
    showToast(`Creator status updated to ${newStatus}`);
  };

  const handleAddInfluencer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const nameToSave = newName.trim() || 'Ramesh Soni (Creator)';
    const rawHandle = newHandle.trim() || 'surat_vyapar';
    const handleToSave = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;

    const newCreator: InfluencerRecord = {
      id: `inf-${Date.now()}`,
      name: nameToSave,
      handle: handleToSave,
      platform: newPlatform,
      category: newCategory,
      followers: newFollowers.trim() || '150K',
      engagementRate: newEngagement.trim() || '5.2%',
      location: newLocation.trim() || 'Ahmedabad, Gujarat',
      status: 'Outreach',
      dealsClosed: 0,
      revenueGenerated: '₹0',
      contactEmail: newEmail.trim() || 'creator@domain.com',
      contactPhone: newPhone.trim() || '+91 98765 43210',
    };

    setInfluencers([newCreator, ...influencers]);
    setModalOpen(false);
    showToast(`Influencer "${nameToSave}" added successfully`);

    // Reset
    setNewName('');
    setNewHandle('');
    setNewFollowers('');
    setNewEngagement('');
    setNewLocation('');
    setNewEmail('');
    setNewPhone('');
  };

  const fillDemoData = () => {
    setNewName('Kavita Patel');
    setNewHandle('@kavita_sarees');
    setNewPlatform('Instagram');
    setNewCategory('Retail & Dukan');
    setNewFollowers('240K');
    setNewEngagement('6.4%');
    setNewLocation('Surat, Gujarat');
    setNewEmail('kavita.collab@gmail.com');
    setNewPhone('+91 98250 88712');
    showToast('Demo creator data auto-filled');
  };

  const filteredInfluencers = influencers.filter((inf) => {
    const matchesSearch =
      inf.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inf.handle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inf.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inf.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPlatform =
      platformFilter === 'all' || inf.platform.toLowerCase() === platformFilter.toLowerCase();

    const matchesStatus =
      statusFilter === 'all' || inf.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesPlatform && matchesStatus;
  });

  const getPlatformIcon = (platform: InfluencerRecord['platform']) => {
    switch (platform) {
      case 'Instagram':
        return <Instagram className="w-4 h-4 text-pink-400" />;
      case 'YouTube':
        return <Youtube className="w-4 h-4 text-red-400" />;
      case 'LinkedIn':
        return <Linkedin className="w-4 h-4 text-sky-400" />;
      default:
        return <MessageCircle className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-200 text-xs font-normal shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-purple-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/40 flex items-center justify-center shrink-0 text-purple-400 shadow-sm shadow-purple-950/20">
            <UserCheck className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-normal text-white tracking-tight">
              Influencer Marketing & Creator Hub
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 font-normal">
              Manage regional business influencers, affiliate onboarding and lead acquisition ROI
            </p>
          </div>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-normal text-white bg-[#7d36fa] hover:bg-[#6c2ee0] transition border border-purple-500/40 shadow-lg shadow-purple-950/40 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Influencer</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card p-4 border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.16)] hover:border-purple-400 hover:shadow-[0_0_22px_rgba(125,54,250,0.28)] transition-all duration-300">
          <div className="text-[11px] text-slate-400 font-normal uppercase tracking-wider">Creators Listed</div>
          <div className="text-2xl font-normal text-white mt-1">{influencers.length}</div>
          <div className="text-[10px] text-slate-500 mt-1 font-normal">Active creator partners</div>
        </div>

        <div className="glass-card p-4 border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.16)] hover:border-purple-400 hover:shadow-[0_0_22px_rgba(125,54,250,0.28)] transition-all duration-300">
          <div className="text-[11px] text-slate-400 font-normal uppercase tracking-wider">Active Campaigns</div>
          <div className="text-2xl font-normal text-purple-400 mt-1">
            {influencers.filter((i) => i.status === 'Active').length}
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-normal">Currently running promotions</div>
        </div>

        <div className="glass-card p-4 border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.16)] hover:border-purple-400 hover:shadow-[0_0_22px_rgba(125,54,250,0.28)] transition-all duration-300">
          <div className="text-[11px] text-slate-400 font-normal uppercase tracking-wider">Audience Reach</div>
          <div className="text-2xl font-normal text-emerald-400 mt-1">1.39M</div>
          <div className="text-[10px] text-slate-500 mt-1 font-normal">Tier 2 & 3 Indian merchants</div>
        </div>

        <div className="glass-card p-4 border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.16)] hover:border-purple-400 hover:shadow-[0_0_22px_rgba(125,54,250,0.28)] transition-all duration-300">
          <div className="text-[11px] text-slate-400 font-normal uppercase tracking-wider">Attributed Revenue</div>
          <div className="text-2xl font-normal text-white mt-1">₹13.5 Lakhs</div>
          <div className="text-[10px] text-slate-500 mt-1 font-normal">Direct subscription conversions</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by creator name, @handle, city or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass-input pl-10 pr-4 py-2 w-full rounded-xl text-xs text-slate-200 placeholder-slate-500 font-normal"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Platform Filter */}
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="glass-input px-3.5 py-2 rounded-xl text-xs text-slate-200 font-normal cursor-pointer"
          >
            <option value="all">All Platforms</option>
            <option value="instagram">Instagram</option>
            <option value="youtube">YouTube</option>
            <option value="linkedin">LinkedIn</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="glass-input px-3.5 py-2 rounded-xl text-xs text-slate-200 font-normal cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="outreach">Outreach</option>
            <option value="negotiation">Negotiation</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Influencers Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInfluencers.length === 0 ? (
          <div className="col-span-full glass-card p-12 text-center">
            <UserCheck className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-normal text-white">No influencers match your filter</h3>
            <p className="text-xs text-slate-400 mt-1 font-normal">
              Try searching with a different term or clear applied filters.
            </p>
          </div>
        ) : (
          filteredInfluencers.map((creator) => (
            <div
              key={creator.id}
              className="glass-card p-5 rounded-2xl flex flex-col justify-between space-y-4 border border-purple-500/25 hover:border-purple-500/50 shadow-md shadow-purple-950/20 hover:shadow-[0_0_20px_rgba(125,54,250,0.18)] transition-all duration-300 bg-[#081226]/85"
            >
              {/* Top Row: Avatar, Name, Handle & Status */}
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] flex items-center justify-center text-white text-base font-normal shrink-0 border border-purple-500/30 shadow-md">
                      {creator.name.charAt(0)}
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#081226] border border-white/10 flex items-center justify-center shadow">
                        {getPlatformIcon(creator.platform)}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-normal text-white tracking-tight truncate">{creator.name}</h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs font-mono text-purple-300 truncate">{creator.handle}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status Dropdown with Custom Chevron */}
                  <div className="relative shrink-0">
                    <select
                      value={creator.status}
                      onChange={(e) =>
                        handleStatusChange(creator.id, e.target.value as InfluencerRecord['status'])
                      }
                      className={`appearance-none text-[11px] font-normal uppercase tracking-wider pl-3 pr-7 py-1.5 rounded-xl border outline-none cursor-pointer transition ${
                        creator.status === 'Active'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : creator.status === 'Negotiation'
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : creator.status === 'Outreach'
                          ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                          : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                      }`}
                    >
                      <option value="Active" className="bg-[#081226] text-white">Active</option>
                      <option value="Negotiation" className="bg-[#081226] text-white">Negotiation</option>
                      <option value="Outreach" className="bg-[#081226] text-white">Outreach</option>
                      <option value="Completed" className="bg-[#081226] text-white">Completed</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Badges & Location */}
                <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400 font-normal">
                  <span className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/25 text-purple-300 text-[11px]">
                    {creator.category}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-purple-400/80" />
                    <span>{creator.location}</span>
                  </span>
                </div>
              </div>

              {/* Middle Metrics: Followers, Engagement, Revenue */}
              <div className="grid grid-cols-3 gap-2 py-3 px-3.5 rounded-xl bg-white/[0.02] border border-purple-500/20 text-center">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-normal tracking-wider">Followers</div>
                  <div className="text-base font-normal text-white mt-0.5">{creator.followers}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-normal tracking-wider">Eng. Rate</div>
                  <div className="text-base font-normal text-emerald-400 mt-0.5">
                    {creator.engagementRate}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-normal tracking-wider">Revenue</div>
                  <div className="text-base font-normal text-purple-300 mt-0.5">
                    {creator.revenueGenerated}
                  </div>
                </div>
              </div>

              {/* Bottom Row: Contact Actions & Deals */}
              <div className="flex items-center justify-between pt-3 border-t border-white/[0.08] text-xs text-slate-400 font-normal">
                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${creator.contactEmail}`}
                    title={creator.contactEmail}
                    className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] hover:text-white border border-white/10 flex items-center justify-center transition"
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`https://wa.me/${creator.contactPhone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    title={creator.contactPhone}
                    className="w-8 h-8 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 flex items-center justify-center transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`tel:${creator.contactPhone.replace(/[^0-9]/g, '')}`}
                    title={creator.contactPhone}
                    className="w-8 h-8 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/25 flex items-center justify-center transition"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>

                <span className="text-[11px] font-normal px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/10 text-slate-300">
                  {creator.dealsClosed} deals closed
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Influencer Modal */}
      {modalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-3xl bg-[#091226]/95 border border-purple-500/30 shadow-[0_25px_60px_rgba(0,0,0,0.85),0_0_35px_rgba(125,54,250,0.22)] p-6 sm:p-7 overflow-hidden cursor-default"
          >
            {/* Ambient top glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gradient-to-b from-purple-600/20 via-purple-600/5 to-transparent blur-2xl pointer-events-none" />

            {/* Header */}
            <div className="relative z-10 flex items-start justify-between gap-3 mb-6">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#2D115F] to-[#7d36fa] border border-purple-400/40 shadow-lg shadow-purple-950/50 flex items-center justify-center text-white shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-normal text-white tracking-tight">Add Influencer Partner</h3>
                  <p className="text-xs text-slate-400 font-normal mt-0.5">
                    Record creator profile for regional marketing campaigns & affiliate tracking
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fillDemoData}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 text-xs font-normal transition cursor-pointer active:scale-95"
                >
                  Auto-fill Sample
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer active:scale-95"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddInfluencer();
              }}
              className="relative z-10 space-y-4"
            >
              {/* Creator Name & Social Handle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 font-normal mb-1.5">
                    <User className="w-3.5 h-3.5 text-purple-400" />
                    <span>Creator / Influencer Name</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Soni"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-white placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 font-normal mb-1.5">
                    <AtSign className="w-3.5 h-3.5 text-purple-400" />
                    <span>Social Handle</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. @surat_vyapar"
                    value={newHandle}
                    onChange={(e) => setNewHandle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-white placeholder-slate-500 font-normal transition outline-none font-mono"
                  />
                </div>
              </div>

              {/* Primary Platform Interactive Selector */}
              <div>
                <label className="block text-xs text-slate-300 font-normal mb-1.5">
                  Primary Platform
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'Instagram', icon: Instagram, color: 'text-pink-400', activeStyle: 'bg-pink-500/20 border-pink-500/60 text-white shadow-[0_0_12px_rgba(244,114,182,0.25)] ring-1 ring-pink-500/50' },
                    { id: 'YouTube', icon: Youtube, color: 'text-red-400', activeStyle: 'bg-red-500/20 border-red-500/60 text-white shadow-[0_0_12px_rgba(239,68,68,0.25)] ring-1 ring-red-500/50' },
                    { id: 'LinkedIn', icon: Linkedin, color: 'text-sky-400', activeStyle: 'bg-sky-500/20 border-sky-500/60 text-white shadow-[0_0_12px_rgba(14,165,233,0.25)] ring-1 ring-sky-500/50' },
                    { id: 'WhatsApp', icon: MessageCircle, color: 'text-emerald-400', activeStyle: 'bg-emerald-500/20 border-emerald-500/60 text-white shadow-[0_0_12px_rgba(16,185,129,0.25)] ring-1 ring-emerald-500/50' },
                  ].map((p) => {
                    const Icon = p.icon;
                    const active = newPlatform === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setNewPlatform(p.id as InfluencerRecord['platform'])}
                        className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs transition border cursor-pointer select-none active:scale-95 ${
                          active
                            ? p.activeStyle
                            : 'bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${p.color}`} />
                        <span className="font-normal">{p.id}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Niche Category Buttons */}
              <div>
                <label className="flex items-center gap-1.5 text-xs text-slate-300 font-normal mb-1.5">
                  <Tag className="w-3.5 h-3.5 text-purple-400" />
                  <span>Niche / Business Category</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    'Retail & Dukan',
                    'Local Business',
                    'Food & Cafe',
                    'Tech & AI',
                    'E-commerce',
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewCategory(cat as InfluencerRecord['category'])}
                      className={`px-3 py-1.5 rounded-xl text-xs transition border cursor-pointer select-none active:scale-95 ${
                        newCategory === cat
                          ? 'bg-purple-500/20 border-purple-500/60 text-purple-300 ring-1 ring-purple-500/40 shadow-sm'
                          : 'bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Followers, Engagement Rate & City */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 font-normal mb-1.5">
                    <Users className="w-3.5 h-3.5 text-purple-400" />
                    <span>Followers</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 150K"
                    value={newFollowers}
                    onChange={(e) => setNewFollowers(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-white placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 font-normal mb-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Eng. Rate</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 5.2%"
                    value={newEngagement}
                    onChange={(e) => setNewEngagement(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-white placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 font-normal mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-purple-400" />
                    <span>City / Region</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ahmedabad"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-white placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
              </div>

              {/* Contact Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 font-normal mb-1.5">
                    <Mail className="w-3.5 h-3.5 text-purple-400" />
                    <span>Contact Email</span>
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. creator@domain.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-white placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 font-normal mb-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Phone / WhatsApp</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-xs text-white placeholder-slate-500 font-normal transition outline-none"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition font-normal cursor-pointer active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleAddInfluencer()}
                  className="px-6 py-2.5 rounded-full text-xs font-normal text-white bg-[#7d36fa] hover:bg-[#6c2ee0] transition border border-purple-500/40 shadow-lg shadow-purple-950/40 cursor-pointer flex items-center gap-2 active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Influencer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

