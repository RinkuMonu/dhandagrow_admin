'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Filter,
  Download,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Building,
  Mail,
  Phone,
  Sparkles,
  AlertCircle,
  X,
  Camera,
  Layers,
  ArrowUpDown,
  ShieldCheck
} from 'lucide-react';
import { BusinessUser, BillingCycle, PLAN_PRICING, PLAN_CREDITS } from '@/lib/types';

export default function UsersManagementPage() {
  const [users, setUsers] = useState<BusinessUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleTab, setRoleTab] = useState<'all' | 'businessman' | 'influencer'>('all');
  const [counts, setCounts] = useState({ all: 0, businessmen: 0, influencers: 0 });

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<BusinessUser | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    role: 'businessman' as 'businessman' | 'influencer',
    plan: 'Pro' as BusinessUser['plan'],
    billingCycle: 'Monthly' as BillingCycle,
    status: 'active' as BusinessUser['status'],
    aiCreditsTotal: 350,
    socialAccountsConnected: 3
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      if (searchTerm) query.set('search', searchTerm);
      if (planFilter !== 'all') query.set('plan', planFilter);
      if (statusFilter !== 'all') query.set('status', statusFilter);
      if (roleTab !== 'all') query.set('role', roleTab);

      const res = await fetch(`/api/admin/users?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        if (data.counts) {
          setCounts(data.counts);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, planFilter, statusFilter, roleTab]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowAddModal(false);
        setFormData({
          businessName: '',
          ownerName: '',
          email: '',
          phone: '',
          role: 'businessman',
          plan: 'Pro' as BusinessUser['plan'],
          billingCycle: 'Monthly' as BillingCycle,
          status: 'active',
          aiCreditsTotal: 350,
          socialAccountsConnected: 3
        });
        showToast(`${formData.role === 'influencer' ? 'Influencer' : 'Business'} account created successfully`);
        fetchUsers();
      }
    } catch {
      showToast('Failed to create account');
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedUser.id,
          businessName: selectedUser.businessName,
          ownerName: selectedUser.ownerName,
          email: selectedUser.email,
          phone: selectedUser.phone,
          role: selectedUser.role || 'businessman',
          plan: selectedUser.plan,
          billingCycle: selectedUser.billingCycle,
          status: selectedUser.status,
          aiCreditsTotal: selectedUser.aiCreditsTotal
        })
      });
      if (res.ok) {
        setShowEditModal(false);
        showToast('Account record updated');
        fetchUsers();
      }
    } catch {
      showToast('Update failed');
    }
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This action is irreversible.`)) return;

    try {
      const res = await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast(`Account ${name} removed`);
        fetchUsers();
      }
    } catch {
      showToast('Delete failed');
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const exportCSV = () => {
    const headers = ['ID', 'Role', 'Account / Business', 'Owner / Creator', 'Email', 'Phone', 'Plan', 'Billing Cycle', 'Amount (INR)', 'Status', 'AI Credits Used', 'AI Credits Total'];
    const rows = users.map(u => {
      const cycle = (u.billingCycle || 'Monthly') as BillingCycle;
      const amount = u.planAmount !== undefined ? u.planAmount : (PLAN_PRICING[u.plan]?.[cycle] ?? 0);
      return [
        u.id,
        u.role || 'businessman',
        `"${u.businessName}"`,
        `"${u.ownerName}"`,
        u.email,
        u.phone,
        u.plan,
        cycle,
        amount,
        u.status,
        u.aiCreditsUsed,
        u.aiCreditsTotal
      ];
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `dhandagrow-accounts-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/40 flex items-center justify-center shrink-0 text-purple-400 shadow-sm shadow-purple-950/20">
            <Users className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Businessmen & Influencers Directory
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Live MongoDB directory: Small shop merchants, enterprises & social creators
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportCSV}
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 hover:border-purple-400/60 shadow-lg shadow-purple-950/40 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {/* Role Segmentation Tabs: All, Businessman, Influencer */}
      <div className="flex flex-wrap items-center gap-2.5 p-1.5 rounded-2xl bg-[#081226] border border-white/10 w-fit">
        <button
          onClick={() => setRoleTab('all')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            roleTab === 'all'
              ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-950/40'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>All Accounts</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/30 font-mono">
            {counts.all || users.length}
          </span>
        </button>

        <button
          onClick={() => setRoleTab('businessman')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            roleTab === 'businessman'
              ? 'bg-[#7d36fa] text-white shadow-md shadow-purple-950/40'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <Building className="w-4 h-4 text-purple-300" />
          <span>Businessmen & Shops</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-200 font-mono">
            {counts.businessmen}
          </span>
        </button>

        <button
          onClick={() => setRoleTab('influencer')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
            roleTab === 'influencer'
              ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white shadow-md shadow-pink-950/40'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-fuchsia-300" />
          <span>Influencers & Creators</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-pink-500/20 text-pink-200 font-mono">
            {counts.influencers}
          </span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-[#081226] p-4 rounded-2xl border border-white/10 shadow-lg shadow-black/20 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, owner, creator, email, or phone..."
            className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-[#0b162c] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 transition shadow-sm"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 text-slate-200 focus:outline-none transition cursor-pointer"
          >
            <option value="all">All Plans</option>
            <option value="free">Free Tier</option>
            <option value="pro">Pro Tier</option>
            <option value="pro plus">Pro Plus</option>
            <option value="business">Business</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 text-slate-200 focus:outline-none transition cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users & Influencers Table */}
      <div className="bg-[#081226] rounded-2xl border border-white/10 shadow-lg shadow-black/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.02] border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4 font-semibold">Account & Name</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Contact Info</th>
                <th className="py-3 px-4 font-semibold">Plan & Cycle</th>
                <th className="py-3 px-4 font-semibold">Est. Amount</th>
                <th className="py-3 px-4 font-semibold">AI Credits (Usage)</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                      <span>Loading accounts from SU AI Backend...</span>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No accounts found matching your selected filters.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const usagePercentage = Math.round((user.aiCreditsUsed / (user.aiCreditsTotal || 1)) * 100) || 0;
                  const cycle = (user.billingCycle || 'Monthly') as BillingCycle;
                  const effectiveAmount = user.planAmount !== undefined ? user.planAmount : (PLAN_PRICING[user.plan]?.[cycle] ?? 799);
                  const isInfluencer = user.role === 'influencer';

                  return (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition">
                      {/* Name & Account */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-white/10 shadow-sm flex items-center justify-center bg-white/5">
                            {user.avatar || user.profileImage ? (
                              <img
                                src={
                                  (user.avatar || user.profileImage)!.startsWith('http')
                                    ? (user.avatar || user.profileImage)!
                                    : `http://127.0.0.1:8000${user.avatar || user.profileImage}`
                                }
                                alt={user.businessName}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.businessName || user.ownerName)}&backgroundColor=6366f1,ec4899`;
                                }}
                              />
                            ) : (
                              <img
                                src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.businessName || user.ownerName)}&backgroundColor=${isInfluencer ? 'd946ef' : '7c3aed'}`}
                                alt={user.businessName}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-white flex items-center gap-1.5 flex-wrap">
                              <span>{user.businessName}</span>
                              {user.category && (
                                <span className="text-[9px] font-normal px-1.5 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/10">
                                  {user.category}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 font-normal mt-0.5 flex items-center gap-1.5">
                              <span>{user.ownerName}</span>
                              {user.followerCount !== undefined && user.followerCount > 0 && (
                                <span className="text-[10px] text-fuchsia-400 font-mono">
                                  • {user.followerCount.toLocaleString()} followers
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          user.role === 'admin'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : isInfluencer
                            ? 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30'
                            : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                        }`}>
                          {user.role === 'admin' ? (
                            <ShieldCheck className="w-3 h-3 text-amber-400" />
                          ) : isInfluencer ? (
                            <Sparkles className="w-3 h-3 text-fuchsia-400" />
                          ) : (
                            <Building className="w-3 h-3 text-purple-400" />
                          )}
                          <span>
                            {user.role === 'admin'
                              ? 'Admin'
                              : isInfluencer
                              ? 'Influencer'
                              : 'Businessman'}
                          </span>
                        </span>
                      </td>

                      {/* Contact Info */}
                      <td className="py-3.5 px-4">
                        <div className="text-white font-mono text-[11px]">{user.phone}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[160px]">{user.email}</div>
                      </td>

                      {/* Plan & Cycle */}
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20 inline-block mb-1">
                          {user.plan}
                        </span>
                        <div className="text-[10px] text-slate-400">{user.billingCycle || 'Monthly'}</div>
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        ₹{effectiveAmount.toLocaleString('en-IN')}
                      </td>

                      {/* AI Credits */}
                      <td className="py-3.5 px-4 min-w-[140px]">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="text-slate-400">Used</span>
                          <span className="font-mono text-white">
                            {user.aiCreditsUsed} / {user.aiCreditsTotal}
                          </span>
                        </div>
                        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              usagePercentage > 85
                                ? 'bg-rose-500'
                                : isInfluencer
                                ? 'bg-gradient-to-r from-fuchsia-500 to-pink-500'
                                : 'bg-[#7d36fa]'
                            }`}
                            style={{ width: `${Math.min(100, usagePercentage)}%` }}
                          />
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            user.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              user.status === 'active' ? 'bg-emerald-400' : 'bg-rose-400'
                            }`}
                          />
                          {user.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setShowEditModal(true);
                            }}
                            title="Edit Account"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id, user.businessName)}
                            title="Delete Account"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* Add User / Creator Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#081226] max-w-xl w-full p-7 rounded-2xl border border-white/10 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-white/10">
              <h2 className="text-lg font-medium text-white flex items-center gap-2.5">
                <Plus className="w-5 h-5 text-purple-400" />
                Register New Account
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              {/* Account Role Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Account Role *</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'businessman' })}
                    className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                      formData.role === 'businessman'
                        ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-950/40'
                        : 'bg-[#0b162c] text-slate-400 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <Building className="w-4 h-4 text-purple-300" />
                    <span>Businessman / Shop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'influencer' })}
                    className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                      formData.role === 'influencer'
                        ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white border-pink-500 shadow-md shadow-pink-950/40'
                        : 'bg-[#0b162c] text-slate-400 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-fuchsia-300" />
                    <span>Influencer / Creator</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  {formData.role === 'influencer' ? 'Creator / Channel Brand Name *' : 'Business Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={formData.role === 'influencer' ? 'e.g. Surat Fashion Stories' : 'e.g. Royal Garments & Boutique'}
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white placeholder:text-slate-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  {formData.role === 'influencer' ? 'Creator Full Name *' : 'Owner Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={formData.role === 'influencer' ? 'e.g. Priya Sharma' : 'e.g. Rajesh Kumar'}
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white placeholder:text-slate-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="account@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white placeholder:text-slate-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">Mobile Phone *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white placeholder:text-slate-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">Plan Tier</label>
                  <select
                    value={formData.plan}
                    onChange={(e) => {
                      const newPlan = e.target.value as BusinessUser['plan'];
                      setFormData({
                        ...formData,
                        plan: newPlan,
                        aiCreditsTotal: PLAN_CREDITS[newPlan] || 350
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-slate-200 transition cursor-pointer"
                  >
                    <option value="Free">Free (₹0)</option>
                    <option value="Pro">Pro (₹799/mo)</option>
                    <option value="Pro Plus">Pro Plus (₹2,999/mo)</option>
                    <option value="Business">Business (₹4,999/mo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">Billing Cycle</label>
                  <select
                    value={formData.billingCycle}
                    onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value as BillingCycle })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-slate-200 transition cursor-pointer"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly (10% OFF)</option>
                    <option value="Yearly">Yearly (20% OFF)</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 border border-white/10 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] shadow-md shadow-purple-950/40 transition cursor-pointer"
                >
                  Create {formData.role === 'influencer' ? 'Creator' : 'Business'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#081226] max-w-xl w-full p-7 rounded-2xl border border-white/10 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-white/10">
              <h2 className="text-lg font-medium text-white flex items-center gap-2.5">
                <Edit2 className="w-5 h-5 text-purple-400" />
                Edit Account Details
              </h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4">
              {/* Role Toggle in Edit */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Account Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedUser({ ...selectedUser, role: 'businessman' })}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                      (selectedUser.role || 'businessman') === 'businessman'
                        ? 'bg-purple-600 text-white border-purple-500 shadow-md'
                        : 'bg-[#0b162c] text-slate-400 border-white/10'
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    <span>Businessman</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedUser({ ...selectedUser, role: 'influencer' })}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                      selectedUser.role === 'influencer'
                        ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white border-pink-500 shadow-md'
                        : 'bg-[#0b162c] text-slate-400 border-white/10'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Influencer</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Account / Brand Name</label>
                <input
                  type="text"
                  value={selectedUser.businessName}
                  onChange={(e) => setSelectedUser({ ...selectedUser, businessName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Owner / Creator Name</label>
                <input
                  type="text"
                  value={selectedUser.ownerName}
                  onChange={(e) => setSelectedUser({ ...selectedUser, ownerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">Plan Tier</label>
                  <select
                    value={selectedUser.plan}
                    onChange={(e) => {
                      const newPlan = e.target.value as BusinessUser['plan'];
                      setSelectedUser({
                        ...selectedUser,
                        plan: newPlan,
                        aiCreditsTotal: PLAN_CREDITS[newPlan] || selectedUser.aiCreditsTotal
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-slate-200 transition cursor-pointer"
                  >
                    <option value="Free">Free (₹0)</option>
                    <option value="Pro">Pro (₹799/mo)</option>
                    <option value="Pro Plus">Pro Plus (₹2,999/mo)</option>
                    <option value="Business">Business (₹4,999/mo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">Account Status</label>
                  <select
                    value={selectedUser.status}
                    onChange={(e) => setSelectedUser({ ...selectedUser, status: e.target.value as BusinessUser['status'] })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-slate-200 transition cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 border border-white/10 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] shadow-md shadow-purple-950/40 transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
