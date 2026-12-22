'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { PaginationBar } from '@/components/PaginationBar';
import {
  Coins,
  Search,
  CheckCircle2,
  X,
  Download,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeft,
  ShieldCheck,
  Receipt,
  Zap
} from 'lucide-react';
import { CreditTransaction } from '@/lib/creditTransactions';

export default function CreditTransactionsPage() {
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [ledgerStats, setLedgerStats] = useState<{
    totalCount: number;
    totalAdded: number;
    totalConsumed: number;
    totalRevenue: number;
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const [selectedTxnDetails, setSelectedTxnDetails] = useState<CreditTransaction | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, typeFilter, tierFilter]);

  const fetchCredits = useCallback(async () => {
    try {
      setLoading(true);
      const { cachedAdminFetch } = await import('@/lib/adminFetch');
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });
      if (typeFilter !== 'ALL') params.set('tx_type', typeFilter);
      if (tierFilter !== 'ALL') params.set('tier', tierFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);

      const data = await cachedAdminFetch<{
        transactions?: CreditTransaction[];
        total?: number;
        ledgerStats?: { totalCount: number; totalAdded: number; totalConsumed: number; totalRevenue: number };
      }>(`/api/admin/credits?${params.toString()}`, 5000);
      if (data && Array.isArray(data.transactions)) {
        setTransactions(data.transactions);
        setTotalItems(typeof data.total === 'number' ? data.total : data.transactions.length);
        if (data.ledgerStats) setLedgerStats(data.ledgerStats);
      }
    } catch {
      // keep empty state
    } finally {
      setLoading(false);
    }
  }, [currentPage, typeFilter, tierFilter, debouncedSearch]);

  useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  const filteredTransactions = transactions;

  const stats = useMemo(() => {
    if (ledgerStats) return ledgerStats;
    const totalAdded = transactions
      .filter((t) => t.credits > 0)
      .reduce((sum, t) => sum + t.credits, 0);
    const totalConsumed = transactions
      .filter((t) => t.credits < 0)
      .reduce((sum, t) => sum + Math.abs(t.credits), 0);
    const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    return {
      totalCount: totalItems || transactions.length,
      totalAdded,
      totalConsumed,
      totalRevenue
    };
  }, [ledgerStats, transactions, totalItems]);

  const handleExportCSV = () => {
    const headers = [
      'Transaction ID',
      'Merchant',
      'Email',
      'Business',
      'Tier',
      'Type',
      'Service',
      'Credits',
      'Amount (INR)',
      'Status',
      'Timestamp'
    ];
    const rows = filteredTransactions.map((t) => [
      `"${t.id}"`,
      `"${t.merchantName}"`,
      `"${t.merchantEmail}"`,
      `"${t.businessName}"`,
      `"${t.businessTier}"`,
      `"${t.type}"`,
      `"${t.serviceName || ''}"`,
      t.credits,
      t.amount || 0,
      `"${t.status}"`,
      `"${t.timestamp}"`
    ]);
    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `credit_transactions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${filteredTransactions.length} credit transactions`);
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTransactions = transactions;

  return (
    <div className="space-y-6 pb-12 w-full max-w-full overflow-x-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-200 text-xs font-medium shadow-2xl flex items-center gap-2 backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
            <Link href="/dashboard/credits" className="hover:text-purple-300 transition flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-purple-400" />
              <span>Credits Management</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-white font-medium">Credit Transactions</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Credit Transactions Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Complete audit log of credit purchases, AI usages, refunds, and manual adjustments.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/credits"
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Overview</span>
          </Link>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 shadow-lg shadow-purple-950/40 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0c1329] border border-purple-500/30 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>TOTAL TRANSACTIONS</span>
            <Receipt className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white font-mono">
            {stats.totalCount.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Recorded ledger entries</p>
        </div>

        <div className="rounded-2xl bg-[#0c1329] border border-emerald-500/30 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>CREDITS ADDED</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400 font-mono">
            +{stats.totalAdded.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Purchases, grants &amp; refunds</p>
        </div>

        <div className="rounded-2xl bg-[#0c1329] border border-cyan-500/30 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>CREDITS CONSUMED</span>
            <ArrowDownRight className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-cyan-300 font-mono">
            -{stats.totalConsumed.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">AI generations &amp; deductions</p>
        </div>

        <div className="rounded-2xl bg-[#0c1329] border border-amber-500/30 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>TOP-UP REVENUE</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white font-mono">
            ₹{stats.totalRevenue.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Direct credit pack sales</p>
        </div>
      </div>

      {/* Filters & Table Card */}
      <div className="rounded-2xl bg-[#0c1329] border border-purple-500/25 p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, merchant, business, or service..."
              className="w-full bg-[#080f22] border border-white/10 focus:border-purple-500 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-[#080f22] border border-white/10 focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Types</option>
              <option value="CREDITS_IN">Credits Added (+)</option>
              <option value="CREDITS_OUT">Credits Used (-)</option>
              <option value="Purchase">Purchase</option>
              <option value="Usage">Usage</option>
              <option value="AI Generation">AI Generation</option>
              <option value="Manual Grant">Manual Grant</option>
              <option value="Failed Job Refund">Failed Job Refund</option>
            </select>

            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="bg-[#080f22] border border-white/10 focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Tiers</option>
              <option value="Starter">Starter</option>
              <option value="Pro">Pro</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 font-light">Transaction ID</th>
                <th className="py-3 px-4 font-light">User &amp; Business</th>
                <th className="py-3 px-4 font-light">Type</th>
                <th className="py-3 px-4 font-light">Service / Item</th>
                <th className="py-3 px-4 font-light">Credits</th>
                <th className="py-3 px-4 font-light">Amount</th>
                <th className="py-3 px-4 font-light">Status</th>
                <th className="py-3 px-4 font-light text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                    Loading credit transactions from SU_AI_Backend...
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                    No credit transactions found matching your filters.
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((txn) => {
                  const isAddition = txn.credits > 0;
                  return (
                    <tr
                      key={txn.id}
                      onClick={() => setSelectedTxnDetails(txn)}
                      className="hover:bg-white/[0.04] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 text-purple-300 font-mono whitespace-nowrap">
                        {txn.id}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <img
                            src={txn.avatar}
                            alt={txn.merchantName}
                            className="w-8 h-8 rounded-full object-cover border border-purple-500/30"
                          />
                          <div>
                            <div className="text-white font-medium text-xs">{txn.merchantName}</div>
                            <div className="text-slate-400 text-[11px]">{txn.businessName}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] ${
                            isAddition
                              ? 'bg-purple-500/15 border border-purple-500/30 text-purple-300'
                              : 'bg-blue-500/15 border border-blue-500/30 text-blue-300'
                          }`}
                        >
                          {txn.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 max-w-[220px] truncate">
                        {txn.serviceName || '—'}
                      </td>
                      <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                        <span className={isAddition ? 'text-emerald-400' : 'text-rose-300'}>
                          {isAddition ? `+${txn.credits.toLocaleString()}` : txn.credits.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-white whitespace-nowrap">
                        {txn.amount ? `₹${txn.amount.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium ${
                            txn.status === 'Success' || txn.status === 'Completed'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                          }`}
                        >
                          {txn.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-slate-400 whitespace-nowrap">
                        {txn.timestamp}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 10-per-page Pagination Bar */}
        {!loading && (
          <PaginationBar
            currentPage={safePage}
            totalItems={totalItems}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="transactions"
            variant="inline"
            className="border-white/[0.06] bg-white/[0.01]"
          />
        )}
      </div>

      {/* Transaction Audit Detail Modal */}
      {selectedTxnDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setSelectedTxnDetails(null)}
        >
          <div
            className="bg-[#0B101D] max-w-lg w-full p-6 rounded-3xl border border-purple-500/30 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-400" />
                <h2 className="text-base font-bold text-white">
                  Credit Audit Record • {selectedTxnDetails.id}
                </h2>
              </div>
              <button
                onClick={() => setSelectedTxnDetails(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-slate-400">Merchant</span>
                <span className="text-white">{selectedTxnDetails.merchantName} ({selectedTxnDetails.businessName})</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-slate-400">Type</span>
                <span className="text-purple-300">{selectedTxnDetails.type}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-slate-400">Service / Description</span>
                <span className="text-slate-200">{selectedTxnDetails.serviceName || '—'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-slate-400">Credits Delta</span>
                <span className={`font-mono font-bold ${selectedTxnDetails.credits > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {selectedTxnDetails.credits > 0 ? `+${selectedTxnDetails.credits.toLocaleString()}` : selectedTxnDetails.credits.toLocaleString()} CR
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-slate-400">Balance Transition</span>
                <span className="font-mono text-slate-200">
                  {selectedTxnDetails.balanceBefore.toLocaleString()} → {selectedTxnDetails.balanceAfter.toLocaleString()} CR
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-slate-400">Timestamp</span>
                <span className="text-slate-300">{selectedTxnDetails.timestamp}</span>
              </div>
              {selectedTxnDetails.adminActor && (
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Actor</span>
                  <span className="text-purple-300">{selectedTxnDetails.adminActor}</span>
                </div>
              )}
              {selectedTxnDetails.reason && (
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-slate-300">
                  <div className="text-[11px] text-slate-400 mb-1">Audit Note</div>
                  {selectedTxnDetails.reason}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedTxnDetails(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
