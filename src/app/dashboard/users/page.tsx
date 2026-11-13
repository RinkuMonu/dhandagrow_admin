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
  X
} from 'lucide-react';
import { BusinessUser, BillingCycle, PLAN_PRICING, PLAN_CREDITS } from '@/lib/types';

export default function UsersManagementPage() {
  const [users, setUsers] = useState<BusinessUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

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
    plan: 'Pro' as BusinessUser['plan'],
    billingCycle: 'Monthly' as BillingCycle,
    status: 'active' as BusinessUser['status'],
    aiCreditsTotal: 350,
    socialAccountsConnected: 3
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      const query = new URLSearchParams();
      if (searchTerm) query.set('search', searchTerm);
      if (planFilter !== 'all') query.set('plan', planFilter);
      if (statusFilter !== 'all') query.set('status', statusFilter);

      const res = await fetch(`/api/admin/users?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, planFilter, statusFilter]);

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
          plan: 'Pro' as BusinessUser['plan'],
          billingCycle: 'Monthly' as BillingCycle,
          status: 'active',
          aiCreditsTotal: 350,
          socialAccountsConnected: 3
        });
        showToast('Business user registered successfully');
        fetchUsers();
      }
    } catch {
      showToast('Failed to create user');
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
          plan: selectedUser.plan,
          billingCycle: selectedUser.billingCycle,
          status: selectedUser.status,
          aiCreditsTotal: selectedUser.aiCreditsTotal
        })
      });
      if (res.ok) {
        setShowEditModal(false);
        showToast('User record updated');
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
        showToast(`Business ${name} removed`);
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
    const headers = ['ID', 'Business Name', 'Owner', 'Email', 'Phone', 'Plan', 'Billing Cycle', 'Amount (INR)', 'Status', 'AI Credits Used', 'AI Credits Total'];
    const rows = users.map(u => {
      const cycle = (u.billingCycle || 'Monthly') as BillingCycle;
      const amount = u.planAmount !== undefined ? u.planAmount : (PLAN_PRICING[u.plan]?.[cycle] || 0);
      return [
        u.id,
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
    link.setAttribute('download', `dhandagrow-businesses-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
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
              Businesses & Merchant Directory
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage Indian small businesses subscribed to DhandaGrow AI suite
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportCSV}
            className="px-3 py-2 rounded-xl text-xs font-medium text-slate-300 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 hover:border-purple-400/60 shadow-lg shadow-purple-950/40 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Business</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-[#081226] p-4 rounded-2xl border border-white/10 shadow-lg shadow-black/20 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by business name, owner, email, or phone..."
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-[#0b162c] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 transition shadow-sm"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 text-slate-200 focus:outline-none transition cursor-pointer"
          >
            <option value="all">All Plans</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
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

      {/* Users Table */}
      <div className="bg-[#081226] rounded-2xl border border-white/10 shadow-lg shadow-black/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.02] border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4 font-semibold">Business & Owner</th>
                <th className="py-3 px-4 font-semibold">Contact</th>
                <th className="py-3 px-4 font-semibold">Plan & Cycle</th>
                <th className="py-3 px-4 font-semibold">Amount</th>
                <th className="py-3 px-4 font-semibold">AI Credits (Usage)</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Joined Date</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    Loading businesses...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No business accounts found matching your filters.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const usagePercentage = Math.round((user.aiCreditsUsed / user.aiCreditsTotal) * 100) || 0;
                  const cycle = (user.billingCycle || 'Monthly') as BillingCycle;
                  const effectiveAmount = user.planAmount !== undefined ? user.planAmount : (PLAN_PRICING[user.plan]?.[cycle] || 0);

                  return (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 font-bold shrink-0">
                            <Building className="w-4 h-4 text-purple-400" />
                          </div>
                          <div>
                            <span className="font-semibold text-white block">{user.businessName}</span>
                            <span className="text-[11px] text-slate-400 font-normal">{user.ownerName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-300">{user.email}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{user.phone}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                              user.plan === 'Business'
                                ? 'bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30'
                                : user.plan === 'Pro Plus'
                                ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                                : user.plan === 'Pro'
                                ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                                : 'bg-slate-700/30 text-slate-300 border border-white/10'
                            }`}
                          >
                            {user.plan}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {user.billingCycle || 'Monthly'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-white whitespace-nowrap">
                        {user.plan === 'Free' ? (
                          <span className="text-slate-400 font-normal">₹0 Free</span>
                        ) : (
                          <span>
                            ₹{effectiveAmount.toLocaleString('en-IN')}
                            <span className="text-[10px] text-slate-400 font-sans font-normal ml-1">
                              /{cycle === 'Yearly' ? 'yr' : cycle === 'Quarterly' ? 'qtr' : 'mo'}
                            </span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 min-w-[140px]">
                        <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                          <span className="text-white">{user.aiCreditsUsed}</span>
                          <span className="text-slate-400">/ {user.aiCreditsTotal}</span>
                        </div>
                        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              usagePercentage > 85 ? 'bg-rose-500' : 'bg-purple-500'
                            }`}
                            style={{ width: `${Math.min(100, usagePercentage)}%` }}
                          />
                        </div>
                      </td>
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
                      <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                        {user.joinedDate}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setShowEditModal(true);
                            }}
                            title="Edit User"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id, user.businessName)}
                            title="Delete User"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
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

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#081226] max-w-xl w-full p-7 rounded-2xl border border-white/10 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-white/10">
              <h2 className="text-lg font-medium text-white flex items-center gap-2.5">
                <Plus className="w-5 h-5 text-purple-400" />
                Register New Business
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2.5">Business Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Garments & Boutique"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white placeholder:text-slate-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2.5">Owner Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajesh Kumar"
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white placeholder:text-slate-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2.5">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="rajesh@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white placeholder:text-slate-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2.5">Phone *</label>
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
                  <label className="block text-xs font-medium text-slate-300 mb-2.5">Plan Tier</label>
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
                  <label className="block text-xs font-medium text-slate-300 mb-2.5">Billing Cycle</label>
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

              {/* Price & Credits Summary Bar */}
              <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Tier Pricing</span>
                  <span className="text-white font-mono font-bold text-sm">
                    ₹{(PLAN_PRICING[formData.plan]?.[formData.billingCycle] ?? 0).toLocaleString('en-IN')}
                    <span className="text-[10px] text-slate-300 font-sans font-normal ml-1">
                      /{formData.billingCycle === 'Yearly' ? 'year' : formData.billingCycle === 'Quarterly' ? 'quarter' : 'month'}
                    </span>
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">AI Credits</span>
                  <span className="text-purple-300 font-mono font-bold text-sm">
                    {PLAN_CREDITS[formData.plan] || 350} Credits
                  </span>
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
                  style={{
                    background: 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)',
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white hover:brightness-110 transition shadow-lg shadow-[#fc9a5d]/20 cursor-pointer"
                >
                  Create Business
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
                Edit Merchant Account
              </h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2.5">Business Name</label>
                <input
                  type="text"
                  value={selectedUser.businessName}
                  onChange={(e) => setSelectedUser({ ...selectedUser, businessName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2.5">Plan Tier</label>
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
                  <label className="block text-xs font-medium text-slate-300 mb-2.5">Billing Cycle</label>
                  <select
                    value={selectedUser.billingCycle || 'Monthly'}
                    onChange={(e) => setSelectedUser({ ...selectedUser, billingCycle: e.target.value as BillingCycle })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-slate-200 transition cursor-pointer"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly (10% OFF)</option>
                    <option value="Yearly">Yearly (20% OFF)</option>
                  </select>
                </div>
              </div>

              {/* Price & Credits Summary Bar in Edit Modal */}
              <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Effective Price</span>
                  <span className="text-white font-mono font-bold text-sm">
                    ₹{(PLAN_PRICING[selectedUser.plan]?.[(selectedUser.billingCycle || 'Monthly') as BillingCycle] ?? 0).toLocaleString('en-IN')}
                    <span className="text-[10px] text-slate-300 font-sans font-normal ml-1">
                      /{selectedUser.billingCycle === 'Yearly' ? 'year' : selectedUser.billingCycle === 'Quarterly' ? 'quarter' : 'month'}
                    </span>
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">AI Credits</span>
                  <span className="text-purple-300 font-mono font-bold text-sm">
                    {selectedUser.aiCreditsTotal} Credits
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2.5">Account Status</label>
                  <select
                    value={selectedUser.status}
                    onChange={(e) => setSelectedUser({ ...selectedUser, status: e.target.value as BusinessUser['status'] })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-slate-200 transition cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2.5">Total AI Credits</label>
                  <input
                    type="number"
                    value={selectedUser.aiCreditsTotal}
                    onChange={(e) => setSelectedUser({ ...selectedUser, aiCreditsTotal: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 hover:border-white/20 focus:border-purple-500/60 focus:outline-none text-white transition"
                  />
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
                  style={{
                    background: 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)',
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white hover:brightness-110 transition shadow-lg shadow-[#fc9a5d]/20 cursor-pointer"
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

